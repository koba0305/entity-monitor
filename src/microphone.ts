// Loudness only: no recording, speech recognition, audio output, or network transmission.
export class LoudnessGate {
 baseline=.012;hot=0;cooldown=0;warmup=1.5;
 update(rms:number,dt:number,sensitivity:number){this.cooldown=Math.max(0,this.cooldown-dt);this.warmup-=dt;
 const threshold=Math.max(.018+(100-sensitivity)*.0012,this.baseline*2.8);
 if(rms<threshold)this.baseline+=(rms-this.baseline)*Math.min(1,dt*.5);
 this.hot=rms>threshold?this.hot+dt:Math.max(0,this.hot-dt*2);
 if(this.warmup<=0&&this.hot>.16&&this.cooldown===0){this.hot=0;this.cooldown=10;return true;}return false;
 }
}
export class Microphone {
 active=false;pending=false;level=0;status='OFF';private generation=0;
 private stream:MediaStream|null=null;private context:AudioContext|null=null;private analyser:AnalyserNode|null=null;private source:MediaStreamAudioSourceNode|null=null;
 private samples=new Float32Array(1024);private gate=new LoudnessGate();
 constructor(private changed:()=>void){}
 async start(){if(this.active||this.pending)return;const token=++this.generation;
 if(!isSecureContext||!navigator.mediaDevices?.getUserMedia){this.status='HTTPSで利用できます';this.changed();return;}
 this.pending=true;this.status='許可を待っています';this.changed();
 try{
 const Audio=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;
 const context=new Audio();this.context=context;await context.resume();if(token!==this.generation||document.hidden){void context.close().catch(()=>{});return;}
 const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false},video:false});
 if(token!==this.generation||document.hidden){stream.getTracks().forEach(t=>t.stop());void context.close().catch(()=>{});return;}
 this.stream=stream;this.analyser=context.createAnalyser();this.analyser.fftSize=1024;this.source=context.createMediaStreamSource(stream);this.source.connect(this.analyser);
 stream.getTracks().forEach(t=>t.addEventListener('ended',()=>{if(token===this.generation)this.stop('マイクが切断されました');}));
 this.gate=new LoudnessGate();this.active=true;this.status='ON / 音量だけを検知';
 }catch(error){if(token===this.generation){this.stop((error as DOMException).name==='NotAllowedError'?'マイクの許可が必要です':'マイクを開始できません');}}
 finally{if(token===this.generation){this.pending=false;this.changed();}}
 }
 stop(message='OFF'){this.generation++;this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.source?.disconnect();this.source=null;this.analyser=null;void this.context?.close().catch(()=>{});this.context=null;this.active=false;this.pending=false;this.level=0;this.status=message;this.changed();}
 update(dt:number,sensitivity:number){if(!this.active||!this.analyser)return false;this.analyser.getFloatTimeDomainData(this.samples);let sum=0;for(const v of this.samples)sum+=v*v;this.level=Math.sqrt(sum/this.samples.length);return this.gate.update(this.level,dt,sensitivity);}
}
