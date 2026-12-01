export type Pose = { eye:number; gazeX:number; gazeY:number; smile:number; mouth:number; brow:number; tilt:number; bounce:number; tear:number; glitch:number; asym:number; leftEye:number; rightEye:number; blush:number; sweat:number; tongue:number; star:number };
export const neutral:Pose={eye:1,gazeX:0,gazeY:0,smile:2,mouth:0,brow:0,tilt:0,bounce:0,tear:0,glitch:0,asym:0,leftEye:1,rightEye:1,blush:0,sweat:0,tongue:0,star:0};
export type Kind='quiet'|'happy'|'angry'|'sad'|'sleep'|'curious';
export type Clip={id:string;name:string;kind:Kind;duration:number;pose:Partial<Pose>;motion?:'blink'|'double'|'talk'|'laugh'|'shake'|'cry'|'nod'|'yawn'|'dart'|'wink';voice?:boolean};
const c=(id:string,name:string,kind:Kind,duration:number,pose:Partial<Pose>,motion?:Clip['motion'],voice=false):Clip=>({id,name,kind,duration: ['blink','double-blink','open','close','nap','code-rant'].includes(id)?duration:duration*(kind==='sleep'?.8:.58),pose:{...pose,smile:id==='blank'?0:2},motion,voice});
export const clips:Clip[]=[
 c('blink','瞬き','quiet',.22,{eye:0},'blink'),c('double-blink','二度瞬き','quiet',.44,{eye:0},'double'),
 c('close','ゆっくり目を閉じる','sleep',4,{eye:0}),c('open','ゆっくり目を開く','sleep',4,{eye:.15}),c('squint','目を細める','quiet',3,{eye:.35}),
 c('left','左を眺める','curious',3,{gazeX:-1}),c('right','右を眺める','curious',3,{gazeX:1}),c('up','上を見る','curious',3,{gazeY:-1}),c('down','下を見る','quiet',3,{gazeY:1}),
 c('daydream','ぼんやり','quiet',10,{eye:.65,gazeX:.4,smile:0}),c('sleepy','眠そう','sleep',7,{eye:.25,gazeY:1}),c('doze','うとうと','sleep',9,{eye:.1,tilt:1},'nod'),c('yawn','あくび','sleep',5,{eye:.15,mouth:3},'yawn'),c('surprise','びっくり','curious',3,{eye:1.5,mouth:2,smile:0}),
 c('smile','小さな微笑み','happy',5,{smile:1}),c('grin','満面の笑み','happy',5,{smile:2,eye:.7}),c('closed-laugh','目を閉じて笑う','happy',5,{eye:0,smile:2,bounce:.5},'laugh'),c('laugh','声のない笑い','happy',5,{eye:.4,smile:2,mouth:2},'laugh',true),c('chatter','楽しそうにおしゃべり','happy',6,{smile:1,mouth:2},'talk',true),c('giggle','笑いをこらえる','happy',4,{eye:.5,smile:1,asym:1},'shake'),c('bounce','小さく弾む','happy',4,{smile:1,bounce:1},'laugh'),
 c('frown','眉をひそめる','angry',4,{brow:1,smile:-1}),c('annoyed','不機嫌','angry',6,{eye:.4,brow:.5,smile:-1}),c('pout','笑顔でむっとする','angry',5,{smile:-2}),c('complain','文句を言う','angry',7,{brow:1,eye:.6,mouth:2,smile:-1},'talk',true),c('rage','小さな怒り','angry',5,{brow:1,smile:-2},'shake',true),c('glitch','信号のゆらぎ','angry',3,{glitch:1,brow:1}),c('sulk','怒ったあとの余韻','angry',12,{eye:.45,gazeX:-.7,smile:-1}),c('calm','徐々に落ち着く','quiet',8,{eye:.7,smile:0}),
 c('sad','目を伏せる','sad',6,{gazeY:1,eye:.6,smile:-1,brow:-1}),c('quiver','震える口','sad',5,{smile:-1,asym:.6},'shake'),c('tear','一粒の涙','sad',6,{tear:1,smile:-1}),c('cry','ぽろぽろ泣く','sad',8,{tear:2,eye:.5,smile:-1},'cry',true),c('closed-cry','目を閉じて泣く','sad',7,{tear:2,eye:0,smile:-1},'cry',true),c('dry-eyes','泣き止む','sad',4,{eye:.7},'double'),c('recover','元気を取り戻す','happy',9,{smile:.8}),
 c('notice','何かに気づく','curious',3,{gazeX:.8,eye:1.3}),c('think','考え込む','curious',7,{gazeY:-1,gazeX:.6,asym:1,smile:0}),c('confused','困惑','curious',5,{asym:1,brow:-.5,smile:-.5,tilt:1}),c('proud','得意げ','happy',5,{eye:.55,smile:1,asym:.5}),c('blank','無表情','quiet',8,{smile:0,eye:.8}),c('look-at-you','こちらを見る','curious',3,{eye:1.2,gazeX:0,gazeY:0}),c('silly','一瞬の変顔','happy',2,{asym:1,mouth:2,gazeX:-1}),c('mumble','ひとりごと','quiet',6,{mouth:1},'talk',true),
 c('blush','てれ顔','happy',6,{blush:1,gazeX:-.5,eye:.75,tilt:.4}),
 c('wink','ウインクと星','happy',4,{leftEye:0,tongue:1,star:1},'wink'),
 c('sweat','ひとすじの汗','curious',5,{sweat:1,asym:.6}),
 c('dart','目が泳ぐ','curious',5,{eye:.8,sweat:.5},'dart'),
 c('deadpan-talk','ジト目で愚痴','angry',9,{eye:.28,mouth:2,gazeX:.4},'talk',true),
 c('code-rant','高速コードを捲し立てる','angry',9,{eye:.55,mouth:2,brow:.4},'talk',true),
 c('nap','しばらく眠る','sleep',32,{eye:0}),
 c('wake-startle','慌てて起きる','curious',3,{eye:1.35,mouth:1,sweat:1,bounce:.6}),
 c('touch-tilt','小首をかしげる','curious',3,{tilt:.8,eye:.85}),
 c('touch-squint','タップに目を細める','happy',2,{eye:.45}),
 c('touch-one-eye','片目を細める','curious',3,{leftEye:.25,tilt:.5}),
 c('color-wow','色にびっくり','happy',3,{eye:1.25,mouth:1,blush:.5}),
 c('inspect-color','色を見回す','curious',5,{eye:1.1},'dart')
];
const smooth=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export class Animator {
 current:Clip|null=null; elapsed=0; pose={...neutral}; from={...neutral}; serial=0;
 play(clip:Clip){this.from={...this.pose};this.current=clip;this.elapsed=0;this.serial++}
 update(dt:number){const a=this.current;if(!a)return this.pose;this.elapsed+=dt;const p=this.elapsed/a.duration;
 const gentle=a.kind==='sleep'&&!['blink','double'].includes(a.motion??'');
 const enter=a.id==='nap'?1.3:gentle?a.duration*.23:.16,leave=a.id==='nap'?1:gentle?a.duration*.28:.24;
 let weight=smooth(this.elapsed/enter)*smooth((a.duration-this.elapsed)/leave);let target={...neutral,...a.pose};
 if(a.motion==='blink')target.eye=1-Math.sin(Math.PI*Math.min(1,p))**2;
 if(a.motion==='double')target.eye=1-Math.sin(Math.PI*Math.min(1,p)*2)**4;
 if(a.motion==='blink'||a.motion==='double')weight=1;
 if(a.id==='open'){target.eye=smooth(p);weight=1;}
 if(a.motion==='talk'||a.motion==='laugh'||a.motion==='cry'||a.voice)target.mouth=(a.pose.mouth??1.4)*Math.max(0,Math.sin(this.elapsed*(a.kind==='angry'?48:36)))*(a.motion==='cry'?(Math.sin(this.elapsed*3)>0?1:0):1);
 if(a.motion==='laugh')target.bounce=(a.pose.bounce??.5)*Math.abs(Math.sin(this.elapsed*15));
 if(a.motion==='shake'){target.tilt=Math.sin(this.elapsed*26)*.8;target.asym=Math.sin(this.elapsed*19)*.5;}
 if(a.motion==='dart'){target.gazeX=Math.sin(this.elapsed*8)>.25?1:-1;target.gazeY=Math.sin(this.elapsed*5)*.6;}
 if(a.motion==='wink'){target.leftEye=0;target.star=Math.sin(Math.PI*Math.min(1,p/.8));target.tongue=p>.18&&p<.75?1:0;}
 if(a.motion==='nod')target.bounce=Math.sin(this.elapsed*2)*.6;
 if(a.motion==='yawn')target.mouth=3*Math.sin(Math.PI*p);
 for(const key of Object.keys(neutral) as (keyof Pose)[]){const base=this.from[key]+(neutral[key]-this.from[key])*smooth(this.elapsed/enter);this.pose[key]=base+(target[key]-base)*weight;}
 if(p>=1){this.current=null;this.pose={...neutral};}return this.pose;
 }
}
// All features rasterize to integer coordinates on the same editable 17 × 17 grid.
export function pixels(p:Pose,time:number):[number,number][] {
 const points=new Set<string>();const dot=(x:number,y:number)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<17&&y>=0&&y<17)points.add(`${x},${y}`)};
 const gx=Math.round(p.gazeX),gy=Math.round(p.gazeY),shift=Math.round(p.bounce+p.tilt);
 [5,10].forEach((cx,i)=>{let h=Math.max(0,Math.min(6,Math.round(p.eye*(i?p.rightEye:p.leftEye)*4+(i? p.asym:0))));for(let x=0;x<2;x++)for(let y=0;y<Math.max(1,h);y++)dot(cx+x+gx,8-Math.max(1,h)+y+gy+shift+(i?Math.round(p.tilt):0));
 if(Math.abs(p.brow)>.35)for(let x=-1;x<=1;x++)dot(cx+x,(p.brow<0?4:3)+Math.round((i? -x:x)*p.brow)+shift);
 });
 // Smile corners retain their width; speech lowers them one dot, fills the center,
 // and opens the upper edge one dot. Looking sideways lifts the opposite corner.
 const speaking=p.mouth>.3;
 for(let x=-5;x<=5;x++){
  const corner=Math.abs(x)>3;
  const opposite=(p.gazeX>.45&&x<0)||(p.gazeX<-.45&&x>0);
  const y=11-Math.round(Math.max(0,p.smile))+Math.round(p.smile*(corner?0:1))+shift+(corner?(speaking?1:opposite?-1:0):0);
  dot(8+x,y);dot(8+x,y+1);
 }
 if(speaking){const depth=Math.min(3,Math.max(1,Math.round(p.mouth)));for(let x=5;x<=11;x++)for(let y=10;y<=12+depth;y++)dot(x,y+shift);}
 if(p.glitch>.4&&Math.sin(time*23)>.93){dot(2,8);dot(14,8);}
 return [...points].map(v=>v.split(',').map(Number) as [number,number]);
}

// Separate, dimmer layer: tears never recolor the smile or its corners.
export function tearPixels(p:Pose,time:number):[number,number][] {
 if(p.tear<=.25)return [];
 const out:[number,number][]=[];
 for(let side=0;side<(p.tear>1.2?2:1);side++){
  // Same eye anchor and gaze/tilt offsets as the bright eye layer.
  const x=(side?10:5)+Math.round(p.gazeX);
  const start=8+Math.round(p.gazeY)+Math.round(p.bounce+p.tilt)+(side?Math.round(p.tilt):0);
  const y=start+Math.floor((time*5+side*2)%Math.max(1,17-start));
  out.push([x,y]);if(y>start)out.push([x,y-1]);
 }
 return out.filter(([,y])=>y>=0&&y<17);
}
export function accentPixels(p:Pose,time:number):[number,number][] {
 const out=tearPixels(p,time),shift=Math.round(p.bounce+p.tilt);
 if(p.blush>.25)for(const x of [3,4,12,13])out.push([x,8+shift]);
 if(p.sweat>.25){const y=3+Math.floor(time*3)%6;out.push([13,y],[13,y+1],[14,y+1]);}
 if(p.tongue>.3)out.push([8,13+shift],[9,13+shift],[8,14+shift],[9,14+shift]);
 return out.filter(([x,y])=>x>=0&&x<17&&y>=0&&y<17);
}
export function starPixels(p:Pose,time:number):[number,number][] {
 if(p.star<.25)return [];
 const travel=Math.min(1,time/.65),cx=Math.round(5-3*travel),cy=Math.round(7-5*travel);
 const star=['..#..','#####','.###.','.#.#.','#...#'];
 const out:[number,number][]=[];star.forEach((row,y)=>{for(let x=0;x<5;x++)if(row[x]==='#')out.push([cx+x-2,cy+y-2]);});return out;
}
