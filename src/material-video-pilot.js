import {videoEnabled} from './video-policy.js';
import {DRIVE_API_KEY} from './drive-player-config.js';
// A resource-key protected file may need a header that video cannot send.
export function driveCandidate(file,key=DRIVE_API_KEY){
 if(!file||typeof file.id!=='string'||!/^[-\w]+$/.test(file.id)||file.key||typeof key!=='string'||!/^[-\w]{20,200}$/.test(key))return '';
 return 'https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(file.id)+'?supportsAllDrives=true&alt=media&key='+encodeURIComponent(key);
}
export function drivePilotMarkup(file,h,key=DRIVE_API_KEY){
 if(!driveCandidate(file,key))return '';
 return `<div class="kd-drive-pilot" data-drive-id="${h(file.id)}"><div class="kd-drive-start"><button type="button" class="primary kd-drive-try" data-act="mat-drive-try">▶ Відтворити відео · КіберДім Player</button><button type="button" class="outline kd-drive-original" data-act="mat-drive-original">Google Drive</button></div><p class="small kd-drive-status" role="status" aria-live="polite"></p><div class="kd-drive-custom" hidden></div></div>`;
}
export function showDriveOriginal(el){
 const root=el.closest('.mat-drive-video'),frame=root?.querySelector('iframe');if(!frame)return;
 if(!frame.getAttribute('src')&&frame.dataset.originalSrc)frame.src=frame.dataset.originalSrc;
 frame.hidden=false;el.hidden=true;
}
export function mediaTime(s){if(!Number.isFinite(s)||s<0)return '00:00';s=Math.floor(s);return (s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
const glyphs={
 play:'<path d="M8 5v14l12-7z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M9 5v14M15 5v14" stroke-width="3.5"/>',
 back:'<path d="M3 10a9 9 0 1 1 2 9M3 4v6h6"/><text x="12" y="15" text-anchor="middle" fill="currentColor" stroke="none" font-size="8" font-weight="700">10</text>',
 forward:'<path d="M21 10a9 9 0 1 0-2 9M21 4v6h-6"/><text x="12" y="15" text-anchor="middle" fill="currentColor" stroke="none" font-size="8" font-weight="700">10</text>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a5 5 0 0 1 0 6M19 5a10 10 0 0 1 0 14"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6M22 9l-6 6"/>',
 fullscreen:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
 exit:'<path d="M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5"/>',
 drive:'<path d="m9 3-7 12 3 5h14l3-5-7-12H9Zm0 0 10 17M15 3 5 20M2 15h20"/>'
};
const glyph=name=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${glyphs[name]}</svg>`;
const control=(action,label,icon)=>`<button type="button" data-control="${action}" aria-label="${label}" title="${label}">${glyph(icon)}</button>`;
export function playerControlsMarkup(){
 return `<div class="kd-player-brand"><span>🐝 КіберДім Player</span><button type="button" class="kd-player-restore" data-control="restore" title="Стандартний переглядач Google Drive" aria-label="Стандартний переглядач Google Drive">${glyph('drive')}<span>Google Drive</span></button></div><div class="kd-player-screen"></div><div class="kd-player-controls" role="group" aria-label="Керування відео"><div class="kd-player-seek"><input type="range" min="0" max="1" step="0.1" value="0" disabled aria-label="Позиція відтворення"><span class="kd-player-time">00:00 / 00:00</span></div><div class="kd-player-buttons">${control('play','Відтворити','play')}${control('back','Назад на 10 секунд','back')}${control('forward','Уперед на 10 секунд','forward')}${control('mute','Вимкнути звук','sound')}<label class="kd-player-volume"><input type="range" min="0" max="1" step="0.05" value="1" aria-label="Гучність"></label><div class="kd-player-spacer"></div><select aria-label="Швидкість відтворення" title="Швидкість відтворення"><option value=".5">0,5×</option><option value=".75">0,75×</option><option value="1" selected>1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option><option value="2">2×</option></select>${control('fullscreen','На весь екран','fullscreen')}</div></div>`;
}
export function startDrivePilot(el){
 const pilot=el.closest('.kd-drive-pilot'),root=pilot?.closest('.mat-drive-video'),frame=root?.querySelector('iframe'),host=pilot?.querySelector('.kd-drive-custom'),status=pilot?.querySelector('.kd-drive-status');
 if(!videoEnabled()||!frame||!host||!status||!host.hidden)return;
 const src=frame.dataset.originalSrc||frame.getAttribute('src'),url=driveCandidate({id:pilot.dataset.driveId});
 if(!src||!url)return;
 const original=pilot.querySelector('.kd-drive-original');
 const video=document.createElement('video');video.playsInline=true;video.preload='metadata';video.setAttribute('aria-label','Навчальне відео');
 host.innerHTML=playerControlsMarkup();host.tabIndex=0;host.setAttribute('aria-label','КіберДім Player');
 const screen=host.querySelector('.kd-player-screen'),controls=host.querySelector('.kd-player-controls');
 screen.append(video);
 const seek=host.querySelector('.kd-player-seek input'),time=host.querySelector('.kd-player-time'),play=host.querySelector('[data-control=play]'),mute=host.querySelector('[data-control=mute]'),volume=host.querySelector('.kd-player-volume input'),fullscreen=host.querySelector('[data-control=fullscreen]');
 const listeners=new AbortController(),signal=listeners.signal;
 let active=true,timeout,observer,hideTimer,playingState=null,mutedState=null,fullState=null;
 const isFull=()=>document.fullscreenElement===host||document.webkitFullscreenElement===host;
 const setIcon=(button,icon,label)=>{button.innerHTML=glyph(icon);button.setAttribute('aria-label',label);button.title=label;};
 const showControls=()=>{clearTimeout(hideTimer);host.classList.remove('kd-controls-hidden');if(active&&isFull()&&!video.paused&&!video.ended)hideTimer=setTimeout(()=>{if(active&&isFull()&&!video.paused&&!video.ended&&!controls.querySelector(':focus-visible'))host.classList.add('kd-controls-hidden');},2800);};
 const dispose=()=>{if(!active)return;active=false;clearTimeout(timeout);clearTimeout(hideTimer);observer?.disconnect();listeners.abort();document.removeEventListener('kd-video-disabled',onDisabled);host.classList.remove('kd-controls-hidden');video.pause();video.removeAttribute('src');video.load();};
 const sync=()=>{if(!active)return;const duration=video.duration,ready=Number.isFinite(duration)&&duration>0;seek.disabled=!ready;seek.max=ready?String(duration):'1';seek.value=String(ready?Math.min(video.currentTime,duration):0);time.textContent=mediaTime(video.currentTime)+' / '+mediaTime(duration);
 if(playingState!==video.paused){playingState=video.paused;setIcon(play,video.paused?'play':'pause',video.paused?'Відтворити':'Пауза');showControls();}
 const silent=video.muted||video.volume===0;if(mutedState!==silent){mutedState=silent;setIcon(mute,silent?'mute':'sound',silent?'Увімкнути звук':'Вимкнути звук');mute.setAttribute('aria-pressed',String(silent));}volume.value=String(video.volume);
 const full=isFull();if(fullState!==full){fullState=full;setIcon(fullscreen,full?'exit':'fullscreen',full?'Вийти з повноекранного режиму':'На весь екран');showControls();}
 };
 const exitFullscreen=()=>{const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)try{Promise.resolve(exit.call(document)).catch(()=>{});}catch{}};
 const restore=message=>{if(!active)return;if(isFull())exitFullscreen();if(video.webkitDisplayingFullscreen)try{video.webkitExitFullscreen?.()}catch{}dispose();host.hidden=true;host.replaceChildren();frame.src=src;frame.hidden=false;el.hidden=false;if(original)original.hidden=true;status.textContent=message;};
 const onDisabled=()=>restore('Власний плеєр вимкнено або стан недоступний. Використовується Google Drive.');
 document.addEventListener('kd-video-disabled',onDisabled);
 const fail=()=>restore('Google Drive не надав сумісний прямий відеопотік. Повернули стандартний переглядач; відео не змінено.');
 const begin=()=>{const p=video.play();p?.catch(err=>{if(!active)return;if(err.name==='NotAllowedError')status.textContent='Натисніть «Відтворити», щоб почати перегляд.';else if(err.name!=='AbortError')fail();});};
 const nativeFull=()=>{if(typeof video.webkitEnterFullscreen==='function'){try{video.controls=true;video.webkitEnterFullscreen();return;}catch{video.controls=false;}}status.textContent='Повноекранний режим недоступний у цьому браузері.';};
 const toggleFull=()=>{if(isFull()){exitFullscreen();return;}const enter=host.requestFullscreen||host.webkitRequestFullscreen;if(!enter){nativeFull();return;}try{Promise.resolve(enter.call(host)).catch(()=>{if(active)nativeFull();});}catch{nativeFull();}};
 const jump=delta=>{if(Number.isFinite(video.duration))video.currentTime=Math.min(video.duration,Math.max(0,video.currentTime+delta));};
 const togglePlay=()=>{if(video.paused)begin();else video.pause();};
 for(const event of ['timeupdate','durationchange','play','pause','volumechange','ended'])video.addEventListener(event,sync,{signal});
 video.addEventListener('loadedmetadata',()=>{if(!active)return;clearTimeout(timeout);status.textContent='';sync();},{signal});
 video.addEventListener('playing',()=>{if(active){clearTimeout(timeout);status.textContent='';}},{signal});
 video.addEventListener('error',fail,{signal});
 video.addEventListener('webkitendfullscreen',()=>{video.controls=false;sync();showControls();},{signal});
 seek.addEventListener('input',()=>{if(!seek.disabled)video.currentTime=Number(seek.value);showControls();},{signal});
 volume.addEventListener('input',()=>{video.volume=Number(volume.value);video.muted=video.volume===0;showControls();},{signal});
 host.querySelector('select').addEventListener('change',e=>{video.playbackRate=Number(e.target.value);showControls();},{signal});
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,()=>{sync();showControls();},{signal});
 host.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')showControls();},{signal});
 controls.addEventListener('pointerdown',showControls,{signal});
 controls.addEventListener('focusin',showControls,{signal});
 controls.addEventListener('focusout',showControls,{signal});
 screen.addEventListener('click',()=>{if(!isFull()||video.paused){togglePlay();showControls();}else if(host.classList.contains('kd-controls-hidden'))showControls();else{clearTimeout(hideTimer);host.classList.add('kd-controls-hidden');}},{signal});
 host.addEventListener('keydown',e=>{showControls();if(e.target!==host&&e.target!==video)return;if(e.key===' '||e.key==='k'){e.preventDefault();togglePlay();}else if(e.key==='ArrowLeft'){e.preventDefault();jump(-10);}else if(e.key==='ArrowRight'){e.preventDefault();jump(10);}else if(e.key.toLowerCase()==='f'){e.preventDefault();toggleFull();}},{signal});
 host.addEventListener('click',e=>{const button=e.target.closest('[data-control]');if(!button||!active)return;showControls();const action=button.dataset.control;if(action==='play')togglePlay();else if(action==='back'||action==='forward')jump(action==='back'?-10:10);else if(action==='mute'){const wasSilent=video.muted||video.volume===0;if(wasSilent&&video.volume===0)video.volume=1;video.muted=!wasSilent;}else if(action==='restore')restore('Стандартний переглядач Google Drive.');else if(action==='fullscreen')toggleFull();},{signal});
 frame.hidden=true;frame.removeAttribute('src');el.hidden=true;if(original)original.hidden=true;host.hidden=false;
 if(typeof MutationObserver!=='undefined'){observer=new MutationObserver(()=>{if(!root.isConnected||!host.isConnected){if(isFull())exitFullscreen();dispose();}});observer.observe(document.body,{childList:true,subtree:true});}status.textContent='Перевіряємо прямий доступ до відеофайлу Google Drive…';
 timeout=setTimeout(()=>{if(active&&video.readyState<1){if(root.isConnected)fail();else dispose();}},15000);
 video.src=url;begin();sync();
}
