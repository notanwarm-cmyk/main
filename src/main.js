const {app,BrowserWindow,ipcMain,shell,net}=require('electron');
const path=require('path'),fs=require('fs'),os=require('os'),{execFile}=require('child_process');
const {Client,Authenticator}=require('minecraft-launcher-core');
const AdmZip=require('adm-zip');

const APPD=app.getPath('appData'),ROOT=path.join(APPD,'.llauncher'),CFG=path.join(ROOT,'settings.json'),AUTH=path.join(ROOT,'auth.json'),MC=path.join(APPD,'.minecraft');
// If the user already has Minecraft installed, reuse its versions/libraries/assets (no re-download)
const GAME=fs.existsSync(path.join(MC,'versions'))||fs.existsSync(path.join(MC,'libraries'))?MC:ROOT;
const API='https://api.modrinth.com/v2',UA={'User-Agent':'LLauncher/1.0'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
// Uses Chromium's network stack (system proxy, DNS, certificates) + retries; fixes "fetch failed"
async function F(u,{tries=3,timeout=30000}={}){
  let last;
  for(let i=0;i<tries;i++){
    const ac=new AbortController(),to=setTimeout(()=>ac.abort(),timeout);
    try{const r=await net.fetch(u,{headers:UA,signal:ac.signal});clearTimeout(to);
      if(r.status>=500&&i<tries-1){last=new Error('HTTP '+r.status);await sleep(700*(i+1));continue}return r}
    catch(e){clearTimeout(to);last=e;await sleep(700*(i+1))}
  }
  let h=u;try{h=new URL(u).host}catch{}
  throw new Error('e_net:'+h+' ('+String((last&&last.message)||'?').replace(/:/g,' ')+')');
}
const host=u=>{try{return new URL(u).host}catch{return u}};
const J=async u=>{const r=await F(u,{timeout:20000});if(!r.ok)throw new Error('HTTP '+r.status+' '+host(u));return r.json()};
const dl=async(u,f)=>{const r=await F(u,{timeout:180000});if(!r.ok)throw new Error('HTTP '+r.status+' '+host(u));
  fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(await r.arrayBuffer()));};
const pool=async(a,n,fn)=>{let i=0;await Promise.all(Array.from({length:Math.min(n,a.length)},async()=>{while(i<a.length){const x=a[i++];await fn(x)}}))};
const ram=Math.max(2048,Math.min(6144,Math.floor(os.totalmem()/1048576/2/512)*512));
const DEF={username:'Player',mode:'cracked',ram,java:'',lang:'ar',registry:'',style:'classic',accent:'#ffffff',setup:false,sound:true,vol:.5};
const load=()=>{try{return {...DEF,...JSON.parse(fs.readFileSync(CFG))}}catch{return {...DEF}}};
const save=s=>{fs.mkdirSync(ROOT,{recursive:true});fs.writeFileSync(CFG,JSON.stringify(s,null,1));};
let account=null,accName='',win;
const INS=path.join(ROOT,'instances.json'),procs=new Map(),killed=new Set();
const insts=()=>{try{return JSON.parse(fs.readFileSync(INS))}catch{return []}};
const saveI=a=>{fs.mkdirSync(ROOT,{recursive:true});fs.writeFileSync(INS,JSON.stringify(a,null,1))};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const dirOf=id=>{const it=insts().find(x=>x.id===id);return it&&it.useMc?MC:path.join(ROOT,'instances',id)};

// ---------- base game files (cached, no network when already present) ----------
const vc={};
async function vjson(mc){
  if(vc[mc])return vc[mc];
  const f=path.join(GAME,'versions',mc,mc+'.json');
  if(fs.existsSync(f)){try{return vc[mc]=JSON.parse(fs.readFileSync(f))}catch{}}
  const m=await J('https://launchermeta.mojang.com/mc/game/version_manifest_v2.json');
  const e=m.versions.find(v=>v.id===mc);if(!e)throw new Error('e_fail');
  const j=await J(e.url);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(j));return vc[mc]=j;
}
async function base(mc,custom){
  const j=await vjson(mc),jar=path.join(GAME,'versions',mc,mc+'.jar'),c=j.downloads&&j.downloads.client;
  if(c&&(!fs.existsSync(jar)||fs.statSync(jar).size!==c.size))await dl(c.url,jar);
  // Fabric fix: the launcher looks for the jar inside the fabric profile folder
  if(custom){const cj=path.join(GAME,'versions',custom,custom+'.jar');if(!fs.existsSync(cj))fs.copyFileSync(jar,cj);}
}
const FM=['https://meta.fabricmc.net','https://bmclapi2.bangbang93.com/fabric-meta'];
const fm=async p=>{let e;for(const b of FM){try{return await J(b+p)}catch(x){e=x}}throw e};
const vn=n=>n.split('-')[2].split('.').map(Number);
const cmp=(a,b)=>{const A=vn(a),B=vn(b);for(let i=0;i<3;i++)if((A[i]||0)!==(B[i]||0))return(A[i]||0)-(B[i]||0);return 0};
async function fabric(mc){
  const vd=path.join(GAME,'versions');
  try{const ex=fs.readdirSync(vd).filter(n=>{if(!(n.startsWith('fabric-loader-')&&n.endsWith('-'+mc)))return false;
      try{JSON.parse(fs.readFileSync(path.join(vd,n,n+'.json')));return true}catch{return false}}).sort(cmp).pop();if(ex)return ex}catch{}
  const l=await fm('/v2/versions/loader/'+mc);
  if(!l.length)throw new Error('e_nofabric');
  const lv=(l.find(x=>x.loader.stable)||l[0]).loader.version,id=`fabric-loader-${lv}-${mc}`;
  const prof=await fm(`/v2/versions/loader/${mc}/${lv}/profile/json`);
  const f=path.join(vd,id,id+'.json');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(prof));
  return id;
}
// Pre-download Fabric libraries ourselves (retries + mirror) so the game launch never depends on them
async function fabricLibs(id){
  const j=JSON.parse(fs.readFileSync(path.join(GAME,'versions',id,id+'.json')));
  const libs=(j.libraries||[]).filter(l=>l.url&&l.name&&!l.downloads);
  await pool(libs,6,async l=>{
    const [g,a,v]=l.name.split(':'),rel=`${g.replace(/\./g,'/')}/${a}/${v}/${a}-${v}.jar`,f=path.join(GAME,'libraries',rel);
    if(fs.existsSync(f)&&fs.statSync(f).size>0)return;
    let err;for(const b of [l.url,'https://bmclapi2.bangbang93.com/maven/']){try{await dl(b.replace(/\/?$/,'/')+rel,f);return}catch(e){err=e}}
    throw err;});
}

// ---------- Java (auto-detect / auto-download, no manual install) ----------
const findJ=d=>{try{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);
  if(e.isDirectory()){const r=findJ(p);if(r)return r}else if(e.name==='javaw.exe'&&path.basename(path.dirname(p))==='bin')return p}}catch{}return null};
const sysJava=()=>new Promise(r=>execFile('java',['-version'],(e,o,se)=>{const m=/version "(\d+)(?:\.(\d+))?/.exec(se||'');r(e||!m?0:(m[1]==='1'?+m[2]:+m[1]))}));
async function javaFor(s,mc,send){
  if(s.java)return s.java;
  if(process.platform!=='win32')return 'java';
  const jv=(await vjson(mc)).javaVersion||{component:'jre-legacy',majorVersion:8},maj=jv.majorVersion;
  const a=findJ(path.join(MC,'runtime',jv.component))||findJ(path.join(ROOT,'runtime','java'+maj));
  if(a)return a;
  if(await sysJava()>=maj)return 'java';
  send('status','s_java');
  const tmp=path.join(os.tmpdir(),`llj${maj}.zip`);
  await dl(`https://api.adoptium.net/v3/binary/latest/${maj}/ga/windows/x64/jre/hotspot/normal/eclipse`,tmp);
  const out=path.join(ROOT,'runtime','java'+maj);fs.mkdirSync(out,{recursive:true});new AdmZip(tmp).extractAllTo(out,true);
  const b=findJ(out);if(!b)throw new Error('e_java');return b;
}

// ---------- Modrinth install ----------
async function packInstall(f,dir){
  const tmp=path.join(os.tmpdir(),f.filename);await dl(f.url,tmp);
  const z=new AdmZip(tmp),idx=JSON.parse(z.readAsText('modrinth.index.json'));
  await pool(idx.files.filter(x=>!(x.env&&x.env.client==='unsupported')),5,x=>dl(x.downloads[0],path.join(dir,x.path)));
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
  // prefer stable releases over beta/alpha (a common cause of Fabric crashes)
  const v=vs.find(x=>x.version_type==='release')||vs.find(x=>x.version_type==='beta')||vs[0],f=v.files.find(x=>x.primary)||v.files[0];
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
// L Launcher player-icon mod (built separately, placed in <.llauncher>/mod/llauncher-mod-<mcversion>.jar)
function placeMod(mc,dir){
  const md=path.join(ROOT,'mod'),mods=path.join(dir,'mods');
  try{for(const f of fs.readdirSync(mods))if(/^llauncher-mod-.*\.jar$/.test(f))fs.rmSync(path.join(mods,f))}catch{}
  try{const f=fs.readdirSync(md).find(n=>/^llauncher-mod-.*\.jar$/.test(n)&&n.endsWith('-'+mc+'.jar'));
    if(f){fs.mkdirSync(mods,{recursive:true});fs.copyFileSync(path.join(md,f),path.join(mods,f));return true}}catch{}
  return false;
}
const FLAGS=['-XX:+UseG1GC','-XX:+ParallelRefProcEnabled','-XX:MaxGCPauseMillis=200','-XX:+UnlockExperimentalVMOptions',
 '-XX:+DisableExplicitGC','-XX:G1NewSizePercent=30','-XX:G1MaxNewSizePercent=40','-XX:G1HeapRegionSize=8M',
 '-XX:G1ReservePercent=20','-XX:G1HeapWastePercent=5','-XX:G1MixedGCCountTarget=4','-XX:InitiatingHeapOccupancyPercent=15',
 '-XX:G1MixedGCLiveThresholdPercent=90','-XX:SurvivorRatio=32','-XX:+PerfDisableSharedMem','-XX:MaxTenuringThreshold=1','-Xshare:auto'];

// ---------- IPC ----------
ipcMain.handle('cfg:get',()=>load());
ipcMain.handle('cfg:set',(_,s)=>{save(s);return true});
ipcMain.handle('env',()=>({existing:GAME===MC}));
ipcMain.handle('installed',()=>{try{return fs.readdirSync(path.join(GAME,'versions')).filter(n=>/^\d+\.\d+(\.\d+)?$/.test(n)&&fs.existsSync(path.join(GAME,'versions',n,n+'.jar')))}catch{return[]}});
ipcMain.handle('netcheck',async()=>Promise.all(['https://launchermeta.mojang.com/','https://meta.fabricmc.net/','https://maven.fabricmc.net/','https://api.modrinth.com/','https://cdn.modrinth.com/'].map(async u=>{
  const t=Date.now();try{await F(u,{tries:1,timeout:8000});return {host:host(u),ok:true,ms:Date.now()-t}}catch(e){return {host:host(u),ok:false,err:e.message}}})));
ipcMain.handle('versions',async()=>{
  let m;try{m=await J('https://launchermeta.mojang.com/mc/game/version_manifest_v2.json')}catch{m=await J('https://bmclapi2.bangbang93.com/mc/game/version_manifest_v2.json')}
  return m.versions.filter(v=>v.type==='release').map(v=>v.id);
});
ipcMain.handle('news',async()=>{try{const j=await J('https://launchercontent.mojang.com/v2/javaPatchNotes.json');const e=j.entries[0];return e.title||e.version}catch{return null}});
const {Auth}=require('msmc');
ipcMain.handle('login',async()=>{
  const x=await new Auth('select_account').launch('electron');
  const t=await x.getMinecraft();account=t.mclc();accName=t.profile.name;
  fs.mkdirSync(ROOT,{recursive:true});fs.writeFileSync(AUTH,JSON.stringify({t:x.save()}));
  return {name:t.profile.name,id:t.profile.id};
});
ipcMain.handle('auth:restore',async()=>{
  try{const {t}=JSON.parse(fs.readFileSync(AUTH));const x=await new Auth('select_account').refresh(t),m=await x.getMinecraft();
    account=m.mclc();accName=m.profile.name;fs.writeFileSync(AUTH,JSON.stringify({t:x.save()}));return {name:m.profile.name,id:m.profile.id};}
  catch{return null}
});
ipcMain.handle('search',async(_,{q,type,mc,loader,page=0})=>{
  const f=[[`project_type:${type}`]];
  if(mc)f.push([`versions:${mc}`]);
  if(type==='mod'||type==='modpack')f.push([`categories:${loader||'fabric'}`]);
  const r=await J(`${API}/search?query=${encodeURIComponent(q||'')}&facets=${encodeURIComponent(JSON.stringify(f))}&limit=24&offset=${page*24}&index=${q?'relevance':'downloads'}`);
  return {total:r.total_hits,hits:r.hits.map(h=>({id:h.project_id,title:h.title,desc:h.description,icon:h.icon_url,dl:h.downloads,author:h.author}))};
});
ipcMain.handle('install',async(_,{id,iid,type})=>{
  try{const it=insts().find(x=>x.id===iid);await install(id,type,it.version,it.loader,dirOf(iid));return {ok:true}}catch(e){return {ok:false,err:e.message}}
});
ipcMain.handle('pack',async(_,{pid,title,icon})=>{
  try{
    const vs=await J(`${API}/project/${pid}/version?loaders=${encodeURIComponent('["fabric"]')}`);
    if(!vs.length)throw new Error('e_nopack');
    const f=vs[0].files.find(x=>x.primary)||vs[0].files[0],id=uid();
    const idx=await packInstall(f,path.join(ROOT,'instances',id));
    const a=insts();a.push({id,name:title,version:idx.dependencies.minecraft,loader:'fabric',ram:Math.max(load().ram,3072),optimize:false,icon,played:0,last:0});saveI(a);
    return {ok:true};
  }catch(e){return {ok:false,err:e.message}}
});
ipcMain.handle('inst:list',()=>insts());
ipcMain.handle('inst:save',(_,it)=>{const a=insts();const i=a.findIndex(x=>x.id===it.id);
  if(i<0)a.push({played:0,last:0,...it,id:uid()});else a[i]={...a[i],...it};saveI(a);return a;});
ipcMain.handle('inst:del',(_,id)=>{const d=dirOf(id);saveI(insts().filter(x=>x.id!==id));if(d!==MC)fs.rmSync(d,{recursive:true,force:true});return insts()});
ipcMain.handle('inst:copy',(_,id)=>{const a=insts(),it=a.find(x=>x.id===id),n=uid();
  if(!it.useMc&&fs.existsSync(dirOf(id)))fs.cpSync(dirOf(id),path.join(ROOT,'instances',n),{recursive:true});
  a.push({...it,id:n,useMc:false,name:it.name+' (copy)',played:0,last:0});saveI(a);return a;});
ipcMain.handle('inst:export',(_,id)=>{const it=insts().find(x=>x.id===id);fs.mkdirSync(dirOf(id),{recursive:true});
  const z=new AdmZip();z.addLocalFolder(dirOf(id));const out=path.join(app.getPath('desktop'),it.name.replace(/[\\/:*?"<>|]/g,'_')+'.zip');
  z.writeZip(out);shell.showItemInFolder(out);return out;});
ipcMain.handle('inst:short',(_,id)=>{const it=insts().find(x=>x.id===id);
  const args=(app.isPackaged?'':`"${app.getAppPath()}" `)+`--instance=${id}`;
  return shell.writeShortcutLink(path.join(app.getPath('desktop'),it.name.replace(/[\\/:*?"<>|]/g,'_')+'.lnk'),
    {target:process.env.PORTABLE_EXECUTABLE_FILE||process.execPath,args,description:'L Launcher - '+it.name});});
ipcMain.handle('files',(_,{id,type})=>{try{return fs.readdirSync(path.join(dirOf(id),SUB[type])).filter(f=>!f.startsWith('.'))}catch{return[]}});
ipcMain.handle('rmfile',(_,{id,type,name})=>{fs.rmSync(path.join(dirOf(id),SUB[type],path.basename(name)),{force:true});return true});
ipcMain.handle('folder',(_,id)=>{const d=id?dirOf(id):ROOT;fs.mkdirSync(d,{recursive:true});shell.openPath(d);});
ipcMain.handle('open',(_,u)=>{if(/^https:\/\//.test(u))shell.openExternal(u)});
ipcMain.handle('kill',(_,id)=>{const p=procs.get(id);if(p){killed.add(id);p.kill()}return !!p});
ipcMain.handle('win',(_,a)=>{if(a==='min')win.minimize();else win.close();});

ipcMain.handle('launch',async(e,{id,safe})=>{
  const send=(c,d)=>e.sender.send(c,d),tail=[];
  try{
    const s=load(),it=insts().find(x=>x.id===id);if(!it)throw new Error('e_fail');
    if(s.mode==='premium'&&!account)throw new Error('e_login');
    const dir=dirOf(id);fs.mkdirSync(dir,{recursive:true});
    const jp=await javaFor(s,it.version,send);
    let custom;
    if(it.loader==='fabric'){send('status','s_fabric');custom=await fabric(it.version);await fabricLibs(custom);}
    send('status','s_base');await base(it.version,custom);
    const jvm=[...(it.optimize&&!safe?FLAGS:[]),'-Dminecraft.launcher.brand=L-Launcher'];
    if(it.loader==='fabric'){
      if(it.optimize&&!safe)await optimize(it.version,dir,send);
      const has=placeMod(it.version,dir);
      if(has&&s.registry&&!safe)jvm.push('-Dllauncher.api='+s.registry,'-Dllauncher.user='+(s.mode==='premium'?accName:s.username||'Player'));
    }
    const auth=s.mode==='premium'?account:await Authenticator.getAuth(s.username||'Player');
    const l=new Client(),start=Date.now();let ran=false;
    const keep=x=>{tail.push(String(x));if(tail.length>90)tail.shift()};
    l.on('progress',p=>send('progress',{t:p.type,n:p.task,total:p.total}));
    l.on('package-extract',()=>send('status','s_files'));
    l.on('debug',keep);
    l.on('data',x=>{keep(x);if(!ran){ran=true;send('running',id)}});
    l.on('close',code=>{procs.delete(id);const k=killed.delete(id),a=insts(),i=a.find(x=>x.id===id);
      if(i){i.played=(i.played||0)+Date.now()-start;i.last=Date.now();saveI(a)}
      send('closed',{id,code:k?0:code,tail:tail.join('\n').slice(-6000)})});
    send('status','s_starting');
    const p=await l.launch({
      authorization:auth,root:GAME,javaPath:jp,
      version:{number:it.version,type:'release',...(custom?{custom}:{})},
      memory:{max:it.ram+'M',min:Math.min(1024,it.ram)+'M'},
      customArgs:jvm,
      overrides:{gameDirectory:dir,maxSockets:16}
    });
    if(!p)throw new Error('e_fail');
    procs.set(id,p);return {ok:true};
  }catch(er){return {ok:false,err:er.message,tail:tail.join('\n').slice(-5000)}}
});

app.whenReady().then(()=>{
  win=new BrowserWindow({width:1180,height:740,minWidth:960,minHeight:620,frame:false,backgroundColor:'#09090b',
    icon:path.join(__dirname,'..','build','icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,autoplayPolicy:'no-user-gesture-required'}});
  win.loadFile(path.join(__dirname,'index.html'));
  const a=process.argv.find(x=>x.startsWith('--instance='));
  if(a)win.webContents.on('did-finish-load',()=>setTimeout(()=>win.webContents.send('autolaunch',a.split('=')[1]),1500));
});
app.on('window-all-closed',()=>app.quit());
