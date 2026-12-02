// KD notification center. No notification content or read state in browser storage.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyphs={
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
 check:'<path d="m5 12 4 4 10-10"/>',
 all:'<path d="m2 12 4 4 8-8m-3 6 2 2 9-9"/>',
 tests:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
 chart:'<path d="M4 19v-5M10 19V9M16 19V5M22 19H2"/>',
 book:'<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-3-1-6-2-10 1v15"/>',
 live:'<circle cx="12" cy="12" r="2"/><path d="M7 7a7 7 0 0 0 0 10m10-10a7 7 0 0 1 0 10M4 4a11 11 0 0 0 0 16m16-16a11 11 0 0 1 0 16"/>',
 announcement:'<path d="M3 10h4l13-5v14L7 14H3zM7 14l2 7h4l-2-6"/>',
 arrow:'<path d="m9 6 6 6-6 6"/>',
 refresh:'<path d="M3 11a9 9 0 1 1 3 8M3 4v7h7"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 back:'<path d="m12 5-7 7 7 7M5 12h14"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[k]+'</svg>';
const specs={assignment:['tests','blue','Нове тестування'],result:['chart','mint','Результат'],material:['book','gold','Матеріал'],session:['live','blue','Сеанс'],closed:['check','mint','Завершення'],work:['chart','mint','Результат'],announcement:['announcement','violet','Оголошення']};
export const unreadCount=items=>items.filter(x=>!x.read).length;
export function visibleNotices(items,filter){return filter==='unread'?items.filter(x=>!x.read):items;}
const hex=(g,t)=>'<span class="kd-nc-hex kd-nc-'+t+'">'+svg(g)+'</span>';
export function noticeBellMarkup(user){
 return user&&!user.must_change?'<button type="button" id="kd-notice-bell" class="kd-notice-bell" data-act="kdNoticeOpen" aria-label="Сповіщення" title="Сповіщення" aria-haspopup="dialog">'+svg('bell')+'<span class="kd-nc-bell-count" hidden></span></button>':'';
}
function formatTime(v){const d=new Date(v);if(!Number.isFinite(d.valueOf()))return '';const minutes=Math.floor((Date.now()-d.valueOf())/60000);if(minutes>=0&&minutes<1)return 'Щойно';if(minutes>=1&&minutes<60)return minutes+' хв тому';if(minutes>=60&&minutes<1440)return Math.floor(minutes/60)+' год тому';return d.toLocaleString('uk-UA',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});}
export function noticeListMarkup(items,{filter='all',loading=false,error='',admin=false}={}){
 const count=unreadCount(items),readCount=items.length-count,shown=visibleNotices(items,filter);
 const row=e=>{const [g,t,label]=specs[e.kind]||['bell','blue','Сповіщення'];const link=e.kind!=='announcement';return '<article class="kd-nc-row'+(e.read?'':' is-unread')+'"><button type="button" class="kd-nc-row-main" data-act="kdNoticeItem" data-key="'+esc(e.event_key)+'" aria-label="'+esc(e.title+(e.read?'':' · Непрочитане'))+'">'+hex(g,t)+'<span class="kd-nc-copy"><span class="kd-nc-kind">'+label+'</span><strong>'+esc(e.title)+'</strong><span class="kd-nc-body">'+esc(e.body)+'</span><time datetime="'+esc(e.occurred_at)+'">'+esc(formatTime(e.occurred_at))+'</time></span>'+(link?'<span class="kd-nc-arrow">'+svg('arrow')+'</span>':'')+'</button>'+(!e.read?'<button type="button" class="kd-nc-mark" data-act="kdNoticeRead" data-key="'+esc(e.event_key)+'" aria-label="Позначити як прочитане" title="Позначити як прочитане">'+svg('check')+'</button>':'<button type="button" class="kd-nc-delete" data-act="kdNoticeDismiss" data-key="'+esc(e.event_key)+'" aria-label="Видалити прочитане сповіщення" title="Видалити прочитане сповіщення">'+svg('trash')+'</button>')+'</article>';};
 return '<div class="kd-nc-header">'+hex('bell','blue')+'<div><h2>Сповіщення</h2><p>'+(loading&&!items.length?'Завантаження…':error&&!items.length?'Дані недоступні':count+' непрочитаних')+'</p></div><button type="button" class="kd-nc-icon-button" data-act="kdNoticeRefresh" aria-label="Оновити" title="Оновити">'+svg('refresh')+'</button></div><div class="kd-nc-tools"><div class="kd-nc-tabs" role="group" aria-label="Фільтр сповіщень"><button type="button" data-act="kdNoticeFilter" data-filter="all" aria-pressed="'+(filter==='all')+'">Усі</button><button type="button" data-act="kdNoticeFilter" data-filter="unread" aria-pressed="'+(filter==='unread')+'">Непрочитані'+(count?' ('+count+')':'')+'</button></div><button type="button" class="kd-nc-read-all" data-act="kdNoticeReadAll" '+(!count?'disabled':'')+'>'+svg('all')+'<span>Прочитати всі</span></button></div>'+(readCount?'<div class="kd-nc-cleanup"><button type="button" class="kd-nc-clear-read" data-act="kdNoticeDismissAll">'+svg('trash')+'<span>Очистити прочитані ('+readCount+')</span></button></div>':'')+(admin?'<button type="button" class="kd-nc-compose" data-act="kdNoticeCompose">'+svg('plus')+' Створити оголошення</button>':'')+(error?'<p class="kd-nc-error" role="status">'+esc(error)+'</p>':'')+'<div class="kd-nc-list" aria-busy="'+loading+'">'+(shown.length?shown.map(row).join(''):loading?'<div class="kd-nc-empty">Завантажуємо сповіщення…</div>':error?'<div class="kd-nc-empty">Спробуйте оновити список.</div>':'<div class="kd-nc-empty">'+hex('bell','blue')+'<strong>'+(filter==='unread'?'Усе прочитано!':'Поки немає сповіщень')+'</strong><p>Нові повідомлення з’являтимуться тут.</p></div>')+'</div><p class="kd-nc-note">Останні 30 днів · до 100 доступних подій. Видалення сповіщень не видаляє результати та матеріали.</p>';
}
export function announcementMarkup(){return '<div class="kd-nc-header">'+hex('announcement','violet')+'<div><h2>Нове оголошення</h2><p>Повідомлення від адміністрації</p></div></div><form id="kd-nc-announcement" class="kd-nc-form"><label class="field"><span>Отримувачі</span><select name="audience" required><option value="" selected>Оберіть аудиторію</option><option value="all">Усі користувачі</option><option value="staff">Учителі та адміністратори</option><option value="students">Учні</option></select></label><label class="field"><span>Заголовок</span><input name="title" maxlength="100" required placeholder="Короткий заголовок"></label><label class="field"><span>Повідомлення</span><textarea name="body" maxlength="600" rows="5" required placeholder="Текст оголошення"></textarea></label><p class="kd-nc-note">Не зазначайте персональні дані учнів, оцінки, паролі або іншу конфіденційну інформацію. Оголошення доступне 30 днів.</p><div class="kd-nc-form-actions"><button type="button" class="outline" data-act="kdNoticeBack">'+svg('back')+' До сповіщень</button><button type="submit" class="primary">Опублікувати</button></div><p class="kd-nc-error" data-nc-error hidden role="alert"></p></form>';}
export function createNotificationUI({getUser,getToken,apiURL,publicKey,modal,toast,onNavigate}){
 const endpoint=apiURL.replace(/\/quiz\/?$/,'/notifications');
 let identity='',generation=0,items=[],filter='all',error='',pending=null,mutation=false,lastFetch=0,composing=false;
 const user=()=>getUser()?.must_change?null:getUser();
 function syncIdentity(){const key=user()?getToken()||'':'';if(key!==identity){identity=key;generation++;items=[];filter='all';error='';pending=null;mutation=false;lastFetch=0;composing=false;}return Boolean(key);}
 const panel=()=>document.querySelector('#modal[open] #kd-notification-content');
 function updateBell(){const b=document.getElementById('kd-notice-bell');if(!b)return;const count=unreadCount(items),label='Сповіщення'+(count?' · '+count+' непрочитаних':'')+(error?' · Не вдалося оновити':'');b.setAttribute('aria-label',label);b.title=label;b.classList.toggle('has-unread',count>0);b.classList.toggle('has-error',Boolean(error));const badge=b.querySelector('.kd-nc-bell-count');badge.hidden=!count;badge.textContent=count>99?'99+':String(count);}
 function paint(){const p=panel();if(p&&!composing){const active=document.activeElement?.dataset?.act,key=document.activeElement?.dataset?.key,f=document.activeElement?.dataset?.filter,scroll=p.querySelector('.kd-nc-list')?.scrollTop||0;p.innerHTML=noticeListMarkup(items,{filter,loading:!!pending&&!items.length,error,admin:user()?.role==='admin'});const list=p.querySelector('.kd-nc-list');if(list)list.scrollTop=scroll;if(active?.startsWith('kdNotice')){const replacement=[...p.querySelectorAll('[data-act]')].find(b=>b.dataset.act===active&&(!key||b.dataset.key===key)&&(!f||b.dataset.filter===f));replacement?.focus({preventScroll:true});}}}
 async function request(action,data={},token=identity){const control=new AbortController(),timer=setTimeout(()=>control.abort(),15000);try{const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:publicKey,'x-kd-token':token},body:JSON.stringify({action,...data}),signal:control.signal,cache:'no-store'});const result=await r.json().catch(()=>null);if(!r.ok||!Array.isArray(result?.items))throw Error(result?.error||'Не вдалося оновити сповіщення.');return result.items;}finally{clearTimeout(timer);}}
 function refresh(force=false,repaint=false){if(!syncIdentity()||mutation)return Promise.resolve();if(pending)return pending;if(!force&&Date.now()-lastFetch<60000)return Promise.resolve();const g=generation,token=identity;lastFetch=Date.now();const task=(async()=>{try{const next=await request('list',{},token);if(g!==generation)return;items=next;error='';}catch(e){if(g===generation)error=e.name==='AbortError'?'Не вдалося оновити сповіщення.':e.message;}finally{if(g===generation){pending=null;updateBell();if(repaint)paint();}}})();pending=task;if(repaint)paint();return task;}
 async function mark(keys){if(!keys.length||mutation||!syncIdentity())return false;const g=generation,token=identity;mutation=true;try{if(pending)await pending;if(g!==generation)return false;const next=await request('read',{keys},token);if(g!==generation)return false;items=next;error='';lastFetch=Date.now();return true;}catch(e){if(g===generation){error=e.name==='AbortError'?'Не вдалося зберегти статус прочитання.':e.message;toast(error,'error');}return false;}finally{if(g===generation){mutation=false;updateBell();paint();}}}
 async function dismiss(key){
  if(mutation||!syncIdentity())return;
  if(key&&!items.some(x=>x.event_key===key&&x.read))return;
  if(!key&&!items.some(x=>x.read))return;
  if(!key&&!confirm('Видалити всі прочитані сповіщення? Непрочитані, результати й матеріали залишаться.'))return;
  const g=generation,token=identity;mutation=true;
  try{if(pending)await pending;if(g!==generation)return;const next=await request(key?'dismiss':'dismissAllRead',key?{key}:{},token);if(g!==generation)return;items=next;error='';lastFetch=Date.now();toast(key?'Сповіщення видалено.':'Прочитані сповіщення очищено.','success');}
  catch(e){if(g===generation){error=e.name==='AbortError'?'Не вдалося підтвердити видалення. Оновіть список.':e.message;toast(error,'error');}}
  finally{if(g===generation){mutation=false;updateBell();paint();}}
 }
 function mount(){syncIdentity();updateBell();if(document.getElementById('kd-notice-bell')&&!document.hidden)void refresh();}
 async function open(){if(!syncIdentity())return;composing=false;filter='all';modal('<div id="kd-notification-content" class="kd-notification-content">'+noticeListMarkup(items,{filter,loading:true,error,admin:user()?.role==='admin'})+'</div>');await refresh(true,true);paint();}
 async function publish(form){if(mutation||!syncIdentity()||user()?.role!=='admin'||!form.reportValidity())return;const data=Object.fromEntries(new FormData(form));const audience={all:'усім користувачам',staff:'учителям та адміністраторам',students:'учням'}[data.audience];if(!audience||!confirm('Опублікувати оголошення '+audience+'?'))return;const g=generation,token=identity;mutation=true;const submit=form.querySelector('[type=submit]');submit.disabled=true;try{if(pending)await pending;if(g!==generation)return;const next=await request('publish',data,token);if(g!==generation)return;items=next;error='';lastFetch=Date.now();composing=false;filter='all';toast('Оголошення опубліковано.','success');}catch(e){if(g===generation){const el=form.querySelector('[data-nc-error]');el.hidden=false;el.textContent=e.name==='AbortError'?'Не вдалося підтвердити публікацію. Оновіть список перед повторною спробою.':e.message;}}finally{if(g===generation){mutation=false;submit.disabled=false;updateBell();paint();}}}
 async function click(act,el){if(!act.startsWith('kdNotice'))return false;if(!syncIdentity())return true;switch(act){
  case 'kdNoticeOpen':await open();break;
  case 'kdNoticeRefresh':await refresh(true,true);paint();break;
  case 'kdNoticeFilter':filter=el.dataset.filter==='unread'?'unread':'all';paint();break;
  case 'kdNoticeReadAll':await mark(items.filter(x=>!x.read).map(x=>x.event_key));break;
  case 'kdNoticeRead':await mark([el.dataset.key]);break;
  case 'kdNoticeDismiss':await dismiss(el.dataset.key);break;
  case 'kdNoticeDismissAll':await dismiss();break;
  case 'kdNoticeItem':{const item=items.find(x=>x.event_key===el.dataset.key);if(!item||mutation)return true;const token=identity;if(!item.read)await mark([item.event_key]);if(identity!==token||!panel())return true;if(item.kind!=='announcement'){document.getElementById('modal')?.close();await onNavigate(item);}break;}
  case 'kdNoticeCompose':if(user()?.role==='admin'&&panel()){composing=true;panel().innerHTML=announcementMarkup();panel().querySelector('select')?.focus();}break;
  case 'kdNoticeBack':composing=false;paint();break;
 }return true;}
 document.addEventListener('submit',e=>{if(e.target.id==='kd-nc-announcement'){e.preventDefault();void publish(e.target);}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&document.getElementById('kd-notice-bell'))void refresh(true,!!panel());});
 setInterval(()=>{if(!document.hidden&&document.getElementById('kd-notice-bell'))void refresh(false,!!panel());},60000);
 return {mount,click};
}
