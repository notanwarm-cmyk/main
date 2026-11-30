const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let S,cur='play',tm,lbl='launch';
const T={ar:{n_play:'العب',n_browse:'تصفح',n_mod:'مودات',n_pack:'مودباكات',n_rp:'ريسورس باك',n_sh:'شيدرز',n_set:'الإعدادات',ver:'الإصدار:',
 ready:'جاهز للعب',sub:'لانشر خفيف وسريع يدعم الحسابات الأصلية والكراك مع تحميل المودات حسب إصدارك.',launch:'تشغيل اللعبة',starting:'جاري التحضير…',running:'اللعبة شغالة',
 account:'الحساب',game:'اللعبة',version:'الإصدار',loader:'اللودر',uname:'اسم اللاعب',cracked:'كراك',premium:'أصلي',login:'تسجيل دخول Microsoft',
 search:'ابحث…',ram:'الرام',opt:'تحسين الأداء التلقائي (مودات أداء + JVM Flags + إعدادات خفيفة)',java:'مسار Java (اختياري)',folder:'فتح مجلد اللعبة',
 install:'تحميل',installing:'جاري…',done:'تم',loading:'جاري التحميل…',none:'ما لقينا نتائج.',neterr:'خطأ بالاتصال، تأكد من الإنترنت.',
 needfabric:'غيّر اللودر إلى Fabric لتحميل المودات.',compat:'متوافق مع',installed:'تم تثبيت',logged:'تم تسجيل الدخول:',loginfail:'فشل تسجيل الدخول',
 verfail:'تعذر جلب قائمة الإصدارات',idle:'جاهز',ended:'انتهت اللعبة',dl:'تحميل',
 s_opt:'تحسين الأداء: تثبيت مودات الأداء (مرة واحدة فقط)…',s_fabric:'تجهيز Fabric…',s_files:'تجهيز الملفات…',s_running:'اللعبة شغالة',s_starting:'جاري التشغيل…',
 e_nover:'لا يوجد إصدار متوافق مع',e_nofabric:'Fabric غير متوفر لهذا الإصدار',e_login:'سجّل دخول Microsoft أولاً',e_java:'Java غير مثبت — ثبّت Java 21 من adoptium.net',e_fail:'فشل تشغيل اللعبة'},
en:{n_play:'Play',n_browse:'Browse',n_mod:'Mods',n_pack:'Modpacks',n_rp:'Resource Packs',n_sh:'Shaders',n_set:'Settings',ver:'Version:',
 ready:'Ready to play',sub:'A light, fast launcher for Premium and Cracked accounts, with mods matched to your game version.',launch:'Launch Game',starting:'Preparing…',running:'Game running',
 account:'Account',game:'Game',version:'Version',loader:'Loader',uname:'Username',cracked:'Cracked',premium:'Premium',login:'Sign in with Microsoft',
 search:'Search…',ram:'Memory',opt:'Auto optimization (performance mods + JVM flags + light settings)',java:'Java path (optional)',folder:'Open game folder',
 install:'Install',installing:'Installing…',done:'Done',loading:'Loading…',none:'No results found.',neterr:'Connection error. Check your internet.',
 needfabric:'Switch the loader to Fabric to download mods.',compat:'Compatible with',installed:'Installed',logged:'Signed in:',loginfail:'Sign-in failed',
 verfail:'Could not fetch version list',idle:'Ready',ended:'Game closed',dl:'Downloading',
 s_opt:'Optimizing: installing performance mods (one time only)…',s_fabric:'Preparing Fabric…',s_files:'Preparing files…',s_running:'Game running',s_starting:'Starting…',
 e_nover:'No compatible version for',e_nofabric:'Fabric is not available for this version',e_login:'Sign in with Microsoft first',e_java:'Java not found — install Java 21 from adoptium.net',e_fail:'Failed to start the game'}};
const t=k=>{const[c,a]=String(k).split(':');const v=(T[S.lang]||T.ar)[c];return v?v+(a?' '+a:''):k};
const toast=x=>{const e=$('#toast');e.textContent=t(x);e.classList.add('show');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('show'),3200)};
const save=()=>api.inv('cfg:set',S);
function apply(){const r=S.lang==='ar';document.documentElement.lang=S.lang;document.documentElement.dir=r?'rtl':'ltr';
 $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$$('[data-ph]').forEach(e=>e.placeholder=t(e.dataset.ph));
 $('#langl').textContent=r?'EN':'عربي';$('#mCr').textContent=t('cracked');$('#mPr').textContent=t('premium');
 $('#login').textContent=t('login');$('#lbl').textContent=t(lbl);if(!busy)$('#status').textContent=t('idle');if(cur!=='play'&&cur!=='set')hint()}
$('#lang').onclick=()=>{S.lang=S.lang==='ar'?'en':'ar';save();apply()};

// ---- starfield ----
(()=>{const c=$('#stars'),x=c.getContext('2d');let W,H,st=[],sh=[];
 const rs=()=>{W=c.width=innerWidth;H=c.height=innerHeight};rs();onresize=rs;
 for(let i=0;i<170;i++)st.push({x:Math.random()*2e3,y:Math.random()*1200,r:Math.random()*1.4+.3,s:Math.random()*.22+.04,p:Math.random()*6});
 (function f(tm){x.clearRect(0,0,W,H);
  for(const s of st){s.x-=s.s;if(s.x<0)s.x=W;const a=.3+.7*Math.abs(Math.sin(tm/900+s.p));
   x.fillStyle=`rgba(255,255,255,${a})`;x.beginPath();x.arc(s.x%W,s.y%H,s.r,0,7);x.fill();}
  if(Math.random()<.008)sh.push({x:Math.random()*W,y:Math.random()*H*.5,l:0});
  sh=sh.filter(s=>s.l<40);for(const s of sh){s.l++;s.x-=14;s.y+=7;const g=x.createLinearGradient(s.x,s.y,s.x+90,s.y-45);
   g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'transparent');x.strokeStyle=g;x.lineWidth=1.6;x.beginPath();x.moveTo(s.x,s.y);x.lineTo(s.x+90,s.y-45);x.stroke();}
  requestAnimationFrame(f)})(0);})();

// ---- views ----
function show(v){cur=v;$$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
 const id=v==='play'||v==='set'?v:'browse';$$('.view').forEach(e=>e.classList.remove('show'));
 void $('#'+id).offsetWidth;$('#'+id).classList.add('show');if(id==='browse'){$('#q').value='';search()}}
$$('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));
const hint=()=>$('#bhint').textContent=`${t('compat')} ${S.version}`+(cur==='mod'||cur==='modpack'?` • ${S.loader}`:'');
async function search(){
 const g=$('#grid');g.innerHTML=`<span class="hint">${t('loading')}</span>`;hint();
 if(S.loader==='vanilla'&&(cur==='mod'||cur==='modpack')){g.innerHTML=`<span class="hint">${t('needfabric')}</span>`;return}
 try{const r=await api.inv('search',{q:$('#q').value,type:cur,mc:S.version,loader:S.loader});
  g.innerHTML='';if(!r.length)g.innerHTML=`<span class="hint">${t('none')}</span>`;
  r.forEach((p,i)=>{const d=document.createElement('div');d.className='card';d.style.animationDelay=i*35+'ms';
   d.innerHTML=`${p.icon?`<img src="${p.icon}">`:'<div class="ph"></div>'}<div><b></b><small></small><button><svg class="ic"><use href="#i-dl"/></svg><span></span></button></div>`;
   d.querySelector('b').textContent=p.title;d.querySelector('small').textContent=p.desc;
   const bt=d.querySelector('button'),sp=bt.querySelector('span'),ic=bt.querySelector('use');sp.textContent=t('install');
   bt.onclick=async()=>{bt.disabled=true;sp.textContent=t('installing');
    const r=await api.inv('install',{id:p.id,type:cur,mc:S.version,loader:S.loader});
    sp.textContent=r.ok?t('done'):t('install');if(r.ok)ic.setAttribute('href','#i-ok');bt.disabled=r.ok;
    toast(r.ok?`${t('installed')} ${p.title}`:r.err)};
   g.appendChild(d)});
 }catch(e){g.innerHTML=`<span class="hint">${t('neterr')}</span>`}}
let qt;$('#q').oninput=()=>{clearTimeout(qt);qt=setTimeout(search,350)};

// ---- play ----
let busy=false;
function mode(m){S.mode=m;$('#mCr').classList.toggle('on',m==='cracked');$('#mPr').classList.toggle('on',m==='premium');
 $('#user').hidden=m==='premium';$('#login').hidden=m!=='premium';save()}
$('#mCr').onclick=()=>mode('cracked');$('#mPr').onclick=()=>mode('premium');
$('#login').onclick=async()=>{try{const r=await api.inv('login');$('#login').textContent='✓ '+r.name;toast(`${t('logged')} ${r.name}`)}catch{toast('loginfail')}};
$('#user').oninput=e=>{S.username=e.target.value;save()};
$('#ver').onchange=e=>{S.version=e.target.value;$('#vbadge').textContent=S.version;save()};
$('#ldr').onchange=e=>{S.loader=e.target.value;save()};
const setL=(k,dis)=>{lbl=k;$('#lbl').textContent=t(k);$('#launch').disabled=dis};
$('#launch').onclick=async()=>{busy=true;setL('starting',true);
 const r=await api.inv('launch',S);
 if(!r.ok){busy=false;toast(r.err);$('#status').textContent=t(r.err);setL('launch',false)}else setL('running',true)};
api.on('status',k=>$('#status').textContent=t(k));
api.on('progress',p=>{if(p.total)$('#bar').style.width=Math.round(p.n/p.total*100)+'%';$('#status').textContent=`${t('dl')} ${p.t}… ${p.n}/${p.total}`});
api.on('closed',()=>{busy=false;setL('launch',false);$('#status').textContent=t('ended');$('#bar').style.width='0'});

// ---- settings ----
$('#ram').oninput=e=>{S.ram=+e.target.value;$('#ramv').textContent=S.ram;save()};
$('#opt').onchange=e=>{S.optimize=e.target.checked;save()};
$('#java').onchange=e=>{S.java=e.target.value;save()};
$('#folder').onclick=()=>api.inv('folder',S.version);

(async()=>{S=await api.inv('cfg:get');
 $('#user').value=S.username;$('#ldr').value=S.loader;$('#ram').value=S.ram;$('#ramv').textContent=S.ram;
 $('#opt').checked=S.optimize;$('#java').value=S.java;$('#vbadge').textContent=S.version;mode(S.mode);apply();
 try{const v=await api.inv('versions');$('#ver').innerHTML=v.map(x=>`<option>${x}</option>`).join('');
  if(!v.includes(S.version))S.version=v[0];$('#ver').value=S.version;$('#vbadge').textContent=S.version}
 catch{$('#ver').innerHTML=`<option>${S.version}</option>`;toast('verfail')}})();
