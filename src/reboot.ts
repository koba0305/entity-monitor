// Never clear localStorage or unregister the worker: both settings and offline assets survive.
export async function bounded<T>(task:Promise<T>,ms:number):Promise<T>{
 let timer:ReturnType<typeof setTimeout>|undefined;
 try{return await Promise.race([task,new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error('timeout')),ms);})]);}
 finally{clearTimeout(timer);}
}
export function waitForControl(worker:ServiceWorker,container:ServiceWorkerContainer,ms:number):Promise<void>{
 return new Promise((resolve,reject)=>{
  let timer:ReturnType<typeof setTimeout>;
  const clean=()=>{clearTimeout(timer);worker.removeEventListener('statechange',check);container.removeEventListener('controllerchange',check);};
  const check=()=>{
   if(worker.state==='redundant'){clean();reject(new Error('installation failed'));}
   else if(worker.state==='activated'&&container.controller===worker){clean();resolve();}
   else if(worker.state==='installed')worker.postMessage({type:'SKIP_WAITING'});
  };
  worker.addEventListener('statechange',check);container.addEventListener('controllerchange',check);
  timer=setTimeout(()=>{clean();reject(new Error('activation timeout'));},ms);check();
 });
}
export async function prepareReboot(container:ServiceWorkerContainer|undefined,status:(message:string)=>void,timeout=10000){
 if(!container){status('REBOOTING / 再起動中…');return;}
 try{
  status('CHECKING UPDATE / 更新を確認中…');
  const reg=await bounded(container.getRegistration(),timeout);
  if(!reg)return;
  // Also try when navigator.onLine reports offline: it is only a connectivity hint.
  try{await bounded(reg.update(),timeout);}catch{/* Keep the complete saved version if offline. */}
  const worker=reg.installing||reg.waiting||(reg.active?.state==='activating'?reg.active:null);
  if(worker){status('APPLYING UPDATE / 更新を適用中…');await waitForControl(worker,container,timeout);}
  status('REBOOTING / 保存済みのアプリで再起動…');
 }catch{status('REBOOTING / 現在のバージョンで再起動…');}
}
export function bindReboot(button:HTMLButtonElement,status:HTMLElement,beforeReload:()=>void){
 let busy=false;
 button.addEventListener('click',async()=>{
  if(busy)return;busy=true;button.disabled=true;button.setAttribute('aria-busy','true');
  await prepareReboot('serviceWorker' in navigator?navigator.serviceWorker:undefined,message=>{status.textContent=message;});
  beforeReload();window.location.reload();
 });
}
