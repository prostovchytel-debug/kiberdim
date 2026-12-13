import {shieldSettings} from './shield-model.js';
// Session-local overrides; legacy sessions keep their original behavior.
export function sessionTiming(data){
 const mode=data.timerMode==='total'?'total':data.timerMode==='none'?'none':data.timerMode==='question'?'question':data.timer?'question':'none';
 return {timerMode:mode,timer:mode!=='none',totalSeconds:mode==='total'?data.totalSeconds:null};
}
export function applyLaunchOptions(data,options){
 if(options==null)return data;
 if(typeof options!=='object'||Array.isArray(options)||!['question','total','none'].includes(options.timerMode)||typeof options.feedback!=='boolean')throw Error('Перевірте налаштування сеансу.');
 const total=options.totalSeconds;
 if(options.timerMode==='total'&&(!Number.isInteger(total)||total<60||total>14400||total%60!==0))throw Error('Загальний час: від 1 до 240 хвилин.');
 const extra={};if(options.shield!==undefined){const s=options.shield;if(!s||typeof s!=='object'||Array.isArray(s)||['copy','paste','fullscreen'].some(k=>typeof s[k]!=='boolean'))throw Error('Перевірте налаштування KD Shield.');extra.shield=shieldSettings({shield:s});}for(const key of ['shuffleQuestions','shuffleAnswers'])if(options[key]!==undefined){if(typeof options[key]!=='boolean')throw Error('Перевірте налаштування перемішування.');extra[key]=options[key];}
 return {...data,...extra,timerMode:options.timerMode,timer:options.timerMode!=='none',totalSeconds:options.timerMode==='total'?total:null,feedback:options.feedback};
}
export function remainingTime(data,attempt,now){
 const timing=sessionTiming(data);
 if(!timing.timer)return null;
 if(timing.timerMode==='total')return Math.max(0,timing.totalSeconds*1000-(now-(attempt.totalStarted??now)));
 const q=attempt.questions[attempt.index];return Math.max(0,(q?.seconds||0)*1000-(now-(attempt.started??now)));
}
export function totalExpired(data,attempt,now){
 return sessionTiming(data).timerMode==='total'&&Number.isFinite(attempt.totalStarted)&&remainingTime(data,attempt,now)<=0;
}
export function expireRemaining(attempt){
 for(let i=attempt.index;i<attempt.questions.length;i++){
  const q=attempt.questions[i],review={points:0,max:q.points,correct:q.correct,explanation:q.explanation,value:null,expired:true};
  attempt.answers.push({id:q.id,type:q.type,section:q.section,points:0,max:q.points,value:null,expired:true,review});
 }
 attempt.index=attempt.questions.length;attempt.started=null;attempt.totalExpired=true;return attempt;
}
