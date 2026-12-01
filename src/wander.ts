export type Point={x:number;y:number};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export class Wander {
 position:Point={x:0,y:0};target:Point={x:0,y:0};from:Point={x:0,y:0};
 elapsed=0;duration=4;wait=9;moving=false;
 constructor(private random=Math.random){}
 travel(point:Point){this.from={...this.position};this.target={x:clamp(point.x,-1,1),y:clamp(point.y,-1,1)};this.elapsed=0;this.duration=3+this.random()*4;this.moving=true;this.wait=14+this.random()*28;}
 update(dt:number,enabled=true,paused=false){if(!enabled||paused)return this.position;
 if(this.moving){this.elapsed+=dt;const t=clamp(this.elapsed/this.duration,0,1),s=t*t*(3-2*t);this.position={x:this.from.x+(this.target.x-this.from.x)*s,y:this.from.y+(this.target.y-this.from.y)*s};if(t===1)this.moving=false;}
 else {this.wait-=dt;if(this.wait<=0)this.travel(this.random()<.22?{x:0,y:0}:{x:this.random()*2-1,y:(this.random()*2-1)*.8});}
 return this.position;
 }
 reset(){this.travel({x:0,y:0});}
}
export function monitorPosition(p:Point,w:number,h:number,vw:number,vh:number,reaction:Point={x:0,y:0}):Point {
 const margin=12,minY=62,maxX=Math.max(margin,vw-w-margin),maxY=Math.max(minY,vh-h-34);
 return {x:clamp((vw-w)/2+p.x*Math.max(0,(vw-w)/2-margin)+reaction.x,margin,maxX),
 y:clamp((minY+maxY)/2+p.y*(maxY-minY)/2+reaction.y,minY,maxY)};
}
