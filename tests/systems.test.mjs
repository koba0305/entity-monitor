import test from 'node:test';
import assert from 'node:assert/strict';
import {Wander,monitorPosition} from '../.test-build/wander.js';
import {speechLayout,overlaps} from '../.test-build/effects.js';
import {LoudnessGate,Microphone} from '../.test-build/microphone.js';
import {layers,reactionOffset} from '../.test-build/windows.js';
import {clips,neutral,accentPixels,starPixels,Animator} from '../.test-build/animation.js';
test('free travel holds at a destination independently of expressions; settings pause it',()=>{
 const w=new Wander(()=>.5);w.travel({x:1,y:-.5});for(let i=0;i<6*60;i++)w.update(1/60);
 assert.deepEqual(w.position,{x:1,y:-.5});const p={...w.position};w.update(8);assert.deepEqual(w.position,p);
 w.travel({x:-1,y:.5});w.update(10,true,true);assert.deepEqual(w.position,p);w.update(6);assert.deepEqual(w.position,{x:-1,y:.5});
});
test('roaming stays within landscape/portrait viewport and keeps chrome accessible',()=>{
 for(const [vw,vh,w,h] of [[1024,768,500,490],[1366,1024,510,490],[768,1024,500,450],[390,844,320,371],[844,390,363,281]])for(const x of [-1,0,1])for(const y of [-1,0,1]){
 const p=monitorPosition({x,y},w,h,vw,vh,{x:22,y:14});assert.ok(p.x>=0&&p.y>=62);assert.ok(p.x+w<=vw&&p.y+h<=vh-30);
 }
});
test('all three speech layouts avoid the mouth and fit iPad/phone viewports',()=>{
 for(const [vw,vh] of [[1024,768],[1366,1024],[768,1024],[390,844],[844,390]])for(const side of [.25,.5,.75]){
  const mouth={x:vw*side-50,y:vh*.52,width:100,height:75};
  for(let variant=0;variant<3;variant++){const rects=speechLayout(mouth,vw,vh,variant);assert.equal(rects.length,variant===2?4:1);
  for(const r of rects){assert.ok(!overlaps(r,mouth),JSON.stringify({vw,vh,r,mouth}));assert.ok(r.x>=0&&r.y>=0&&r.x+r.width<=vw&&r.y+r.height<=vh);}}
 }
});
test('fixed layers keep config above focused windows and speech above all panels',()=>{
 assert.ok(layers.settings>layers.monitor);assert.ok(layers.voice>layers.settings);assert.ok(layers.voice>layers.debug);
 assert.deepEqual(reactionOffset(neutral,clips[0],.1,true),{x:0,y:0});
});
test('loudness gate ignores quiet audio, reacts to loud sustained input and rate-limits reactions',()=>{
 const gate=new LoudnessGate();let triggers=0;for(let i=0;i<120;i++)triggers+=Number(gate.update(.008,1/60,65));assert.equal(triggers,0);
 for(let i=0;i<60;i++)triggers+=Number(gate.update(.4,1/60,65));assert.equal(triggers,1);
 for(let i=0;i<120;i++)triggers+=Number(gate.update(.4,1/60,65));assert.equal(triggers,1);
});
test('all additional effect pixels stay inside the 17×17 grid',()=>{
 for(const c of clips){const a=new Animator();a.play(c);for(let t=0;t<c.duration;t+=.04){const p=a.update(.04);for(const [x,y] of [...accentPixels(p,t),...starPixels(p,t)])assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<17&&y>=0&&y<17,c.id);}}
});
test('microphone OFF during pending permission releases a late stream',async()=>{
 let resolve,stops=0,closed=0;const prior=Object.fromEntries(['window','navigator','document','isSecureContext'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 globalThis.isSecureContext=true;globalThis.document={hidden:false};globalThis.window={AudioContext:class {resume(){return Promise.resolve();}close(){closed++;return Promise.resolve();}}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:()=>new Promise(r=>resolve=r)}}});
 try{const mic=new Microphone(()=>{});const pending=mic.start();await Promise.resolve();mic.stop();resolve({getTracks:()=>[{stop(){stops++;}}]});await pending;assert.equal(mic.active,false);assert.equal(mic.pending,false);assert.equal(stops,1);assert.ok(closed>=1);}
 finally{for(const [k,v]of Object.entries(prior))if(v===undefined)delete globalThis[k];else Object.defineProperty(globalThis,k,v);}
});
test('rant streams spread across the display and remain anchored per utterance',()=>{
 const mouth={x:462,y:390,width:180,height:120};
 for(const variant of [2,3])for(const seed of [.05,.3,.65,.95]){
  const rects=speechLayout(mouth,1194,834,variant,seed);
  assert.equal(rects.length,4);
  assert.ok(Math.max(...rects.map(r=>r.x))-Math.min(...rects.map(r=>r.x))>450);
  assert.ok(Math.max(...rects.map(r=>r.y))-Math.min(...rects.map(r=>r.y))>250);
  for(const r of rects)assert.ok(!overlaps(r,mouth));
  assert.deepEqual(rects,speechLayout(mouth,1194,834,variant,seed));
 }
});
