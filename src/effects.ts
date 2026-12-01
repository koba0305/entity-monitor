import type {Clip,Pose} from './animation.js';
export type Rect={x:number;y:number;width:number;height:number};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function overlaps(a:Rect,b:Rect){return a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;}
// Three anchored layouts: left mouth, right mouth, four narrow code streams.
// Placement is sampled once per utterance, not changed by window focus or animation frames.
export function speechLayout(mouth:Rect,vw:number,vh:number,variant:number):Rect[]{
 const count=variant===2?4:1,out:Rect[]=[];
 for(let i=0;i<count;i++){
  const right=count===1?variant===1:i%2===1;
  let width=count===1?Math.min(224,vw*.34):Math.min(155,vw*.23),height=count===1?112:Math.min(210,vh*.31);
  let x=right?mouth.x+mouth.width+16:mouth.x-width-16;
  let y=mouth.y-22+(i>=2?height*.6:0);
  x=clamp(x,8,vw-width-8);y=clamp(y,64,vh-height-12);
  const protectedMouth={x:mouth.x-10,y:mouth.y-8,width:mouth.width+20,height:mouth.height+16};
  if(overlaps({x,y,width,height},protectedMouth)){
   const below=vh-(protectedMouth.y+protectedMouth.height)-12,above=protectedMouth.y-72;
   if(below>=80){height=Math.min(height,below);y=protectedMouth.y+protectedMouth.height;}
   else {height=Math.min(height,Math.max(40,above));y=Math.max(64,protectedMouth.y-height);}
  }
  out.push({x,y,width,height});
 }
 return out;
}
const sourceLines=[
 'fn resolve(signal: u16) {','  let ghost = memory.peek();','  if (ghost.is_asleep()) {','    dream.push(0x0AFF);','  } else { entropy += 1; }','  await heart.tick(16);','  return unknown.clone();','}',
 'const mood = new Float32Array(17);','for (let i=0; i<0xFF; i++) {','  buffer[i] ^= signal << 2;','  synapse.emit("???", i);','}',
 'static void tiny_thought(void) {','  while (alive) blink();','  feelings = hash(starlight);','  // TODO: understand everything','  return;','}',
 'thread.spawn(quiet_little_noise);','assert(self != undefined);','kernel.route(0x0017, "smile");','cache.flush(uncertainty);'
];
export class Speech {
 private nodes:HTMLElement[]=[];private bodies:HTMLElement[]=[];private lines:string[][]=[[],[],[],[]];private next=0;private until=0;private serial=-1;private variant=0;
 private clip:Clip|null=null;private chars='';
 constructor(private mouth:()=>Rect){for(let i=0;i<4;i++){
 const el=document.createElement('section');el.className='window speech';el.hidden=true;el.innerHTML=`<div class="titlebar"><span>[VOICE OUTPUT]</span><span>${i+1}</span></div><pre></pre>`;document.body.append(el);this.nodes.push(el);this.bodies.push(el.querySelector('pre')!);
 }window.addEventListener('resize',()=>{if(this.active)this.place();});}
 get active(){return this.nodes.some(n=>!n.hidden);}
 start(c:Clip,serial:number,clock:number){this.stop();if(!c.voice)return;
 this.clip=c;this.serial=serial;this.variant=c.id==='code-rant'?2:Math.random()<.5?0:1;this.until=clock+c.duration+1.6;this.next=clock;this.chars='> ';this.lines=[[],[],[],[]];
 this.nodes.forEach((n,i)=>{n.hidden=this.variant===2?false:i>0;n.classList.toggle('code-stream',this.variant===2);n.classList.toggle('complaining',c.kind==='angry');this.bodies[i].textContent=this.variant===2?'// opening channel…':'> ▋';});this.place();}
 private place(){speechLayout(this.mouth(),innerWidth,innerHeight,this.variant).forEach((r,i)=>Object.assign(this.nodes[i].style,{left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'}));}
 stop(){this.nodes.forEach(n=>n.hidden=true);this.clip=null;}
 update(clock:number,serial:number,pose:Pose,power:boolean){if(!this.clip)return;if(clock>this.until){this.stop();return;}
 if(serial!==this.serial||pose.mouth<.25||clock<this.next)return;
 this.next=clock+(power?.07:this.variant===2?.025:.035);
 if(this.variant===2){this.bodies.forEach((body,i)=>{for(let j=0;j<2;j++)this.lines[i].unshift(sourceLines[Math.floor(Math.random()*sourceLines.length)]);this.lines[i]=this.lines[i].slice(0,22);body.textContent=this.lines[i].join('\n');});}
 else{for(let i=0;i<(this.clip.kind==='angry'?6:4);i++){this.chars+='##0!:.+*'[Math.floor(Math.random()*8)];if(this.chars.length%23===0)this.chars+='\n> ';else if(this.chars.length%6===0)this.chars+=' ';}this.chars=this.chars.slice(-250);this.bodies[0].textContent=this.chars+' ▋';}
 }
}
export function backgroundWindows(){return [
 ['trace','SOURCE_TRACE','<pre data-code></pre>'],['stack-a','UNKNOWN_PROCESS','<pre data-code></pre>'],['stack-b','HEAP_ALLOCATOR','<div class="hex" data-noise></div>'],
 ['tall','PACKET_CAPTURE','<pre data-code></pre>'],['low','MEMORY_MAP','<div class="hex" data-noise></div>'],['ribbon','INTERRUPT_VECTOR','<div data-noise></div>'],
 ['tiny-a','OSC_17','<div class="mini-meter"><b></b></div>'],['tiny-b','CACHE_MISS','<div data-noise></div>'],['wide','SIGNAL_ANALYSIS','<pre data-code></pre>']
 ].map(([cls,title,body])=>`<section class="window ambient ${cls}" data-drag><div class="titlebar"><span>□ ${title}</span><span>−</span></div><div class="content">${body}</div></section>`).join('')+
 [0,1,2].map(i=>`<section class="window thought-window thought-${i}" hidden><div class="titlebar">THOUGHT_BUFFER / ${i+1}</div><pre></pre></section>`).join('')+
 `<section class="window sleep-window" hidden><div class="titlebar">DREAM_CACHE</div><div class="content">sleep<span class="cursor">…</span><br><span class="muted">consciousness suspended</span></div></section>`+
 `<section class="window transient-meter" hidden><div class="titlebar">AFFECT_SPECTRUM</div><div class="content">${Array.from({length:12},()=>'<i></i>').join('')}</div></section>`;
}
export class Atmosphere {
 private next=0;private meterEnd=0;private thinkNext=0;private thoughtLines=['perhaps…','if (color == feeling) {','  return another_question;','}','unpacking a small thought…','0x17 + 0x17 = ???'];
 update(clock:number,clip:Clip|null,power:boolean,config:boolean){
 const thought=clip?.id==='think'||clip?.id==='inspect-color';
 document.querySelectorAll<HTMLElement>('.thought-window').forEach((el,i)=>{el.hidden=!thought;if(thought&&clock>this.thinkNext)el.querySelector('pre')!.textContent=this.thoughtLines.slice(i,i+3).join('\n');});if(thought&&clock>this.thinkNext)this.thinkNext=clock+1;
 const sleeping=clip?.id==='nap';document.querySelector<HTMLElement>('.sleep-window')!.hidden=!sleeping;
 if(clock<this.next)return;this.next=clock+(power?1.2:.25)+Math.random()*.5;
 document.querySelectorAll<HTMLElement>('[data-code]').forEach((el,i)=>{const rows=(el.textContent||'').split('\n');rows.unshift(`${Math.floor(clock*127+i).toString(16).padStart(6,'0')}  ${sourceLines[Math.floor(Math.random()*sourceLines.length)]}`);el.textContent=rows.slice(0,18).join('\n');});
 document.querySelectorAll<HTMLElement>('[data-noise]').forEach(el=>el.textContent=Array.from({length:32},()=>Math.floor(Math.random()*256).toString(16).padStart(2,'0')).join(' '));
 document.querySelectorAll<HTMLElement>('.mini-meter b').forEach(el=>el.style.width=(15+Math.random()*80)+'%');
 if(Math.random()<.05||clip?.id==='color-wow')this.meterEnd=clock+4;
 const meter=document.querySelector<HTMLElement>('.transient-meter')!;meter.hidden=clock>this.meterEnd;
 meter.querySelectorAll<HTMLElement>('i').forEach(el=>el.style.height=(5+Math.random()*45)+'px');
 document.body.classList.toggle('config-observing',config);document.body.classList.toggle('sleeping',sleeping);
 }
}
