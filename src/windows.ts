import type {Clip,Pose} from './animation.js';
// Each surface has a permanent band. Ordinary focus can never cover config or speech.
export const layers={background:10,monitor:200,settings:4000,debug:4500,voice:5000};
export class WindowManager {
 constructor(){document.querySelectorAll<HTMLElement>('.window[data-drag],.monitor').forEach(win=>{
 win.addEventListener('pointerdown',()=>this.front(win));const bar=win.querySelector<HTMLElement>('.titlebar');if(!bar||!win.hasAttribute('data-drag'))return;
 let drag:{x:number;y:number;left:number;top:number}|null=null;
 bar.addEventListener('pointerdown',e=>{if((e.target as HTMLElement).closest('button'))return;const r=win.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,left:r.left,top:r.top};Object.assign(win.style,{position:'fixed',margin:'0',width:r.width+'px',left:r.left+'px',top:r.top+'px',right:'auto',bottom:'auto'});bar.setPointerCapture(e.pointerId);});
 bar.addEventListener('pointermove',e=>{if(!drag)return;win.style.left=Math.max(0,Math.min(innerWidth-win.offsetWidth,drag.left+e.clientX-drag.x))+'px';win.style.top=Math.max(0,Math.min(innerHeight-35,drag.top+e.clientY-drag.y))+'px';});
 const end=()=>{drag=null;};bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);
 });window.addEventListener('resize',()=>this.reset());}
 front(win:HTMLElement){const list=Array.from(document.querySelectorAll<HTMLElement>('.window[data-drag],.monitor')).filter(w=>w!==win).sort((a,b)=>Number(a.style.zIndex||10)-Number(b.style.zIndex||10));list.forEach((w,i)=>w.style.zIndex=String(layers.background+i));win.style.zIndex=String(layers.monitor);}
 reset(){document.querySelectorAll<HTMLElement>('[data-drag]').forEach(w=>{for(const p of ['position','margin','width','left','top','right','bottom','z-index'])w.style.removeProperty(p);});}
}
export function reactionOffset(p:Pose,clip:Clip|null,elapsed:number,reduced=false):{x:number;y:number} {
 if(!clip||reduced)return {x:0,y:0};
 const end=Math.min(1,Math.max(0,(clip.duration-elapsed)/.24));
 const settle=1-Math.exp(-elapsed*12)*Math.cos(elapsed*22),hop=Math.sin(elapsed*15)*Math.exp(-elapsed*3)*end;
 const energetic=clip.kind==='happy'||clip.kind==='curious'||clip.kind==='angry';
 return {x:Math.round(p.gazeX*18*settle+p.tilt*5+(energetic?hop*5:0)),y:Math.round(p.gazeY*10*settle-p.bounce*8-(energetic?Math.abs(hop)*10:0))};
}
