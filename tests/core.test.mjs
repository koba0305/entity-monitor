import test from 'node:test';
import assert from 'node:assert/strict';
import {Animator,clips,pixels,neutral,tearPixels} from '../.test-build/animation.js';
import {Behavior} from '../.test-build/behavior.js';
import {readFile,access} from 'node:fs/promises';
test('all clips are unique, finite, bounded and settle into neutral',()=>{assert.ok(clips.length>=40);assert.equal(new Set(clips.map(c=>c.id)).size,clips.length);for(const c of clips){const a=new Animator();a.play(c);for(let t=0;t<c.duration+.1;t+=1/60){const p=a.update(1/60);assert.ok(Object.values(p).every(Number.isFinite),c.id);for(const [x,y] of pixels(p,t))assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<17&&y>=0&&y<17,c.id);}assert.equal(a.current,null,c.id);assert.deepEqual(a.pose,neutral);}});
test('24 simulated hours keep state and memory bounded; no immediate repeats',()=>{let seed=73;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);const b=new Behavior(random);let busyUntil=0,last='',n=0;for(let t=0;t<86400;t++){const c=b.update(1,t<busyUntil);if(c){assert.notEqual(c.id,last);last=c.id;busyUntil=t+c.duration;n++;}assert.ok(Object.values(b.state).every(v=>v>=0&&v<=1));assert.ok(b.recent.length<=5);assert.ok(b.queue.length<=4);}assert.ok(n>1000);});
test('touch escalates and irritation subsequently recovers',()=>{const b=new Behavior(()=>0);assert.equal(b.touch(1).id,'blink');assert.equal(b.touch(4).id,'confused');assert.equal(b.touch(8).id,'complain');const before=b.state.irritation;for(let i=0;i<300;i++)b.update(1,true);assert.ok(b.state.irritation<before);});
test('every built asset is precached and local',async()=>{const sw=await readFile('dist/sw.js','utf8');const list=JSON.parse(sw.match(/const ASSETS=(\[[^;]+\])/)[1].replaceAll("'",'"'));assert.ok(list.some(p=>p.endsWith('.js')));assert.ok(list.some(p=>p.endsWith('.css')));for(const p of list)await access('dist/'+(p==='./'?'index.html':p.slice(2)));});

test('default face matches the supplied 17×17 reference: tall eyes and smile',()=>{
 const reference=[
 '.................','.................','.................','.................',
 '.....##...##.....','.....##...##.....','.....##...##.....','.....##...##.....',
 '.................','...##.......##...','...##.......##...',
 '.....#######.....','.....#######.....','.................','.................','.................','.................'];
 const actual=new Set(pixels(neutral,0).map(([x,y])=>`${x},${y}`));
 for(let y=0;y<17;y++)for(let x=0;x<17;x++)assert.equal(actual.has(`${x},${y}`),reference[y][x]==='#',`pixel ${x},${y}`);
});

test('eyelids descend from top while the bottom eye row stays at y=7',()=>{
 for(const eye of [1,.75,.5,.25,0]){
  const dots=pixels({...neutral,eye},0).filter(([x,y])=>x===5&&y<9);
  const height=Math.max(1,Math.round(eye*4));
  assert.equal(Math.min(...dots.map(([,y])=>y)),8-height);
  assert.equal(Math.max(...dots.map(([,y])=>y)),7);
 }
 assert.equal(clips.find(c=>c.id==='blink').duration,.22);
});
test('speech fills the mouth, opens upward one dot, and lowers fixed-width corners',()=>{
 for(const mouth of [.5,1,2,3]){
  const pts=new Set(pixels({...neutral,mouth},0).map(([x,y])=>`${x},${y}`));
  for(let x=5;x<=11;x++)for(let y=10;y<=12+Math.max(1,Math.round(mouth));y++)assert.ok(pts.has(`${x},${y}`));
  for(const x of [3,4,12,13]){assert.ok(!pts.has(`${x},9`));assert.ok(pts.has(`${x},10`));assert.ok(pts.has(`${x},11`));}
 }
 for(const c of clips)assert.equal(c.pose.smile,c.id==='blank'?0:2,c.id);
});
test('crying keeps the smile intact; falling tears occupy their own layer',()=>{
 for(const time of [0,.2,.8,1.4]){
  const p={...neutral,tear:2};
  assert.deepEqual(pixels(p,time),pixels(neutral,time));
  const tears=tearPixels(p,time);assert.ok(tears.length>=2);
  assert.ok(tears.every(([x,y])=>(x===5||x===10)&&y>=8&&y<17));
 }
 assert.notDeepEqual(tearPixels({...neutral,tear:2},0),tearPixels({...neutral,tear:2},.4));
});

test('tears follow gaze and emerge from the bottom of each eye',()=>{
 for(const gazeX of [-1,0,1]){
  const p={...neutral,tear:1,gazeX,gazeY:1};assert.deepEqual(tearPixels(p,0),[[5+gazeX,9]]);
 }
});
test('sideways looks lift the opposite smile corner',()=>{
 for(const gazeX of [-1,1]){
  const pts=new Set(pixels({...neutral,gazeX},0).map(([x,y])=>`${x},${y}`));
  assert.ok(pts.has(`${gazeX>0?3:12},8`));assert.ok(!pts.has(`${gazeX>0?12:3},8`));
 }
});
test('sleep is sustained and taps wake the entity promptly',()=>{
 const a=new Animator();a.play(clips.find(c=>c.id==='nap'));for(let i=0;i<20*60;i++)a.update(1/60);
 assert.equal(a.current.id,'nap');assert.equal(a.pose.eye,0);
 const b=new Behavior(()=>0);assert.equal(b.touch(1,false,true).id,'wake-startle');
 a.play(b.touch(1,false,true));a.update(.2);assert.ok(a.pose.eye>1);
});

test('production HTML loads compiled assets relative to the Pages subdirectory',async()=>{
 const html=await readFile('dist/index.html','utf8');
 assert.ok(!html.includes('/src/main.ts'));
 const assets=[...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(m=>m[1]);
 assert.ok(assets.length>=2);
 for(const asset of assets){assert.ok(asset.startsWith('./assets/'));assert.ok(new URL(asset,'https://koba0305.github.io/entity-monitor/').pathname.startsWith('/entity-monitor/assets/'));await access('dist/'+asset);}
});
