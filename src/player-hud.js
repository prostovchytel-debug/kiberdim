// Student HUD. Server state remains the only authority for completed tasks and time.
export function progressModel(p,review=false){
 const total=Math.max(0,Math.trunc(Number(p?.count)||0));
 const done=p?.done?total:Math.min(total,Math.max(0,Math.trunc(Number(p?.index)||0)+(review?1:0)));
 return {total,done,percent:total?Math.round(done*100/total):0,ratio:total?done/total:0};
}
export function timerModel(ms,seconds){
 const total=Math.max(0,Number(seconds)||0)*1000;
 const left=Math.max(0,Number(ms)||0);
 const ratio=total?Math.min(1,left/total):0;
 const zone=left*100>=total*70&&total?'green':left*100>=total*34&&total?'amber':'red';
 const whole=Math.ceil(left/1000);
 return {ratio,zone,whole,critical:whole<=5,label:String(Math.floor(whole/60)).padStart(2,'0')+':'+String(whole%60).padStart(2,'0')};
}
const hex='M50 5 90 28 90 74 50 97 10 74 10 28Z';
const ring=2*Math.PI*43;
const audioIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9Z"/><path class="kd-sound-on" d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/><path class="kd-sound-off" d="m16 9 5 6m0-6-5 6"/></svg>';
let lastProgress={id:null,ratio:0},sound=false,context=null,playing=null,lastCue='',activeKey='';
function readClock(p,review,ms){
 if(review&&(p.timerMode!=='total'||p.reviewFinished))return {label:'—',ratio:0,zone:'neutral',critical:false};
 return timerModel(ms,p.timerMode==='total'?p.totalSeconds:p.question?.seconds);
}
export function hudMarkup(p,review=false,ms=p?.remainingMs){
 if(!p||p.stopped||['closed','cancelled'].includes(p.status)&&!p.done)return '';
 const state=progressModel(p,review),final=p.done&&!review,paused=p.status==='paused';
 const previous=lastProgress.id===p.id?lastProgress.ratio:state.ratio;
 const from=previous<=state.ratio?previous:state.ratio;
 const shift=v=>104-104*v;
 const clock=readClock(p,review,ms);
 const hasTimer=p.timer&&!final&&!(review&&p.reviewFinished&&p.timerMode==='total');
 const caption=paused?'Пауза':p.timerMode==='total'?'Час на весь тест':review?'Збережено':'Час на запитання';
 return `<section class="kd-hud${final?' kd-hud-final':''}${hasTimer?'':' kd-hud-no-timer'}${paused||review&&p.timerMode!=='total'?' kd-hud-inactive':''}" aria-label="Перебіг тесту">
 <div class="kd-hud-progress"><div class="kd-hud-honey" role="progressbar" aria-label="Виконано завдань" aria-valuemin="0" aria-valuemax="${state.total||1}" aria-valuenow="${state.done}" aria-valuetext="${state.done} із ${state.total}">
 <svg viewBox="0 0 100 104" aria-hidden="true"><defs><clipPath id="kd-honey-clip"><path d="${hex}"/></clipPath><linearGradient id="kd-honey-gold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffd568"/><stop offset="1" stop-color="#eaa51a"/></linearGradient></defs>
 <path d="${hex}" fill="#fff5d5"/><g clip-path="url(#kd-honey-clip)"><g class="kd-honey-fill${from!==state.ratio?' kd-honey-growing':''}" style="--kd-from:${shift(from)}px;--kd-to:${shift(state.ratio)}px"><path class="kd-honey-wave" d="M-100 2 Q-75 -4 -50 2 T0 2 T50 2 T100 2 T150 2 T200 2 V210 H-100Z" fill="url(#kd-honey-gold)"/><path d="M0 17H100V210H0Z" fill="#f0b226" opacity=".30"/></g></g><path d="${hex}" stroke="#d8a02e" stroke-width="2.2" fill="none"/><path d="M18 31 50 12 82 31" stroke="#fff" stroke-opacity=".85" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
 <div class="kd-honey-text"><strong>${state.done}/${state.total}</strong><small>${state.percent}%</small></div></div><span class="kd-hud-label">${final?'Тест завершено!':'Виконано'}</span></div>
 ${final?'':`<div class="kd-hud-current"><span>${review?'Завершено':'Запитання'}</span><strong>${Math.min(state.total,Math.max(1,Number(p.index||0)+1))} із ${state.total}</strong></div>`}
 ${hasTimer?`<div class="kd-hud-time" data-zone="${clock.zone}" data-critical="${clock.critical&&(!review||p.timerMode==='total')&&!paused}" aria-label="Таймер">
 <div class="kd-clock" role="timer" aria-live="off"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" class="kd-clock-track"/><circle cx="50" cy="50" r="43" class="kd-clock-ring" stroke-dasharray="${ring}" stroke-dashoffset="${ring*(1-clock.ratio)}" transform="rotate(-90 50 50)"/></svg><strong id="timer">${clock.label}</strong></div>
 <span class="kd-hud-label kd-clock-label">${caption}</span><button class="kd-hud-sound" type="button" aria-label="Увімкнути звук таймера" aria-pressed="false" title="Звук таймера">${audioIcon}</button></div>`:''}
 </section>`;
}
export function stopHudSound(){
 if(playing){try{playing.stop();}catch{}playing=null;}
}
function cue(end=false){
 if(!sound||!context||context.state!=='running'||document.hidden)return;
 stopHudSound();
 try{const osc=context.createOscillator(),gain=context.createGain(),now=context.currentTime;
 osc.type='sine';osc.frequency.value=end?520:950;
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(end ? .075 : .035,now+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+(end ? .16 : .045));
 osc.connect(gain);gain.connect(context.destination);osc.start(now);osc.stop(now+(end ? .17 : .05));playing=osc;
 osc.onended=()=>{osc.disconnect();gain.disconnect();if(playing===osc)playing=null;};
 }catch{}
}
function paintSound(button){
 if(!button)return;button.setAttribute('aria-pressed',String(sound));button.setAttribute('aria-label',sound?'Вимкнути звук таймера':'Увімкнути звук таймера');button.title=sound?'Вимкнути звук таймера':'Увімкнути звук таймера';
}
export function mountHud(p,review=false){
 const root=document.querySelector('.kd-hud');if(!root){stopHudSound();return;}
 const progress=progressModel(p,review);
 if(lastProgress.id!==p.id){sound=false;stopHudSound();}
 lastProgress={id:p.id,ratio:progress.ratio};
 const key=p.id+':'+p.index;
 if(key!==activeKey){activeKey=key;lastCue='';stopHudSound();}
 if(review||p.done||p.status!=='active')stopHudSound();
 const button=root.querySelector('.kd-hud-sound');paintSound(button);
 if(button)button.addEventListener('click',async()=>{
  if(sound){sound=false;stopHudSound();paintSound(button);return;}
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;context ||=new Audio();await context.resume();sound=context.state==='running';}
  catch{sound=false;}
  paintSound(document.querySelector('.kd-hud-sound'));
 });
}
export function updateHudTimer(p,ms,allowSound=true){
 const model=timerModel(ms,p.timerMode==='total'?p.totalSeconds:p.question?.seconds),node=document.querySelector('.kd-hud-time');
 if(!node)return model;
 const label=node.querySelector('#timer');if(label&&label.textContent!==model.label)label.textContent=model.label;
 node.dataset.zone=model.zone;node.dataset.critical=String(model.critical);
 node.querySelector('.kd-clock-ring')?.setAttribute('stroke-dashoffset',String(ring*(1-model.ratio)));
 const key=p.id+':'+p.index+':'+model.whole;
 if(!allowSound||document.hidden){stopHudSound();return model;}
 if(model.zone==='red'&&key!==lastCue){lastCue=key;if(model.whole>=0)cue(model.whole===0);}
 return model;
}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHudSound();});
