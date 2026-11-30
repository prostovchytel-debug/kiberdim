import {diagnosticLevel,LEVEL_NAMES} from './diagnostics-model.js';
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kinds={skills:'Навички',resultGroups:'Групи результатів',sections:'Розділи тестів'};
const number=n=>Number(n||0).toLocaleString('uk-UA',{maximumFractionDigits:2});
export function achievementData(results){
 const subjects=new Map();
 for(const r of [...results].sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0))){
 const subject=r.subject||'Без предмета';if(!subjects.has(subject))subjects.set(subject,{subject,skills:new Map(),resultGroups:new Map(),sections:new Map()});
 const group=subjects.get(subject);
 for(const kind of Object.keys(kinds)){
 const rows=r.diagnostics?r.diagnostics[kind]||[]:kind==='sections'?r.sections||[]:[];
 for(const row of rows){if(!(row.total>0))continue;const key=JSON.stringify([r.testId||r.id,row.id||row.name]);if(group[kind].has(key))continue;
 group[kind].set(key,{...row,level:row.level||diagnosticLevel(row.score,row.total),title:r.title,date:r.date,attemptId:r.id});}
 }
 }
 return [...subjects.values()].map(g=>({...g,...Object.fromEntries(Object.keys(kinds).map(k=>[k,[...g[k].values()]]))}));
}
// All rows share one origin: a short final row must not be re-centered onto
// the row above. Alternating N / N-1 cells occupy the intervening gaps.
export function honeyPositions(count,width){
 const gap=14,cols=Math.max(1,Math.min(count,Math.floor((width+gap)/234))),w=Math.min(240,(width-gap*(cols-1))/cols),height=w*2/Math.sqrt(3),step=w+gap,origin=(width-(cols*w+(cols-1)*gap))/2,positions=[];let row=0,index=0;
 while(index<count){const offset=cols>1&&row%2?step/2:0,n=cols>1&&row%2?cols-1:cols;for(let col=0;col<n&&index<count;col++,index++)positions.push({left:origin+offset+col*step,top:row*(cols>1?height*.75+gap:height+gap),width:w,height});row++;}
 return {positions,height:positions.length?positions.at(-1).top+height:0};
}
export function renderAchievements(results){const groups=achievementData(results);return groups.map((g,gi)=>{const active=Object.keys(kinds).find(k=>g[k].length)||'skills';return `<section class="panel achievement-subject"><h2>${h(g.subject)}</h2><div class="achievement-tabs" aria-label="Напрям досягнень">${Object.entries(kinds).map(([k,label])=>`<button type="button" class="outline ${k===active?'selected':''}" data-achievement-kind="${k}" aria-pressed="${k===active}">${label} · ${g[k].length}</button>`).join('')}</div>${Object.entries(kinds).map(([k,label])=>`<section data-achievement-panel="${k}" ${k===active?'':'hidden'}><p class="small">${k==='sections'?'Це теми й розділи окремих тестів, а не групи результатів чи навички.':'Останній перевірений результат кожного напряму в межах тесту. Напрями різних тестів показано окремо.'} Натисни на соту, щоб переглянути деталі.</p>${g[k].length?`<div class="achievement-honeycomb">${g[k].map((s,i)=>`<button type="button" class="achievement-hex level-${h(s.level)}" data-achievement-cell="${gi}-${k}-${i}" aria-label="${h(s.name)}, ${s.percent}%. ${h(s.title)}" aria-expanded="false" title="${h(s.name)}"><span class="achievement-cell-label">${k==='skills'?'Навичка':k==='resultGroups'?'Група':'Розділ'} ${i+1}</span><span class="achievement-cell-name">${h(s.name)}</span><strong>${s.percent}%</strong><small>${h(LEVEL_NAMES[s.level]||'')}${s.preliminary?' · попередньо':''}</small></button>`).join('')}</div>${g[k].map((s,i)=>`<article class="achievement-detail" data-achievement-detail="${gi}-${k}-${i}" hidden tabindex="-1"><h3>${h(s.name)}</h3><p><b>${h(s.title)}</b>${s.date?` · ${h(new Date(s.date).toLocaleDateString('uk-UA'))}`:''}</p><p>${number(s.score)} / ${number(s.total)} балів${s.count!=null?` · ${s.count} запитань`:''}${s.preliminary?' · Попередній результат: замало запитань для впевненого висновку.':''}</p>${s.description?`<p>${h(s.description)}</p>`:''}${s.recommendation?`<p>${h(s.recommendation)}</p>`:''}</article>`).join('')}`:'<p class="alert">Поки немає доступних результатів за цим напрямом. Вони з’являться після роботи, у якій учитель налаштує й відкриє відповідну діагностику.</p>'}</section>`).join('')}</section>`;}).join('');}
let observer;
export function mountAchievements(){observer?.disconnect();const boxes=document.querySelectorAll('.achievement-honeycomb');if(!boxes.length)return;
 const layout=box=>{if(!box.clientWidth)return;const {positions,height}=honeyPositions(box.children.length,box.clientWidth);[...box.children].forEach((cell,i)=>Object.assign(cell.style,Object.fromEntries(Object.entries(positions[i]).map(([k,v])=>[k,v+'px']))));box.style.height=height+'px';};
 observer=new ResizeObserver(entries=>entries.forEach(e=>layout(e.target)));boxes.forEach(box=>{observer.observe(box);layout(box);});
 document.querySelectorAll('.achievement-subject').forEach(subject=>{subject.onclick=e=>{const tab=e.target.closest('[data-achievement-kind]');if(tab){subject.querySelectorAll('[data-achievement-kind]').forEach(b=>{const active=b===tab;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',active);});subject.querySelectorAll('[data-achievement-panel]').forEach(p=>p.hidden=p.dataset.achievementPanel!==tab.dataset.achievementKind);subject.querySelectorAll('.achievement-honeycomb').forEach(layout);}
 const cell=e.target.closest('[data-achievement-cell]');if(cell){subject.querySelectorAll('[data-achievement-cell]').forEach(b=>b.setAttribute('aria-expanded',b===cell));subject.querySelectorAll('[data-achievement-detail]').forEach(d=>{d.hidden=d.dataset.achievementDetail!==cell.dataset.achievementCell;if(!d.hidden)d.focus();});}};});
}
