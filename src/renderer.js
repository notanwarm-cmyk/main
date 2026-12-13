const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let S,I=[],V=[],IN=new Set(),ENV={},sel=null,news='',tm,ready=false,pend=null,pname='',pid='',lastKey='',OFF=false,SYS={};const run=new Set(),dlb=new Set();
const T={ar:{add_inst:'إضافة نسخة',folders:'المجلدات',settings:'الإعدادات',help:'مساعدة',
 r_launch:'تشغيل',r_kill:'إيقاف',r_edit:'تعديل',r_folder:'المجلد',r_export:'تصدير',r_copy:'نسخ',r_delete:'حذف',r_short:'إنشاء اختصار',
 welcome:'أهلاً بك!',welcome2:'اضغط «إضافة نسخة» للبدء.',nosel:'لم يتم اختيار نسخة',selected:'المحدد:',playtime:'إجمالي وقت اللعب:',never:'لم تُلعب بعد',last:'آخر لعب:',
 n_mod:'مودات',n_rp:'ريسورس باك',n_sh:'شيدرز',n_set:'الإعدادات',custom:'مخصصة',modrinth:'مودباكات Modrinth',name:'الاسم',version:'الإصدار',loader:'اللودر',
 create:'إنشاء',newname:'نسخة جديدة',browse:'تصفح',installed:'المثبّت',empty:'لا يوجد شيء هنا.',ram:'الرام',opt:'تحسين الأداء التلقائي (مودات أداء + JVM Flags + إعدادات خفيفة)',
 java:'مسار Java (اختياري)',lang:'اللغة',defram:'الرام الافتراضي للنسخ الجديدة',account:'الحساب',cracked:'كراك',premium:'أصلي',uname:'اسم اللاعب',login:'تسجيل دخول Microsoft',
 search:'ابحث…',install:'تحميل',installing:'جاري…',done:'تم',loading:'جاري التحميل…',none:'ما لقينا نتائج.',neterr:'خطأ بالاتصال، تأكد من الإنترنت.',
 needfabric:'غيّر اللودر إلى Fabric لتحميل المودات.',compat:'متوافق مع',installedt:'تم تثبيت',logged:'تم تسجيل الدخول:',loginfail:'فشل تسجيل الدخول',
 verfail:'تعذر جلب قائمة الإصدارات',ended:'انتهت اللعبة',dl:'تحميل',exported:'تم التصدير إلى سطح المكتب',shortok:'تم إنشاء اختصار على سطح المكتب',
 confdel:'حذف هذه النسخة وكل ملفاتها نهائياً؟',helpt:'مساعدة',loadingnews:'جاري تحميل الأخبار…',latest:'آخر تحديث للعبة:',
 tip1:'اللانشر يجهّز Java تلقائياً، ما تحتاج تثبّت شيء.',tip2:'اختر Fabric عند إنشاء النسخة لتحميل المودات وتفعيل التحسين التلقائي.',
 tip3:'المودات والريسورس باكات تُفلتر تلقائياً حسب إصدار النسخة.',tip4:'الحساب الأصلي: سجّل دخول Microsoft. الكراك: اكتب اسمك فقط.',tip5:'دبل كليك على النسخة لتشغيلها بسرعة.',
 useMc:'استخدم مجلد .minecraft الحالي (يحافظ على عوالمك ومودّاتك)',foundmc:'تم العثور على ماينكرافت مثبتة — سيتم استخدام ملفاتها بدون تحميل من جديد ✓',
 crash_t:'اللعبة أغلقت بشكل غير متوقع',crash_d:'آخر سطور السجل:',safe:'إعادة التشغيل في الوضع الآمن',registry:'رابط سيرفر لاعبي L Launcher (اختياري)',
 appearance:'المظهر',st_classic:'عادي',st_glass:'زجاج سائل',st_block:'مربعات ماينكرافت',accent:'اللون الرئيسي',sound:'الأصوات',volume:'مستوى الصوت',game:'اللعبة',
 wiz_t:'أهلاً بك في L Launcher',wiz_d:'اختر ستايل وألوان اللانشر. تقدر تغيّرها لاحقاً من الإعدادات.',wiz_done:'ابدأ',netcheck:'فحص الاتصال بالإنترنت',
 s_opt:'تحسين الأداء: تثبيت مودات الأداء (مرة واحدة فقط)…',s_fabric:'تجهيز Fabric…',s_files:'تجهيز الملفات…',s_running:'اللعبة شغالة',s_starting:'جاري التشغيل…',
 s_java:'تجهيز Java تلقائياً (مرة واحدة فقط)…',s_base:'التحقق من ملفات اللعبة…',
 e_net:'تعذر الاتصال بـ',e_nover:'لا يوجد إصدار متوافق مع',e_nopack:'لا يوجد إصدار Fabric لهذا المودباك',e_nofabric:'Fabric غير متوفر لهذا الإصدار',e_login:'سجّل دخول Microsoft أولاً',e_java:'تعذر تجهيز Java',e_fail:'فشل تشغيل اللعبة'},
en:{add_inst:'Add Instance',folders:'Folders',settings:'Settings',help:'Help',
 r_launch:'Launch',r_kill:'Kill',r_edit:'Edit',r_folder:'Folder',r_export:'Export',r_copy:'Copy',r_delete:'Delete',r_short:'Create Shortcut',
 welcome:'Welcome!',welcome2:'Click "Add Instance" to get started.',nosel:'No instance selected',selected:'Selected:',playtime:'Total playtime:',never:'Never played',last:'Last played:',
 n_mod:'Mods',n_rp:'Resource Packs',n_sh:'Shaders',n_set:'Settings',custom:'Custom',modrinth:'Modrinth Modpacks',name:'Name',version:'Version',loader:'Loader',
 create:'Create',newname:'New Instance',browse:'Browse',installed:'Installed',empty:'Nothing here.',ram:'Memory',opt:'Auto optimization (performance mods + JVM flags + light settings)',
 java:'Java path (optional)',lang:'Language',defram:'Default memory for new instances',account:'Account',cracked:'Cracked',premium:'Premium',uname:'Username',login:'Sign in with Microsoft',
 search:'Search…',install:'Install',installing:'Installing…',done:'Done',loading:'Loading…',none:'No results found.',neterr:'Connection error. Check your internet.',
 needfabric:'Switch the loader to Fabric to download mods.',compat:'Compatible with',installedt:'Installed',logged:'Signed in:',loginfail:'Sign-in failed',
 verfail:'Could not fetch version list',ended:'Game closed',dl:'Downloading',exported:'Exported to Desktop',shortok:'Shortcut created on Desktop',
 confdel:'Permanently delete this instance and all its files?',helpt:'Help',loadingnews:'Loading news…',latest:'Latest game update:',
 tip1:'The launcher sets up Java automatically, nothing to install.',tip2:'Pick Fabric when creating an instance to install mods and enable auto optimization.',
 tip3:'Mods and resource packs are filtered automatically by the instance version.',tip4:'Premium: sign in with Microsoft. Cracked: just type a name.',tip5:'Double-click an instance to launch it fast.',
 useMc:'Use my existing .minecraft folder (keeps your worlds & mods)',foundmc:'Existing Minecraft found — its files will be reused, no re-download ✓',
 crash_t:'The game closed unexpectedly',crash_d:'Last log lines:',safe:'Relaunch in safe mode',registry:'L Launcher players server URL (optional)',
 appearance:'Appearance',st_classic:'Standard',st_glass:'Liquid Glass',st_block:'Minecraft Blocks',accent:'Accent color',sound:'Sounds',volume:'Volume',game:'Game',
 wiz_t:'Welcome to L Launcher',wiz_d:'Pick a style and colors. You can change them later in Settings.',wiz_done:'Start',netcheck:'Check internet connection',
 s_opt:'Optimizing: installing performance mods (one time only)…',s_fabric:'Preparing Fabric…',s_files:'Preparing files…',s_running:'Game running',s_starting:'Starting…',
 s_java:'Setting up Java automatically (one time only)…',s_base:'Verifying game files…',
 e_net:'Cannot reach',e_nover:'No compatible version for',e_nopack:'No Fabric version of this modpack',e_nofabric:'Fabric is not available for this version',e_login:'Sign in with Microsoft first',e_java:'Could not set up Java',e_fail:'Failed to start the game'}};
Object.assign(T.ar,{stars:'خلفية النجوم المتحركة',drops:'قطرات الماء على الزجاج (زجاج سائل فقط)'});Object.assign(T.en,{stars:'Animated stars background',drops:'Water drops on the glass (Liquid Glass only)'});
Object.assign(T.ar,{offline:'وضع بدون إنترنت — تقدر تلعب بالملفات المحمّلة',offb:'بدون إنترنت',view:'عرض',pickver:'اختر الإصدار',back:'رجوع',prep:'تجهيز الملفات',
 psize:'الحجم التقريبي:',calc:'جاري حساب الحجم…',pfiles:'ملف',e_offline:'لا يوجد اتصال ولا نتائج محفوظة لهذا البحث',dlcount:'تحميل',by:'بواسطة',rel:'مستقر',beta:'تجريبي',alpha:'ألفا',nover:'لا توجد إصدارات'});
Object.assign(T.en,{offline:'Offline mode — you can play with downloaded files',offb:'Offline',view:'View',pickver:'Choose version',back:'Back',prep:'Preparing files',
 psize:'Approx. size:',calc:'Calculating size…',pfiles:'files',e_offline:'No connection and no saved results for this search',dlcount:'downloads',by:'by',rel:'release',beta:'beta',alpha:'alpha',nover:'No versions'});
Object.assign(T.ar,{r_dl:'تحميل / فحص اللعبة',repair:'إصلاح كامل (فحص كل الملفات)',dlok:'اللعبة جاهزة ✓ كل الملفات محمّلة وسليمة',g_jar:'تحميل ملف اللعبة',g_libs:'تحميل المكتبات',g_assets:'تحميل الأصوات والموارد',g_java:'تحميل Java',
 lite:'وضع الأجهزة الضعيفة (أخف على الرام والمعالج — يوقف التأثيرات)',literestart:'أعد تشغيل اللانشر لتطبيق الوضع الخفيف بالكامل',w_win7java:'تنبيه: Java 17+ غير مدعومة رسمياً على ويندوز 7. للنسخ القديمة اختر ماينكرافت 1.16.5 أو أقل.',
 e_cancel:'تم الإيقاف',e_busy:'العملية شغالة بالفعل',tip6:'إذا ما حمّلت اللعبة أو ما دخلت: اضغط «تحميل / فحص اللعبة» — يكمّل الملفات الناقصة ويصلح التالفة. و«فحص الاتصال» يوريك أي موقع محجوب.'});
Object.assign(T.en,{r_dl:'Download / Verify game',repair:'Full repair (verify every file)',dlok:'Game is ready ✓ all files downloaded and verified',g_jar:'Downloading game jar',g_libs:'Downloading libraries',g_assets:'Downloading sounds & assets',g_java:'Downloading Java',
 lite:'Low-end PC mode (lighter on RAM/CPU — turns effects off)',literestart:'Restart the launcher to fully apply lite mode',w_win7java:'Note: Java 17+ is not officially supported on Windows 7. For old PCs pick Minecraft 1.16.5 or lower.',
 e_cancel:'Stopped',e_busy:'Already running',tip6:'If the game does not download or will not start: press "Download / Verify game" — it completes missing files and repairs broken ones. "Check internet connection" shows which host is blocked.'});
const t=k=>{k=String(k);const i=k.indexOf(':'),c=i<0?k:k.slice(0,i),a=i<0?'':k.slice(i+1),v=(T[S.lang]||T.ar)[c];return v?v+(a?' '+a:''):k};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ic=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;
const toast=x=>{const e=$('#toast');e.textContent=t(x);e.classList.add('show');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('show'),3600)};
const saveS=()=>api.inv('cfg:set',S);
const fmt=ms=>{const s=Math.floor(ms/1e3),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}h ${m}m`:m?`${m}m ${s%60}s`:`${s}s`};
const cur=()=>I.find(x=>x.id===sel);
const lab=i=>`${i.version} · ${i.loader==='fabric'?'Fabric':'Vanilla'}`;
const icon=i=>i.icon?`<img class="ico" src="${esc(i.icon)}">`:`<div class="ico">${esc((i.name||'?')[0].toUpperCase())}</div>`;

// ---------- native feel: no context menu, no text selection, no drag ----------
addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea'))e.preventDefault()});
addEventListener('dragstart',e=>e.preventDefault());

// ---------- theme ----------
function theme(){const h=document.documentElement,c=S.accent||'#2a82da';h.dataset.style=S.style||'classic';h.dataset.glass=S.style==='glass'?(h.dataset.glass==='real'?'real':'fake'):'off';
 if(S.style!==theme.last){theme.last=S.style;api.inv('material',S.style==='glass').then(ok=>{h.dataset.glass=S.style==='glass'?(ok?'real':'fake'):'off'})}h.dataset.stars=S.stars&&!S.lite?'on':'off';h.dataset.lite=S.lite?'on':'off';
 const [r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 h.style.setProperty('--ac',c);h.style.setProperty('--acrgb',`${r},${g},${b}`);h.style.setProperty('--onac',(r*299+g*587+b*114)/1000>150?'#09090b':'#fff')}

// ---------- water drops (Liquid Glass only) ----------
(()=>{const c=$('#drops'),x=c.getContext('2d');let W,H,beads=[],drops=[],last=0;
 const mk=init=>({x:Math.random()*W,y:init?Math.random()*H:-30,r:3.5+Math.random()*4.5,v:.25+Math.random()*.8,tr:[],ph:Math.random()*9,pause:0,run:0});
 const rs=()=>{const d=devicePixelRatio||1;W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
  beads=[];for(let i=0;i<80;i++)beads.push({x:Math.random()*W,y:Math.random()*H,r:1.2+Math.random()*3});
  drops=[];for(let i=0;i<8;i++)drops.push(mk(true))};rs();addEventListener('resize',rs);
 const bead=(b,s)=>{s=s||1;const g=x.createRadialGradient(b.x-b.r*.35,b.y-b.r*.35,b.r*.1,b.x,b.y,b.r*s);
  g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.55,'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(255,255,255,.26)');
  x.fillStyle=g;x.beginPath();x.ellipse(b.x,b.y,b.r,b.r*s,0,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=.8;x.stroke();
  x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.ellipse(b.x+b.r*.25,b.y+b.r*.55*s,b.r*.55,b.r*.25,0,0,7);x.fill();
  x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.arc(b.x-b.r*.38,b.y-b.r*.42*s,Math.max(.7,b.r*.18),0,7);x.fill()};
 (function f(t){
  if(!(S&&S.style==='glass'&&S.drops!==false&&!S.lite)){x.clearRect(0,0,W,H);setTimeout(()=>requestAnimationFrame(f),S&&S.lite?5000:600);return}
  if(t-last<33){requestAnimationFrame(f);return}last=t;x.clearRect(0,0,W,H);
  beads.forEach(b=>bead(b));
  drops.forEach(d=>{
   if(d.pause>0)d.pause--;else{d.y+=d.v*2;d.x+=Math.sin(d.ph+d.y*.02)*.25;d.run+=d.v*2;if(Math.random()<.012)d.pause=20+Math.random()*50;
    d.tr.push([d.x,d.y]);if(d.tr.length>70)d.tr.shift();
    if(d.run>46){d.run=0;beads.push({x:d.x+(Math.random()-.5)*2,y:d.y-d.r,r:.8+Math.random()*1.4});if(beads.length>130)beads.shift()}}
   for(let i=1;i<d.tr.length;i++){const k=i/d.tr.length;x.strokeStyle=`rgba(255,255,255,${.16*k})`;x.lineWidth=d.r*.5*k+.4;x.lineCap='round';x.beginPath();x.moveTo(d.tr[i-1][0],d.tr[i-1][1]);x.lineTo(d.tr[i][0],d.tr[i][1]);x.stroke()}
   bead(d,1.25);if(d.y>H+20)Object.assign(d,mk(false))});
  requestAnimationFrame(f)})(0)})();

// ---------- starfield ----------
(()=>{const c=$('#stars'),x=c.getContext('2d');let W,H,st=[],sh=[];
 const rs=()=>{W=c.width=innerWidth;H=c.height=innerHeight};rs();onresize=rs;
 for(let i=0;i<170;i++)st.push({x:Math.random()*2e3,y:Math.random()*1200,r:Math.random()*1.4+.3,s:Math.random()*.22+.04,p:Math.random()*6});
 (function f(q){if(!(S&&S.stars&&!S.lite)){x.clearRect(0,0,W,H);setTimeout(()=>requestAnimationFrame(f),S&&S.lite?5000:500);return}x.clearRect(0,0,W,H);const bk=S&&S.style==='block';
  for(const s of st){s.x-=s.s;if(s.x<0)s.x=W;const a=.3+.7*Math.abs(Math.sin(q/900+s.p));
   x.fillStyle=`rgba(255,255,255,${a})`;if(bk){const z=Math.ceil(s.r*2.2);x.fillRect(Math.round(s.x%W),Math.round(s.y%H),z,z)}else{x.beginPath();x.arc(s.x%W,s.y%H,s.r,0,7);x.fill()}}
  if(Math.random()<.008)sh.push({x:Math.random()*W,y:Math.random()*H*.5,l:0});
  sh=sh.filter(s=>s.l<40);for(const s of sh){s.l++;s.x-=14;s.y+=7;const g=x.createLinearGradient(s.x,s.y,s.x+90,s.y-45);
   g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'transparent');x.strokeStyle=g;x.lineWidth=1.6;x.beginPath();x.moveTo(s.x,s.y);x.lineTo(s.x+90,s.y-45);x.stroke();}
  requestAnimationFrame(f)})(0);})();

// ---------- modal ----------
function modal(html,cls='',locked=false){
 const o=$('#modal');o.innerHTML=`<div class="md glass ${cls}">${locked?'':`<button class="mx">${ic('x')}</button>`}${html}</div>`;
 const close=()=>{o.innerHTML='';document.removeEventListener('keydown',kd)},kd=e=>e.key==='Escape'&&!locked&&close();
 if(!locked){o.onmousedown=e=>{if(e.target===o)close()};o.querySelector('.mx').onclick=close;document.addEventListener('keydown',kd)}else o.onmousedown=null;
 const m=o.firstChild;return{el:m,q:s=>m.querySelector(s),qa:s=>[...m.querySelectorAll(s)],close};
}

// ---------- main render ----------
function apply(){const r=S.lang==='ar';document.documentElement.lang=S.lang;document.documentElement.dir=r?'rtl':'ltr';
 document.documentElement.style.setProperty('--td',r?'rtl':'ltr');theme();
 $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$('#langl').textContent=r?'EN':'عربي';draw();}
function draw(){
 const c=$('#cen'),key=I.map(i=>i.id).join(),isNew=key!==lastKey;lastKey=key;
 c.classList.toggle('empty',!I.length);
 c.innerHTML=I.length?'':`<div class="welcome"><h1>${t('welcome')}</h1><p>${t('welcome2')}</p></div>`;
 I.forEach((i,k)=>{const d=document.createElement('div');d.className='inst'+(i.id===sel?' sel':'')+(isNew?' new':'');if(isNew)d.style.animationDelay=k*30+'ms';
  d.innerHTML=`${icon(i)}<b>${esc(i.name)}</b><small>${lab(i)}</small>${run.has(i.id)?'<span class="live"></span>':''}`;
  d.onclick=()=>{sel=i.id;draw()};d.ondblclick=()=>go(i.id);c.appendChild(d)});
 const it=cur(),pv=$('#pv');
 pv.innerHTML=it?`${icon(it)}<b>${esc(it.name)}</b><span>${lab(it)}</span><span>${it.last?t('last')+' '+new Date(it.last).toLocaleDateString():t('never')}</span><span>${fmt(it.played||0)}</span>`
  :`<span>${ic('box')}</span><span>${t('nosel')}</span>`;
 const busy=run.has(sel)||dlb.has(sel);
 $$('.ra button').forEach(b=>b.disabled=!it||(b.dataset.act==='kill'?!busy:(b.dataset.act==='launch'||b.dataset.act==='dlgame')&&busy));
 $('#sl').textContent=it?`${t('selected')} ${it.name}`:t('nosel');
 $('#sr').textContent=`${t('playtime')} ${fmt(I.reduce((a,x)=>a+(x.played||0),0))}`;
 if(!run.size)$('#nt').textContent=OFF?t('offline'):news?`${t('latest')} ${news}`:t('loadingnews');
 const ob=$('#off');ob.hidden=!OFF;ob.textContent=t('offb');
 // account chip: real skin head only for a signed-in premium account, otherwise the black "?" skin
 const pr=S.mode==='premium',n=pr?(pname||t('premium')):(S.username||'Player');$('#an').textContent=n;
 const av=$('#av'),real=pr&&pid;av.hidden=!real;$('#qav').hidden=!!real;
 if(real){av.onerror=()=>{av.hidden=true;$('#qav').hidden=false};av.src=`https://mc-heads.net/avatar/${pid}/32`}
}
function setOff(v){if(OFF!==v){OFF=v;draw()}}
const reload=async()=>{I=await api.inv('inst:list');if(sel&&!cur())sel=null;draw()};

// ---------- launch ----------
function crash(tail,id){const m=modal(`<h2>${t('crash_t')}</h2><span class="hint">${t('crash_d')}</span><textarea readonly>${esc(tail||'')}</textarea><button class="btn" id="sf">${t('safe')}</button>`);
 m.q('#sf').onclick=()=>{m.close();go(id,true)}}
async function go(id,safe=false){if(run.has(id)||dlb.has(id))return;run.add(id);sel=id;draw();$('#nt').textContent=t('s_starting');
 const r=await api.inv('launch',{id,safe});
 if(!r.ok){run.delete(id);$('#nt').textContent=t(r.err);toast(r.err);draw();setTimeout(draw,4000);if(r.tail&&r.err==='e_fail')crash(r.tail,id)}}
api.on('status',k=>$('#nt').textContent=t(k));
api.on('warn',k=>toast(k));
api.on('gdl',d=>{const mb=x=>(x/1048576).toFixed(1);
 $('#nt').textContent=d.mb?`${t(d.k)} ${mb(d.n)}${d.t?' / '+mb(d.t):''} MB`:`${t(d.k)} ${d.n} / ${d.t}`;
 $('#bar').style.width=d.t?Math.round(d.n/d.t*100)+'%':'0'});
// download / verify / repair the game files of an instance without launching
async function dlGame(id,deep){
 if(!id||run.has(id)||dlb.has(id))return;dlb.add(id);sel=id;draw();$('#nt').textContent=t('s_base');
 const r=await api.inv('game:dl',{id,deep:!!deep});dlb.delete(id);$('#bar').style.width='0';
 if(r.ok){toast('dlok');api.inv('installed').then(a=>IN=new Set(a))}else toast(r.err);
 draw();setTimeout(draw,4000)}
api.on('progress',p=>{if(p.total)$('#bar').style.width=Math.round(p.n/p.total*100)+'%';$('#nt').textContent=`${t('prep')} ${p.n}/${p.total}`});
api.on('dls',d=>{$('#nt').textContent=`${t('dl')} ${d.name||d.type}`});
api.on('packp',d=>{const b=$('#pi');if(b&&b.dataset.busy)b.textContent=`${t('installing')} ${Math.round(d.n/d.t*100)}%`});
api.on('running',()=>{$('#nt').textContent=t('s_running');$('#bar').style.width='0';});
api.on('closed',async d=>{run.delete(d.id);$('#bar').style.width='0';await reload();if(d.code){crash(d.tail,d.id)}else toast('ended')});
api.on('autolaunch',id=>{if(ready)go(id);else pend=id});

// ---------- browse: infinite scroll, passed pages are unloaded and restored when you scroll back ----------
const scroller=el=>{for(let p=el.parentElement;p;p=p.parentElement){const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')return p}return null};
function browse(g,{type,mc,loader,q,act,open}){
 const tok=Symbol();g._tok=tok;if(g._io)g._io.disconnect();g.innerHTML='';
 if(type==='mod'&&loader==='vanilla'){g.innerHTML=`<span class="hint">${t('needfabric')}</span>`;return}
 const D=[],H=[],got=new Set();let end=false;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(g._tok!==tok)return;const i=+e.target.dataset.i;e.isIntersecting?wake(i):nap(i)}),{root:scroller(g),rootMargin:'600px 0px'});
 g._io=io;
 const addPage=()=>{const i=D.length;D.push(null);const d=document.createElement('div');d.className='pg';d.dataset.i=i;g.appendChild(d);io.observe(d)};
 const card=p=>{const d=document.createElement('div');d.className='card';
  d.innerHTML=`${p.icon?`<img src="${esc(p.icon)}" loading="lazy" onerror="this.style.visibility='hidden'">`:'<div class="ph"></div>'}<div><b>${esc(p.title)}</b><small>${esc(p.desc)}</small><button>${ic(open?'arr':got.has(p.id)?'ok':'dl')}<span>${t(open?'view':got.has(p.id)?'done':'install')}</span></button></div>`;
  const bt=d.querySelector('button'),sp=bt.querySelector('span');
  if(open){d.onclick=()=>open(p);return d}
  bt.disabled=got.has(p.id);
  bt.onclick=async()=>{bt.disabled=true;sp.textContent=t('installing');const x=await act(p);
   if(x.ok){got.add(p.id);}else sp.textContent=t(x.ok?'done':'install');if(x.ok)bt.querySelector('use').setAttribute('href','#i-ok');bt.disabled=x.ok;
   toast(x.ok?`${t('installedt')} ${p.title}`:x.err)};return d};
 const paint=i=>{const pg=g.querySelector(`.pg[data-i="${i}"]`);if(!pg||!D[i])return;pg.innerHTML='';pg.style.height='';pg.dataset.live='1';
  if(!D[i].length&&i===0)pg.innerHTML=`<span class="hint">${t('none')}</span>`;D[i].forEach(p=>pg.appendChild(card(p)))};
 async function wake(i){const pg=g.querySelector(`.pg[data-i="${i}"]`);if(!pg||pg.dataset.live==='1'||pg.dataset.busy)return;pg.dataset.want='1';
  if(!D[i]){pg.dataset.busy='1';pg.innerHTML=`<span class="hint">${t('loading')}</span>`;
   try{const r=await api.inv('search',{q,type,mc,loader,page:i});if(g._tok!==tok)return;setOff(!!r.offline);D[i]=r.hits;if((i+1)*24>=r.total||r.hits.length<24)end=true}
   catch(e){if(g._tok!==tok)return;setOff(true);delete pg.dataset.busy;pg.innerHTML=`<span class="hint">${t(e.message&&e.message.includes('e_offline')?'e_offline':'neterr')}</span>`;return}
   delete pg.dataset.busy}
  if(pg.dataset.want==='1')paint(i);
  if(i===D.length-1&&!end)addPage()}
 function nap(i){const pg=g.querySelector(`.pg[data-i="${i}"]`);if(!pg)return;pg.dataset.want='';
  if(pg.dataset.live==='1'){H[i]=pg.offsetHeight;pg.style.height=H[i]+'px';pg.innerHTML='';pg.dataset.live='0'}}
 addPage();
}
const debounce=(f,ms=350)=>{let h;return(...a)=>{clearTimeout(h);h=setTimeout(()=>f(...a),ms)}};
const verOpts=v=>(V.length?V:[v]).map(x=>`<option value="${x}"${x===v?' selected':''}>${x}${IN.has(x)?' ✓':''}</option>`).join('');

// ---------- add instance ----------
function addInst(){
 let tab='c';const m=modal(`<h2>${t('add_inst')}</h2><div class="seg"><button data-k="c">${t('custom')}</button><button data-k="m">${t('modrinth')}</button></div><div class="pane" style="display:flex;flex-direction:column;gap:14px"></div>`);
 const pane=m.q('.pane'),R=()=>{m.qa('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.k===tab));
  if(tab==='c'){const dv=[...IN].sort().pop()||V[0]||'1.21.1';pane.innerHTML=`${ENV.existing?`<span class="hint">${t('foundmc')}</span>`:''}<label>${t('name')}<input id="an1" value="${esc(t('newname'))}"></label>
   <label>${t('version')}<select id="av1">${verOpts(dv)}</select></label>
   <label>${t('loader')}<select id="al1"><option value="fabric">Fabric</option><option value="vanilla">Vanilla</option></select></label>
   ${ENV.existing?`<label class="chk"><input type="checkbox" id="amc"><span>${t('useMc')}</span></label>`:''}
   <button class="btn" id="mk">${t('create')}</button>`;
   m.q('#mk').onclick=async()=>{const mc=!!(m.q('#amc')&&m.q('#amc').checked);
    I=await api.inv('inst:save',{name:m.q('#an1').value||t('newname'),version:m.q('#av1').value,loader:m.q('#al1').value,ram:S.ram,useMc:mc,optimize:!mc});
    sel=I[I.length-1].id;draw();m.close()};}
  else{pane.innerHTML=`<input id="mq" placeholder="${t('search')}"><div class="bl one"></div>`;
   const g=pane.querySelector('.bl'),f=()=>browse(g,{type:'modpack',loader:'fabric',q:m.q('#mq').value,open:p=>packDetail(p)});
   m.q('#mq').oninput=debounce(f);f();}};
 m.qa('.seg button').forEach(b=>b.onclick=()=>{tab=b.dataset.k;R()});R();
}

// ---------- modpack details: preview, version picker, real size ----------
const mb=b=>b>=1048576?(b/1048576).toFixed(b>=1e8?0:1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
const kfmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':String(n||0);
async function packDetail(p){
 const m=modal(`<div class="pd"><div class="pdh">${p.icon?`<img src="${esc(p.icon)}" onerror="this.style.visibility='hidden'">`:'<div class="ph"></div>'}<div><h2>${esc(p.title)}</h2>
  <span class="hint">${t('by')} ${esc(p.author||'?')} · ${kfmt(p.dl)} ${t('dlcount')}</span></div></div>
  <span class="hint" style="font-size:13px">${esc(p.desc)}</span><div class="gal"></div>
  <label>${t('pickver')}<select id="pv1"><option>${t('loading')}</option></select></label><div id="psz" class="hint"></div>
  <div class="row" style="padding:0"><button class="ghost" id="pb">${t('back')}</button><button class="btn" id="pi" disabled>${t('install')}</button></div></div>`);
 m.q('#pb').onclick=addInst;
 const info=await api.inv('pack:info',p.id);if(!m.q('#pv1'))return;
 if(!info.ok||!info.versions.length){setOff(!info.ok);m.q('#pv1').innerHTML=`<option>${t(info.ok?'nover':'neterr')}</option>`;return}
 setOff(false);
 m.q('.gal').innerHTML=info.gallery.map(u=>`<img src="${esc(u)}" loading="lazy" onerror="this.remove()">`).join('');
 const V=info.versions;m.q('#pv1').innerHTML=V.map((v,i)=>`<option value="${i}">${esc(v.mc)} · ${esc(v.number)}${v.type!=='release'?' ('+t(v.type)+')':''} · ${mb(v.size)}</option>`).join('');
 const calc=async()=>{const v=V[+m.q('#pv1').value],z=m.q('#psz');z.textContent=t('calc');m.q('#pi').disabled=true;
  const r=await api.inv('pack:size',{url:v.url,filename:v.filename});if(!m.q('#psz'))return;
  z.textContent=r.ok?`${t('psize')} ${mb(r.bytes)} (${r.files} ${t('pfiles')})`:'';m.q('#pi').disabled=false};
 m.q('#pv1').onchange=calc;calc();
 m.q('#pi').onclick=async()=>{const b=m.q('#pi');b.disabled=true;b.dataset.busy='1';b.textContent=t('installing');
  const r=await api.inv('pack',{pid:p.id,title:p.title,icon:p.icon,vid:V[+m.q('#pv1').value].id});
  if(r.ok){await reload();sel=I[I.length-1].id;draw();m.close()}else{delete b.dataset.busy;b.disabled=false;b.textContent=t('install');toast(r.err)}}
}

// ---------- edit instance ----------
function edit(id){
 let tab='mod',view='browse',q='';const it=()=>I.find(x=>x.id===id);
 const m=modal('<div class="et"></div><div class="ec"></div>','wide');
 const tabs=[['mod','mod','n_mod'],['resourcepack','img','n_rp'],['shader','spark','n_sh'],['cfg','set','n_set']];
 const upd=async p=>{Object.assign(it(),p);I=await api.inv('inst:save',it());draw()};
 const R=()=>{m.q('.et').innerHTML=`<h3>${esc(it().name)}</h3>`+tabs.map(x=>`<button data-k="${x[0]}" class="${tab===x[0]?'on':''}">${ic(x[1])}<span>${t(x[2])}</span></button>`).join('');
  m.qa('.et button').forEach(b=>b.onclick=()=>{tab=b.dataset.k;view='browse';q='';R()});tab==='cfg'?cfg():list()};
 const cfg=()=>{const i=it(),c=m.q('.ec');
  c.innerHTML=`<h2>${t('n_set')}</h2><label>${t('name')}<input id="en" value="${esc(i.name)}"></label>
  <label>${t('version')}<select id="ev">${verOpts(i.version)}</select></label>
  <label>${t('loader')}<select id="el"><option value="fabric">Fabric</option><option value="vanilla">Vanilla</option></select></label>
  <label><span>${t('ram')}: <b id="er">${i.ram}</b> MB</span><input type="range" id="erg" min="512" max="${SYS.maxRam||16384}" step="512" value="${i.ram}"></label>
  <label class="chk"><input type="checkbox" id="eo"${i.optimize?' checked':''}><span>${t('opt')}</span></label>
  <div class="row" style="padding:0;justify-content:flex-start"><button class="ghost" id="ef">${ic('folder')}${t('r_folder')}</button><button class="ghost" id="erp">${ic('dl')}${t('repair')}</button></div>`;
  m.q('#el').value=i.loader;
  m.q('#en').onchange=e=>{upd({name:e.target.value||i.name});m.q('.et h3').textContent=it().name};
  m.q('#ev').onchange=e=>upd({version:e.target.value});m.q('#el').onchange=e=>upd({loader:e.target.value});
  m.q('#erg').oninput=e=>{m.q('#er').textContent=e.target.value};m.q('#erg').onchange=e=>upd({ram:+e.target.value});
  m.q('#eo').onchange=e=>upd({optimize:e.target.checked});m.q('#ef').onclick=()=>api.inv('folder',id);m.q('#erp').onclick=()=>{m.close();dlGame(id,true)}};
 const list=()=>{const i=it(),c=m.q('.ec');
  c.innerHTML=`<div class="row"><div class="seg"><button data-v="browse">${t('browse')}</button><button data-v="inst">${t('installed')}</button></div>
   <input class="q" placeholder="${t('search')}" value="${esc(q)}"><span class="hint">${t('compat')} ${i.version}${tab==='mod'?' • '+i.loader:''}</span></div><div class="bl"></div>`;
  const g=c.querySelector('.bl');c.querySelectorAll('.seg button').forEach(b=>{b.classList.toggle('on',b.dataset.v===view);b.onclick=()=>{view=b.dataset.v;list()}});
  const inp=c.querySelector('.q');inp.style.display=view==='browse'?'':'none';
  if(view==='browse'){const f=()=>browse(g,{type:tab,mc:i.version,loader:i.loader,q:inp.value,act:p=>api.inv('install',{id:p.id,iid:id,type:tab})});
   inp.oninput=debounce(()=>{q=inp.value;f()});f()}
  else api.inv('files',{id,type:tab}).then(fs=>{g.innerHTML=fs.length?'':`<span class="hint">${t('empty')}</span>`;
   fs.forEach(n=>{const d=document.createElement('div');d.className='fl';d.innerHTML=`<span>${esc(n)}</span><button>${ic('trash')}</button>`;
    d.querySelector('button').onclick=async()=>{await api.inv('rmfile',{id,type:tab,name:n});d.remove()};g.appendChild(d)})})};
 R();
}

// ---------- appearance picker (used in settings + first-run wizard) ----------
const COLORS=['#2a82da','#1bd96a','#ffffff','#7dd3fc','#a78bfa','#34d399','#fb7185','#fbbf24','#f97316'];
function appearance(host){
 host.innerHTML=`<div class="styles">${['classic','glass','block'].map(s=>`<div class="sty${S.style===s?' on':''}" data-s="${s}"><i></i>${t('st_'+s)}</div>`).join('')}</div>
  <h4>${t('accent')}</h4><div class="sws">${COLORS.map(c=>`<span class="sw${S.accent===c?' on':''}" data-c="${c}" style="background:${c}"></span>`).join('')}<input type="color" id="cc" value="${S.accent||'#2a82da'}"></div>
  <label class="chk"><input type="checkbox" id="stc"${S.stars?' checked':''}><span>${t('stars')}</span></label>
  <label class="chk"><input type="checkbox" id="dpc"${S.drops!==false?' checked':''}><span>${t('drops')}</span></label>`;
 host.querySelectorAll('.sty').forEach(e=>e.onclick=()=>{S.style=e.dataset.s;saveS();theme();appearance(host)});
 host.querySelectorAll('.sw').forEach(e=>e.onclick=()=>{S.accent=e.dataset.c;saveS();theme();appearance(host)});
 host.querySelector('#dpc').onchange=e=>{S.drops=e.target.checked;saveS()};
 host.querySelector('#stc').onchange=e=>{S.stars=e.target.checked;saveS();theme()};
 host.querySelector('#cc').oninput=e=>{S.accent=e.target.value;theme()};host.querySelector('#cc').onchange=()=>saveS();
}
function wizard(){
 const m=modal(`<h2 style="padding:0">${t('wiz_t')}</h2><span class="hint">${t('wiz_d')}</span><div id="ap" style="display:flex;flex-direction:column;gap:14px"></div>
  <button class="btn" id="wd">${t('wiz_done')}</button>`,'',true);
 appearance(m.q('#ap'));
 m.q('#wd').onclick=()=>{S.setup=true;saveS();m.close();};
}

// ---------- dialogs ----------
function settings(){const m=modal(`<h2>${t('settings')}</h2><h4>${t('appearance')}</h4><div id="ap" style="display:flex;flex-direction:column;gap:14px"></div>
 <h4>${t('game')}</h4>
 <label>${t('lang')}<select id="sl1"><option value="ar">العربية</option><option value="en">English</option></select></label>
 <label><span>${t('defram')}: <b id="sr1">${S.ram}</b> MB</span><input type="range" id="sg" min="512" max="${SYS.maxRam||16384}" step="512" value="${S.ram}"></label>
 <label class="chk"><input type="checkbox" id="slite"${S.lite?' checked':''}><span>${t('lite')}</span></label>
 <label>${t('java')}<input id="sj" placeholder="auto" value="${esc(S.java)}"></label>
 <label>${t('registry')}<input id="sreg" placeholder="https://..." value="${esc(S.registry||'')}"></label>`);
 appearance(m.q('#ap'));m.q('#sl1').value=S.lang;
 m.q('#sl1').onchange=e=>{S.lang=e.target.value;saveS();apply();m.close()};
 m.q('#sg').oninput=e=>{m.q('#sr1').textContent=e.target.value;S.ram=+e.target.value;saveS()};
 m.q('#sj').onchange=e=>{S.java=e.target.value;saveS()};
 m.q('#slite').onchange=e=>{S.lite=e.target.checked;saveS();theme();toast('literestart')};
 m.q('#sreg').onchange=e=>{S.registry=e.target.value.trim().replace(/\/$/,'');saveS()}}
function account(){const m=modal(`<h2>${t('account')}</h2><div class="seg"><button data-m="cracked">${t('cracked')}</button><button data-m="premium">${t('premium')}</button></div>
 <input id="un" placeholder="${t('uname')}" maxlength="16" value="${esc(S.username)}"><button class="ghost" id="lg">${t('login')}</button>`);
 const R=()=>{m.qa('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));m.q('#un').style.display=S.mode==='cracked'?'':'none';m.q('#lg').style.display=S.mode==='premium'?'':'none'};
 m.qa('.seg button').forEach(b=>b.onclick=()=>{S.mode=b.dataset.m;saveS();R();draw()});
 m.q('#un').oninput=e=>{S.username=e.target.value;saveS();draw()};
 m.q('#lg').onclick=async()=>{try{const r=await api.inv('login');pname=r.name;pid=r.id;toast(`${t('logged')} ${r.name}`);draw();m.close()}catch{toast('loginfail')}};R()}
function help(){const m=modal(`<h2>${t('helpt')}</h2><ul class="tips">${[1,2,3,4,5,6].map(n=>`<li>${t('tip'+n)}</li>`).join('')}</ul>
 <button class="ghost" id="nc">${ic('globe')}${t('netcheck')}</button><div id="nr" class="hint" style="display:flex;flex-direction:column;gap:4px;direction:ltr"></div>`);
 m.q('#nc').onclick=async()=>{const r=m.q('#nr');r.textContent='…';const a=await api.inv('netcheck');
  r.innerHTML=a.map(x=>`<span>${x.ok?'✓':'✗'} ${x.host} ${x.ok?x.ms+'ms':esc(x.err||'')}</span>`).join('')}}

// ---------- fonts (Thmanyah for Arabic, Minecraft/pixel font for the block theme) + dirt texture ----------
async function fonts(){const AR='U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF',LT='U+0020-00FF,U+2022,U+2026';let css='';
 (await api.inv('fonts')).forEach(f=>{const l=/lpixel/i.test(f),mc=/minecraft|mojang/i.test(f),w=/bold|black|heavy/i.test(f)?700:400,u=encodeURIComponent(f);
  css+=`@font-face{font-family:'${l?'LPixel':mc?'MCFont':'Thmanyah'}';src:url('fonts/${u}');font-weight:${l||mc?400:w};unicode-range:${l||mc?LT:AR}}`});
 css+=`@font-face{font-family:'Thmanyah';src:local('Thmanyah Sans'),local('Thmanyah'),local('ثمانية سانس');unicode-range:${AR}}`;
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}
function dirt(){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d'),pal=['#4a3626','#3f2e20','#54402d','#36281c','#5d4733','#463425'];
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.fillStyle=pal[(Math.random()*pal.length)|0];x.fillRect(i,j,1,1)}
 document.documentElement.style.setProperty('--dirt',`url(${c.toDataURL()})`)}
addEventListener('online',()=>setOff(false));addEventListener('offline',()=>setOff(true));
setInterval(async()=>{if(!(await api.inv('online')))setOff(true)},15000);

// ---------- actions ----------
const A={add:addInst,root:()=>api.inv('folder'),settings,help,lang:()=>{S.lang=S.lang==='ar'?'en':'ar';saveS();apply()},
 launch:()=>go(sel),dlgame:()=>dlGame(sel,false),kill:()=>api.inv('kill',sel),edit:()=>edit(sel),folder:()=>api.inv('folder',sel),
 export:async()=>{await api.inv('inst:export',sel);toast('exported')},
 copy:async()=>{I=await api.inv('inst:copy',sel);sel=I[I.length-1].id;draw()},
 del:async()=>{if(confirm(t('confdel'))){I=await api.inv('inst:del',sel);sel=null;draw()}},
 short:async()=>{await api.inv('inst:short',sel);toast('shortok')}};
$$('[data-act]').forEach(b=>b.onclick=()=>A[b.dataset.act]());
$('#acc').onclick=account;

(async()=>{S=await api.inv('cfg:get');if(S.themeV!==2){S.accent='#2a82da';S.themeV=2;saveS()}I=await api.inv('inst:list');fonts();dirt();apply();ready=true;api.inv('online').then(o=>setOff(!o));
 api.inv('sys').then(x=>SYS=x);api.inv('env').then(e=>ENV=e);
 if(!S.setup)wizard();
 api.inv('installed').then(a=>IN=new Set(a));
 api.inv('auth:restore').then(r=>{if(r){pname=r.name;pid=r.id;draw()}});
 api.inv('news').then(n=>{news=n||'';if(!run.size)draw()});
 api.inv('versions').then(v=>V=v).catch(()=>{V=[...IN]});
 if(pend)go(pend)})();
