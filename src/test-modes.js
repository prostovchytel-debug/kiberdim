export const MODE_LABELS={graded:'Оцінювальний',diagnostic:'Анонімна діагностика',practice:'Тренувальний'};
export function testingMode(value){if(value==null)return 'graded';if(!Object.hasOwn(MODE_LABELS,value))throw Error('Невідомий режим тестування.');return value;}
export function anonymousValue(q,value){
 const keys=new Set(q.options.map(o=>o.id)),groups=new Set(q.groups||[]);
 if(q.type==='single')return keys.has(value)?value:null;
 if(['multi','sequence'].includes(q.type))return Array.isArray(value)&&value.length<=keys.size&&new Set(value).size===value.length&&value.every(x=>keys.has(x))?value:null;
 if(['match','groups'].includes(q.type)&&value&&typeof value==='object'&&!Array.isArray(value)){
  const pairs=Object.entries(value);return pairs.length<=keys.size&&pairs.every(([k,v])=>keys.has(k)&&(groups.has(v)||v===''))?Object.fromEntries(pairs):null;
 }
 return null;
}
// Never return attempt IDs, timestamps, raw answers or individual reports.
export function diagnosticSummary(session,attempts,report,min=5){
 const rows=attempts.filter(a=>!a.deleted_at),complete=rows.filter(a=>a.done);
 function summarize(className,pool,show){
  const done=pool.filter(a=>a.done),base={className,joined:pool.length,completed:done.length,suppressed:!show||done.length<min};
  if(base.suppressed)return base;
  const reports=done.map(a=>report(session.data,a.data.questions,a.data.answers)),levels={П:0,С:0,Д:0,В:0},dimensions={sections:[],skills:[],resultGroups:[]};
  for(const r of reports)if(Object.hasOwn(levels,r.level))levels[r.level]++;
  for(const kind of Object.keys(dimensions)){
   const items=new Map();for(const r of reports)for(const x of r.diagnostics?.[kind]||[]){if(!x.total)continue;const item=items.get(x.id)||{id:x.id,name:x.name,score:0,total:0,participants:0};item.score+=x.score;item.total+=x.total;item.participants++;items.set(x.id,item);}
   dimensions[kind]=[...items.values()].filter(x=>x.participants>=min).map(x=>({id:x.id,name:x.name,percent:Math.round(100*x.score/x.total),participants:x.participants}));
  }
  const questions=new Map();for(const a of done)for(const x of a.data.answers||[]){const item=questions.get(x.id)||{id:x.id,score:0,total:0,participants:0};item.score+=x.points;item.total+=x.max;item.participants++;questions.set(x.id,item);}
  return {...base,percent:Math.round(reports.reduce((n,r)=>n+r.percent,0)/reports.length),levels,dimensions,questions:[...questions.values()].filter(x=>x.participants>=min&&x.total>0).map(x=>({id:x.id,label:session.data.questions.find(q=>q.id===x.id)?.text||'Завдання',percent:Math.round(100*x.score/x.total),participants:x.participants}))};
 }
 const finalized=['closed','cancelled'].includes(session.status),counts=session.classes.map(c=>complete.filter(a=>a.class_name===c).length),small=counts.some(n=>n>0&&n<min),large=counts.some(n=>n>=min);
 return {min,finalized,classes:session.classes.map(c=>summarize(c,rows.filter(a=>a.class_name===c),finalized)),overall:summarize('Усі класи',rows,finalized&&!(small&&large))};
}
