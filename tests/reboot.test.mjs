import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {prepareReboot,waitForControl,bindReboot} from '../.test-build/reboot.js';
class Worker extends EventTarget {state='installing';postMessage(message){this.message=message;}}
class Container extends EventTarget {controller=null;async getRegistration(){return this.reg;}}
test('reboot waits for installation AND control before completing',async()=>{
 const sw=new Container(),worker=new Worker();let updates=0;
 sw.reg={update:async()=>{updates++;sw.reg.installing=worker;}};
 let done=false;const task=prepareReboot(sw,()=>{},1000).then(()=>done=true);
 await new Promise(r=>setTimeout(r,0));assert.equal(updates,1);assert.equal(done,false);
 worker.state='installed';worker.dispatchEvent(new Event('statechange'));assert.equal(worker.message.type,'SKIP_WAITING');
 worker.state='activated';worker.dispatchEvent(new Event('statechange'));await Promise.resolve();assert.equal(done,false);
 sw.controller=worker;sw.dispatchEvent(new Event('controllerchange'));await task;assert.equal(done,true);
});
test('waiting worker and already controlled worker are both handled',async()=>{
 const sw=new Container(),worker=new Worker();worker.state='installed';sw.reg={waiting:worker,update:async()=>{}};
 const task=prepareReboot(sw,()=>{},1000);await new Promise(r=>setTimeout(r,0));assert.equal(worker.message.type,'SKIP_WAITING');
 worker.state='activated';sw.controller=worker;sw.dispatchEvent(new Event('controllerchange'));await task;
 await waitForControl(worker,sw,100);
});
test('offline, missing registration, stalled update and failed install allow saved-version reboot',async()=>{
 for(const mode of ['offline','missing','stalled','failed']){
  const sw=new Container();const messages=[];
  sw.reg=mode==='missing'?undefined:{update:()=>mode==='stalled'?new Promise(()=>{}):mode==='offline'?Promise.reject(new Error('offline')):Promise.resolve()};
  if(mode==='failed'){const worker=new Worker();worker.state='redundant';sw.reg.installing=worker;}
  await prepareReboot(sw,m=>messages.push(m),15);assert.ok(messages.length>0);
 }
 await prepareReboot(undefined,()=>{},15);
});
test('button prevents repeated reloads and leaves settings untouched',async()=>{
 const old=Object.fromEntries(['window','navigator','localStorage'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 let reloads=0,stops=0;const saved='{"hue":250}';
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{}});
 globalThis.window={location:{reload(){reloads++;}}};globalThis.localStorage={getItem(){return saved;},clear(){throw Error('settings erased');},removeItem(){throw Error('settings erased');}};
 try{const button=new EventTarget();button.setAttribute=()=>{};bindReboot(button,{},()=>stops++);button.dispatchEvent(new Event('click'));button.dispatchEvent(new Event('click'));await new Promise(r=>setTimeout(r,0));assert.equal(reloads,1);assert.equal(stops,1);assert.equal(localStorage.getItem(),saved);assert.equal(button.disabled,true);}
 finally{for(const [k,v]of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k];}
});
test('offline navigation serves cached entry without any network call',async()=>{
 const listeners={},cached={body:'saved HTML'};let response;
 const self={location:{origin:'https://example.test'},addEventListener:(k,fn)=>listeners[k]=fn};
 vm.runInNewContext(await readFile('public/sw.js','utf8'),{self,URL,Response,caches:{open:async()=>({match:async key=>key==='./index.html'?cached:undefined})},fetch:()=>{throw Error('offline network must not be used');}});
 listeners.fetch({request:{method:'GET',url:'https://example.test/entity-monitor/',mode:'navigate'},respondWith(p){response=p;}});
 assert.equal(await response,cached);
});
