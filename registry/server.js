// L Launcher players registry - tiny server. Deploy free on Render / Railway / Koyeb. Start: node server.js
const http=require('http'),seen=new Map(),PORT=process.env.PORT||3000;
http.createServer((req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');const now=Date.now();
  if(req.method==='POST'&&req.url==='/ping'){let b='';
    req.on('data',d=>{b+=d;if(b.length>1e3)req.destroy()});
    req.on('end',()=>{try{const n=String(JSON.parse(b).name||'').trim();if(/^\w{3,16}$/.test(n)&&seen.size<5000)seen.set(n.toLowerCase(),now)}catch{}res.end('ok')});return}
  if(req.url==='/online'){for(const[k,v]of seen)if(now-v>90000)seen.delete(k);
    res.setHeader('Content-Type','application/json');return res.end(JSON.stringify([...seen.keys()]))}
  res.end('L Launcher registry');
}).listen(PORT,()=>console.log('registry on',PORT));
