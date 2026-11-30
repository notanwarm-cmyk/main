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
const DEF={username:'Player',mode:'cracked',version:'1.21.1',loader:'fabric',ram,optimize:true,java:'',lang:'ar'};
const load=()=>{try{return {...DEF,...JSON.parse(fs.readFileSync(CFG))}}catch{return {...DEF}}};
const save=s=>{fs.mkdirSync(ROOT,{recursive:true});fs.writeFileSync(CFG,JSON.stringify(s,null,1));};

let account=null,win;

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
const SUB={mod:'mods',resourcepack:'resourcepacks',shader:'shaderpacks'};
async function install(id,type,mc,loader,dir,seen=new Set()){
  if(seen.has(id))return;seen.add(id);
  const q=new URLSearchParams({game_versions:JSON.stringify([mc])});
  if(type==='mod'||type==='modpack')q.set('loaders',JSON.stringify([loader]));
  const vs=await J(`${API}/project/${id}/version?${q}`);
  if(!vs.length)throw new Error('e_nover:'+mc);
  const v=vs[0],f=v.files.find(x=>x.primary)||v.files[0];
  if(type==='modpack'){
    const tmp=path.join(os.tmpdir(),f.filename);await dl(f.url,tmp);
    const z=new AdmZip(tmp),idx=JSON.parse(z.readAsText('modrinth.index.json'));
    for(const x of idx.files){if(x.env&&x.env.client==='unsupported')continue;await dl(x.downloads[0],path.join(dir,x.path));}
    for(const p of['overrides','client-overrides'])
      z.getEntries().filter(e=>e.entryName.startsWith(p+'/')&&!e.isDirectory).forEach(e=>{
        const t=path.join(dir,e.entryName.slice(p.length+1));fs.mkdirSync(path.dirname(t),{recursive:true});fs.writeFileSync(t,e.getData());});
    return;
  }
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
ipcMain.handle('login',async()=>{
  const {Auth}=require('msmc');
  const x=await new Auth('select_account').launch('electron');
  const t=await x.getMinecraft();account=t.mclc();
  return {name:t.profile.name};
});
ipcMain.handle('search',async(_,{q,type,mc,loader})=>{
  const f=[[`project_type:${type}`],[`versions:${mc}`]];
  if(type==='mod'||type==='modpack')f.push([`categories:${loader}`]);
  const r=await J(`${API}/search?query=${encodeURIComponent(q||'')}&facets=${encodeURIComponent(JSON.stringify(f))}&limit=24&index=${q?'relevance':'downloads'}`);
  return r.hits.map(h=>({id:h.project_id,title:h.title,desc:h.description,icon:h.icon_url,dl:h.downloads,author:h.author}));
});
ipcMain.handle('install',async(_,{id,type,mc,loader})=>{
  try{await install(id,type,mc,loader,inst(mc));return {ok:true}}catch(e){return {ok:false,err:e.message}}
});
ipcMain.handle('folder',(_,mc)=>{fs.mkdirSync(inst(mc),{recursive:true});shell.openPath(inst(mc));});
ipcMain.handle('win',(_,a)=>{if(a==='min')win.minimize();else win.close();});

ipcMain.handle('launch',async(e,s)=>{
  const send=(c,d)=>e.sender.send(c,d);
  try{
    if(s.mode==='premium'&&!account)throw new Error('e_login');
    await new Promise((ok,no)=>execFile(s.java||'java',['-version'],er=>er?no(new Error('e_java')):ok()));
    const dir=inst(s.version);fs.mkdirSync(dir,{recursive:true});
    let custom;
    if(s.loader==='fabric'){send('status','s_fabric');custom=await fabric(s.version);
      if(s.optimize)await optimize(s.version,dir,send);}
    const auth=s.mode==='premium'?account:await Authenticator.getAuth(s.username||'Player');
    const l=new Client();
    l.on('progress',p=>send('progress',{t:p.type,n:p.task,total:p.total}));
    l.on('package-extract',()=>send('status','s_files'));
    l.on('data',()=>send('status','s_running'));
    l.on('close',()=>send('closed'));
    send('status','s_starting');
    const p=await l.launch({
      authorization:auth,root:ROOT,javaPath:s.java||'java',
      version:{number:s.version,type:'release',...(custom?{custom}:{})},
      memory:{max:s.ram+'M',min:Math.min(1024,s.ram)+'M'},
      customArgs:s.optimize?FLAGS:[],
      overrides:{gameDirectory:dir,maxSockets:16}
    });
    if(!p)throw new Error('e_fail');
    return {ok:true};
  }catch(er){return {ok:false,err:er.message}}
});

app.whenReady().then(()=>{
  win=new BrowserWindow({width:1120,height:720,minWidth:900,minHeight:600,frame:false,backgroundColor:'#0a0a0c',
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true}});
  win.loadFile(path.join(__dirname,'index.html'));
});
app.on('window-all-closed',()=>app.quit());
