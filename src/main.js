const {app,BrowserWindow,ipcMain,shell,net,Menu,nativeTheme}=require('electron');
const path=require('path'),fs=require('fs'),os=require('os'),{execFile}=require('child_process');
const {Client,Authenticator}=require('minecraft-launcher-core');
const AdmZip=require('adm-zip'),crypto=require('crypto'),{pathToFileURL}=require('url');

const APPD=app.getPath('appData'),ROOT=path.join(APPD,'.llauncher'),CFG=path.join(ROOT,'settings.json'),AUTH=path.join(ROOT,'auth.json'),MC=path.join(APPD,'.minecraft');
// If the user already has Minecraft installed, reuse its versions/libraries/assets (no re-download)
const GAME=fs.existsSync(path.join(MC,'versions'))||fs.existsSync(path.join(MC,'libraries'))?MC:ROOT;
const CDIR=path.join(ROOT,'cache'),hash=x=>crypto.createHash('sha1').update(String(x)).digest('hex').slice(0,16);
const API='https://api.modrinth.com/v2',UA={'User-Agent':'LLauncher/1.0'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const host=u=>{try{return new URL(u).host}catch{return u}};
const https=require('https'),http=require('http');
const UAS='LLauncher/1.1';
// ---------- network layer (works on Windows 7 + old PCs) ----------
// Backend 1: Chromium net (system proxy/PAC). Backend 2: Node https with its OWN CA list
// -> still works on Windows 7 without updated root certificates. Whichever worked last is tried first.
const agS=new https.Agent({keepAlive:true,maxSockets:8}),agP=new http.Agent({keepAlive:true,maxSockets:8});
let pref=0;
function viaNet(u,o){return new Promise((res,rej)=>{
  let done=false,tm,rq,out;
  const fin=(e,v)=>{if(done)return;done=true;clearTimeout(tm);if(e){try{rq&&rq.abort()}catch{}try{out&&out.destroy()}catch{}rej(e)}else res(v)};
  const arm=()=>{clearTimeout(tm);tm=setTimeout(()=>fin(new Error('timeout')),o.timeout)};
  try{rq=net.request({url:u,redirect:'follow'})}catch(e){return rej(e)}
  rq.setHeader('User-Agent',UAS);arm();
  rq.on('error',e=>fin(e));
  rq.on('response',r=>{
    const status=r.statusCode;
    if(o.headersOnly||status>=400){fin(null,{status,body:Buffer.alloc(0)});try{rq.abort()}catch{}return}
    arm();
    if(o.file){out=fs.createWriteStream(o.file);out.on('error',fin);out.on('finish',()=>fin(null,{status}));
      r.on('data',c=>{arm();o.onBytes&&o.onBytes(c.length);if(o.ctl&&o.ctl.cancelled)fin(new Error('e_cancel'))});
      r.on('error',fin);r.on('aborted',()=>fin(new Error('aborted')));r.pipe(out)}
    else{const ch=[];r.on('data',c=>{arm();ch.push(c)});r.on('end',()=>fin(null,{status,body:Buffer.concat(ch)}));r.on('error',fin);r.on('aborted',()=>fin(new Error('aborted')))}
  });
  rq.end();
})}
function viaNode(u,o,hops=0){return new Promise((res,rej)=>{
  let done=false,tm,rq,out;
  const fin=(e,v)=>{if(done)return;done=true;clearTimeout(tm);if(e){try{rq&&rq.destroy()}catch{}try{out&&out.destroy()}catch{}rej(e)}else res(v)};
  const arm=()=>{clearTimeout(tm);tm=setTimeout(()=>fin(new Error('timeout')),o.timeout)};
  const sec=u.startsWith('https:');arm();
  try{rq=(sec?https:http).get(u,{headers:{'User-Agent':UAS,'Accept-Encoding':'identity'},agent:sec?agS:agP},r=>{
    const status=r.statusCode;
    if([301,302,303,307,308].includes(status)&&r.headers.location){r.resume();if(hops>6)return fin(new Error('too many redirects'));
      done=true;clearTimeout(tm);return viaNode(new URL(r.headers.location,u).href,o,hops+1).then(res,rej)}
    if(o.headersOnly||status>=400){r.resume();return fin(null,{status,body:Buffer.alloc(0)})}
    arm();
    if(o.file){out=fs.createWriteStream(o.file);out.on('error',fin);out.on('finish',()=>fin(null,{status}));
      r.on('data',c=>{arm();o.onBytes&&o.onBytes(c.length);if(o.ctl&&o.ctl.cancelled)fin(new Error('e_cancel'))});
      r.on('error',fin);r.on('aborted',()=>fin(new Error('aborted')));r.pipe(out)}
    else{const ch=[];r.on('data',c=>{arm();ch.push(c)});r.on('end',()=>fin(null,{status,body:Buffer.concat(ch)}));r.on('error',fin);r.on('aborted',()=>fin(new Error('aborted')))}
  });rq.on('error',fin)}catch(e){fin(e)}
})}
const BE=[viaNet,viaNode];
async function one(u,o){let last;
  for(let k=0;k<2;k++){const b=(pref+k)%2;
    if(o.ctl&&o.ctl.cancelled)throw new Error('e_cancel');
    try{const r=await BE[b](u,o);pref=b;return r}catch(e){last=e;if(e&&e.message==='e_cancel')throw e}}
  throw last;
}
// BMCLAPI mirrors (used automatically when the official host is blocked/slow; every file is hash-checked)
const MIR=[['https://resources.download.minecraft.net/','https://bmclapi2.bangbang93.com/assets/'],['https://libraries.minecraft.net/','https://bmclapi2.bangbang93.com/maven/'],
 ['https://piston-data.mojang.com/','https://bmclapi2.bangbang93.com/'],['https://piston-meta.mojang.com/','https://bmclapi2.bangbang93.com/'],
 ['https://launcher.mojang.com/','https://bmclapi2.bangbang93.com/'],['https://launchermeta.mojang.com/','https://bmclapi2.bangbang93.com/'],
 ['https://maven.fabricmc.net/','https://bmclapi2.bangbang93.com/maven/'],['https://meta.fabricmc.net/','https://bmclapi2.bangbang93.com/fabric-meta/']];
const alts=u=>{const o=[u];for(const[a,b]of MIR)if(u.startsWith(a)){o.push(b+u.slice(a.length));break}return o};
const errMsg=e=>String((e&&e.message)||'?').replace(/:/g,' ');
// generic request with retries + mirrors. Returns {status, body}
async function req(urls,{tries=3,timeout=20000,mirrors=true,headersOnly=false,ctl}={}){
  const L=[].concat(urls).flatMap(u=>mirrors?alts(u):[u]);let last;
  for(let i=0;i<tries;i++){
    for(const u of L){
      try{const r=await one(u,{timeout,headersOnly,ctl});if(r.status>=500){last=new Error('HTTP '+r.status);continue}return r}
      catch(e){last=e;if(e&&e.message==='e_cancel')throw e}
    }
    if(i<tries-1)await sleep(600*(i+1));
  }
  throw new Error('e_net:'+host(L[0])+' ('+errMsg(last)+')');
}
const J=async(u,tries=3)=>{const r=await req(u,{timeout:20000,tries});if(r.status>=400)throw new Error('HTTP '+r.status+' '+host(u));
  try{return JSON.parse(r.body.toString('utf8'))}catch{throw new Error('e_net:'+host(u)+' (bad JSON)')}};
const sha1f=f=>new Promise((res,rej)=>{const h=crypto.createHash('sha1');fs.createReadStream(f).on('data',c=>h.update(c)).on('end',()=>res(h.digest('hex'))).on('error',rej)});
// download to disk: streamed (no RAM spike), written as .part then renamed (no truncated files), size + SHA1 verified, retries + mirrors
async function dl(urls,f,{sha1,size,ctl,onBytes,tries=4}={}){
  const L=[].concat(urls).flatMap(alts);let last;const tmp=f+'.part';
  fs.mkdirSync(path.dirname(f),{recursive:true});
  for(let i=0;i<tries;i++){
    for(const u of L){
      if(ctl&&ctl.cancelled)throw new Error('e_cancel');
      try{
        const r=await one(u,{timeout:25000,file:tmp,ctl,onBytes});
        if(r.status>=400)throw new Error('HTTP '+r.status);
        const sz=fs.statSync(tmp).size;
        if(size&&sz!==size)throw new Error('size '+sz+'/'+size);
        if(!size&&sz===0)throw new Error('empty file');
        if(sha1&&await sha1f(tmp)!==sha1)throw new Error('sha1 mismatch');
        try{fs.rmSync(f,{force:true})}catch{}fs.renameSync(tmp,f);return;
      }catch(e){last=e;try{fs.rmSync(tmp,{force:true})}catch{}if(e&&e.message==='e_cancel')throw e}
    }
    if(i<tries-1)await sleep(700*(i+1));
  }
  throw new Error('e_net:'+host(L[0])+' ('+errMsg(last)+')');
}
// cache modpack/mod icons on disk so they still show with no internet
function iconUrl(u){if(!u||u.startsWith('file:'))return u;let ext='.png';try{ext=path.extname(new URL(u).pathname)||'.png'}catch{}
  const f=path.join(CDIR,'icons',hash(u)+ext);if(fs.existsSync(f)&&fs.statSync(f).size>0)return pathToFileURL(f).href;
  if(net.isOnline())dl([u],f,{tries:1}).catch(()=>{});return u}
const pool=async(a,n,fn)=>{let i=0;await Promise.all(Array.from({length:Math.min(n,a.length)},async()=>{while(i<a.length){const x=a[i++];await fn(x)}}))};
const TOT=Math.floor(os.totalmem()/1048576),IS32=process.arch==='ia32',BUILD=parseInt(String(os.release()).split('.')[2],10)||0;
const WIN7=process.platform==='win32'&&parseFloat(os.release())<6.3;               // Windows 7 / 8 (NT 6.1 / 6.2)
const LOW=TOT<=4608||WIN7;                                                          // weak PC -> lite mode by default
const maxRam=Math.min(IS32?1536:1e9,Math.max(512,Math.floor(TOT*.75/256)*256));                             // never ask Java for more than 75% of physical RAM
const ram=Math.max(1024,Math.min(IS32?1024:4096,Math.round(TOT*.4/512)*512));
const DEF={username:'Player',mode:'cracked',ram,java:'',lang:'ar',registry:'',style:'classic',accent:'#2a82da',setup:false,stars:false,drops:!LOW,lite:LOW};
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

// ---------- the downloader: client jar + libraries + natives + asset index + every asset ----------
// Everything is downloaded by us (streamed, retried, mirrored, hash-checked) BEFORE the game starts,
// so minecraft-launcher-core finds all files in place and never has to download anything itself.
const ctls=new Map();                                        // instance id -> {cancelled}
const rulesOk=rs=>{if(!rs||!rs.length)return true;let ok=false;
  for(const r of rs){const o=r.os;let m=!r.features&&(!o||((!o.name||o.name==='windows')&&(!o.arch||(o.arch==='x86')===IS32)));if(m)ok=r.action==='allow'}return ok};
function libJobs(j,out){
  for(const l of j.libraries||[]){
    if(!rulesOk(l.rules))continue;
    const d=l.downloads;
    if(d){
      if(d.artifact&&d.artifact.url)out.set(d.artifact.path,{urls:[d.artifact.url],file:path.join(GAME,'libraries',d.artifact.path),sha1:d.artifact.sha1,size:d.artifact.size});
      const nk=l.natives&&l.natives.windows&&l.natives.windows.replace('${arch}',IS32?'32':'64'),c=nk&&d.classifiers&&d.classifiers[nk];
      if(c&&c.url)out.set(c.path,{urls:[c.url],file:path.join(GAME,'libraries',c.path),sha1:c.sha1,size:c.size});
    }else if(l.name&&l.url){                                 // maven style (Fabric): group:artifact:version
      const [g,a,v]=l.name.split(':'),rel=`${g.replace(/\./g,'/')}/${a}/${v}/${a}-${v}.jar`,b=l.url.replace(/\/?$/,'/');
      out.set(rel,{urls:[b+rel,'https://bmclapi2.bangbang93.com/maven/'+rel],file:path.join(GAME,'libraries',rel),sha1:l.sha1,size:l.size});
    }
  }
}
const have=async(x,deep)=>{try{const st=fs.statSync(x.file);if(!st.isFile())return false;if(x.size?st.size!==x.size:st.size===0)return false;
  if(deep&&x.sha1&&await sha1f(x.file)!==x.sha1)return false;return true}catch{return false}};
// downloads every job that is missing/corrupt. returns how many files had to be fetched
async function fetchAll(jobs,n,ctl,prog,key,deep){
  let done=0;const miss=[];
  await pool(jobs,16,async x=>{if(!(await have(x,deep)))miss.push(x)});
  const total=miss.length;if(!total)return 0;
  await pool(miss,n,async x=>{await dl(x.urls,x.file,{sha1:x.sha1,size:x.size,ctl});prog(key,++done,total)});
  return total;
}
const throttle=(f,ms=120)=>{let l=0;return(k,n,t,mb)=>{const now=Date.now();if(now-l>ms||n===t){l=now;f(k,n,t,mb)}}};
async function prepare(it,send,ctl,deep=false){
  const mc=it.version,prog=throttle((k,n,t,mb)=>send('gdl',{k,n,t,mb}));
  const j=await vjson(mc),parts=[j];let custom;
  if(it.loader==='fabric'){send('status','s_fabric');custom=await fabric(mc);parts.push(JSON.parse(fs.readFileSync(path.join(GAME,'versions',custom,custom+'.json'))))}
  // 1) client jar
  const jar=path.join(GAME,'versions',mc,mc+'.jar'),c=j.downloads&&j.downloads.client;
  if(c&&!(await have({file:jar,size:c.size,sha1:c.sha1},deep))){
    let got=0;await dl([c.url],jar,{sha1:c.sha1,size:c.size,ctl,onBytes:b=>{got+=b;prog('g_jar',got,c.size,1)}});prog('g_jar',c.size,c.size,1)}
  if(custom){const cj=path.join(GAME,'versions',custom,custom+'.jar');if(!fs.existsSync(cj))fs.copyFileSync(jar,cj)}   // Fabric: launcher looks for the jar in the profile folder
  // 2) libraries (+ natives)
  const L=new Map();parts.forEach(p=>libJobs(p,L));
  await fetchAll([...L.values()],8,ctl,prog,'g_libs',deep);
  // 3) logging config
  const lg=j.logging&&j.logging.client&&j.logging.client.file;
  if(lg&&lg.url)await fetchAll([{urls:[lg.url],file:path.join(GAME,'assets','log_configs',lg.id),sha1:lg.sha1,size:lg.size}],1,ctl,prog,'g_libs',deep);
  // 4) asset index + all asset objects (sounds, languages...)
  const ai=j.assetIndex;
  if(ai&&ai.url){
    const idxf=path.join(GAME,'assets','indexes',ai.id+'.json');
    await fetchAll([{urls:[ai.url],file:idxf,sha1:ai.sha1,size:ai.size}],1,ctl,prog,'g_libs',deep);
    const idx=JSON.parse(fs.readFileSync(idxf)),objs=Object.values(idx.objects||{});
    const seen=new Set(),jobs=[];
    for(const o of objs){if(seen.has(o.hash))continue;seen.add(o.hash);const h=o.hash.slice(0,2);
      jobs.push({urls:['https://resources.download.minecraft.net/'+h+'/'+o.hash],file:path.join(GAME,'assets','objects',h,o.hash),sha1:o.hash,size:o.size})}
    await fetchAll(jobs,deep?8:10,ctl,prog,'g_assets',deep);
  }
  return custom;
}

// ---------- Java (auto-detect / auto-download, no manual install) ----------
const findJ=d=>{try{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);
  if(e.isDirectory()){const r=findJ(p);if(r)return r}else if(e.name==='javaw.exe'&&path.basename(path.dirname(p))==='bin')return p}}catch{}return null};
const sysJava=()=>new Promise(r=>execFile('java',['-version'],(e,o,se)=>{const m=/version "(\d+)(?:\.(\d+))?/.exec(se||'');r(e||!m?0:(m[1]==='1'?+m[2]:+m[1]))}));
async function javaFor(s,mc,send,ctl){
  if(s.java)return s.java;
  if(process.platform!=='win32')return 'java';
  const jv=(await vjson(mc)).javaVersion||{component:'jre-legacy',majorVersion:8},maj=jv.majorVersion;
  const a=findJ(path.join(MC,'runtime',jv.component))||findJ(path.join(ROOT,'runtime','java'+maj));
  if(a)return a;
  if(await sysJava()>=maj)return 'java';
  if(WIN7&&maj>=16)send('warn','w_win7java');        // Java 16+ is not supported by Microsoft/Adoptium on Windows 7/8
  send('status','s_java');
  const tmp=path.join(os.tmpdir(),`llj${maj}.zip`),out=path.join(ROOT,'runtime','java'+maj),tmpd=out+'.tmp';
  let got=0;const th=throttle((k,n)=>send('gdl',{k,n,t:0,mb:1}));
  await dl([`https://api.adoptium.net/v3/binary/latest/${maj}/ga/windows/${IS32?'x32':'x64'}/jre/hotspot/normal/eclipse`],tmp,{ctl,onBytes:b=>{got+=b;th('g_java',got,0)}});
  fs.rmSync(tmpd,{recursive:true,force:true});fs.mkdirSync(tmpd,{recursive:true});
  new AdmZip(tmp).extractAllTo(tmpd,true);
  if(!findJ(tmpd))throw new Error('e_java');
  fs.rmSync(out,{recursive:true,force:true});fs.renameSync(tmpd,out);try{fs.rmSync(tmp,{force:true})}catch{}   // folder only appears when extraction fully succeeded
  const b=findJ(out);if(!b)throw new Error('e_java');return b;
}

// ---------- Modrinth install ----------
async function packInstall(f,dir,prog){
  const tmp=path.join(os.tmpdir(),f.filename);await dl([f.url],tmp,{sha1:f.hashes&&f.hashes.sha1,size:f.size});
  const z=new AdmZip(tmp),idx=JSON.parse(z.readAsText('modrinth.index.json'));
  const list=idx.files.filter(x=>!(x.env&&x.env.client==='unsupported'));let n=0;
  await pool(list,5,async x=>{const o=path.join(dir,x.path);if(!(await have({file:o,size:x.fileSize,sha1:x.hashes&&x.hashes.sha1},false)))await dl(x.downloads,o,{sha1:x.hashes&&x.hashes.sha1,size:x.fileSize});prog&&prog(++n,list.length)});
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
  if(!(await have({file:out,size:f.size},false)))await dl([f.url],out,{sha1:f.hashes&&f.hashes.sha1,size:f.size});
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
  let ok=0;for(const p of OPT)await install(p,'mod',mc,'fabric',dir).then(()=>ok++).catch(()=>{});
  if(ok)fs.writeFileSync(mf,JSON.stringify({opt:mc}));
}
// L Launcher player-icon mod (built separately, placed in <.llauncher>/mod/llauncher-mod-<mcversion>.jar)
function placeMod(mc,dir){
  const md=path.join(ROOT,'mod'),mods=path.join(dir,'mods');
  try{for(const f of fs.readdirSync(mods))if(/^llauncher-mod-.*\.jar$/.test(f))fs.rmSync(path.join(mods,f))}catch{}
  try{const f=fs.readdirSync(md).find(n=>/^llauncher-mod-.*\.jar$/.test(n)&&n.endsWith('-'+mc+'.jar'));
    if(f){fs.mkdirSync(mods,{recursive:true});fs.copyFileSync(path.join(md,f),path.join(mods,f));return true}}catch{}
  return false;
}
// weak PCs: SerialGC = far less memory/CPU overhead than G1 on 1-2 cores and small heaps
const LITE_FLAGS=['-XX:+UseSerialGC','-XX:+DisableExplicitGC','-Xss1M','-XX:+PerfDisableSharedMem','-Xshare:auto'];
const FLAGS=['-XX:+UseG1GC','-XX:+ParallelRefProcEnabled','-XX:MaxGCPauseMillis=200','-XX:+UnlockExperimentalVMOptions',
 '-XX:+DisableExplicitGC','-XX:G1NewSizePercent=30','-XX:G1MaxNewSizePercent=40','-XX:G1HeapRegionSize=8M',
 '-XX:G1ReservePercent=20','-XX:G1HeapWastePercent=5','-XX:G1MixedGCCountTarget=4','-XX:InitiatingHeapOccupancyPercent=15',
 '-XX:G1MixedGCLiveThresholdPercent=90','-XX:SurvivorRatio=32','-XX:+PerfDisableSharedMem','-XX:MaxTenuringThreshold=1','-Xshare:auto'];

// ---------- IPC ----------
ipcMain.handle('cfg:get',()=>load());
ipcMain.handle('cfg:set',(_,s)=>{save(s);return true});
ipcMain.handle('sys',()=>({tot:TOT,win7:WIN7,low:LOW,ia32:IS32,maxRam}));
ipcMain.handle('env',()=>({existing:GAME===MC}));
ipcMain.handle('installed',()=>{try{return fs.readdirSync(path.join(GAME,'versions')).filter(n=>/^\d+\.\d+(\.\d+)?$/.test(n)&&fs.existsSync(path.join(GAME,'versions',n,n+'.jar')))}catch{return[]}});
ipcMain.handle('netcheck',async()=>Promise.all(['https://launchermeta.mojang.com/','https://resources.download.minecraft.net/','https://libraries.minecraft.net/','https://meta.fabricmc.net/','https://api.modrinth.com/','https://cdn.modrinth.com/','https://bmclapi2.bangbang93.com/'].map(async u=>{
  const t=Date.now(),res=await Promise.all(BE.map(async f=>{try{await f(u,{timeout:8000,headersOnly:true});return null}catch(e){return errMsg(e)}}));
  const ok=res.some(x=>x===null);return ok?{host:host(u),ok:true,ms:Date.now()-t,err:(res[0]?'(Chromium ✗)':'')+(res[1]?'(Node ✗)':'')}:{host:host(u),ok:false,err:res[0]}})));
ipcMain.handle('online',()=>net.isOnline());
ipcMain.handle('fonts',()=>{try{return fs.readdirSync(path.join(__dirname,'fonts')).filter(f=>/\.(ttf|otf|woff2?)$/i.test(f))}catch{return[]}});
ipcMain.handle('versions',async()=>{
  const cf=path.join(CDIR,'versions.json');
  try{if(!net.isOnline())throw 0;let m;try{m=await J('https://launchermeta.mojang.com/mc/game/version_manifest_v2.json',2)}catch{m=await J('https://bmclapi2.bangbang93.com/mc/game/version_manifest_v2.json',2)}
    const v=m.versions.filter(v=>v.type==='release').map(v=>v.id);fs.mkdirSync(CDIR,{recursive:true});fs.writeFileSync(cf,JSON.stringify(v));return v}
  catch{try{return JSON.parse(fs.readFileSync(cf))}catch{}throw new Error('e_net')}
});
ipcMain.handle('news',async()=>{try{if(!net.isOnline())return null;const j=await J('https://launchercontent.mojang.com/v2/javaPatchNotes.json');const e=j.entries[0];return e.title||e.version}catch{return null}});
const {Auth}=require('msmc');
const readProf=()=>{try{return JSON.parse(fs.readFileSync(AUTH))}catch{return null}};
const writeProf=o=>{fs.mkdirSync(ROOT,{recursive:true});fs.writeFileSync(AUTH,JSON.stringify(o))};
async function restoreAuth(){
  const p=readProf();if(!p||!p.t||!net.isOnline())return null;
  const x=await new Auth('select_account').refresh(p.t),m=await x.getMinecraft();
  account=m.mclc();accName=m.profile.name;writeProf({t:x.save(),name:m.profile.name,id:m.profile.id});
  return {name:m.profile.name,id:m.profile.id};
}
ipcMain.handle('login',async()=>{
  const x=await new Auth('select_account').launch('electron');
  const t=await x.getMinecraft();account=t.mclc();accName=t.profile.name;
  writeProf({t:x.save(),name:t.profile.name,id:t.profile.id});
  return {name:t.profile.name,id:t.profile.id};
});
ipcMain.handle('auth:restore',async()=>{
  try{const r=await restoreAuth();if(r)return r}catch{}
  const p=readProf();return p&&p.name?{name:p.name,id:p.id,offline:true}:null;
});
ipcMain.handle('search',async(_,{q,type,mc,loader,page=0})=>{
  const f=[[`project_type:${type}`]];if(mc)f.push([`versions:${mc}`]);
  if(type==='mod'||type==='modpack')f.push([`categories:${loader||'fabric'}`]);
  const cf=path.join(CDIR,'s-'+hash(JSON.stringify([q,type,mc,loader,page]))+'.json');
  const map=o=>({...o,hits:o.hits.map(h=>({...h,icon:iconUrl(h.icon)}))});
  try{
    if(!net.isOnline())throw new Error('e_offline');
    const r=await J(`${API}/search?query=${encodeURIComponent(q||'')}&facets=${encodeURIComponent(JSON.stringify(f))}&limit=24&offset=${page*24}&index=${q?'relevance':'downloads'}`,2);
    const out={total:r.total_hits,hits:r.hits.map(h=>({id:h.project_id,title:h.title,desc:h.description,icon:h.icon_url,dl:h.downloads,author:h.author}))};
    fs.mkdirSync(CDIR,{recursive:true});fs.writeFileSync(cf,JSON.stringify(out));return map(out);
  }catch(e){
    if(fs.existsSync(cf)){try{return {...map(JSON.parse(fs.readFileSync(cf))),offline:true}}catch{}}
    throw e;
  }
});
ipcMain.handle('install',async(_,{id,iid,type})=>{
  try{const it=insts().find(x=>x.id===iid);await install(id,type,it.version,it.loader,dirOf(iid));return {ok:true}}catch(e){return {ok:false,err:e.message}}
});
const PL=encodeURIComponent('["fabric"]');
ipcMain.handle('pack:info',async(_,pid)=>{
  try{const [pj,vs]=await Promise.all([J(`${API}/project/${pid}`),J(`${API}/project/${pid}/version?loaders=${PL}`)]);
    return {ok:true,gallery:(pj.gallery||[]).slice(0,4).map(g=>g.url),
      versions:vs.slice(0,60).map(v=>{const f=v.files.find(x=>x.primary)||v.files[0];
        return {id:v.id,name:v.name,number:v.version_number,mc:(v.game_versions||[]).join(', '),type:v.version_type,size:f.size,url:f.url,filename:f.filename}})};
  }catch(e){return {ok:false,err:e.message}}
});
// real size: read the pack index (small file) and add up every file it will download + bundled overrides
ipcMain.handle('pack:size',async(_,{url,filename})=>{
  try{const f=path.join(os.tmpdir(),'llp-'+path.basename(filename));if(!fs.existsSync(f))await dl([url],f);
    const z=new AdmZip(f),idx=JSON.parse(z.readAsText('modrinth.index.json'));
    const over=z.getEntries().filter(e=>/^(client-)?overrides\//.test(e.entryName)&&!e.isDirectory).reduce((a,e)=>a+e.header.size,0);
    const fl=idx.files.filter(x=>!(x.env&&x.env.client==='unsupported'));
    return {ok:true,bytes:fl.reduce((a,x)=>a+(x.fileSize||0),0)+over,files:fl.length};
  }catch(e){return {ok:false,err:e.message}}
});
ipcMain.handle('pack',async(e,{pid,title,icon,vid})=>{
  try{
    const vs=await J(`${API}/project/${pid}/version?loaders=${PL}`);
    const v=vid?vs.find(x=>x.id===vid):(vs.find(x=>x.version_type==='release')||vs[0]);
    if(!v)throw new Error('e_nopack');
    const f=v.files.find(x=>x.primary)||v.files[0],id=uid();
    const idx=await packInstall(f,path.join(ROOT,'instances',id),(n,t)=>e.sender.send('packp',{n,t}));
    const a=insts();a.push({id,name:title,version:idx.dependencies.minecraft,loader:'fabric',ram:Math.min(Math.max(load().ram,3072),maxRam),optimize:false,icon,played:0,last:0});saveI(a);
    return {ok:true};
  }catch(er){return {ok:false,err:er.message}}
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
ipcMain.handle('kill',(_,id)=>{const p=procs.get(id),c=ctls.get(id);if(c)c.cancelled=true;if(p){killed.add(id);p.kill()}return !!p||!!c});
// Liquid Glass: real blur of whatever is behind the window (Windows 11 acrylic)
const MATERIAL=process.platform==='win32'&&BUILD>=22621&&typeof BrowserWindow.prototype.setBackgroundMaterial==='function';   // Win11 + new Electron only
ipcMain.handle('material',(_,on)=>{if(!MATERIAL||!win)return false;try{win.setBackgroundMaterial(on?'acrylic':'none');return !!on}catch{return false}});
ipcMain.handle('win',(_,a)=>{if(a==='min')win.minimize();else if(a==='max')win.isMaximized()?win.unmaximize():win.maximize();else win.close();});

// Download / verify / repair the game files of an instance (no launch). deep=true re-checks every file hash.
ipcMain.handle('game:dl',async(e,{id,deep})=>{
  const send=(c,d)=>{try{e.sender.send(c,d)}catch{}},ctl={cancelled:false};
  if(ctls.has(id))return {ok:false,err:'e_busy'};
  ctls.set(id,ctl);
  try{
    const it=insts().find(x=>x.id===id);if(!it)throw new Error('e_fail');
    send('status','s_base');
    await javaFor(load(),it.version,send,ctl);
    await prepare(it,send,ctl,!!deep);
    return {ok:true};
  }catch(er){return {ok:false,err:er.message}}
  finally{ctls.delete(id)}
});

ipcMain.handle('launch',async(e,{id,safe})=>{
  const send=(c,d)=>{try{e.sender.send(c,d)}catch{}},tail=[],ctl={cancelled:false};
  if(ctls.has(id))return {ok:false,err:'e_busy'};
  ctls.set(id,ctl);
  try{
    const s=load(),it=insts().find(x=>x.id===id);if(!it)throw new Error('e_fail');
    const dir=dirOf(id);fs.mkdirSync(dir,{recursive:true});
    let auth;
    if(s.mode==='premium'){
      if(!account){try{await restoreAuth()}catch{}}
      const pr=readProf();
      if(account)auth=account;
      else if(pr&&pr.name){auth={access_token:'0',client_token:pr.id,uuid:pr.id,name:pr.name,user_properties:'{}',meta:{type:'msa',demo:false}};accName=pr.name}
      else throw new Error('e_login');
    }else auth=await Authenticator.getAuth(s.username||'Player');
    send('status','s_base');
    const jp=await javaFor(s,it.version,send,ctl);
    const custom=await prepare(it,send,ctl,false);          // downloads/repairs anything missing BEFORE starting (never half-downloaded)
    const jvm=[...(!safe&&(it.optimize||s.lite)?(s.lite||LOW?LITE_FLAGS:FLAGS):[]),'-Dminecraft.launcher.brand=L-Launcher'];
    const mem=Math.min(it.ram,maxRam);
    if(it.loader==='fabric'){
      if(it.optimize&&!safe)await optimize(it.version,dir,send);
      const has=placeMod(it.version,dir);
      if(has&&s.registry&&!safe)jvm.push('-Dllauncher.api='+s.registry,'-Dllauncher.user='+(s.mode==='premium'?accName:s.username||'Player'));
    }
    const l=new Client(),start=Date.now();let ran=false;
    const keep=x=>{tail.push(String(x));if(tail.length>90)tail.shift()};
    l.on('progress',p=>send('progress',{t:p.type,n:p.task,total:p.total}));
    l.on('download-status',d=>send('dls',{name:d.name,type:d.type}));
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
      memory:{max:mem+'M',min:Math.min(LOW||s.lite?512:1024,mem)+'M'},
      customArgs:jvm,
      overrides:{gameDirectory:dir,maxSockets:8}
    });
    if(!p)throw new Error('e_fail');
    procs.set(id,p);ctls.delete(id);return {ok:true};
  }catch(er){return {ok:false,err:er.message,tail:tail.join('\n').slice(-5000)}}
  finally{ctls.delete(id)}
});

// ---------- low memory / old PC switches (must be set before the app is ready) ----------
const S0=load();
app.commandLine.appendSwitch('js-flags','--max-old-space-size=192');   // tiny UI -> cap the JS heap
app.commandLine.appendSwitch('disk-cache-size','1');                    // no big HTTP cache for the game downloads
app.commandLine.appendSwitch('disable-features','Translate,MediaRouter,OptimizationHints,AutofillServerCommunication');
if(S0.lite){app.disableHardwareAcceleration();app.commandLine.appendSwitch('renderer-process-limit','1')}   // no GPU process, 1 renderer
// a stray error in the background must never kill the launcher
process.on('uncaughtException',e=>{try{console.error(e)}catch{}});process.on('unhandledRejection',()=>{});

app.whenReady().then(()=>{
  nativeTheme.themeSource='dark';
  win=new BrowserWindow({width:1180,height:740,minWidth:960,minHeight:620,frame:false,backgroundColor:MATERIAL?'#00000000':'#222222',show:false,
    icon:path.join(__dirname,'..','build','icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,spellcheck:false,enableWebSQL:false}});
  Menu.setApplicationMenu(null);win.setMenuBarVisibility(false);
  win.webContents.setVisualZoomLevelLimits(1,1);win.once('ready-to-show',()=>win.show());
  win.loadFile(path.join(__dirname,'index.html'));
  const a=process.argv.find(x=>x.startsWith('--instance='));
  if(a)win.webContents.on('did-finish-load',()=>setTimeout(()=>win.webContents.send('autolaunch',a.split('=')[1]),1500));
});
app.on('window-all-closed',()=>app.quit());
