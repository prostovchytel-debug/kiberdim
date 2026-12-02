// KD UI: presentation only. Existing controls, handlers and form values remain intact.
const actionSpecs={
 create:['primary','plus'],save:['success','save'],edit:['blue','edit'],launch:['primary','play'],
 copy:['gold','copy'],preview:['violet','eye'],download:['mint','download'],archive:['neutral','archive'],
 back:['outline','back'],delete:['danger','trash'],restore:['mint','restore'],cancel:['outline','close'],
 confirm:['primary','check'],share:['gold','link'],print:['neutral','print'],reset:['gold','restore']
};
const byAction={
 editTest:'edit',editUser:'edit',launch:'launch',trashTest:'delete',trashUser:'delete',
 'be-save':'save','be-draft':'save','be-duplicate':'copy','be-delete':'delete','be-removeOption':'delete','be-removeGroup':'delete','be-removeSection':'delete','be-add':'create','be-addOption':'create','be-addGroup':'create','be-addSection':'create','be-preview':'preview','be-export':'download','be-backup':'download',
 copyInvite:'share',backLive:'back',leavePlay:'back',bankPreview:'preview',restoreRecord:'restore',exportLive:'download',exportDiagnostic:'download',exportImport:'download',exportImportErrors:'download',templateStudents:'download',templateTeachers:'download'
};
const patterns=[
 [/^(?:видалити|до кошика|видалення)(?:\s|$)/u,'delete'],
 [/^(?:створити копію|дублювати|копіювати)(?:\s|$)/u,'copy'],
 [/^(?:зберегти|зберегти й|зберегти та)(?:\s|$)/u,'save'],
 [/^(?:створити|додати)(?:\s|$)/u,'create'],
 [/^(?:редагувати)(?:\s|$)/u,'edit'],
 [/^(?:запустити|почати тестування)(?:\s|$)/u,'launch'],
 [/^(?:переглянути|попередній перегляд|очима учня)(?:\s|$)/u,'preview'],
 [/^(?:завантажити|експортувати|резервна копія|шаблон)(?:\s|$)/u,'download'],
 [/^(?:архівувати)(?:\s|$)/u,'archive'],
 [/^(?:відновити)(?:\s|$)/u,'restore'],
 [/^(?:повернутися|до тестів|до бібліотеки|до головної|на головну|усі сеанси|назад)(?:\s|$)/u,'back'],
 [/^(?:скасувати|закрити)$/u,'cancel'],
 [/^(?:підтвердити|готово)$/u,'confirm'],
 [/^(?:поділитися)(?:\s|$)/u,'share'],
 [/^(?:друк|надрукувати)(?:\s|$)/u,'print'],
 [/^(?:скинути фільтри|скинути все)$/u,'reset']
];
export function resolveAction(label,action='',danger=false){
 const text=String(label??'').trim().toLocaleLowerCase('uk').replace(/^\+\s*/,'').replace(/\s+/g,' ');
 const key=byAction[action]||patterns.find(([re])=>re.test(text))?.[1];
 if(danger)return {tone:'danger',icon:key?actionSpecs[key][1]:'trash'};
 if(!key)return null;
 const [tone,icon]=actionSpecs[key];return {tone,icon};
}
const plainClasses=new Set(['primary','outline','text-button','icon-button','wide','danger','small']);
export function isStandardButton(classes){return classes.some(c=>['primary','outline','text-button','icon-button'].includes(c))&&classes.every(c=>plainClasses.has(c));}
function decorate(b){
 const classes=[...b.classList].filter(c=>c!=='kd-ui-action');
 // Opt-in for the common legacy controls; specialised widgets keep their styles.
 const standard=isStandardButton(classes)&&!b.closest('.player,.ql-toolbar,.ql-container,.kd-filter-ready,.kd-filter-popup,.kd-bank-card,.session-deck,.entry-nav,.type-picker,.question-sidebar,.hive-menu');
 const spec=standard?resolveAction(b.textContent,b.dataset.act||'',b.classList.contains('danger')):null;
 if(b.classList.contains('kd-ui-action')!==!!spec)b.classList.toggle('kd-ui-action',!!spec);
 if(!spec){delete b.dataset.kdTone;delete b.dataset.kdIcon;return;}
 if(b.dataset.kdTone!==spec.tone)b.dataset.kdTone=spec.tone;
 const hasIcon=b.querySelector('svg,img,.icon')||/^[+↑↓←→×✓]/u.test(b.textContent.trim())||!b.textContent.trim();
 if(hasIcon)delete b.dataset.kdIcon;else if(b.dataset.kdIcon!==spec.icon)b.dataset.kdIcon=spec.icon;
}
export function installKDUI(root=document.body){
 if(!root||root.dataset.kdUiInstalled)return;root.dataset.kdUiInstalled='true';
 const scan=node=>{if(node.nodeType!==1)return;if(node.matches('button'))decorate(node);node.querySelectorAll('button').forEach(decorate);};
 scan(root);
 const observer=new MutationObserver(records=>{const buttons=new Set();for(const r of records){
  if(r.type==='attributes'){if(r.target.matches('button'))buttons.add(r.target);continue;}
  const parent=r.target.nodeType===1?r.target:r.target.parentElement;
  const button=parent?.closest('button');if(button)buttons.add(button);
  if(r.type==='childList')for(const n of r.addedNodes)if(n.nodeType===1)scan(n);
 }for(const b of buttons)if(b.isConnected)decorate(b);});
 // Do not observe attributes set by this decorator except class; classList.toggle
 // is guarded to avoid an observer feedback loop.
 observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','data-act']});
}
const noticeSpecs={success:['check','Виконано'],info:['info','Інформація'],warning:['warning','Увага'],error:['error','Помилка']};
export function noticeKind(message,explicit){
 if(Object.hasOwn(noticeSpecs,explicit))return explicit;
 const text=String(message??'').trim().toLocaleLowerCase('uk');
 if(/^(не вдалося|помилка|не вдалось)/u.test(text))return 'error';
 if(/^(виправте|спочатку|заповніть|максимум|немає завершених|перемістіть|повноекранний режим не підтримується)/u.test(text))return 'warning';
 if(/^(матеріал збережено|симулятор збережено|чернетку збережено|тест збережено|посилання скопійовано|пароль змінено|оформлення предмета збережено|редакцію затверджено|підтвердження зареєстровано|повідомлення передано адміністратору|теми об’єднано|тестування створено)/u.test(text))return 'success';
 return 'info';
}
let noticeTimer;
export function showKDNotice(host,message,kind){
 if(!host)return;
 clearTimeout(noticeTimer);const tone=noticeKind(message,kind),[icon,label]=noticeSpecs[tone];
 host.classList.add('kd-ui-notice');host.dataset.kind=tone;host.setAttribute('role',tone==='error'?'alert':'status');host.setAttribute('aria-live',tone==='error'?'assertive':'polite');
 const mark=document.createElement('span');mark.className='kd-notice-icon';mark.dataset.noticeIcon=icon;mark.setAttribute('aria-hidden','true');
 const content=document.createElement('div');content.className='kd-notice-copy';const title=document.createElement('strong');title.textContent=label;const text=document.createElement('span');text.textContent=String(message??'');content.append(title,text);
 const close=document.createElement('button');close.type='button';close.className='kd-notice-close';close.setAttribute('aria-label','Закрити сповіщення');close.textContent='×';close.onclick=()=>{clearTimeout(noticeTimer);host.classList.remove('show');};
 host.replaceChildren(mark,content,close);host.classList.add('show');noticeTimer=setTimeout(()=>host.classList.remove('show'),tone==='error'?10000:6500);
}
