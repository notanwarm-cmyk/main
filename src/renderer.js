const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let S,I=[],V=[],IN=new Set(),ENV={},sel=null,news='',tm,ready=false,pend=null,pname='',pid='';const run=new Set();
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
 tip1:'تحتاج Java 21 مثبتة لتشغيل اللعبة (adoptium.net).',tip2:'اختر Fabric عند إنشاء النسخة لتحميل المودات وتفعيل التحسين التلقائي.',
 tip3:'المودات والريسورس باكات تُفلتر تلقائياً حسب إصدار النسخة.',tip4:'الحساب الأصلي: سجّل دخول Microsoft. الكراك: اكتب اسمك فقط.',tip5:'دبل كليك على النسخة لتشغيلها بسرعة.',
 s_opt:'تحسين الأداء: تثبيت مودات الأداء (مرة واحدة فقط)…',s_fabric:'تجهيز Fabric…',s_files:'تجهيز الملفات…',s_running:'اللعبة شغالة',s_starting:'جاري التشغيل…',
 e_nover:'لا يوجد إصدار متوافق مع',e_nopack:'لا يوجد إصدار Fabric لهذا المودباك',e_nofabric:'Fabric غير متوفر لهذا الإصدار',e_login:'سجّل دخول Microsoft أولاً',e_java:'Java غير مثبت — ثبّت Java 21 من adoptium.net',e_fail:'فشل تشغيل اللعبة'},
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
 tip1:'You need Java 21 installed to run the game (adoptium.net).',tip2:'Pick Fabric when creating an instance to install mods and enable auto optimization.',
 tip3:'Mods and resource packs are filtered automatically by the instance version.',tip4:'Premium: sign in with Microsoft. Cracked: just type a name.',tip5:'Double-click an instance to launch it fast.',
 s_opt:'Optimizing: installing performance mods (one time only)…',s_fabric:'Preparing Fabric…',s_files:'Preparing files…',s_running:'Game running',s_starting:'Starting…',
 e_nover:'No compatible version for',e_nopack:'No Fabric version of this modpack',e_nofabric:'Fabric is not available for this version',e_login:'Sign in with Microsoft first',e_java:'Java not found — install Java 21 from adoptium.net',e_fail:'Failed to start the game',
 e_fetch:'Fetch failed — check your internet / VPN',e_timeout:'Connection timed out',theme:'Theme',theme_liquid:'Liquid Glass',theme_mc:'Minecraft Squares',theme_normal:'Normal',accent:'Accent color',sounds:'UI Sounds',welcome_theme:'Choose your look',continue:'Continue',loadmore:'Loading more…'} };
Object.assign(T.ar,{useMc:'استخدم مجلد .minecraft الحالي (يحافظ على عوالمك ومودّاتك)',foundmc:'تم العثور على ماينكرافت مثبتة — سيتم استخدام ملفاتها بدون تحميل من جديد ✓',
 crash_t:'اللعبة أغلقت بشكل غير متوقع',crash_d:'آخر سطور السجل:',safe:'إعادة التشغيل في الوضع الآمن',registry:'رابط سيرفر لاعبي L Launcher (اختياري)',
 s_java:'تجهيز Java تلقائياً (مرة واحدة فقط)…',s_base:'التحقق من ملفات اللعبة…',
 e_fetch:'فشل الجلب — تأكد من الإنترنت أو الـ VPN',e_timeout:'انتهت مهلة الاتصال',theme:'الثيم',theme_liquid:'Liquid Glass',theme_mc:'مربعات ماينكرافت',theme_normal:'عادي',accent:'لون التمييز',sounds:'أصوات الواجهة',welcome_theme:'اختر شكل اللانشر',continue:'متابعة',loadmore:'جاري تحميل المزيد…'});
Object.assign(T.en,{useMc:'Use my existing .minecraft folder (keeps your worlds & mods)',foundmc:'Existing Minecraft found — its files will be reused, no re-download ✓',
 crash_t:'The game closed unexpectedly',crash_d:'Last log lines:',safe:'Relaunch in safe mode',registry:'L Launcher players server URL (optional)',
 s_java:'Setting up Java automatically (one time only)…',s_base:'Verifying game files…',
 e_fetch:'Fetch failed — check your internet / VPN',e_timeout:'Connection timed out',theme:'Theme',theme_liquid:'Liquid Glass',theme_mc:'Minecraft Squares',theme_normal:'Normal',accent:'Accent color',sounds:'UI Sounds',welcome_theme:'Choose your look',continue:'Continue',loadmore:'Loading more…'});
const t=k=>{const[c,a]=String(k).split(':');const v=(T[S.lang]||T.ar)[c];return v?v+(a?' '+a:''):k};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ic=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;
const toast=x=>{const e=$('#toast');e.textContent=t(x);e.classList.add('show');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('show'),3200)};
const saveS=()=>api.inv('cfg:set',S);
// ---------- sounds ----------
let actx=null;
const beep=(freq=420,dur=0.06,type='sine',vol=0.08)=>{
  if(!S||!S.sounds)return;
  try{
    if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
    const o=actx.createOscillator(),g=actx.createGain();
    o.type=type;o.frequency.value=freq;g.gain.value=vol;
    o.connect(g);g.connect(actx.destination);
    o.start();g.gain.exponentialRampToValueAtTime(0.001,actx.currentTime+dur);o.stop(actx.currentTime+dur);
  }catch{}
};
const sClick=()=>beep(520,0.05,'triangle',0.07);
const sOk=()=>beep(660,0.09,'sine',0.09);
const sLaunch=()=>{beep(380,0.08,'sawtooth',0.06);setTimeout(()=>beep(520,0.12,'sine',0.08),80)};
// ---------- theme ----------
function applyTheme(){
  const root=document.documentElement;
  root.dataset.theme=S.theme||'liquid';
  root.style.setProperty('--accent',S.accent||'#a1a1aa');
  if((S.theme||'liquid')==='mc'){
    root.style.setProperty('--radius','4px');
    root.style.setProperty('--blur','0px');
  }else if(S.theme==='normal'){
    root.style.setProperty('--radius','10px');
    root.style.setProperty('--blur','8px');
  }else{
    root.style.setProperty('--radius','18px');
    root.style.setProperty('--blur','26px');
  }
}
const fmt=ms=>{const s=Math.floor(ms/1e3),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}h ${m}m`:m?`${m}m ${s%60}s`:`${s}s`};
const cur=()=>I.find(x=>x.id===sel);
const lab=i=>`${i.version} · ${i.loader==='fabric'?'Fabric':'Vanilla'}`;
const icon=i=>i.icon?`<img class="ico" src="${esc(i.icon)}">`:`<div class="ico">${esc((i.name||'?')[0].toUpperCase())}</div>`;

// ---------- starfield ----------
(()=>{const c=$('#stars'),x=c.getContext('2d');let W,H,st=[],sh=[];
 const rs=()=>{W=c.width=innerWidth;H=c.height=innerHeight};rs();onresize=rs;
 for(let i=0;i<170;i++)st.push({x:Math.random()*2e3,y:Math.random()*1200,r:Math.random()*1.4+.3,s:Math.random()*.22+.04,p:Math.random()*6});
 (function f(q){x.clearRect(0,0,W,H);
  for(const s of st){s.x-=s.s;if(s.x<0)s.x=W;const a=.3+.7*Math.abs(Math.sin(q/900+s.p));
   x.fillStyle=`rgba(255,255,255,${a})`;x.beginPath();x.arc(s.x%W,s.y%H,s.r,0,7);x.fill();}
  if(Math.random()<.008)sh.push({x:Math.random()*W,y:Math.random()*H*.5,l:0});
  sh=sh.filter(s=>s.l<40);for(const s of sh){s.l++;s.x-=14;s.y+=7;const g=x.createLinearGradient(s.x,s.y,s.x+90,s.y-45);
   g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'transparent');x.strokeStyle=g;x.lineWidth=1.6;x.beginPath();x.moveTo(s.x,s.y);x.lineTo(s.x+90,s.y-45);x.stroke();}
  requestAnimationFrame(f)})(0);})();

// ---------- modal ----------
function modal(html,cls=''){
 const o=$('#modal');o.innerHTML=`<div class="md glass ${cls}"><button class="mx">${ic('x')}</button>${html}</div>`;
 const close=()=>{o.innerHTML='';document.removeEventListener('keydown',kd)},kd=e=>e.key==='Escape'&&close();
 o.onmousedown=e=>{if(e.target===o)close()};o.querySelector('.mx').onclick=close;document.addEventListener('keydown',kd);
 const m=o.firstChild;return{el:m,q:s=>m.querySelector(s),qa:s=>[...m.querySelectorAll(s)],close};
}

// ---------- main render ----------
function apply(){const r=S.lang==='ar';document.documentElement.lang=S.lang;document.documentElement.dir=r?'rtl':'ltr';
 document.documentElement.style.setProperty('--td',r?'rtl':'ltr');
 $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$('#langl').textContent=r?'EN':'عربي';
 applyTheme();draw();}
function draw(){
 const c=$('#cen');c.classList.toggle('empty',!I.length);
 c.innerHTML=I.length?'':`<div class="welcome"><h1>${t('welcome')}</h1><p>${t('welcome2')}</p></div>`;
 I.forEach((i,k)=>{const d=document.createElement('div');d.className='inst'+(i.id===sel?' sel':'');d.style.animationDelay=k*30+'ms';
  d.innerHTML=`${icon(i)}<b>${esc(i.name)}</b><small>${lab(i)}</small>${run.has(i.id)?'<span class="live"></span>':''}`;
  d.onclick=()=>{sel=i.id;draw()};d.ondblclick=()=>go(i.id);c.appendChild(d)});
 const it=cur(),pv=$('#pv');
 pv.innerHTML=it?`${icon(it)}<b>${esc(it.name)}</b><span>${lab(it)}</span><span>${it.last?t('last')+' '+new Date(it.last).toLocaleDateString():t('never')}</span><span>${fmt(it.played||0)}</span>`
  :`<span>${ic('box')}</span><span>${t('nosel')}</span>`;
 $$('.ra button').forEach(b=>b.disabled=!it||(b.dataset.act==='kill'?!run.has(sel):b.dataset.act==='launch'&&run.has(sel)));
 $('#sl').textContent=it?`${t('selected')} ${it.name}`:t('nosel');
 $('#sr').textContent=`${t('playtime')} ${fmt(I.reduce((a,x)=>a+(x.played||0),0))}`;
 if(!run.size)$('#nt').textContent=news?`${t('latest')} ${news}`:t('loadingnews');
 const pr=S.mode==='premium',n=pr?(pname||t('premium')):(S.username||'Player');$('#an').textContent=n;
 const av=$('#av');
 if(pr&&pid){
   av.hidden=false;av.onerror=()=>av.hidden=true;av.src=`https://mc-heads.net/avatar/${pid}/32`;
 }else{
   // Cracked: black skin with question mark
   av.hidden=false;
   av.src='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="#111"/><text x="16" y="22" text-anchor="middle" font-size="18" font-family="Arial" fill="#666">?</text></svg>`);
 }
}
const reload=async()=>{I=await api.inv('inst:list');if(sel&&!cur())sel=null;draw()};

// ---------- launch ----------
async function go(id,safe=false){if(run.has(id))return;const it=I.find(x=>x.id===id);run.add(id);sel=id;draw();$('#nt').textContent=t('s_starting');
 const r=await api.inv('launch',{id,safe});
 if(!r.ok){run.delete(id);$('#nt').textContent=t(r.err);toast(r.err);draw();setTimeout(draw,4000)}}
api.on('status',k=>$('#nt').textContent=t(k));
api.on('progress',p=>{if(p.total)$('#bar').style.width=Math.round(p.n/p.total*100)+'%';$('#nt').textContent=`${t('dl')} ${p.t}… ${p.n}/${p.total}`});
api.on('running',()=>{$('#nt').textContent=t('s_running');$('#bar').style.width='0'});
api.on('closed',async d=>{run.delete(d.id);$('#bar').style.width='0';await reload();
 if(d.code){const m=modal(`<h2>${t('crash_t')}</h2><span class="hint">${t('crash_d')}</span><textarea readonly>${esc(d.tail)}</textarea><button class="btn" id="sf">${t('safe')}</button>`);
  m.q('#sf').onclick=()=>{m.close();go(d.id,true)}}else toast('ended')});
api.on('autolaunch',id=>{if(ready)go(id);else pend=id});

// ---------- browse (shared) ----------
async function browse(g,{type,mc,loader,q,act}){
 g.innerHTML=`<span class="hint">${t('loading')}</span>`;
 if(type==='mod'&&loader==='vanilla'){g.innerHTML=`<span class="hint">${t('needfabric')}</span>`;return}
 let offset=0,total=Infinity,loading=false,seen=new Set();
 const makeCard=(p,i)=>{
  const d=document.createElement('div');d.className='card';d.dataset.id=p.id;d.style.animationDelay=Math.min(i,8)*25+'ms';
  d.innerHTML=`${p.icon?`<img src="${esc(p.icon)}" loading="lazy">`:'<div class="ph"></div>'}<div><b>${esc(p.title)}</b><small>${esc(p.desc||'')}</small><button>${ic('dl')}<span>${t('install')}</span></button></div>`;
  const bt=d.querySelector('button'),sp=bt.querySelector('span');
  bt.onclick=async()=>{sClick();bt.disabled=true;sp.textContent=t('installing');const x=await act(p);
   sp.textContent=x.ok?t('done'):t('install');if(x.ok){bt.querySelector('use').setAttribute('href','#i-ok');sOk()}bt.disabled=x.ok;
   toast(x.ok?`${t('installedt')} ${p.title}`:x.err)};
  return d;
 };
 const loadMore=async(reset=false)=>{
  if(loading)return;if(reset){offset=0;total=Infinity;seen.clear();g.innerHTML=''}
  if(offset>=total)return;loading=true;
  const more=document.createElement('span');more.className='hint loadmore';more.textContent=t('loadmore');if(!reset)g.appendChild(more);
  try{
   const r=await api.inv('search',{q,type,mc,loader,offset});
   if(more.parentNode)more.remove();
   if(r.err){if(reset)g.innerHTML=`<span class="hint">${t(r.err==='e_fetch'||r.err==='e_timeout'?r.err:'neterr')}</span>`;loading=false;return}
   total=r.total||0;
   if(reset&&!r.hits.length){g.innerHTML=`<span class="hint">${t('none')}</span>`;loading=false;return}
   r.hits.forEach((p,i)=>{if(seen.has(p.id))return;seen.add(p.id);g.appendChild(makeCard(p,i))});
   offset+=r.hits.length;
   // Keep DOM light: remove cards far above viewport when list is huge
   const cards=[...g.querySelectorAll('.card')];
   if(cards.length>80){
    const keep=cards.slice(-60);
    cards.slice(0,-60).forEach(c=>c.remove());
   }
  }catch{if(more.parentNode)more.remove();if(reset)g.innerHTML=`<span class="hint">${t('neterr')}</span>`}
  loading=false;
 };
 // scroll listener on the grid / modal body
 const scroller=g.closest('.md')||g;
 scroller.onscroll=()=>{
  const el=scroller;
  if(el.scrollTop+el.clientHeight>el.scrollHeight-180)loadMore(false);
  // when scrolling back to top, we don't re-add removed ones (simple recycle)
 };
 await loadMore(true);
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
   m.q('#mk').onclick=async()=>{I=await api.inv('inst:save',{name:m.q('#an1').value||t('newname'),version:m.q('#av1').value,loader:m.q('#al1').value,ram:S.ram,useMc:!!(m.q('#amc')&&m.q('#amc').checked),optimize:!(m.q('#amc')&&m.q('#amc').checked)});
    sel=I[I.length-1].id;draw();m.close()};}
  else{pane.innerHTML=`<input id="mq" placeholder="${t('search')}"><div class="grid" style="grid-template-columns:1fr"></div>`;
   const g=pane.querySelector('.grid'),f=()=>browse(g,{type:'modpack',loader:'fabric',q:m.q('#mq').value,
    act:async p=>{const r=await api.inv('pack',{pid:p.id,title:p.title,icon:p.icon});if(r.ok){await reload();sel=I[I.length-1].id;draw()}return r}});
   m.q('#mq').oninput=debounce(f);f();}};
 m.qa('.seg button').forEach(b=>b.onclick=()=>{tab=b.dataset.k;R()});R();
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
  <label><span>${t('ram')}: <b id="er">${i.ram}</b> MB</span><input type="range" id="erg" min="1024" max="16384" step="512" value="${i.ram}"></label>
  <label class="chk"><input type="checkbox" id="eo"${i.optimize?' checked':''}><span>${t('opt')}</span></label>
  <button class="ghost" id="ef" style="align-self:flex-start">${ic('folder')}${t('r_folder')}</button>`;
  m.q('#el').value=i.loader;
  m.q('#en').onchange=e=>{upd({name:e.target.value||i.name});m.q('.et h3').textContent=it().name};
  m.q('#ev').onchange=e=>upd({version:e.target.value});m.q('#el').onchange=e=>upd({loader:e.target.value});
  m.q('#erg').oninput=e=>{m.q('#er').textContent=e.target.value};m.q('#erg').onchange=e=>upd({ram:+e.target.value});
  m.q('#eo').onchange=e=>upd({optimize:e.target.checked});m.q('#ef').onclick=()=>api.inv('folder',id)};
 const list=()=>{const i=it(),c=m.q('.ec');
  c.innerHTML=`<div class="row"><div class="seg"><button data-v="browse">${t('browse')}</button><button data-v="inst">${t('installed')}</button></div>
   <input class="q" placeholder="${t('search')}" value="${esc(q)}"><span class="hint">${t('compat')} ${i.version}${tab==='mod'?' • '+i.loader:''}</span></div><div class="grid"></div>`;
  const g=c.querySelector('.grid');c.querySelectorAll('.seg button').forEach(b=>{b.classList.toggle('on',b.dataset.v===view);b.onclick=()=>{view=b.dataset.v;list()}});
  const inp=c.querySelector('.q');inp.style.display=view==='browse'?'':'none';
  if(view==='browse'){const f=()=>browse(g,{type:tab,mc:i.version,loader:i.loader,q:inp.value,act:p=>api.inv('install',{id:p.id,iid:id,type:tab})});
   inp.oninput=debounce(()=>{q=inp.value;f()});f()}
  else api.inv('files',{id,type:tab}).then(fs=>{g.style.gridTemplateColumns='1fr';g.innerHTML=fs.length?'':`<span class="hint">${t('empty')}</span>`;
   fs.forEach(n=>{const d=document.createElement('div');d.className='fl';d.innerHTML=`<span>${esc(n)}</span><button>${ic('trash')}</button>`;
    d.querySelector('button').onclick=async()=>{await api.inv('rmfile',{id,type:tab,name:n});d.remove()};g.appendChild(d)})})};
 R();
}

// ---------- dialogs ----------
function settings(){const m=modal(`<h2>${t('settings')}</h2>`+`
 <label>${t('lang')}<select id="sl1"><option value="ar">العربية</option><option value="en">English</option></select></label>
 <label>${t('theme')}<select id="sth"><option value="liquid">${t('theme_liquid')}</option><option value="mc">${t('theme_mc')}</option><option value="normal">${t('theme_normal')}</option></select></label>
 <label>${t('accent')}<input type="color" id="sac" value="${esc(S.accent||'#a1a1aa')}"></label>
 <label class="chk"><input type="checkbox" id="ssnd" ${S.sounds!==false?'checked':''}> ${t('sounds')}</label>
 <label><span>${t('defram')}: <b id="sr1">${S.ram}</b> MB</span><input type="range" id="sg" min="1024" max="16384" step="512" value="${S.ram}"></label>
 <label>${t('java')}<input id="sj" placeholder="auto" value="${esc(S.java)}"></label>
 <label>${t('registry')}<input id="sreg" placeholder="https://..." value="${esc(S.registry||'')}"></label>`);
 m.q('#sreg').onchange=e=>{S.registry=e.target.value.trim().replace(/\/$/,'');saveS()};
 m.q('#sl1').value=S.lang;
 m.q('#sl1').onchange=e=>{S.lang=e.target.value;saveS();apply();m.close()};
 m.q('#sth').value=S.theme||'liquid';
 m.q('#sth').onchange=e=>{S.theme=e.target.value;saveS();applyTheme();sClick()};
 m.q('#sac').oninput=e=>{S.accent=e.target.value;saveS();applyTheme()};
 m.q('#ssnd').onchange=e=>{S.sounds=e.target.checked;saveS();if(S.sounds)sClick()};
 m.q('#sg').oninput=e=>{m.q('#sr1').textContent=e.target.value;S.ram=+e.target.value;saveS()};
 m.q('#sj').onchange=e=>{S.java=e.target.value;saveS()}}
function account(){const m=modal(`<h2>${t('account')}</h2><div class="seg"><button data-m="cracked">${t('cracked')}</button><button data-m="premium">${t('premium')}</button></div>
 <input id="un" placeholder="${t('uname')}" maxlength="16" value="${esc(S.username)}"><button class="ghost" id="lg">${t('login')}</button>`);
 const R=()=>{m.qa('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));m.q('#un').style.display=S.mode==='cracked'?'':'none';m.q('#lg').style.display=S.mode==='premium'?'':'none'};
 m.qa('.seg button').forEach(b=>b.onclick=()=>{sClick();S.mode=b.dataset.m;saveS();R();draw()});
 m.q('#un').oninput=e=>{S.username=e.target.value;saveS();draw()};
 m.q('#lg').onclick=async()=>{try{const r=await api.inv('login');pname=r.name;pid=r.id;toast(`${t('logged')} ${r.name}`);sOk();draw();m.close()}catch{toast('loginfail')}};R()}
function help(){modal(`<h2>${t('helpt')}</h2><ul class="tips">${[1,2,3,4,5].map(n=>`<li>${t('tip'+n)}</li>`).join('')}</ul><button class="ghost" onclick="api.inv('open','https://adoptium.net')">${ic('globe')}Java 21 (Adoptium)</button>`)}
function firstRunTheme(){
 if(!S.firstRun)return;
 const m=modal(`<h2>${t('welcome_theme')}</h2>
  <div class="seg themesel">
   <button data-th="liquid" class="on">${t('theme_liquid')}</button>
   <button data-th="mc">${t('theme_mc')}</button>
   <button data-th="normal">${t('theme_normal')}</button>
  </div>
  <label>${t('accent')}<input type="color" id="fr-ac" value="#a1a1aa"></label>
  <label class="chk"><input type="checkbox" id="fr-snd" checked> ${t('sounds')}</label>
  <button class="btn" id="fr-go">${t('continue')}</button>`,'first-run');
 let th='liquid';
 m.qa('[data-th]').forEach(b=>b.onclick=()=>{th=b.dataset.th;m.qa('[data-th]').forEach(x=>x.classList.toggle('on',x===b));S.theme=th;applyTheme();sClick()});
 m.q('#fr-ac').oninput=e=>{S.accent=e.target.value;applyTheme()};
 m.q('#fr-snd').onchange=e=>{S.sounds=e.target.checked};
 m.q('#fr-go').onclick=()=>{S.theme=th;S.accent=m.q('#fr-ac').value;S.sounds=m.q('#fr-snd').checked;S.firstRun=false;saveS();applyTheme();sOk();m.close()};
}

// ---------- actions ----------
const A={add:()=>{sClick();addInst()},root:()=>{sClick();api.inv('folder')},settings:()=>{sClick();settings()},help:()=>{sClick();help()},lang:()=>{sClick();S.lang=S.lang==='ar'?'en':'ar';saveS();apply()},
 launch:()=>{sLaunch();go(sel)},kill:()=>{sClick();api.inv('kill',sel)},edit:()=>{sClick();edit(sel)},folder:()=>{sClick();api.inv('folder',sel)},
 export:async()=>{sClick();await api.inv('inst:export',sel);toast('exported')},
 copy:async()=>{sClick();I=await api.inv('inst:copy',sel);sel=I[I.length-1].id;draw()},
 del:async()=>{sClick();if(confirm(t('confdel'))){I=await api.inv('inst:del',sel);sel=null;draw()}},
 short:async()=>{sClick();await api.inv('inst:short',sel);toast('shortok')}};
$$('[data-act]').forEach(b=>b.onclick=()=>A[b.dataset.act]());
$('#acc').onclick=()=>{sClick();account()};

(async()=>{S=await api.inv('cfg:get');I=await api.inv('inst:list');apply();ready=true;
api.inv('env').then(e=>ENV=e);api.inv('installed').then(a=>IN=new Set(a));
 api.inv('auth:restore').then(r=>{if(r){pname=r.name;pid=r.id;draw()}});
 api.inv('news').then(n=>{news=n||'';if(!run.size)draw()});
 api.inv('versions').then(v=>V=v).catch(()=>toast('verfail'));
 if(S.firstRun)setTimeout(firstRunTheme,400);
 if(pend)go(pend)})();
