// Optional, user-initiated Drive playback experiment. No API key, proxy or storage.
// A Drive download endpoint is not a guaranteed streaming endpoint.
export function driveCandidate(file){
 if(!file||typeof file.id!=='string'||!/^[-\w]+$/.test(file.id))return '';
 return 'https://drive.google.com/uc?export=download&id='+encodeURIComponent(file.id)+(file.key?'&resourcekey='+encodeURIComponent(file.key):'');
}
export function drivePilotMarkup(file,h){
 const url=driveCandidate(file);if(!url)return '';
 return `<div class="kd-drive-pilot" data-drive-source="${h(url)}"><button type="button" class="outline kd-drive-try" data-act="mat-drive-try">▶ Спробувати КіберДім Player (β)</button><p class="small kd-drive-status" role="status" aria-live="polite"></p><div class="kd-drive-custom" hidden></div></div>`;
}
export function mediaTime(s){if(!Number.isFinite(s)||s<0)return '00:00';s=Math.floor(s);return (s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
export function startDrivePilot(el){
 const pilot=el.closest('.kd-drive-pilot'),root=pilot?.closest('.mat-drive-video'),frame=root?.querySelector('iframe'),host=pilot?.querySelector('.kd-drive-custom'),status=pilot?.querySelector('.kd-drive-status');
 if(!frame||!host||!status||!host.hidden)return;
 const src=frame.getAttribute('src'),url=pilot.dataset.driveSource;
 if(!src||!url?.startsWith('https://drive.google.com/uc?export=download&id='))return;
 const video=document.createElement('video');video.playsInline=true;video.preload='metadata';video.setAttribute('aria-label','Навчальне відео');
 host.innerHTML='<div class="kd-player-brand">🐝 КіберДім Player <small>Експериментальний режим</small></div><div class="kd-player-screen"></div><div class="kd-player-controls"><label class="kd-player-seek"><span class="kd-player-time">00:00 / 00:00</span><input type="range" min="0" max="1" step="0.1" value="0" disabled aria-label="Позиція відтворення"></label><div class="kd-player-buttons"><button type="button" data-control="play">▶ Відтворити</button><button type="button" data-control="back" aria-label="Назад на 10 секунд">−10 с</button><button type="button" data-control="forward" aria-label="Уперед на 10 секунд">+10 с</button><button type="button" data-control="mute">Звук</button><label class="kd-player-volume">Гучність <input type="range" min="0" max="1" step="0.05" value="1" aria-label="Гучність"></label><label>Швидкість <select aria-label="Швидкість відтворення"><option value=".5">0,5×</option><option value=".75">0,75×</option><option value="1" selected>1×</option><option value="1.25">1,25×</option><option value="1.5">1,5×</option><option value="2">2×</option></select></label><button type="button" data-control="fullscreen">⛶ На весь екран</button><button type="button" data-control="restore">Google Drive</button></div></div>';
 host.querySelector('.kd-player-screen').append(video);
 const seek=host.querySelector('.kd-player-seek input'),time=host.querySelector('.kd-player-time'),play=host.querySelector('[data-control=play]'),mute=host.querySelector('[data-control=mute]'),volume=host.querySelector('.kd-player-volume input');
 let active=true,timeout;
 const sync=()=>{if(!active)return;const duration=video.duration,ready=Number.isFinite(duration)&&duration>0;seek.disabled=!ready;seek.max=ready?String(duration):'1';seek.value=String(ready?Math.min(video.currentTime,duration):0);time.textContent=mediaTime(video.currentTime)+' / '+mediaTime(duration);play.textContent=video.paused?'▶ Відтворити':'Ⅱ Пауза';mute.textContent=video.muted?'Увімкнути звук':'Вимкнути звук';volume.value=String(video.volume);};
 const restore=message=>{if(!active)return;active=false;clearTimeout(timeout);video.pause();video.removeAttribute('src');video.load();if(document.fullscreenElement===host)document.exitFullscreen?.().catch(()=>{});host.hidden=true;host.replaceChildren();frame.src=src;frame.hidden=false;el.hidden=false;status.textContent=message;};
 const fail=()=>restore('Google Drive не надав сумісний прямий відеопотік. Повернули стандартний переглядач; відео не змінено.');
 const begin=()=>{const p=video.play();p?.catch(err=>{if(!active)return;if(err.name==='NotAllowedError')status.textContent='Натисніть «Відтворити», щоб почати перегляд.';else if(err.name!=='AbortError')fail();});};
 for(const event of ['timeupdate','durationchange','play','pause','volumechange','ended'])video.addEventListener(event,sync);
 video.addEventListener('loadedmetadata',()=>{if(!active)return;clearTimeout(timeout);status.textContent='Відеофайл доступний. Перевірте відтворення та перемотування.';sync();});
 video.addEventListener('playing',()=>{if(active){clearTimeout(timeout);status.textContent='Відтворення через КіберДім Player.';}});
 video.addEventListener('error',fail);
 seek.addEventListener('input',()=>{if(!seek.disabled)video.currentTime=Number(seek.value);});
 volume.addEventListener('input',()=>{video.volume=Number(volume.value);video.muted=video.volume===0;});
 host.querySelector('select').addEventListener('change',e=>{video.playbackRate=Number(e.target.value);});
 host.addEventListener('click',e=>{const button=e.target.closest('[data-control]');if(!button||!active)return;const action=button.dataset.control;if(action==='play'){if(video.paused)begin();else video.pause();}else if(action==='back'||action==='forward'){if(Number.isFinite(video.duration))video.currentTime=Math.min(video.duration,Math.max(0,video.currentTime+(action==='back'?-10:10)));}else if(action==='mute')video.muted=!video.muted;else if(action==='restore')restore('Стандартний переглядач Google Drive.');else if(action==='fullscreen'){if(document.fullscreenElement===host)document.exitFullscreen?.().catch(()=>{});else if(host.requestFullscreen)host.requestFullscreen().catch(()=>{status.textContent='Повноекранний режим недоступний у цьому браузері.';});else status.textContent='Повноекранний режим недоступний у цьому браузері.';}});
 frame.hidden=true;frame.removeAttribute('src');el.hidden=true;host.hidden=false;status.textContent='Перевіряємо прямий доступ до відеофайлу Google Drive…';
 timeout=setTimeout(()=>{if(active&&video.readyState<1){if(root.isConnected)fail();else {active=false;video.removeAttribute('src');video.load();}}},15000);
 video.src=url;begin();sync();
}
