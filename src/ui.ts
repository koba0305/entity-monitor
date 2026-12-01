import {clips} from './animation.js';
import {presets} from './settings.js';
import {backgroundWindows} from './effects.js';
const panel=(cls:string,title:string,body:string)=>`<section class="window ${cls} aux" data-drag><div class="titlebar"><span>□ ${title}</span><span>− ×</span></div><div class="content">${body}</div></section>`;
export function mount(){document.querySelector('#app')!.innerHTML=`
<header><div class="brand">avatar<span class="muted">.</span><small>LOCAL LIFE / OBSERVATORY</small></div><span class="live">ENTITY PRESENT</span><nav><button id="focus">観察</button><button id="settings-btn">CONFIG</button><button id="debug-btn">DEV</button></nav></header>
<main id="desktop" class="booting">
${backgroundWindows()}
${panel('neural','NEURAL_PROCESS',`<div class="tiny muted">AUTONOMOUS THREADS</div><div class="process"><span>perception.daemon</span><span>RUN</span></div><div class="process"><span>little_thoughts</span><span id="thought">IDLE</span></div><div class="process"><span>dream.cache</span><span id="dream">WAIT</span></div><canvas class="wave" id="wave" width="300" height="56"></canvas>`)}
${panel('emotion','EMOTION_MATRIX','<div class="tiny muted">INTERNAL STATE / LIVE</div><div id="meters"></div>')}
<section class="window monitor"><div class="titlebar"><span>▣ AVATAR_MONITOR</span><span>INSTANCE 001</span></div><div class="monitor-body"><div class="subject">AVATAR / UNKNOWN LIFEFORM</div><canvas id="face" aria-label="avatarの顔。タップすると反応します。"></canvas><div class="coordinates">RESOLUTION 17 × 17<br>CONSCIOUSNESS: UNKNOWN</div></div><div class="monitor-footer"><span><i></i><span id="activity">AWAKENING</span></span><span id="mode">FREE ROAM</span></div></section>
${panel('log','BEHAVIOR_LOG','<div id="logs"></div>')}
${panel('memory','MEMORY_BUFFER','<div class="tiny muted">VOLATILE / 0x00FF</div><div class="hex" id="hex"></div>')}
${panel('signal','SIGNAL_OUTPUT','<span id="signal">▁ ▂ ▁ ▃ ▅ ▃ ▁ ▂ ▄ ▂ ▁ ▃ ▁ ▂ ▅ ▂ ▁ ▂ ▃ ▁</span>')}
<section class="window notice" hidden><div class="titlebar">SYSTEM_DIAGNOSTICS</div><div class="content" id="notice-text"></div></section>
</main>
<footer><span>avatar. v1.1 / <span id="offline">LOCAL SYSTEM</span></span><span>NO TASKS. JUST EXISTING.<span class="cursor"> ▋</span></span><span>UPTIME <span id="uptime">00:00:00</span></span></footer>
<section class="window settings" hidden role="dialog" aria-label="設定"><div class="titlebar"><span>SYSTEM_CONFIG</span><button aria-label="設定を閉じる" data-close=".settings">×</button></div><div class="config-tabs"><button data-tab="appearance" class="active">色とドット</button><button data-tab="session">動作とマイク</button></div>
<div class="content config-page" data-page="appearance"><select id="preset" aria-label="カラープリセット">${[...Object.keys(presets),'CUSTOM'].map(p=>`<option>${p}</option>`).join('')}</select><div class="wheel-wrap"><canvas id="wheel" width="160" height="160" aria-label="カラーホイール。色相スライダーでも変更できます。"></canvas><div><div class="tiny muted">CHROMATIC SIGNAL</div><div id="color-value"></div></div></div><div id="ranges"></div><label>ドットの区切り線<input type="checkbox" id="setting-grid"></label></div>
<div class="content config-page" data-page="session" hidden><div id="toggles"></div><p id="wake-status" class="tiny muted"></p><div class="mic-controls"><label>マイクで音に反応<input type="checkbox" id="mic-toggle"></label><label>音への反応感度<input type="range" id="mic-sensitivity" min="0" max="100"></label><div class="meter"><b id="mic-meter"></b></div><p id="mic-status" role="status">OFF</p><p class="tiny muted">音量のみを端末内で検知。<br>録音・送信はしません。非表示時はOFF。</p></div><button id="reset-windows">ウィンドウを中央に戻す</button></div><div class="config-foot" id="save-status"></div></section>
<section class="window debug" hidden><div class="titlebar"><span>ANIMATION_LAB / ${clips.length}</span><button aria-label="開発者モードを閉じる" data-close=".debug">×</button></div><div class="content"><div class="debug-grid">${clips.map(c=>`<button data-clip="${c.id}">${c.name}</button>`).join('')}</div></div></section>
<div class="boot"><div class="boot-logo">avatar. / CORE INITIALIZATION</div><pre id="boot-log"><span class="cursor">▋</span></pre><div class="boot-bar"><b id="boot-progress"></b></div><button id="skip">SKIP BOOT / スキップ</button></div>`;}
