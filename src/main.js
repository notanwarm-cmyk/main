const {app,BrowserWindow,ipcMain,shell}=require('electron');
const path=require('path'),fs=require('fs'),os=require('os'),{execFile}=require('child_process');
const {Client,Authenticator}=require('minecraft-launcher-core');
const AdmZip=require('adm-zip');

const ROOT=path.join(app.getPath('appData'),'.llauncher'),CFG=path.join(ROOT,'settings.json');
const API='https://api.modrinth.com/v2',UA={'User-Agent':'LLauncher/1.0'};
const inst=v=>path.join(ROOT,'instances',v);
const J=async u=>{const r=await fetch(u,{headers:UA});if(!r.ok)throw new Error('HTTP '+r.status);return r.json()};
const dl=async(u,f)=>{const r=await fetch(u,{headers:UA});if(!r.ok)throw new Error('HTTP '+r.status);
  fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));};

const ram=Math.max(2048,Math.min(6144,Math.floor(os.totalmem()/1048576/2/512)*512));
const DEF={username:'Player',mode:'cracked',ram,java:'',lang:'ar'};
const load=()=>{try{return {...DEF,...JSON.parse(fs.readFileSync(CFG))}}catch{return {...DEF}}};
const save=s=>{fs.mkdirSync(ROOT,{recursive:true});fs.writeFileSync(CFG,JSON.stringify(s,null,1));};

let account=null,win;
const INS=path.join(ROOT,'instances.json'),procs=new Map();
const insts=()=>{try{return JSON.parse(fs.readFileSync(INS))}catch{return []}};
const saveI=a=>{fs.mkdirSync(ROOT,{recursive:true});fs.writeFileSync(INS,JSON.stringify(a,null,1))};
const idir=id=>path.join(ROOT,'instances',id),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

// ---------- Fabric ----------
async function fabric(mc){
  const l=await J(`https://meta.fabricmc.net/v2/versions/loader/${mc}`);
  if(!l.length)throw new Error('e_nofabric');
  const lv=(l.find(x=>x.loader.stable)||l[0]).loader.version,id=`fabric-loader-${lv}-${mc}`;
  const f=path.join(ROOT,'versions',id,id+'.json');
  if(!fs.existsSync(f)){fs.mkdirSync(path.dirname(f),{recursive:true});
    fs.writeFileSync(f,JSON.stringify(await J(`https://meta.fabricmc.net/v2/versions/loader/${mc}/${lv}/profile/json`)));}
  return id;
}

// ---------- Modrinth install ----------
async function packInstall(f,dir){
  const tmp=path.join(os.tmpdir(),f.filename);await dl(f.url,tmp);
  const z=new AdmZip(tmp),idx=JSON.parse(z.readAsText('modrinth.index.json'));
  for(const x of idx.files){if(x.env&&x.env.client==='unsupported')continue;await dl(x.downloads[0],path.join(dir,x.path));}
  for(const p of['overrides','client-overrides'])
    z.getEntries().filter(e=>e.entryName.startsWith(p+'/')&&!e.isDirectory).forEach(e=>{
      const t=path.join(dir,e.entryName.slice(p.length+1));fs.mkdirSync(path.dirname(t),{recursive:true});fs.writeFileSync(t,e.getData());});
  return idx;
}
const SUB={mod:'mods',resourcepack:'resourcepacks',shader:'shaderpacks'};
async function install(id,type,mc,loader,dir,seen=new Set()){
  if(seen.has(id))return;seen.add(id);
  const q=new URLSearchParams({game_versions:JSON.stringify([mc])});
  if(type==='mod')q.set('loaders',JSON.stringify([loader]));
  const vs=await J(`${API}/project/${id}/version?${q}`);
  if(!vs.length)throw new Error('e_nover:'+mc);
  const v=vs[0],f=v.files.find(x=>x.primary)||v.files[0];
  const out=path.join(dir,SUB[type],f.filename);
  if(!fs.existsSync(out))await dl(f.url,out);
  if(type==='mod')for(const d of v.dependencies||[])
    if(d.dependency_type==='required'&&d.project_id)await install(d.project_id,'mod',mc,loader,dir,seen).catch(()=>{});
}

// ---------- Optimization ----------
const OPT=['fabric-api','sodium','lithium','ferrite-core','modernfix','entityculling','immediatelyfast'];
async function optimize(mc,dir,send){
  const mf=path.join(dir,'.nova.json');let d={};try{d=JSON.parse(fs.readFileSync(mf))}catch{}
  const opt=path.join(dir,'options.txt');
  if(!fs.existsSync(opt)){fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(opt,'renderDistance:8\nentityDistanceScaling:0.8\nmipmapLevels:2\nparticles:1\nbiomeBlendRadius:1\nmaxFps:260\nenableVsync:false\n');}
  if(d.opt===mc)return;
  send('status','s_opt');
  for(const p of OPT)await install(p,'mod',mc,'fabric',dir).catch(()=>{});
  fs.writeFileSync(mf,JSON.stringify({opt:mc}));
}
const FLAGS=['-XX:+UseG1GC','-XX:+ParallelRefProcEnabled','-XX:MaxGCPauseMillis=200','-XX:+UnlockExperimentalVMOptions',
 '-XX:+DisableExplicitGC','-XX:G1NewSizePercent=30','-XX:G1MaxNewSizePercent=40','-XX:G1HeapRegionSize=8M',
 '-XX:G1ReservePercent=20','-XX:G1HeapWastePercent=5','-XX:G1MixedGCCountTarget=4','-XX:InitiatingHeapOccupancyPercent=15',
 '-XX:G1MixedGCLiveThresholdPercent=90','-XX:SurvivorRatio=32','-XX:+PerfDisableSharedMem','-XX:MaxTenuringThreshold=1','-Xshare:auto'];

// ---------- IPC ----------
ipcMain.handle('cfg:get',()=>load());
ipcMain.handle('cfg:set',(_,s)=>{save(s);return true});
ipcMain.handle('versions',async()=>{
  const m=await J('https://launchermeta.mojang.com/mc/game/version_manifest_v2.json');
  return m.versions.filter(v=>v.type==='release').map(v=>v.id);
});
ipcMain.handle('news',async()=>{try{const j=await J('https://launchercontent.mojang.com/v2/javaPatchNotes.json');const e=j.entries[0];return e.title||e.version}catch{return null}});
ipcMain.handle('login',async()=>{
  const {Auth}=require('msmc');
  const x=await new Auth('select_account').launch('electron');
  const t=await x.getMinecraft();account=t.mclc();
  return {name:t.profile.name};
});
ipcMain.handle('search',async(_,{q,type,mc,loader})=>{
  const f=[[`project_type:${type}`]];
  if(mc)f.push([`versions:${mc}`]);
  if(type==='mod'||type==='modpack')f.push([`categories:${loader||'fabric'}`]);
  const r=await J(`${API}/search?query=${encodeURIComponent(q||'')}&facets=${encodeURIComponent(JSON.stringify(f))}&limit=24&index=${q?'relevance':'downloads'}`);
  return r.hits.map(h=>({id:h.project_id,title:h.title,desc:h.description,icon:h.icon_url,dl:h.downloads,author:h.author}));
});
ipcMain.handle('install',async(_,{id,iid,type})=>{
  try{const it=insts().find(x=>x.id===iid);await install(id,type,it.version,it.loader,idir(iid));return {ok:true}}catch(e){return {ok:false,err:e.message}}
});
ipcMain.handle('pack',async(_,{pid,title,icon})=>{
  try{
    const vs=await J(`${API}/project/${pid}/version?loaders=${encodeURIComponent('["fabric"]')}`);
    if(!vs.length)throw new Error('e_nopack');
    const f=vs[0].files.find(x=>x.primary)||vs[0].files[0],id=uid();
    const idx=await packInstall(f,idir(id));
    const a=insts();a.push({id,name:title,version:idx.dependencies.minecraft,loader:'fabric',ram:Math.max(load().ram,3072),optimize:false,icon,played:0,last:0});saveI(a);
    return {ok:true};
  }catch(e){return {ok:false,err:e.message}}
});
ipcMain.handle('inst:list',()=>insts());
ipcMain.handle('inst:save',(_,it)=>{const a=insts();const i=a.findIndex(x=>x.id===it.id);
  if(i<0)a.push({played:0,last:0,...it,id:uid()});else a[i]={...a[i],...it};saveI(a);return a;});
ipcMain.handle('inst:del',(_,id)=>{saveI(insts().filter(x=>x.id!==id));fs.rmSync(idir(id),{recursive:true,force:true});return insts()});
ipcMain.handle('inst:copy',(_,id)=>{const a=insts(),it=a.find(x=>x.id===id),n=uid();
  if(fs.existsSync(idir(id)))fs.cpSync(idir(id),idir(n),{recursive:true});
  a.push({...it,id:n,name:it.name+' (copy)',played:0,last:0});saveI(a);return a;});
ipcMain.handle('inst:export',(_,id)=>{const it=insts().find(x=>x.id===id);fs.mkdirSync(idir(id),{recursive:true});
  const z=new AdmZip();z.addLocalFolder(idir(id));const out=path.join(app.getPath('desktop'),it.name.replace(/[\\/:*?"<>|]/g,'_')+'.zip');
  z.writeZip(out);shell.showItemInFolder(out);return out;});
ipcMain.handle('inst:short',(_,id)=>{const it=insts().find(x=>x.id===id);
  const args=(app.isPackaged?'':`"${app.getAppPath()}" `)+`--instance=${id}`;
  return shell.writeShortcutLink(path.join(app.getPath('desktop'),it.name.replace(/[\\/:*?"<>|]/g,'_')+'.lnk'),
    {target:process.env.PORTABLE_EXECUTABLE_FILE||process.execPath,args,description:'L Launcher - '+it.name});});
ipcMain.handle('files',(_,{id,type})=>{try{return fs.readdirSync(path.join(idir(id),SUB[type])).filter(f=>!f.startsWith('.'))}catch{return[]}});
ipcMain.handle('rmfile',(_,{id,type,name})=>{fs.rmSync(path.join(idir(id),SUB[type],path.basename(name)),{force:true});return true});
ipcMain.handle('folder',(_,id)=>{const d=id?idir(id):ROOT;fs.mkdirSync(d,{recursive:true});shell.openPath(d);});
ipcMain.handle('open',(_,u)=>{if(/^https:\/\//.test(u))shell.openExternal(u)});
ipcMain.handle('kill',(_,id)=>{const p=procs.get(id);if(p)p.kill();return !!p});
ipcMain.handle('win',(_,a)=>{if(a==='min')win.minimize();else win.close();});

ipcMain.handle('launch',async(e,id)=>{
  const send=(c,d)=>e.sender.send(c,d);
  try{
    const s=load(),it=insts().find(x=>x.id===id);if(!it)throw new Error('e_fail');
    if(s.mode==='premium'&&!account)throw new Error('e_login');
    await new Promise((ok,no)=>execFile(s.java||'java',['-version'],er=>er?no(new Error('e_java')):ok()));
    const dir=idir(id);fs.mkdirSync(dir,{recursive:true});
    let custom;
    if(it.loader==='fabric'){send('status','s_fabric');custom=await fabric(it.version);
      if(it.optimize)await optimize(it.version,dir,send);}
    const auth=s.mode==='premium'?account:await Authenticator.getAuth(s.username||'Player');
    const l=new Client(),start=Date.now();let ran=false;
    l.on('progress',p=>send('progress',{t:p.type,n:p.task,total:p.total}));
    l.on('package-extract',()=>send('status','s_files'));
    l.on('data',()=>{if(!ran){ran=true;send('running',id)}});
    l.on('close',()=>{procs.delete(id);const a=insts(),i=a.find(x=>x.id===id);
      if(i){i.played=(i.played||0)+Date.now()-start;i.last=Date.now();saveI(a)}send('closed',id)});
    send('status','s_starting');
    const p=await l.launch({
      authorization:auth,root:ROOT,javaPath:s.java||'java',
      version:{number:it.version,type:'release',...(custom?{custom}:{})},
      memory:{max:it.ram+'M',min:Math.min(1024,it.ram)+'M'},
      customArgs:it.optimize?FLAGS:[],
      overrides:{gameDirectory:dir,maxSockets:16}
    });
    if(!p)throw new Error('e_fail');
    procs.set(id,p);return {ok:true};
  }catch(er){return {ok:false,err:er.message}}
});

app.whenReady().then(()=>{
  win=new BrowserWindow({width:1180,height:740,minWidth:960,minHeight:620,frame:false,backgroundColor:'#09090b',
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true}});
  win.loadFile(path.join(__dirname,'index.html'));
  const a=process.argv.find(x=>x.startsWith('--instance='));
  if(a)win.webContents.on('did-finish-load',()=>setTimeout(()=>win.webContents.send('autolaunch',a.split('=')[1]),1500));
});
app.on('window-all-closed',()=>app.quit());
