import {codeHTML} from './kd-code-ui.js';
import {slidesMarkup} from './kd-slides.js';
import {bookMarkup} from './kd-book.js';
import {modeLabel} from './diagnostic-mode-ui.js';
import {videoEnabled} from './video-policy.js';
import {drivePilotMarkup} from './material-video-pilot.js';
import {rootsOf,childrenOf} from './material-layout.js';
import {richHTML} from './material-rich.js';
import {esc as h,safeURL} from './material-model.js';
// Shared Drive links point to a page, not the image/media bytes.
export function driveFile(raw){let u;try{u=new URL(safeURL(raw,true))}catch{return null}const host=u.hostname.replace(/^www\./,'');let id;if(host==='drive.google.com')id=u.pathname.match(/^\/file\/(?:u\/\d+\/)?d\/([\w-]+)(?:\/|$)/)?.[1]||(['/', '/open','/uc','/thumbnail'].includes(u.pathname)?u.searchParams.get('id'):null);if(host==='docs.google.com'&&u.searchParams.get('rtpof')==='true')id=u.pathname.match(/^\/(?:presentation|document|spreadsheets)\/d\/([\w-]+)(?:\/|$)/)?.[1];if(!id||!/^[-\w]+$/.test(id))return null;return {id,key:u.searchParams.get('resourcekey')||''};}
function drivePreview(file){const u=new URL('https://drive.google.com/file/d/'+file.id+'/preview');if(file.key)u.searchParams.set('resourcekey',file.key);return u.href;}
export function imageSource(raw){let url;try{url=safeURL(raw,true)}catch{return ''}const file=driveFile(url);if(!file)return url;const u=new URL('https://drive.google.com/thumbnail');u.searchParams.set('id',file.id);u.searchParams.set('sz','w1600');if(file.key)u.searchParams.set('resourcekey',file.key);return u.href;}
export function playerSource(raw,type){let u;try{u=new URL(safeURL(raw,true))}catch{return null}const host=u.hostname.replace(/^www\./,''),path=u.pathname;const drive=driveFile(raw);if(drive&&['presentation','pdf','video','audio'].includes(type))return {kind:'frame',url:drivePreview(drive)};
 if(type==='video'){
 let id=host==='youtu.be'?path.slice(1):['youtube.com','m.youtube.com'].includes(host)?u.searchParams.get('v')||path.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1]:null;
 if(id&&/^[\w-]{11}$/.test(id))return {kind:'frame',url:'https://www.youtube-nocookie.com/embed/'+id};
 if(host==='vimeo.com'&&/^\/\d+\/?$/.test(path))return {kind:'frame',url:'https://player.vimeo.com/video/'+path.split('/')[1]};
 if(/\.(mp4|webm)$/i.test(path))return {kind:'video',url:u.href};
 }
 if(type==='audio'&&/\.(mp3|ogg|wav|m4a)$/i.test(path))return {kind:'audio',url:u.href};
 if(['presentation','pdf'].includes(type)&&/\.pdf$/i.test(path))return {kind:'frame',url:u.href};
 if(['presentation','pdf'].includes(type)){
 if(host==='docs.google.com'&&/^\/presentation\/d\/(e\/)?[\w-]+/.test(path)){const m=path.match(/^(\/presentation\/d\/(?:e\/)?[\w-]+)/)[1];const embed=new URL(u.origin+m+(m.includes('/d/e/')?'/embed':'/preview'));if(u.searchParams.has('resourcekey'))embed.searchParams.set('resourcekey',u.searchParams.get('resourcekey'));return {kind:'frame',url:embed.href};}
 if(host==='drive.google.com'&&/^\/file\/d\/[\w-]+/.test(path))return {kind:'frame',url:u.origin+path.match(/^(\/file\/d\/[\w-]+)/)[1]+'/preview'};
 if(host==='canva.com'&&/^\/design\/[\w-]+\/[\w-]+\/(view|watch)/.test(path))return {kind:'frame',url:u.origin+path+'?embed'};
 if(host==='prezi.com'&&/^\/embed\/[\w-]+/.test(path))return {kind:'frame',url:u.href};
 if(['onedrive.live.com','1drv.ms'].includes(host)&&path.includes('/embed'))return {kind:'frame',url:u.href};
 }
 return null;
}
export function creditCard(b){const c=b.credit||{};return `<details class="mat-credit"><summary>© ${h(c.author||'Авторство')} ${c.ai?'· Створено з використанням ШІ':''}</summary><div><b>${{own:'Власний матеріал',borrowed:'Запозичений матеріал',adapted:'Адаптований матеріал'}[c.kind]||'Матеріал'}</b><p>${h(c.author||'Автора не зазначено')}</p>${c.site?`<p>${h(c.site)}</p>`:''}${c.license?`<p>Умови використання: ${h(c.license)}</p>`:''}${c.source?external(c.source,'Першоджерело'):''}</div></details>`;}
export function external(url,label){try{return `<a href="${h(safeURL(url,true))}" target="_blank" rel="noopener noreferrer">${h(label)}</a>`}catch{return '<span>Посилання не вказано</span>'}}
export function imageButton(url,alt='',extra=''){return `<button type="button" class="mat-image-open ${extra}" data-act="mat-image" data-src="${h(imageSource(url))}" aria-label="Збільшити зображення${alt?': '+h(alt):''}"><img loading="lazy" src="${h(imageSource(url))}" alt="${h(alt)}"><span class="mat-image-hint">Збільшити</span></button>`;}
export function activityCard(b){if(b.type==='test'&&b.testSessionId){const mode=b.testMode||'graded',valid=/^\d{6}$/.test(b.testCode||'');return `<div class="mat-activity mat-activity-test"><img src="./assets/bee-online-test.png" alt="" loading="lazy"><div><span class="mat-activity-kicker">${h(modeLabel(mode))}</span><h3>${h(b.title||b.testTitle||'Тестування КіберДому')}</h3>${b.text?`<p>${h(b.text)}</p>`:''}<p class="small">${mode==='practice'?'Без імені та звіту вчителю.':mode==='diagnostic'?'Без імені, статистика за класом.':'Результат передається в журнал учителя.'}</p>${valid?`<a class="primary mat-activity-launch" href="./?pin=${h(b.testCode)}" target="_blank" rel="noopener noreferrer">Розпочати тест ▶</a>`:'<p class="small">Тестування зараз недоступне.</p>'}</div></div>`;}let url;try{url=safeURL(b.url,true)}catch{return '<p>Додайте посилання для запуску.</p>'}const isTest=b.type==='test';return `<a class="mat-activity mat-activity-${b.type}" href="${h(url)}" target="_blank" rel="noopener noreferrer"><img src="./assets/bee-online-${isTest?'test':'simulator'}.png" alt="" loading="lazy"><div><span class="mat-activity-kicker">${isTest?'ПЕРЕВІР СЕБЕ':'СПРОБУЙ НА ПРАКТИЦІ'}</span><h3>${h(b.title||(isTest?'Онлайн-тест':'Онлайн-симулятор'))}</h3>${b.text?`<p>${h(b.text)}</p>`:''}<span class="mat-activity-launch">${isTest?'Розпочати тест':'Відкрити симулятор'} <span aria-hidden="true">▶</span></span></div></a>`;}
export function blockHTML(b){const title=b.title?`<h3>${h(b.title)}</h3>`:'',text=richHTML(b.text);let body='';
 switch(b.type){
 case 'divider':return '<hr>';
 case 'heading':body=`<h2 id="mat-${h(b.id)}">${h(b.title||b.text)}</h2>`;break;
 case 'text':case 'info':body=title+text;break;
 case 'code':body=title+codeHTML(b);break;
 case 'table':{const rows=b.text.split('\n').filter(Boolean).map(s=>s.split('\t'));body=title+`<div class="table-wrap"><table>${rows.map((r,i)=>`<tr>${r.map(c=>`<${i?'td':'th'}>${h(c)}</${i?'td':'th'}>`).join('')}</tr>`).join('')}</table></div>`;break;}
 case 'accordion':body=`<details><summary>${h(b.title||'Докладніше')}</summary>${text}</details>`;break;
 case 'image':case 'banner':body=title+imageButton(b.url,b.alt);break;
 case 'gallery':case 'carousel':body=title+`<div class="mat-${b.type}" ${b.type==='carousel'?'tabindex="0" aria-label="Гортайте зображення горизонтально"':''}>${b.items.map(x=>`<figure>${imageButton(x.url,x.alt)}${x.alt?`<figcaption>${h(x.alt)}</figcaption>`:''}</figure>`).join('')}</div>${b.type==='carousel'?'<p class="small">Гортайте зображення свайпом або клавішами ліворуч / праворуч.</p>':''}`;break;
 case 'test':case 'simulator':body=activityCard(b);break;
 case 'pdf':{const p=playerSource(b.url,b.type);body=title+bookMarkup(b,p,driveFile(b.url))+`<p class="small mat-source-link">${external(b.url,'Відкрити оригінал')} · KD Book та KD Reader працюють із доступними PDF. Для несумісних джерел використовується резервний переглядач.</p>`;break;}
 case 'presentation':{const p=playerSource(b.url,b.type);body=title+slidesMarkup(b,p,driveFile(b.url))+`<p class="small mat-source-link">${external(b.url,'Відкрити оригінал')}</p>`;break;}
 case 'video':case 'audio':{const p=playerSource(b.url,b.type);if(b.type==='pdf'&&p?.kind==='frame'&&!driveFile(b.url)){const pdf=new URL(p.url);pdf.hash='view=Fit&zoom=70';p.url=pdf.href;}const pdf=b.type==='pdf',video=b.type==='video',driveVideo=video&&p?.kind==='frame'&&!!driveFile(b.url),drivePilot=driveVideo&&videoEnabled()?drivePilotMarkup(driveFile(b.url),h):'';body=title+(pdf?`<div class="mat-pdf-tools" role="group" aria-label="Формат сторінки PDF"><span>Формат сторінки</span><button class="selected" data-act="mat-pdf-layout" data-layout="portrait" aria-pressed="true">Книжкова</button><button data-act="mat-pdf-layout" data-layout="landscape" aria-pressed="false">Альбомна</button><button data-act="mat-pdf-layout" data-layout="wide" aria-pressed="false">На всю ширину</button></div><div class="mat-pdf-frame" data-layout="portrait">`:'')+(video?`<div class="mat-video-player${driveVideo?' mat-drive-video':''}">`:'')+(p?(p.kind==='frame'?`<iframe title="${h(b.title||'Переглядач матеріалу')}" ${drivePilot?`data-original-src="${h(p.url)}" hidden`:`src="${h(p.url)}"`} loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>`:`<${p.kind} src="${h(p.url)}" controls preload="metadata"${p.kind==='video'?' playsinline':'' }></${p.kind}>`):'<p>Це джерело відкривається на окремій сторінці.</p>')+drivePilot+(video?'</div>':'')+(pdf?'</div>':'')+`<p class="small mat-source-link${video?' mat-video-source':''}">${external(b.url,video?'Відкрити відео окремо':'Відкрити оригінал')} · ${video?'Якщо кадр обрізано або відео не відтворюється, відкрийте його в окремій вкладці.':'Якщо переглядач недоступний, скористайтеся посиланням.'}</p>`;break;}
 default:body=title+text+external(b.url,'Відкрити матеріал');
 }
 return `<section class="mat-block mat-width-${h(b.width||'full')} mat-type-${h(b.type)}" style="--mat-ratio:${['16/9','4/3','1/1'].includes(b.ratio)?b.ratio:'16/9'}">${materialBanner(b.type)}${body}${creditCard(b)}</section>`;
}
export function materialHTML(m){return `<article class="mat-page" id="material-page"><header class="mat-hero">${m.cover?imageButton(m.cover,m.title,'mat-cover-open'):''}<span class="eyebrow">${h(m.subject)} · ${h(m.grades.join(', '))} клас</span><h1>${h(m.title)}</h1><p>${h(m.description)}</p></header><p class="small">Автор сторінки: <b>${h(m.author_name)}</b> · ${h([m.section,m.topic].filter(Boolean).join(' / '))}${m.updated_at?' · Оновлено '+new Date(m.updated_at).toLocaleDateString('uk-UA'):''}</p>${m.blocks.filter(b=>b.type==='heading').length?`<details class="mat-toc"><summary>Зміст сторінки</summary>${m.blocks.filter(b=>b.type==='heading').map(b=>`<a href="#mat-${h(b.id)}">${h(b.title||b.text)}</a>`).join('')}</details>`:''}${rootsOf(m.blocks).map(b=>b.type==='columns'?columnsHTML(b,m.blocks):blockHTML(b)).join('')}</article>`;}

export function columnsHTML(b,blocks){const children=childrenOf(blocks,b.id);return `<section class="mat-multiblock">${b.title?`<h2>${h(b.title)}</h2>`:''}<div class="mat-columns" style="--mat-columns:${Math.max(1,Math.min(3,children.length))}">${children.map(child=>`<div class="mat-column">${blockHTML(child)}</div>`).join('')}</div></section>`;}

export function materialBanner(type){const item={presentation:['presentation','Навчальна презентація'],video:['video','Навчальне відео'],text:['notes','Навчальний конспект'],pdf:['file','Доданий файл'],code:['code','Програмний код']}[type];return item?`<div class="mat-section-banner"><img src="./assets/bee-banner-${item[0]}.png" alt="${item[1]}" width="750" height="250" loading="lazy"></div>`:'';}
