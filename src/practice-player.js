import {shieldSettings} from './shield-model.js';
import {scoreQuestion,report,publicQuestion} from './practice-domain.js';
import {studentReport} from './diagnostics-model.js';
// The player never transmits its answer, score, or completion state.
export function createPractice({test,questions}){
 if(!test||!Array.isArray(questions)||!questions.length)throw Error('У тренуванні немає завдань.');
 const id=crypto.randomUUID(),answers=[];let index=0;
 function state(){const done=index===questions.length,base={id,title:test.title,subject:test.subject,status:'active',mode:'practice',shield:shieldSettings(test),done,index,count:questions.length,timer:false,timerMode:'none',feedback:true,scale:test.scale,name:'',className:'',remainingMs:0};
 return done?{...base,result:studentReport(report(test,questions,answers))}:{...base,question:publicQuestion(questions[index])};}
 function request(action,b={}){
 if(action==='state')return state();if(action==='attemptStatus')return {status:'active',done:index===questions.length};
 if(action!=='answer')throw Error('Невідома локальна дія.');
 if(b.index!==index||index>=questions.length)throw Error('Оновіть запитання.');
 const q=questions[index],value=b.value,points=scoreQuestion(q,value),feedback={points,max:q.points,correct:q.correct,explanation:q.explanation,value,expired:false};
 answers.push({id:q.id,type:q.type,section:q.section,points,max:q.points,value,review:feedback});index++;
 return {accepted:true,done:index===questions.length,index,feedback};
 }
 return {request,state};
}
