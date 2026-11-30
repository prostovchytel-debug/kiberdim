import {dimensions,entries,eligible,belongs,solveSelection,solveQuotaRules} from './selection.js';
// Diagnostics never alter the requested plan. Relaxed constraints retain the same
// filtered pool, otherwise removing a rule could accidentally change the problem.
export function diagnoseSelection(t,plan){
 const pool=eligible(t,plan),rules=Object.keys(dimensions).flatMap(kind=>(plan[kind]||[]).map(r=>({...r,kind,name:entries(t,kind).find(e=>e.id===r.id)?.name||r.id}))),issues=[],key=r=>`${r.kind}:${r.id}`;
 const add=(rs,message)=>issues.push({keys:rs.map(key),message});
 let sample=[],error='';try{sample=solveSelection(t,plan);}catch(e){error=e.message;}
 if(!error)return {issues,sample,pool:pool.length,error};
 for(const r of rules){const n=pool.filter(q=>belongs(q,r.kind,r.id)).length;
 if(!Number.isInteger(r.take)||r.take<5||r.take>200)add([r],`«${r.name}»: введіть ціле число від 5 до 200.`);
 else if(n<r.take)add([r],`«${r.name}»: потрібно ${r.take}, після всіх фільтрів доступно ${n}. Бракує ${r.take-n}. ${n>=5?`Зменште квоту до ${n} або нижче (мінімум 5), чи розширте фільтри інших блоків.`:'Розширте фільтри інших блоків або зніміть цю категорію: мінімальна квота — 5.'}`);
 }
 if(!issues.length){
 for(let i=0;i<rules.length;i++)for(let j=i+1;j<rules.length;j++){
 const a=rules[i],b=rules[j],onlyA=pool.filter(q=>belongs(q,a.kind,a.id)&&!belongs(q,b.kind,b.id)).length,onlyB=pool.filter(q=>belongs(q,b.kind,b.id)&&!belongs(q,a.kind,a.id)).length;
 if(a.take-b.take>onlyA||b.take-a.take>onlyB){const high=a.take-b.take>onlyA?a:b,low=high===a?b:a,exclusive=high===a?onlyA:onlyB;
 add([a,b],`«${high.name}» (${high.take}) і «${low.name}» (${low.take}): лише ${exclusive} запитань першої категорії не належать другій. Для квоти ${high.take} у «${low.name}» потрібно щонайменше ${high.take-exclusive}; або зменште «${high.name}» до ${low.take+exclusive} чи нижче (мінімум 5). Інші квоти також буде перевірено.`);
 }
 }
 // Sum bounds remain valid for overlapping categories by counting memberships.
 const bounds=Object.keys(dimensions).filter(k=>plan[k]?.length).map(kind=>{const rs=rules.filter(r=>r.kind===kind),sum=rs.reduce((n,r)=>n+r.take,0),counts=pool.map(q=>rs.filter(r=>belongs(q,kind,r.id)).length),min=Math.min(...counts),max=Math.max(...counts);return {kind,rs,sum,lo:max?Math.ceil(sum/max):0,hi:min?Math.floor(sum/min):pool.length};});
 for(let i=0;i<bounds.length;i++)for(let j=i+1;j<bounds.length;j++){const a=bounds[i],b=bounds[j];if(a.lo>b.hi||b.lo>a.hi)add([...a.rs,...b.rs],`Блок «${dimensions[a.kind]}» вимагає ${a.lo===a.hi?a.lo:`від ${a.lo} до ${a.hi}`} унікальних запитань, а «${dimensions[b.kind]}» — ${b.lo===b.hi?b.lo:`від ${b.lo} до ${b.hi}`}. Ці діапазони не перетинаються. Узгодьте квоти цих блоків або зніміть частину обмежень. Суми квот навичок можуть рахувати одне запитання кілька разів.`);}
 }
 if(!issues.length&&rules.length&& !/складна/.test(error)){
 let core=[...rules],complete=true;const budget={steps:100000};
 for(const r of rules){const reduced=core.filter(x=>x!==r);try{solveQuotaRules(reduced,pool,x=>x,budget);}catch(e){if(/складна/.test(e.message)){complete=false;break;}core=reduced;}}
 add(core,`${complete?'Взаємно несумісні точні квоти':'Не вдалося повністю локалізувати конфлікт серед квот'}: ${core.map(r=>`«${r.name}» — ${r.take}`).join('; ')}. У поточному пулі немає набору, що виконує їх разом. Змініть одну з указаних квот або зніміть категорію й перевірте результат.`);
 }
 return {issues,sample,pool:pool.length,error};
}
