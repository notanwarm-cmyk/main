const {contextBridge,ipcRenderer:r}=require('electron');
contextBridge.exposeInMainWorld('api',{
  inv:(c,d)=>r.invoke(c,d),
  on:(c,f)=>r.on(c,(_,d)=>f(d))
});
