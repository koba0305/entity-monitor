export const defaults={hue:84,saturation:82,brightness:66,glow:45,gap:15,size:84,scanlines:12,wake:false,power:false,drift:true,roam:true,grid:true,micSensitivity:65};
export type Settings=typeof defaults;
export const presets:Record<string,[number,number,number]>={'TERMINAL GREEN':[84,82,66],'AMBER':[39,95,64],'ICE BLUE':[188,87,72],'CRIMSON':[350,85,64],'VIOLET':[270,85,74],'MONOCHROME':[0,0,85]};
export class SettingsStore {
 value:Settings={...defaults};storageOK=true;
 constructor(){try{const saved=JSON.parse((localStorage.getItem('avatar.settings.v1')||localStorage.getItem('mote.settings.v1'))||'{}');for(const k of Object.keys(defaults) as (keyof Settings)[]){const v=saved[k];if(typeof defaults[k]==='boolean'&&typeof v==='boolean')(this.value as any)[k]=v;else if(typeof defaults[k]==='number'&&typeof v==='number'&&Number.isFinite(v))(this.value as any)[k]=Math.max(k==='size'?40:0,Math.min(k==='hue'?360:k==='size'?120:100,v));}}catch{this.storageOK=false}this.apply();}
 set<K extends keyof Settings>(key:K,value:Settings[K]){this.value[key]=value;this.apply();try{localStorage.setItem('avatar.settings.v1',JSON.stringify(this.value));this.storageOK=true}catch{this.storageOK=false}}
 apply(){const v=this.value;document.documentElement.style.setProperty('--ink',`hsl(${v.hue} ${v.saturation}% ${v.brightness}%)`);document.documentElement.style.setProperty('--scan',String(v.scanlines/100));}
 color(){const v=this.value;return `hsl(${v.hue},${v.saturation}%,${v.brightness}%)`;}
}
