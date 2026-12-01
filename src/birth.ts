// Short-lived ASCII motes coalesce around the emerging entity; no timers or retained particles.
export class BirthField {
 private canvas=document.createElement('canvas');private ctx:CanvasRenderingContext2D;
 constructor(){this.canvas.id='birth-field';this.canvas.setAttribute('aria-hidden','true');document.body.append(this.canvas);this.ctx=this.canvas.getContext('2d')!;}
 draw(time:number,color:string,reduced:boolean){
  if(!this.canvas.isConnected)return;
  const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,2);
  if(this.canvas.width!==w*dpr||this.canvas.height!==h*dpr){this.canvas.width=w*dpr;this.canvas.height=h*dpr;}
  const ctx=this.ctx;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const life=Math.max(0,Math.min(1,(time-1.5)/1.1))*Math.max(0,Math.min(1,(5.8-time)/1.1));
  if(!life)return;
  ctx.fillStyle=color;ctx.font='11px Menlo, monospace';ctx.shadowColor=color;ctx.shadowBlur=reduced?0:6;
  for(let i=0;i<(reduced?32:160);i++){
   const seed=(i*0.61803398875)%1,angle=i*2.39996;
   const phase=reduced?0:Math.max(0,time-1.5)*(.12+seed*.12);
   const radius=((seed+1-phase)%1+1)%1;
   const x=w/2+Math.cos(angle)*radius*w*.65,y=h/2+Math.sin(angle)*radius*h*.65;
   ctx.globalAlpha=life*(.15+seed*.45)*Math.min(1,radius*6);
   ctx.fillText(['·','+','01',':','*','::','░','.'][i%8],x,y);
  }
  ctx.globalAlpha=1;ctx.shadowBlur=0;
 }
 dispose(){this.canvas.remove();}
}
export const birthEase=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
