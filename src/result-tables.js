// Shared teacher-side result tables. Presentation only; source marks never change.
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const compare=(a,b)=>String(a??'').localeCompare(String(b??''),'uk',{numeric:true,sensitivity:'base'});
const numeric=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
const mean=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;
const format=v=>v===null?'—':v.toLocaleString('uk-UA',{maximumFractionDigits:1});
const levels=['П','С','Д','В'];
export function resultStats(rows,scale='points'){
 const done=rows.filter(r=>r.done);
 const percents=done.map(r=>numeric(r.percent)).filter(v=>v!==null);
 const marks=done.map(r=>numeric(r.mark)).filter(v=>v!==null);
 return {count:rows.length,done:done.length,completion:rows.length?Math.round(100*done.length/rows.length):null,average:scale==='level'?mean(percents):mean(marks),averageLabel:scale==='level'?'Середній результат':'Середній бал',scale};
}
export function resultStatsMarkup(rows,scale='points'){
 const s=resultStats(rows,scale);
 return '<div class="kd-result-stats"><div class="kd-rs-blue"><b>'+s.count+'</b><span>Учасників / записів</span></div><div class="kd-rs-violet"><b>'+format(s.average)+(scale==='level'&&s.average!==null?'%':'')+'</b><span>'+s.averageLabel+'</span></div><div class="kd-rs-mint"><b>'+(s.completion===null?'—':s.completion+'%')+'</b><span>Завершили · '+s.done+' із '+s.count+'</span></div></div>';
}
export function percentMarkup(v){
 const n=numeric(v);if(n===null)return '<span class="kd-result-na">—</span>';
 const p=Math.max(0,Math.min(100,n)),tone=p>=75?'high':p>=50?'medium':'low';
 return '<div class="kd-result-meter '+tone+'"><span>'+h(format(n))+'%</span><span class="kd-result-track" aria-hidden="true"><i style="width:'+p+'%"></i></span></div>';
}
export function markMarkup(mark,level,scale='points'){
 const value=scale==='level'?level:mark;
 const n=scale==='level'?levels.indexOf(level):numeric(mark)===null?-1:Math.max(0,Math.min(3,Math.ceil(Number(mark)/3)-1));
 return '<span class="journal-mark journal-level-'+n+'">'+h(value??'—')+'</span>';
}
export function rowAttrs(r){
 const mark=r.scale==='level'?levels.indexOf(r.level):numeric(r.mark);
 return 'data-result-row data-name="'+h(r.name)+'" data-class-name="'+h(r.className)+'" data-done="'+(!!r.done)+'" data-percent="'+h(r.done?numeric(r.percent):'')+'" data-mark="'+h(r.done&&mark!==null&&mark>=0?mark:'')+'" data-attempt="'+h(r.done?r.id||'':'')+'"';
}
export const selectionCell=(id,done,name)=>'<td class="kd-result-select-cell">'+(done&&id?'<input type="checkbox" data-result-select aria-label="Обрати роботу: '+h(name)+'">':'')+'</td>';
export const selectionHeader=()=>'<th class="kd-result-select-cell"><input type="checkbox" data-result-select-all aria-label="Обрати всі видимі завершені роботи"></th>';
export const sortHeader=(key,label)=>'<th data-result-sort-heading><button type="button" data-result-sort="'+key+'" aria-label="Сортувати: '+h(label)+'">'+h(label)+' <span aria-hidden="true">↕</span></button></th>';
export function resultTools(key){
 return '<div class="kd-result-tools"><label class="kd-result-search"><span>Пошук учня</span><input type="search" data-result-search placeholder="Ім’я або клас" aria-label="Пошук учня"></label><label><span>Статус</span><select data-result-status aria-label="Статус роботи"><option value="all">Усі роботи</option><option value="done">Завершені</option><option value="pending">Незавершені</option></select></label><label><span>Сортування</span><select data-result-order aria-label="Сортування результатів"><option value="name:asc">Учень А–Я</option><option value="name:desc">Учень Я–А</option><option value="percent:desc">Результат ↓</option><option value="percent:asc">Результат ↑</option><option value="mark:desc">Оцінка ↓</option><option value="mark:asc">Оцінка ↑</option></select></label><label class="kd-result-density"><input type="checkbox" data-result-compact> Компактно</label></div><div class="kd-result-selection"><span data-result-count role="status"></span><button type="button" class="outline kd-result-export" data-act="resultSelectedExport" disabled>Експорт обраних · Excel</button><button type="button" class="text-button" data-result-clear hidden>Скинути вибір</button></div>';
}
export function sortResultRows(rows,key='name',dir='asc'){
 return [...rows].sort((a,b)=>{
  if(key==='percent'||key==='mark'){const x=numeric(a[key]),y=numeric(b[key]);if(x===null||y===null)return x===y?compare(a.name,b.name):x===null?1:-1;return (dir==='desc'?y-x:x-y)||compare(a.name,b.name);}
  return (dir==='desc'?-1:1)*compare(a[key],b[key])||compare(a.name,b.name);
 });
}
export function filterResultRow(row,q='',status='all'){
 const text=(String(row.name??'')+' '+String(row.className??'')).toLocaleLowerCase('uk');
 return text.includes(String(q).trim().toLocaleLowerCase('uk'))&&(status==='all'||(status==='done'?row.done:!row.done));
}
const states=new Map();let owner='';
export function setResultTableOwner(id){const next=String(id??'');if(next!==owner){states.clear();owner=next;}}
export function selectedResultIds(el){const box=el.closest('[data-result-table]');return box?[...box.querySelectorAll('[data-result-row]')].filter(r=>!r.hidden&&r.querySelector('[data-result-select]:checked')).map(r=>r.dataset.attempt).filter(Boolean):[];}
export function mountResultTables(root=document){
 for(const box of root.querySelectorAll('[data-result-table]')){
  if(box.dataset.mounted==='yes')continue;box.dataset.mounted='yes';
  const key=box.dataset.resultTable,state=states.get(key)||{q:'',status:'all',order:'name:asc',compact:false,selected:new Set()};states.set(key,state);
  const search=box.querySelector('[data-result-search]'),status=box.querySelector('[data-result-status]'),order=box.querySelector('[data-result-order]'),compact=box.querySelector('[data-result-compact]'),all=box.querySelector('[data-result-select-all]'),count=box.querySelector('[data-result-count]'),exportBtn=box.querySelector('[data-act="resultSelectedExport"]'),clear=box.querySelector('[data-result-clear]'),body=box.querySelector('tbody');
  if(!search||!body)continue;
  const rows=[...body.querySelectorAll('[data-result-row]')].map(el=>({el,name:el.dataset.name,className:el.dataset.className,class:el.dataset.className,done:el.dataset.done==='true',percent:el.dataset.percent,mark:el.dataset.mark,id:el.dataset.attempt,check:el.querySelector('[data-result-select]')}));
  for(const id of state.selected)if(!rows.some(r=>r.id===id))state.selected.delete(id);
  search.value=state.q;status.value=state.status;order.value=state.order;compact.checked=state.compact;
  const sync=()=>{
   const visible=rows.filter(r=>!r.el.hidden),selectable=visible.filter(r=>r.check),n=selectable.filter(r=>r.check.checked).length;
   all.checked=!!selectable.length&&n===selectable.length;all.indeterminate=n>0&&n<selectable.length;all.disabled=!selectable.length;
   count.textContent='Показано: '+visible.length+' із '+rows.length+(n?' · Обрано: '+n:'');exportBtn.disabled=!n;clear.hidden=!state.selected.size;
   const empty=body.querySelector('[data-result-empty]');if(empty)empty.hidden=visible.length!==0;
  };
  const apply=()=>{
   const [field,dir]=state.order.split(':');
   for(const r of sortResultRows(rows,field,dir)){r.el.hidden=!filterResultRow(r,state.q,state.status);if(r.check)r.check.checked=state.selected.has(r.id);body.append(r.el);}
   const empty=body.querySelector('[data-result-empty]');if(empty)body.append(empty);
   box.classList.toggle('kd-result-compact',state.compact);
   for(const btn of box.querySelectorAll('[data-result-sort]')){const active=btn.dataset.resultSort===field;btn.closest('th').setAttribute('aria-sort',active?(dir==='asc'?'ascending':'descending'):'none');btn.querySelector('span').textContent=active?(dir==='asc'?'↑':'↓'):'↕';}
   sync();
  };
  search.addEventListener('input',()=>{state.q=search.value;apply();});
  status.addEventListener('change',()=>{state.status=status.value;apply();});
  order.addEventListener('change',()=>{state.order=order.value;apply();});
  compact.addEventListener('change',()=>{state.compact=compact.checked;apply();});
  all.addEventListener('change',()=>{for(const r of rows.filter(r=>!r.el.hidden&&r.check)){if(all.checked)state.selected.add(r.id);else state.selected.delete(r.id);}apply();});
  clear.addEventListener('click',()=>{state.selected.clear();apply();});
  for(const r of rows)r.check?.addEventListener('change',()=>{if(r.check.checked)state.selected.add(r.id);else state.selected.delete(r.id);sync();});
  for(const btn of box.querySelectorAll('[data-result-sort]'))btn.addEventListener('click',()=>{const [field,dir]=state.order.split(':');const k=btn.dataset.resultSort;state.order=k+':'+(field===k?(dir==='asc'?'desc':'asc'):(k==='name'?'asc':'desc'));order.value=state.order;apply();});
  apply();
 }
}

export function captureResultViewport(root=document){
 const boxes=[...root.querySelectorAll('[data-result-table]')],active=document.activeElement;
 return boxes.map(box=>{const sc=box.querySelector('.kd-result-scroll'),focus=box.contains(active)?active:null,controls=[...box.querySelectorAll('input,select,button,summary')];return {key:box.dataset.resultTable,top:sc?.scrollTop||0,left:sc?.scrollLeft||0,focus:focus?{index:controls.indexOf(focus),attrs:[...focus.attributes].filter(x=>x.name.startsWith('data-')||x.name==='type').map(x=>[x.name,x.value]),row:focus.closest('[data-result-row]')?.dataset.attempt||'',name:focus.closest('[data-result-row]')?.dataset.name||'',start:focus.type==='search'?focus.selectionStart:null,end:focus.type==='search'?focus.selectionEnd:null}:null};});
}
export function restoreResultViewport(snapshot,root=document){
 for(const box of root.querySelectorAll('[data-result-table]')){
  const saved=snapshot.find(x=>x.key===box.dataset.resultTable);if(!saved)continue;
  const sc=box.querySelector('.kd-result-scroll');if(sc){sc.scrollTop=saved.top;sc.scrollLeft=saved.left;}
  const f=saved.focus;if(!f)continue;
  const controls=[...box.querySelectorAll('input,select,button,summary')];
  const candidates=controls.filter(el=>f.attrs.every(([k,v])=>el.getAttribute(k)===v)&&(el.closest('[data-result-row]')?.dataset.attempt||'')===f.row&&(el.closest('[data-result-row]')?.dataset.name||'')===f.name);
  const target=candidates.length===1?candidates[0]:candidates.includes(controls[f.index])?controls[f.index]:null;
  if(target&&!target.disabled){target.focus({preventScroll:true});if(f.start!==null&&target.type==='search')try{target.setSelectionRange(f.start,f.end);}catch{}}
 }
}
