import {clips,type Clip,type Kind} from './animation.js';
export type State={mood:number;energy:number;curiosity:number;irritation:number;sleepiness:number};
export class Behavior {
 state:State={mood:.68,energy:.75,curiosity:.6,irritation:.08,sleepiness:.12}; clock=0;next=3;recent:string[]=[];queue:string[]=[];quietUntil=0;
 constructor(private random= Math.random){}
 update(dt:number,busy:boolean):Clip|null{this.clock+=dt;const s=this.state;const r=this.random;
 s.irritation=Math.max(0,s.irritation-dt*.004);s.mood+=(.62-s.mood)*dt*.003;s.energy+=(.57+.23*Math.sin(this.clock/190)-s.energy)*dt*.005;s.sleepiness+=(.32+.3*Math.sin(this.clock/240)-s.sleepiness)*dt*.004;s.curiosity+=(.5+.3*Math.sin(this.clock/73)-s.curiosity)*dt*.006;
 if(busy||this.clock<this.next)return null;
 let chosen:Clip|undefined;
 if(this.queue.length){const id=this.queue.shift();chosen=clips.find(c=>c.id===id);}
 if(!chosen){let kind:Kind='quiet';const roll=r();if(this.clock>this.quietUntil&&roll>.67){kind=s.irritation>.4?'angry':s.sleepiness>.48?'sleep':roll>.97?'angry':roll>.93?'sad':roll>.82?'happy':'curious';}
 const pool=clips.filter(c=>c.kind===kind&&!this.recent.includes(c.id));const candidates=pool.length?pool:clips.filter(c=>c.kind===kind);
 chosen= r()<.48&&kind==='quiet'?clips[r()<.8?0:1]:candidates[Math.floor(r()*candidates.length)];
 if(this.recent.at(-1)===chosen.id)chosen=candidates.find(c=>c.id!==chosen!.id)??chosen;
 if(chosen.kind==='angry'&&['rage','complain','glitch'].includes(chosen.id)){this.queue=['frown',chosen.id,'sulk','calm'];const first=this.queue.shift();chosen=clips.find(c=>c.id===first)!;}
 if(['cry','closed-cry'].includes(chosen.id)){this.queue=['sad',chosen.id,'dry-eyes','recover'];const first=this.queue.shift();chosen=clips.find(c=>c.id===first)!;}
 if(r()<.07)this.quietUntil=this.clock+90+r()*120;
 }
 this.recent.push(chosen.id);this.recent=this.recent.slice(-5);this.next=this.clock+chosen.duration+.6+r()*3.5;return chosen;
 }
 touch(count:number,long=false,sleeping=false){
 this.queue=[];this.state.curiosity=Math.min(1,this.state.curiosity+.1);
 if(count>3)this.state.irritation=Math.min(1,this.state.irritation+.14);
 const small=['blink','touch-tilt','touch-squint','touch-one-eye'];
 const id=sleeping?'wake-startle':long?(this.state.sleepiness>.35?'sleepy':'think'):count>6||this.state.irritation>.6?'complain':count>3?'confused':small[Math.floor(this.random()*small.length)];
 this.next=this.clock+4;return clips.find(c=>c.id===id)!;
 }
}
