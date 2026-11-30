import {dimensions,eligible,belongs,solveSelection} from './selection.js';
// Produce ONE jointly feasible plan, not independent ranges whose combinations
// may conflict. Keep the edited block exact first; relax it only if necessary.
export function suggestSelection(t,plan,preferred='sections'){
 const rules=Object.keys(dimensions).flatMap(kind=>(plan[kind]||[]).map(r=>({...r,kind}))),pool=eligible(t,plan);
 if(!rules.length)return null;
 try{const sample=solveSelection(t,plan);return {plan:structuredClone(plan),count:sample.length,changed:false,kept:true};}catch{}
 const masks=pool.map(q=>rules.map((r,i)=>belongs(q,r.kind,r.id)?i:-1).filter(i=>i>=0));
 if(rules.some((r,j)=>masks.filter(m=>m.includes(j)).length<5))return null;
 const groups=new Map();masks.forEach(mask=>{const key=mask.join(',');if(!groups.has(key))groups.set(key,{mask,n:0});groups.get(key).n++;});
 const gs=[...groups.values()].sort((a,b)=>b.mask.length-a.mask.length),suffix=Array.from({length:gs.length+1},()=>rules.map(()=>0));
 for(let i=gs.length-1;i>=0;i--){suffix[i]=[...suffix[i+1]];for(const j of gs[i].mask)suffix[i][j]+=gs[i].n;}
 const anchor=rules.some(r=>r.kind===preferred)?preferred:rules[0].kind;
 for(const keep of [true,false]){
 const lo=rules.map(r=>keep&&r.kind===anchor?r.take:5),hi=rules.map(r=>keep&&r.kind===anchor?r.take:200),counts=rules.map(()=>0),dead=new Set();let budget=100000;
 if(lo.some(n=>!Number.isInteger(n)||n<5||n>200))continue;
 function visit(i){
 if(--budget<0)return false;
 if(counts.some((n,j)=>n>hi[j]||n+suffix[i][j]<lo[j]))return false;
 if(i===gs.length)return true;
 const key=i+':'+counts.join(',');if(dead.has(key))return false;
 const g=gs[i],min=Math.max(0,...g.mask.map(j=>lo[j]-counts[j]-suffix[i+1][j])),max=Math.min(g.n,...g.mask.map(j=>hi[j]-counts[j]));
 // Allocate a proportional share toward the teacher's requested counts.
 const desired=g.mask.reduce((s,j)=>s+Math.max(0,(Number.isFinite(rules[j].take)?rules[j].take:5)-counts[j])*g.n/Math.max(1,suffix[i][j]),0)/g.mask.length;
 const options=Array.from({length:Math.max(0,max-min+1)},(_,n)=>n+min).sort((a,b)=>Math.abs(a-desired)-Math.abs(b-desired)||a-b);
 for(const n of options){g.mask.forEach(j=>counts[j]+=n);if(visit(i+1))return true;g.mask.forEach(j=>counts[j]-=n);if(budget<0)break;}
 dead.add(key);return false;
 }
 if(!visit(0))continue;
 const next=structuredClone(plan);rules.forEach((r,j)=>next[r.kind].find(x=>x.id===r.id).take=counts[j]);
 try{const sample=solveSelection(t,next);return {plan:next,count:sample.length,changed:true,kept:keep,anchor};}catch{}
 }
 return null;
}
