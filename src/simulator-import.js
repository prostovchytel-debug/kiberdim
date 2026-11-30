// Batch import uses the existing authenticated simulatorSave API, one file at a time.
export function suggestedGrades(filename){
 const m=String(filename).match(/(?:^|[^\d])(1[0-2]|[1-9])\s*[_\s-]*клас/iu);
 return m?[m[1]]:[];
}
export function parseGrades(value){
 const parts=String(value).split(/[,;\s]+/).filter(Boolean);
 if(!parts.length||parts.some(x=>!/^([1-9]|1[0-2])$/.test(x)))throw Error('Вкажіть паралелі від 1 до 12 через кому.');
 return [...new Set(parts)].sort((a,b)=>Number(a)-Number(b));
}
const normalize=v=>String(v??'').normalize('NFC').trim().toLocaleLowerCase('uk');
const limit=2*1024*1024;
export function createSimulatorImporter({api,modal,h,toast,onSaved,isAdmin}){
 let items=[],subjects=[],existing=new Set(),loading=false;
 const dialog=()=>document.querySelector('#modal');
 const form=()=>document.querySelector('#sim-batch-form');
 const setStatus=(id,message)=>{const el=form()?.querySelector('[data-status="'+id+'"]');if(el)el.textContent=message;};
 const showRows=()=>{
  const host=form()?.querySelector('#sim-batch-rows');if(!host)return;
  host.innerHTML=items.map((x,i)=>`<article class="sim-batch-row" data-batch-index="${i}"><div class="sim-batch-file"><strong>${h(x.filename)}</strong><span data-status="${i}" role="status">${h(x.error|| (x.duplicate?'Уже є в бібліотеці — пропущено':'Готовий до перевірки'))}</span></div>${x.error||x.duplicate?'':`<label class="field"><span>Назва</span><input data-batch="title" maxlength="120" required value="${h(x.title)}"></label><div class="sim-batch-fields"><label class="field"><span>Клас(и) через кому</span><input data-batch="grades" required placeholder="Наприклад, 8, 9" value="${h(x.classes.join(', '))}"></label><label class="field"><span>Предмет</span><select data-batch="subject" required><option value="">Оберіть предмет</option>${subjects.map(s=>`<option value="${h(s)}" ${s===x.subject?'selected':''}>${h(s)}</option>`).join('')}</select></label><label class="field"><span>Тема (необов’язково)</span><input data-batch="topic" maxlength="120" value=""></label></div></article>`}`).join('');
  const submit=form().querySelector('[type=submit]');submit.disabled=!items.some(x=>!x.error&&!x.duplicate);
 };
 async function open(rows){
  if(!isAdmin())return;
  const c=await api('catalog');subjects=[...new Set(c.items.filter(x=>x.kind==='subject'&&!x.deleted_at).map(x=>x.name))].sort((a,b)=>a.localeCompare(b,'uk'));
  existing=new Set(rows.map(x=>normalize(x.filename)));items=[];
  modal(`<div class="sim-editor sim-batch"><span class="eyebrow">БІБЛІОТЕКА ВПРАВ</span><h2>Масове додавання симуляторів</h2><p>Розпакуйте ZIP-архів і виберіть HTML-файли одночасно. Назви та класи з назв файлів підставляться автоматично. Перевірте їх перед збереженням.</p><form id="sim-batch-form"><label class="field"><span>HTML-файли (до 2 МБ кожен)</span><input id="sim-batch-files" type="file" accept=".html,.htm,text/html" multiple></label><label class="check-label"><input name="published" type="checkbox"> Оприлюднити всі імпортовані вправи для учнів</label><p class="small">Якщо прапорець не встановлено, вправи залишаться чернетками. Файли з однаковою назвою пропускаються; наявні записи не перезаписуються. Посилання .url не імпортуються.</p><div id="sim-batch-rows"></div><p id="sim-batch-status" role="status"></p><button type="submit" class="primary" disabled>Зберегти симулятори</button></form></div>`);
 }
 async function change(e){
  if(e.target.id!=='sim-batch-files'||!isAdmin())return;
  const f=form();if(!f||loading)return;
  const files=[...e.target.files];items=[];const seen=new Set(existing);
  f.querySelector('[type=submit]').disabled=true;
  if(files.length>50){f.querySelector('#sim-batch-status').textContent='Оберіть до 50 файлів за один імпорт.';showRows();return;}
  for(const file of files){
   const x={id:crypto.randomUUID(),filename:file.name,classes:suggestedGrades(file.name),subject:subjects.find(s=>normalize(s)==='інформатика')|| (subjects.length===1?subjects[0]:''),title:file.name.replace(/\.html?$/i,'').slice(0,120)};
   const name=normalize(file.name);
   if(seen.has(name))x.duplicate=true;
   else if(!/\.html?$/i.test(file.name)||file.size>limit||file.name.length>160)x.error='Некоректний HTML-файл або розмір понад 2 МБ.';
   else try{const html=await file.text();if(!/<(?:!doctype\s+html|html)[\s>]/i.test(html)||new TextEncoder().encode(html).length>limit)throw Error('Потрібен повний HTML-документ до 2 МБ.');x.html=html;const doc=new DOMParser().parseFromString(html,'text/html');x.title=(doc.title.trim()||x.title).slice(0,120);seen.add(name);}catch(err){x.error=err.message;}
   items.push(x);
  }
  if(form()!==f)return;f.querySelector('#sim-batch-status').textContent='Обрано файлів: '+items.length;showRows();
 }
 async function submit(e){
  if(e.target.id!=='sim-batch-form')return;e.preventDefault();if(loading||!isAdmin())return;
  const f=e.target,submit=f.querySelector('[type=submit]'),close=dialog().querySelector('.modal-close'),status=f.querySelector('#sim-batch-status');
  const pending=[];
  try{for(const row of f.querySelectorAll('[data-batch-index]')){const i=Number(row.dataset.batchIndex),x=items[i];if(!x||x.error||x.duplicate||x.saved)continue;const value=k=>row.querySelector('[data-batch="'+k+'"]').value;const title=value('title').trim(),subject=value('subject');if(!title||!subjects.includes(subject))throw Error('Заповніть назву та предмет: '+x.filename);pending.push({i,x,payload:{id:x.id,title,topic:value('topic').trim(),description:'',classes:parseGrades(value('grades')),subjects:[subject],published:f.elements.published.checked,filename:x.filename,html:x.html}});}}catch(err){status.textContent=err.message;return;}
  if(!pending.length)return;
  loading=true;submit.disabled=true;if(close)close.disabled=true;const controls=[...f.querySelectorAll('input,select')];controls.forEach(c=>c.disabled=true);
  let saved=0,failed=0;
  try{for(const {i,x,payload} of pending){status.textContent='Збереження '+(saved+failed+1)+' із '+pending.length+'…';try{await api('simulatorSave',payload);x.saved=true;existing.add(normalize(x.filename));setStatus(i,'Збережено ✓');saved++;}catch(err){setStatus(i,'Помилка: '+err.message);failed++;}}
   try{await onSaved();}catch(err){status.textContent='Збережено '+saved+', не вдалося оновити бібліотеку: '+err.message;return;}
   status.textContent='Збережено: '+saved+'. Помилок: '+failed+'.';toast('Імпортовано симуляторів: '+saved+(failed?'. Не збережено: '+failed:'')+'.');if(!failed){dialog().close();}
  }finally{loading=false;if(close)close.disabled=false;controls.forEach(c=>{const row=c.closest('[data-batch-index]');c.disabled=!!(row&&items[Number(row.dataset.batchIndex)]?.saved)});submit.disabled=!items.some(x=>!x.error&&!x.duplicate&&!x.saved);}
 }
 document.addEventListener('change',change);
 document.addEventListener('submit',submit);
 dialog().addEventListener('cancel',e=>{if(loading)e.preventDefault()});
 return {open};
}
