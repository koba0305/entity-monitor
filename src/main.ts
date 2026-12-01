import './style.css';
import {Animator,clips,pixels,accentPixels,starPixels,type Clip} from './animation.js';
import {Behavior} from './behavior.js';
import {SettingsStore,presets,type Settings} from './settings.js';
import {WindowManager,reactionOffset} from './windows.js';
import {Wander,monitorPosition} from './wander.js';
import {Speech,Atmosphere,type Rect} from './effects.js';
import {Microphone} from './microphone.js';
import {mount} from './ui.js';
import {bindReboot} from './reboot.js';
import {birthEase} from './birth.js';
mount();
const $=<T extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<T>(q)!;
const settings=new SettingsStore(),animator=new Animator(),behavior=new Behavior(),windows=new WindowManager(),wander=new Wander(),atmosphere=new Atmosphere();
const face=$<HTMLCanvasElement>('#face'),ctx=face.getContext('2d')!,wave=$<HTMLCanvasElement>('#wave'),wx=wave.getContext('2d')!,monitor=$('.monitor');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let clock=0,noticeUntil=0,inspectAt=Infinity,colorReactionAt=-10,fw=0,fh=0;
let pointerAt=-100,gazeX=0,gazeY=0,downAt=0,downX=0,downY=0,taps:number[]=[],pointerActive=false;
const configOpen=()=>!$('.settings').hidden;
const clip=(id:string)=>clips.find(c=>c.id===id)!;
const logs:string[]=[];
function log(text:string){logs.push(`${new Date().toLocaleTimeString('en-GB')}  ${text}`);if(logs.length>6)logs.shift();$('#logs').textContent=logs.join('\n');}
function mouthRect():Rect {const r=face.getBoundingClientRect(),ratio=fw/Math.max(1,r.width),step=Math.max(1,Math.floor(Math.min(fw,fh)/17*settings.value.size/100))/Math.max(1,ratio);const ox=(r.width-step*17)/2,oy=(r.height-step*17)/2;return {x:r.left+ox+3*step,y:r.top+oy+8*step,width:11*step,height:8*step};}
const speech=new Speech(mouthRect);
const mic=new Microphone(()=>{$<HTMLInputElement>('#mic-toggle').checked=mic.active||mic.pending;$('#mic-status').textContent=mic.status;});
$('#mic-toggle').addEventListener('change',e=>{if((e.target as HTMLInputElement).checked)void mic.start();else mic.stop();});
$<HTMLInputElement>('#mic-sensitivity').value=String(settings.value.micSensitivity);
$('#mic-sensitivity').addEventListener('input',e=>settings.set('micSensitivity',Number((e.target as HTMLInputElement).value)));
function play(c:Clip){animator.play(c);speech.start(c,animator.serial,clock);$('#activity').textContent=c.id.toUpperCase().replaceAll('-','_');log(c.id+' / '+c.kind);
 if(c.kind==='angry'){noticeUntil=clock+c.duration+1;$('#notice-text').textContent='AFFECT BUFFER / SOMETHING TO SAY';}
 else if(Math.random()<.1){noticeUntil=clock+3;$('#notice-text').textContent='ENTITY PRESENT / EVERYTHING IS OK';}
}
const stateNames={mood:'MOOD',energy:'ENERGY',curiosity:'CURIOSITY',irritation:'IRRITATION',sleepiness:'SLEEPINESS'};
$('#meters').innerHTML=Object.entries(stateNames).map(([k,v])=>`<div class="matrix-row"><span>${v}</span><div class="meter"><b id="meter-${k}"></b></div><span id="value-${k}"></span></div>`).join('');
const ranges:[keyof Settings,string,number,number][]=[['hue','色相',0,360],['saturation','彩度',0,100],['brightness','明度',0,100],['glow','発光',0,100],['gap','ドット間隔',0,65],['size','顔のサイズ',40,120],['scanlines','走査線',0,40]];
$('#ranges').innerHTML=ranges.map(([k,label,min,max])=>`<label>${label}<input type="range" id="setting-${k}" min="${min}" max="${max}" value="${settings.value[k]}"></label>`).join('');
$('#toggles').innerHTML=([['wake','画面消灯を防ぐ'],['power','省電力モード'],['drift','焼き付き軽減 / 微移動'],['roam','気まぐれな自由移動']] as const).map(([k,label])=>`<label>${label}<input type="checkbox" id="setting-${k}" ${settings.value[k]?'checked':''}></label>`).join('');
$<HTMLInputElement>('#setting-grid').checked=settings.value.grid;
let wake:WakeLockSentinel|null=null,wakePending=false;
async function syncWake(){if(!settings.value.wake||document.hidden){await wake?.release();wake=null;$('#wake-status').textContent='WAKE LOCK / OFF';return;}
 if(!('wakeLock' in navigator)){$('#wake-status').textContent='この環境は画面消灯防止に非対応です。';return;}if(wake||wakePending)return;wakePending=true;
 try{const lock=await navigator.wakeLock.request('screen');if(!settings.value.wake||document.hidden){await lock.release();return;}wake=lock;$('#wake-status').textContent='WAKE LOCK / ACTIVE';lock.addEventListener('release',()=>{if(wake===lock)wake=null;$('#wake-status').textContent='WAKE LOCK / RELEASED';});}
 catch{$('#wake-status').textContent='取得できません。再度ONにしてください。';}finally{wakePending=false;}}
function syncControls(){for(const [k] of ranges)$<HTMLInputElement>('#setting-'+k).value=String(settings.value[k]);$('#color-value').textContent=`H ${Math.round(settings.value.hue)} / S ${Math.round(settings.value.saturation)}`;$('#save-status').textContent=settings.storageOK?'SETTINGS / SAVED LOCALLY':'設定を保存できません。';const match=Object.entries(presets).find(([,v])=>v[0]===settings.value.hue&&v[1]===settings.value.saturation&&v[2]===settings.value.brightness);$<HTMLSelectElement>('#preset').value=match?.[0]??'CUSTOM';$<HTMLInputElement>('#setting-gap').disabled=!settings.value.grid;}
function reactToColor(){if(clock-colorReactionAt<1)return;colorReactionAt=clock;play(clip('color-wow'));inspectAt=clock+clip('color-wow').duration+.15;}
for(const [k] of ranges)$<HTMLInputElement>('#setting-'+k).addEventListener('input',e=>{settings.set(k,Number((e.target as HTMLInputElement).value));syncControls();if(['hue','saturation','brightness'].includes(k))reactToColor();});
for(const k of ['wake','power','drift','roam','grid'] as const)$<HTMLInputElement>('#setting-'+k).addEventListener('change',e=>{settings.set(k,(e.target as HTMLInputElement).checked);syncControls();if(k==='wake')void syncWake();});
$('#preset').addEventListener('change',e=>{const p=presets[(e.target as HTMLSelectElement).value];if(p){settings.set('hue',p[0]);settings.set('saturation',p[1]);settings.set('brightness',p[2]);syncControls();reactToColor();}});
const wheel=$<HTMLCanvasElement>('#wheel'),wc=wheel.getContext('2d')!;
for(let angle=0;angle<360;angle++){wc.beginPath();wc.moveTo(80,80);wc.arc(80,80,78,(angle-1)*Math.PI/180,(angle+1)*Math.PI/180);wc.fillStyle=`hsl(${angle},85%,60%)`;wc.fill();}wc.fillStyle='#0a0e0a';wc.beginPath();wc.arc(80,80,43,0,Math.PI*2);wc.fill();
function wheelColor(e:PointerEvent){const r=wheel.getBoundingClientRect();settings.set('hue',(Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI+360)%360);syncControls();reactToColor();}
wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);wheelColor(e);};wheel.onpointermove=e=>{if(wheel.hasPointerCapture(e.pointerId))wheelColor(e);};
syncControls();void syncWake();
$('#settings-btn').onclick=()=>{$('.settings').hidden=!$('.settings').hidden;if(configOpen()){behavior.queue=[];play(clip('touch-squint'));}};
$('#debug-btn').onclick=()=>{$('.debug').hidden=!$('.debug').hidden;};
document.querySelectorAll<HTMLElement>('[data-close]').forEach(b=>b.onclick=()=>{$(b.dataset.close!).hidden=true;});
document.querySelectorAll<HTMLElement>('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll<HTMLElement>('[data-page]').forEach(p=>p.hidden=p.dataset.page!==b.dataset.tab);document.querySelectorAll<HTMLElement>('[data-tab]').forEach(t=>t.classList.toggle('active',t===b));});
bindReboot($<HTMLButtonElement>('#reboot-system'),$('#reboot-status'),()=>{mic.stop();void wake?.release();});
$('#reset-windows').onclick=()=>{windows.reset();wander.reset();};
let focus=false;$('#focus').onclick=()=>{focus=!focus;document.body.classList.toggle('focus-mode',focus);$('#focus').classList.toggle('active',focus);};
document.querySelectorAll<HTMLElement>('[data-clip]').forEach(b=>b.onclick=()=>{finishBoot();behavior.queue=[];play(clip(b.dataset.clip!));});
function travelTo(x:number,y:number){if(!settings.value.roam||reducedMotion.matches||configOpen()||speech.active)return;const w=monitor.offsetWidth,h=monitor.offsetHeight;wander.travel({x:(x-innerWidth/2)/Math.max(1,(innerWidth-w)/2),y:(y-innerHeight/2)/Math.max(1,(innerHeight-h)/2)});}
face.onpointerdown=e=>{pointerActive=true;downAt=performance.now();downX=e.clientX;downY=e.clientY;face.setPointerCapture(e.pointerId);};
face.onpointercancel=()=>{pointerActive=false;};
face.onpointerup=e=>{if(!pointerActive)return;pointerActive=false;if(Math.hypot(e.clientX-downX,e.clientY-downY)>25)return;const sleeping=animator.current?.id==='nap';taps=taps.filter(t=>clock-t<4);taps.push(clock);play(behavior.touch(taps.length,performance.now()-downAt>650,sleeping));if(Math.random()<.55)travelTo(e.clientX,e.clientY);};
$('#desktop').addEventListener('pointerup',e=>{if(e.target===$('#desktop')&&Math.random()<.6)travelTo(e.clientX,e.clientY);});
document.addEventListener('pointermove',e=>{const r=face.getBoundingClientRect();gazeX=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/(r.width/2)));gazeY=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/(r.height/2)));pointerAt=clock;},{passive:true});
const resize=new ResizeObserver(()=>{const r=face.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);fw=Math.round(r.width*dpr);fh=Math.round(r.height*dpr);face.width=fw;face.height=fh;});resize.observe(face);
let bootTime=0,bootDone=false;
const bootLines=['INITIALIZING CORE...','ALLOCATING MEMORY BLOCKS...  OK','LOADING AVATAR PROFILE...','RESTORING EMOTION MATRIX...','ESTABLISHING SIGNAL...','MEMORY CHECK  [████████████]  100%','CONSCIOUSNESS: UNKNOWN','ENTITY DETECTED','AWAKENING...'];
function finishBoot(){if(bootDone)return;bootDone=true;$('.boot').hidden=true;$('#desktop').classList.remove('booting');animator.pose.eye=1;behavior.queue=['blink','left','right'];behavior.next=behavior.clock+.25;log('avatar online / hello, world');}
$('#skip').onclick=finishBoot;
function draw(){ctx.clearRect(0,0,fw,fh);if(!fw||!fh)return;const s=settings.value,step=Math.max(1,Math.floor(Math.min(fw,fh)/17*s.size/100)),ox=Math.round((fw-step*17)/2),oy=Math.round((fh-step*17)/2),drift=s.drift?Math.round(Math.sin(clock/90)*step*.2):0;
 const pose={...animator.pose};if(!animator.current){if(configOpen()){pose.eye=.5;pose.gazeX=0;pose.gazeY=0;}else if(clock-pointerAt<1.5){pose.gazeX=gazeX;pose.gazeY=gazeY;}}
 if(!bootDone)pose.eye=1;
 const gap=s.grid?Math.floor(step*s.gap/100):0;
 const rect=(x:number,y:number)=>ctx.fillRect(ox+x*step+drift,oy+y*step,Math.max(1,step-gap),Math.max(1,step-gap));
 if(!bootDone){
  // Continuous geometry at native canvas resolution, then settle onto the pixel grid.
  // A single line grows, expands into the mouth and eyes, then the eyelids lift.
  const line=birthEase((bootTime-2.55)/.45),form=birthEase((bootTime-3.15)/.65),eye=birthEase((bootTime-4.05)/.28);
  ctx.fillStyle=settings.color();ctx.shadowColor=settings.color();ctx.shadowBlur=s.power?0:step*.45;
  ctx.globalAlpha=(1-form)*.8;
  ctx.fillRect(ox+step*(8.5-5.5*line),oy+step*9,step*11*line,Math.max(1,step*.065));
  ctx.globalAlpha=form;
  for(const [x,y] of pixels(pose,0)){
   const isEye=y<=7;
   const height=Math.max(1,step-gap),targetY=oy+y*step;
   // Eyelids reveal upward quickly while preserving sharp rectangular edges.
   const eyeBottom=oy+8*step,eyeTop=eyeBottom-step*(.12+3.88*eye);
   let top=isEye?Math.max(targetY,eyeTop):targetY;
   let bottom=isEye?Math.min(targetY+height,eyeBottom):targetY+height;
   if(bottom<=top)continue;
   const center=oy+9*step;
   ctx.fillRect(ox+x*step+drift,center+(top-center)*form,Math.max(1,step-gap),Math.max(1,(bottom-top)*form));
  }
  ctx.globalAlpha=1;ctx.shadowBlur=0;return;
 }
 // Draw dim effects first so tears never overwrite the bright mouth or eyes.
 ctx.fillStyle=settings.color();ctx.shadowBlur=0;ctx.globalAlpha=.38;for(const [x,y] of accentPixels(pose,animator.elapsed))rect(x,y);ctx.globalAlpha=1;
 ctx.shadowColor=settings.color();ctx.shadowBlur=s.power?0:step*s.glow/100*.6;for(const [x,y] of pixels(pose,clock)){rect(x,y);}for(const [x,y] of starPixels(pose,animator.elapsed))rect(x,y);ctx.shadowBlur=0;
}
function moveMonitor(){if(speech.active)return;const offset=reactionOffset(animator.pose,animator.current,animator.elapsed,reducedMotion.matches||configOpen());const p=monitorPosition(wander.position,monitor.offsetWidth,monitor.offsetHeight,innerWidth,innerHeight,offset);monitor.style.left=p.x+'px';monitor.style.top=p.y+'px';}
moveMonitor();
window.addEventListener('resize',()=>{speech.stop();moveMonitor();});
let telemetryAt=0;
function telemetry(){const s=behavior.state;for(const k of Object.keys(stateNames) as (keyof typeof s)[]){$('#meter-'+k).style.width=s[k]*100+'%';$('#value-'+k).textContent=String(Math.round(s[k]*100)).padStart(2,'0');}
 $('#thought').textContent=animator.current?'RUN':'IDLE';const sleeping=animator.current?.id==='nap';$('#dream').textContent=sleeping?'RUN':'WAIT';$('#hex').textContent=Array.from({length:18},()=>Math.floor(Math.random()*256).toString(16).padStart(2,'0')).join(' ');
 const t=Math.floor(clock);$('#uptime').textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(x=>String(x).padStart(2,'0')).join(':');$('#mode').textContent=configOpen()?'OBSERVING YOU':settings.value.roam?'FREE ROAM':'AT HOME';
 wx.clearRect(0,0,300,56);wx.strokeStyle=settings.color();wx.lineWidth=1;wx.beginPath();for(let x=0;x<300;x++){const y=28+Math.sin(x*.12+clock)*Math.sin(x*.035-clock*.4)*(sleeping?3:15);x?wx.lineTo(x,y):wx.moveTo(x,y);}wx.stroke();telemetryAt=clock+(settings.value.power?2:1)+Math.random();
}
let raf=0,last=0,lastPaint=0;
function frame(now:number){if(document.hidden)return;const dt=last?Math.min((now-last)/1000,.1):0;last=now;clock+=dt;
 if(!bootDone){bootTime+=dt;$('#boot-log').textContent=bootLines.slice(0,Math.floor(bootTime*4.3)).join('\n')+'\n▋';$('#boot-progress').style.width=Math.min(100,bootTime/2*100)+'%';
 if(bootTime>1.8){$('.boot').classList.add('reveal');document.querySelectorAll('#desktop .window:not(.monitor)').forEach((w,i)=>{if(bootTime>2+i*.085)w.classList.add('ready');});}
 if(bootTime>2.4)monitor.classList.add('ready');if(bootTime>5.8)finishBoot();
 }else{const next=behavior.update(dt,!!animator.current||configOpen()||speech.active);if(next)play(next);}
 if(clock>=inspectAt&&!animator.current){inspectAt=Infinity;play(clip('inspect-color'));}
 animator.update(dt);
 wander.update(dt,settings.value.roam&&!reducedMotion.matches,configOpen()||speech.active||animator.current?.id==='nap'||!bootDone||!$('.debug').hidden);
 if(mic.update(dt,settings.value.micSensitivity)&&bootDone){behavior.state.irritation=Math.min(1,behavior.state.irritation+.25);behavior.queue=[];play(clip(animator.current?.id==='nap'?'wake-startle':Math.random()<.35?'code-rant':'deadpan-talk'));log('local sound / too loud');}
 if(!animator.current&&bootDone)$('#activity').textContent=configOpen()?'WATCHING YOU':'QUIETLY EXISTING';
 if(clock>=telemetryAt)telemetry();speech.update(clock,animator.serial,animator.pose,settings.value.power);
 $('.notice').hidden=clock>noticeUntil;
 const fps=!bootDone&&!settings.value.power?60:settings.value.power?15:30;if(now-lastPaint>=1000/fps){moveMonitor();draw();atmosphere.update(clock,animator.current,settings.value.power,configOpen());$('#mic-meter').style.width=Math.min(100,mic.level*400)+'%';lastPaint=now;}raf=requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);last=0;if(document.hidden){mic.stop('OFF / バックグラウンド');}else raf=requestAnimationFrame(frame);void syncWake();});raf=requestAnimationFrame(frame);
window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);void wake?.release();mic.stop();});window.addEventListener('pageshow',e=>{if(e.persisted){last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);void syncWake();}});
if('serviceWorker' in navigator)window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(async reg=>{await navigator.serviceWorker.ready;$('#offline').textContent='OFFLINE READY';reg.addEventListener('updatefound',()=>log('cache update detected'));}).catch(()=>{$('#offline').textContent='CACHE UNAVAILABLE';});});
if(new URLSearchParams(location.search).has('debug'))$('.debug').hidden=false;
