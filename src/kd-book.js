import {createContinuousReader} from './kd-reader.js';
import {bookSpreads,bookFit,bookSpreadIndex,bookDouble} from './book-model.js';
import {driveCandidate} from './material-video-pilot.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon={cover:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12 8h4M12 12h4"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',warm:'<path d="M12 3C7 9 5 12 5 15a7 7 0 0 0 14 0c0-3-2-6-7-12Z"/>',moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',book:'<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-3-1-6-2-10 1v15"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',full:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5h5v-5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon[k]+'</svg>';
const btn=(a,k,label)=>'<button type="button" data-book-action="'+a+'" title="'+label+'" aria-label="'+label+'">'+svg(k)+'</button>';
export function bookSwitchLabel(original){return original?'Повернутися до KD Book':'Звичайний переглядач';}
let libPromise;
export function pdfLibrary(){if(!libPromise)libPromise=import('../vendor/pdfjs/pdf.mjs').then(lib=>{lib.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdfjs/pdf.worker.mjs',import.meta.url).href;return lib;}).catch(e=>{libPromise=null;throw e;});return libPromise;}
export function bookFallbackControls(){
 return '<div class="kd-book-fallback-tools" role="group" aria-label="Розмір вікна звичайного переглядача" hidden><button type="button" data-book-action="fallback-portrait" aria-pressed="false" title="Книжковий формат вікна">Книжкова</button><button type="button" data-book-action="fallback-landscape" aria-pressed="false" title="Альбомний формат вікна">Альбомна</button><button type="button" data-book-action="fallback-wide" aria-pressed="true" title="Використати всю ширину">На всю ширину</button><button type="button" class="kd-book-fallback-icon" data-book-action="fallback-fullscreen" aria-label="На весь екран" title="На весь екран">'+svg('full')+'</button><button type="button" class="kd-book-fallback-icon" data-book-action="fallback-reset" aria-label="Скинути масштаб (відкрити документ заново)" title="Скинути масштаб — документ відкриється спочатку">↺</button></div>';
}
export function bookMarkup(b,source,drive){
 const url=drive?driveCandidate(drive):source?.url||'';
 return '<div class="kd-book" data-book-id="'+esc(b.id)+'" data-book-url="'+esc(url)+'" data-book-fallback="'+esc(source?.url||'')+'" data-book-title="'+esc(b.title||'Навчальний документ')+'"><div class="kd-book-header"><span class="kd-book-brand">'+svg('book')+'<b>KD Book</b><small>Цифровий підручник</small></span>'+bookPreferencesMarkup()+bookFallbackControls()+'<button type="button" data-book-action="original">Звичайний переглядач</button></div><div class="kd-book-status" role="status"><img src="./assets/bee-wave.gif" alt=""> <span>Готуємо цифрову книгу…</span></div><div class="kd-book-reader" hidden></div><div class="kd-book-original" hidden></div></div>';
}
const instances=new Map();let userScope='';
export function mountBooks(root=document,user=''){
 if(userScope!==String(user)){for(const dispose of instances.values())dispose();instances.clear();userScope=String(user);}
 for(const [host,dispose] of instances)if(!host.isConnected){dispose();instances.delete(host);}
 for(const host of root.querySelectorAll('.kd-book'))if(!instances.has(host))instances.set(host,createBook(host,userScope));
}
export function disposeBooks(){for(const dispose of instances.values())dispose();instances.clear();}
export function bookPreferencesMarkup(){
 return '<div class="kd-book-tools" hidden role="group" aria-label="Налаштування читання"><label class="kd-book-mode-wrap">'+svg('book')+'<select data-book-mode aria-label="Режим читання"><option value="auto">Розумна книга</option><option value="single">Одна сторінка</option><option value="scroll">KD Reader · стрічка</option></select></label><button type="button" class="kd-book-cover" data-book-action="cover" aria-pressed="false" title="Перша сторінка окремо">'+svg('cover')+'<span>Обкладинка</span></button><button type="button" class="kd-book-theme" data-book-action="theme" title="Змінити тло читання">'+svg('sun')+'<span>Світле</span></button></div>';
}
export function bookReaderMarkup(){
 return '<div class="kd-book-stage" tabindex="0" aria-label="Сторінки документа"><div class="kd-book-paper"></div></div><div class="kd-book-panel" hidden></div><div class="kd-book-bottom"><div class="kd-book-nav" role="group" aria-label="Навігація сторінками">'+btn('prev','left','Попередній розворот')+'<label class="kd-book-page"><input type="number" min="1" step="1" aria-label="Номер сторінки"><span></span></label>'+btn('next','right','Наступний розворот')+'</div><div class="kd-book-utilities" role="group" aria-label="Інструменти читання">'+btn('thumbs','grid','Сторінки')+btn('search','search','Пошук тексту')+btn('bookmark','bookmark','Закладка')+btn('fullscreen','full','На весь екран')+'</div><div class="kd-book-zoom" role="group" aria-label="Масштаб">'+btn('minus','minus','Зменшити')+'<button type="button" data-book-action="fit" class="kd-book-fit">Вписати</button>'+btn('plus','plus','Збільшити')+'</div></div><div class="kd-book-caption" role="status" aria-live="polite"></div><div class="kd-book-render-error" role="alert" hidden></div>';
}

function createBook(host,scope){
 const controller=new AbortController(),signal=controller.signal,reader=host.querySelector('.kd-book-reader'),fallback=host.querySelector('.kd-book-original'),status=host.querySelector('.kd-book-status'),preferences=host.querySelector('.kd-book-tools'),fallbackTools=host.querySelector('.kd-book-fallback-tools'),originalButton=host.querySelector('[data-book-action=original]');
 let alive=true,started=false,view='book',loadGeneration=0,readerController=null,continuous=null,readerFit='page',doc=null,task=null,loadTimer,observer,resize,version=0,thumbVersion=0,searchVersion=0,renderTasks=[],thumbTasks=[],page=1,pages=[],mode='auto',cover=false,zoom=1,theme='light',fallbackLayout='wide',bookmarks=new Set(),panel='',lastWidth=0,lastHeight=0,resizeTimer,thumbObserver;
 const key='kd-book:'+scope+':'+host.dataset.bookId;
 let store;try{store=scope?localStorage:sessionStorage;}catch{}
 try{const s=JSON.parse(store?.getItem(key)||'null');if(s){page=Math.max(1,Number(s.page)||1);cover=!!s.cover;readerFit=s.readerFit==='width'?'width':'page';mode=['auto','single','scroll'].includes(s.mode)?s.mode:'auto';theme=['light','warm','dark'].includes(s.theme)?s.theme:'light';bookmarks=new Set((s.bookmarks||[]).filter(Number.isInteger));}}catch{}
 function save(){try{store?.setItem(key,JSON.stringify({page,cover,mode,theme,readerFit,bookmarks:[...bookmarks].slice(0,200)}));}catch{}}
 const msg=t=>{status.hidden=!t;status.querySelector('span').textContent=t;};
 const cancel=()=>{for(const r of renderTasks)try{r.cancel();}catch{}renderTasks=[];};
 const cancelThumbs=()=>{thumbObserver?.disconnect();thumbObserver=null;thumbVersion++;for(const r of thumbTasks)try{r.cancel();}catch{}thumbTasks=[];};
 function release(){preferences.hidden=true;continuous?.dispose();continuous=null;loadGeneration++;started=false;readerController?.abort();readerController=null;clearTimeout(loadTimer);clearTimeout(resizeTimer);observer?.disconnect();resize?.disconnect();version++;searchVersion++;cancel();cancelThumbs();const pending=task;task=null;doc=null;if(pending)Promise.resolve(pending.destroy()).catch(()=>{});}
 function dispose(){if(!alive)return;alive=false;controller.abort();release();if(document.fullscreenElement===host)document.exitFullscreen?.().catch(()=>{});}
 function paintSwitch(){
  const original=view==='original';
  originalButton.dataset.bookAction=original?'return-book':doc?'switch-reader':'original';
  originalButton.classList.toggle('kd-book-return',original);
  originalButton.innerHTML=(original?svg('book'):'')+'<span>'+(original?bookSwitchLabel(true):doc?(mode==='scroll'?'KD Book':'KD Reader'):bookSwitchLabel(false))+'</span>';
  originalButton.title=original?'Повернутися до власного PDF-плеєра':doc?'Перемкнути режим читання без повторного завантаження PDF':'Відкрити резервний переглядач PDF';
 }
 function showOriginal(reason=''){
  if(!alive||view==='original')return;save();release();view='original';reader.hidden=true;reader.replaceChildren();fallback.hidden=false;paintSwitch();host.querySelector('.kd-book-brand b').textContent='KD Book';host.dataset.viewer='original';fallbackTools.hidden=!host.dataset.bookFallback;paintFallbackLayout();msg(reason);
  host.classList.remove('kd-book-expanded');if(document.fullscreenElement===host)document.exitFullscreen?.().catch(()=>{});
  if(!fallback.childElementCount&&host.dataset.bookFallback){const iframe=document.createElement('iframe');iframe.title=host.dataset.bookTitle;iframe.referrerPolicy='no-referrer';iframe.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation allow-popups');iframe.allowFullscreen=true;const url=new URL(host.dataset.bookFallback);if(/\.pdf$/i.test(url.pathname))url.hash='view=Fit';iframe.src=url.href;fallback.append(iframe);}
  if(!fallback.childElementCount)msg('Власний переглядач недоступний. Відкрийте оригінал за посиланням нижче.');
 }
 function paintFallbackLayout(){
  fallback.dataset.layout=fallbackLayout;
  for(const item of fallbackTools.querySelectorAll('[data-book-action]'))item.setAttribute('aria-pressed',String(item.dataset.bookAction==='fallback-'+fallbackLayout));
 }
 function toggleFallbackFullscreen(){
  if(document.fullscreenElement===host){document.exitFullscreen?.().catch(()=>{});return;}
  if(host.classList.contains('kd-book-expanded')){host.classList.remove('kd-book-expanded');return;}
  if(host.requestFullscreen)host.requestFullscreen().catch(()=>host.classList.add('kd-book-expanded'));
  else host.classList.add('kd-book-expanded');
 }
 function resetFallback(){
  const frame=fallback.querySelector('iframe');if(!frame)return;
  // Cross-origin viewers cannot expose or reset their internal zoom directly.
  // Reopening the embedded document restores the provider's initial view.
  if(!window.confirm('Відкрити документ заново, щоб скинути масштаб? Поточна сторінка звичайного переглядача може не зберегтися.'))return;
  frame.src=frame.src;
 }
 function returnBook(){
  if(!alive||view!=='original')return;
  // Remove the external iframe before restarting; retain page, zoom, theme and bookmarks.
  view='book';fallback.hidden=true;fallback.replaceChildren();paintSwitch();fallbackTools.hidden=true;host.dataset.viewer='book';
  reader.hidden=true;msg('Повертаємося до KD Book…');void start();
 }
 function paintPreferences(){
  host.dataset.theme=theme;host.dataset.readMode=mode;host.querySelector('.kd-book-brand b').textContent=mode==='scroll'?'KD Reader':'KD Book';host.querySelector('.kd-book-brand small').textContent=mode==='scroll'?'Безперервне читання':'Цифровий підручник';
  const coverButton=preferences.querySelector('[data-book-action=cover]'),themeButton=preferences.querySelector('[data-book-action=theme]');
  const names={light:['sun','Світле'],warm:['warm','Тепле'],dark:['moon','Темне']},[symbol,label]=names[theme];
  coverButton.hidden=mode==='scroll';coverButton.setAttribute('aria-pressed',String(cover));paintSwitch();themeButton.innerHTML=svg(symbol)+'<span>'+label+'</span>';themeButton.setAttribute('aria-label','Тло: '+label+'. Змінити тему читання');themeButton.title='Тло: '+label+'. Натисніть для зміни';
 }
 function setup(){
 readerController?.abort();readerController=new AbortController();const readerSignal=readerController.signal;
 panel='';lastWidth=0;lastHeight=0;
 reader.innerHTML=bookReaderMarkup();
 preferences.querySelector('[data-book-mode]').value=mode;paintPreferences();preferences.hidden=false;
 reader.hidden=false;msg('');
 const stage=reader.querySelector('.kd-book-stage');
 resize=new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(w===lastWidth&&h===lastHeight)return;lastWidth=w;lastHeight=h;clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>void draw(),100);});resize.observe(stage);
 stage.addEventListener('keydown',e=>{if(e.target!==stage)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}}, {signal:readerSignal});
 let touch=null,pinch=null;
 stage.addEventListener('touchstart',e=>{if(e.touches.length===2){const [a,b]=e.touches;pinch={distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),zoom,next:zoom};touch=null;}else if(e.touches.length===1&&!pinch)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};else touch=null;},{passive:true,signal:readerSignal});
 stage.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2&&pinch.distance>0){if(e.cancelable)e.preventDefault();const [a,b]=e.touches;pinch.next=Math.min(2.5,Math.max(.6,pinch.zoom*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/pinch.distance));}},{passive:false,signal:readerSignal});
 stage.addEventListener('touchcancel',()=>{pinch=null;touch=null;},{signal:readerSignal});
 stage.addEventListener('touchend',e=>{if(pinch){if(e.touches.length<2){zoom=pinch.next;pinch=null;touch=null;void draw();}return;}if(!touch||zoom>1||mode==='scroll')return;const t=e.changedTouches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);},{passive:true,signal:readerSignal});
 host.addEventListener('change',e=>{if(e.target.matches('[data-book-mode]')){changeMode(e.target.value);return;}else if(e.target.matches('.kd-book-page input')){go(Number(e.target.value));return;}else return;save();void draw();},{signal:readerSignal});
 reader.addEventListener('submit',e=>{if(!e.target.matches('.kd-book-search-form'))return;e.preventDefault();void search(e.target.elements.query.value);},{signal:readerSignal});
 void draw();
 }
 function changeMode(next){if(!['auto','single','scroll'].includes(next)||next===mode)return;mode=next;zoom=1;preferences.querySelector('[data-book-mode]').value=mode;paintPreferences();save();void draw();}
 function groups(){const s=reader.querySelector('.kd-book-stage');return bookSpreads(pages,{double:bookDouble(s.clientWidth,s.clientHeight,mode),cover});}
 function go(n){if(!doc||!Number.isFinite(n))return;page=Math.max(1,Math.min(doc.numPages,Math.trunc(n)));save();if(panel==='thumbs')paintThumbSelection(true);if(mode==='scroll'&&continuous){continuous.jump(page);paintReaderNav();reader.querySelector('.kd-book-page input').value=page;}else void draw();}
 function move(d){if(!doc)return;if(mode==='scroll'){go(page+d);return;}const g=groups(),i=bookSpreadIndex(g,page);if(g[i+d])go(g[i+d][0]);}
 async function canvasPage(n,scale,holder,token,thumbnail=false){
 const p=await doc.getPage(n);if(!alive||!doc||(thumbnail?token!==thumbVersion:token!==version))return;
 const viewport=p.getViewport({scale}),dpr=Math.min(window.devicePixelRatio||1,2,Math.sqrt(4500000/Math.max(1,viewport.width*viewport.height)));
 const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.floor(viewport.width*dpr));canvas.height=Math.max(1,Math.floor(viewport.height*dpr));canvas.style.width=viewport.width+'px';canvas.style.height=viewport.height+'px';canvas.setAttribute('aria-label','Сторінка '+n);holder.append(canvas);
 const render=p.render({canvas,canvasContext:canvas.getContext('2d'),viewport,transform:dpr!==1?[dpr,0,0,dpr,0,0]:null});
 const list=thumbnail?thumbTasks:renderTasks;list.push(render);try{await render.promise;}finally{const i=list.indexOf(render);if(i>=0)list.splice(i,1);}
 }
 function paintReaderNav(){
  const input=reader.querySelector('.kd-book-page input');input.max=doc.numPages;if(document.activeElement!==input)input.value=page;
  reader.querySelector('.kd-book-page span').textContent='/ '+doc.numPages;
  reader.querySelector('[data-book-action=prev]').disabled=page===1;reader.querySelector('[data-book-action=next]').disabled=page===doc.numPages;
  reader.querySelector('[data-book-action=bookmark]').setAttribute('aria-pressed',String(bookmarks.has(page)));
  const fitButton=reader.querySelector('.kd-book-fit');fitButton.textContent=zoom===1?(readerFit==='width'?'Ширина':'Сторінка'):Math.round(zoom*100)+'%';
  fitButton.title=zoom===1?'Перемкнути вписування за шириною / висотою':'Скинути масштаб до вибраного вписування';
  reader.querySelector('.kd-book-caption').textContent='Сторінка '+page+' із '+doc.numPages+' · KD Reader';
 }
 async function draw(){
 if(!alive||!doc||reader.hidden)return;
 const stage=reader.querySelector('.kd-book-stage'),paper=reader.querySelector('.kd-book-paper');if(!stage.clientWidth||!stage.clientHeight)return;
 if(mode==='scroll'){
  if(!continuous){version++;cancel();paper.replaceChildren();paper.classList.remove('is-spread');paper.classList.add('is-scroll','is-reader');stage.classList.add('is-zoomed','is-reader');continuous=createContinuousReader({stage,paper,doc,pages,onPage:n=>{if(mode!=='scroll'||!doc||page===n)return;page=n;save();paintReaderNav();if(panel==='thumbs')paintThumbSelection(true);},onError:n=>{const error=reader.querySelector('.kd-book-render-error');error.textContent='Не вдалося відобразити сторінку '+n+'. Змініть масштаб або повторіть відкриття документа.';error.hidden=false;}});}
  const renderError=reader.querySelector('.kd-book-render-error');renderError.hidden=true;renderError.textContent='';paintReaderNav();continuous.reflow({fit:readerFit,zoom,page});return;
 }
 if(continuous){continuous.dispose();continuous=null;paper.classList.remove('is-reader');stage.classList.remove('is-reader');}
 const g=groups(),idx=bookSpreadIndex(g,page),nums=g[idx]||[page],token=++version;cancel();paper.replaceChildren();paper.classList.toggle('is-spread',nums.length===2);if(nums.length===2)paper.style.setProperty('--book-spine',100*pages[nums[0]-1].width/(pages[nums[0]-1].width+pages[nums[1]-1].width)+'%');paper.classList.toggle('is-scroll',mode==='scroll');stage.classList.toggle('is-zoomed',zoom>1||mode==='scroll');
 const padding=getComputedStyle(stage),px=k=>parseFloat(padding[k])||0;const width=Math.max(1,stage.clientWidth-px('paddingLeft')-px('paddingRight')-2),height=Math.max(1,stage.clientHeight-px('paddingTop')-px('paddingBottom')-2);
 const shown=nums;
 const fit=bookFit(nums.map(n=>pages[n-1]),width,height,4,zoom);
 const renderError=reader.querySelector('.kd-book-render-error');renderError.hidden=true;renderError.textContent='';const input=reader.querySelector('.kd-book-page input');input.max=doc.numPages;input.value=page;reader.querySelector('.kd-book-page span').textContent='/ '+doc.numPages;reader.querySelector('[data-book-action=prev]').disabled=idx===0;reader.querySelector('[data-book-action=next]').disabled=idx===g.length-1;reader.querySelector('[data-book-action=bookmark]').setAttribute('aria-pressed',String(bookmarks.has(page)));reader.querySelector('.kd-book-fit').textContent=zoom===1?'Вписати':Math.round(zoom*100)+'%';reader.querySelector('.kd-book-fit').title='Вписати сторінку або розворот';reader.querySelector('.kd-book-caption').textContent='Сторінки '+shown.join('–')+' із '+doc.numPages+' · '+(mode==='scroll'?'Вертикальна стрічка':nums.length===2?'Книжковий розворот':pages[page-1].width>=pages[page-1].height?'Альбомна / квадратна сторінка':'Одна сторінка');
 const jobs=[];
 for(const n of shown){const holder=document.createElement('div');holder.className='kd-book-sheet';const sc=fit;holder.style.width=pages[n-1].width*sc+'px';holder.style.height=pages[n-1].height*sc+'px';paper.append(holder);jobs.push(canvasPage(n,sc,holder,token));}
 try{await Promise.all(jobs);if(alive&&token===version){stage.scrollTop=0;stage.scrollLeft=0;}}catch(e){if(alive&&token===version&&e.name!=='RenderingCancelledException'){renderError.textContent='Не вдалося відобразити сторінку. Спробуйте перейти до іншої або відкрити звичайний переглядач.';renderError.hidden=false;}}
 if(panel==='thumbs')paintThumbSelection();
 }
 function paintThumbSelection(reveal=false){
  const list=reader.querySelector('.kd-book-thumbs');if(!list)return;
  const nums=groups()[bookSpreadIndex(groups(),page)]||[page];
  let current;
  for(const b of list.querySelectorAll('[data-book-jump]')){
   const n=Number(b.dataset.bookJump);b.setAttribute('aria-current',n===page?'page':'false');
   b.classList.toggle('is-in-spread',nums.includes(n));
   if(n===page)current=b;
  }
  if(reveal&&current){
   // Scroll only the thumbnail strip, never its ancestors or the document.
   const a=list.getBoundingClientRect(),b=current.getBoundingClientRect();
   if(b.left<a.left||b.right>a.right)list.scrollLeft+=b.left-a.left-(list.clientWidth-b.width)/2;
  }
 }
 function openPanel(kind){const p=reader.querySelector('.kd-book-panel');cancelThumbs();searchVersion++;panel=panel===kind?'':kind;p.hidden=!panel;for(const name of ['thumbs','search'])reader.querySelector('[data-book-action='+name+']').setAttribute('aria-pressed',String(panel===name));p.replaceChildren();if(!panel)return;
 if(panel==='search'){p.innerHTML='<form class="kd-book-search-form"><input name="query" type="search" required maxlength="100" placeholder="Знайти в документі" aria-label="Текст пошуку"><button type="submit">Знайти</button></form><p class="kd-book-search-status" role="status">Пошук у текстовому шарі PDF.</p><div class="kd-book-search-results"></div>';p.querySelector('input').focus();return;}
 const list=document.createElement('div');list.className='kd-book-thumbs';list.setAttribute('role','group');list.setAttribute('aria-label','Мініатюри сторінок');p.append(list);
 for(let n=1;n<=pages.length;n++){const b=document.createElement('button');b.type='button';b.dataset.bookJump=n;b.className='kd-book-thumb';b.innerHTML='<span class="kd-book-thumb-paper"></span><small>'+n+(bookmarks.has(n)?' ★':'')+'</small>';const d=pages[n-1],t=b.firstElementChild;t.style.aspectRatio=d.width+'/'+d.height;list.append(b);}
 paintThumbSelection(true);
 const token=thumbVersion;if(!('IntersectionObserver' in window))return;const io=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){const b=entry.target;io.unobserve(b);const n=Number(b.dataset.bookJump),holder=b.firstElementChild;if(token===thumbVersion&&doc)void canvasPage(n,Math.min(68/pages[n-1].width,86/pages[n-1].height),holder,token,true).catch(()=>{});}}, {root:list,rootMargin:'80px'});
 for(const b of list.children)io.observe(b);thumbObserver=io;
 }
 async function search(q){const query=q.trim().toLocaleLowerCase('uk');if(!query||!doc)return;const token=++searchVersion,p=reader.querySelector('.kd-book-panel'),out=p.querySelector('.kd-book-search-results'),label=p.querySelector('.kd-book-search-status');out.replaceChildren();let found=0;
 try{for(let n=1;n<=doc.numPages;n++){if(!alive||token!==searchVersion||!doc)return;label.textContent='Пошук: '+n+' / '+doc.numPages;const pdfPage=await doc.getPage(n),text=await pdfPage.getTextContent();if(token!==searchVersion)return;const full=text.items.map(x=>x.str||'').join(' '),i=full.toLocaleLowerCase('uk').indexOf(query);if(i>=0){found++;const b=document.createElement('button');b.type='button';b.dataset.bookJump=n;b.textContent='Сторінка '+n+' · '+full.slice(Math.max(0,i-35),i+query.length+65);out.append(b);if(found>=100)break;}}label.textContent=found?'Знайдено сторінок: '+found:'Нічого не знайдено. Скановані сторінки без текстового шару не підтримують пошук.';}catch{if(token===searchVersion)label.textContent='Пошук недоступний.';}
 }
 host.addEventListener('click',e=>{const jump=e.target.closest('[data-book-jump]');if(jump){go(Number(jump.dataset.bookJump));return;}const b=e.target.closest('[data-book-action]');if(!b)return;const a=b.dataset.bookAction;if(a==='switch-reader'){changeMode(mode==='scroll'?'auto':'scroll');return;}if(a==='original'){showOriginal();return;}if(a==='return-book'){returnBook();return;}if(a==='fallback-fullscreen'){if(view==='original')toggleFallbackFullscreen();return;}if(a==='fallback-reset'){if(view==='original')resetFallback();return;}if(a.startsWith('fallback-')){const layout=a.slice(9);if(view==='original'&&['portrait','landscape','wide'].includes(layout)){fallbackLayout=layout;paintFallbackLayout();}return;}if(!doc)return;if(a==='cover'){cover=!cover;paintPreferences();save();void draw();}else if(a==='theme'){theme=({light:'warm',warm:'dark',dark:'light'})[theme];paintPreferences();save();}else if(a==='prev'||a==='next')move(a==='prev'?-1:1);else if(a==='minus'||a==='plus'||a==='fit'){if(a==='fit'&&mode==='scroll'&&zoom===1){readerFit=readerFit==='page'?'width':'page';save();}zoom=a==='fit'?1:Math.min(2.5,Math.max(.6,Math.round((zoom+(a==='plus'?.2:-.2))*100)/100));void draw();}else if(a==='thumbs'||a==='search')openPanel(a);else if(a==='bookmark'){if(bookmarks.has(page))bookmarks.delete(page);else bookmarks.add(page);save();b.setAttribute('aria-pressed',String(bookmarks.has(page)));if(panel==='thumbs'){panel='';openPanel('thumbs');}}else if(a==='fullscreen'){toggleFallbackFullscreen();}},{signal});
 async function start(){
  if(started||!alive||view!=='book')return;
  started=true;const generation=++loadGeneration;const current=()=>alive&&view==='book'&&generation===loadGeneration;
  observer?.disconnect();pages=[];msg('Готуємо цифрову книгу…');
  if(!host.dataset.bookUrl){showOriginal('Це джерело не надає прямого доступу до PDF.');return;}
  loadTimer=setTimeout(()=>{if(current()&&!doc)showOriginal('Не вдалося завантажити PDF. Відкрито стандартний переглядач.');},25000);
  try{
   const lib=await pdfLibrary();if(!current()||!originalButton.isConnected)return;
   task=lib.getDocument({url:host.dataset.bookUrl,withCredentials:false,isEvalSupported:false,enableXfa:false,cMapUrl:new URL('../vendor/pdfjs/cmaps/',import.meta.url).href,cMapPacked:true,standardFontDataUrl:new URL('../vendor/pdfjs/standard_fonts/',import.meta.url).href,wasmUrl:new URL('../vendor/pdfjs/wasm/',import.meta.url).href});
   const loaded=await task.promise;if(!current())return;doc=loaded;clearTimeout(loadTimer);
   if(doc.numPages>1500){showOriginal('Документ завеликий для книжкового режиму.');return;}
   for(let n=1;n<=loaded.numPages;n++){
    if(!current())return;const p=await loaded.getPage(n);if(!current())return;
    const v=p.getViewport({scale:1});pages.push({width:v.width,height:v.height});if(n%20===0)msg('Визначаємо формат сторінок: '+n+' / '+loaded.numPages);
   }
   if(!current())return;page=Math.max(1,Math.min(loaded.numPages,page));setup();
  }catch{if(current())showOriginal('PDF недоступний для KD Book. Можна повторити спробу або читати у звичайному переглядачі.');}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&host.classList.contains('kd-book-expanded'))host.classList.remove('kd-book-expanded');},{signal});
 if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting))void start();},{rootMargin:'200px'});observer.observe(host);}else void start();
 return dispose;
}
