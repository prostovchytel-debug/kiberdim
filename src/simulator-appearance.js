// Trusted SVG paths only; no user-supplied markup.
export const ICONS={
 eye:['Сприймання інформації','blue','<path d="M1 12Q12-3 23 12Q12 27 1 12Z"/><circle cx="12" cy="12" r="4"/>'],
 binary:['Системи числення','violet','<rect x="3" y="2" width="6" height="9" rx="2"/><path d="M16 4 19 2V11M15 11H23M4 16 7 14V22M3 22H11"/><rect x="15" y="14" width="6" height="8" rx="2"/>'],
 signature:['Електронний підпис','teal','<path d="M5 2H14L20 8V22H5ZM14 2V8H20M8 15 11 18 17 12"/>'],
 keyboard:['Клавіатура','sky','<rect x="1" y="5" width="22" height="15" rx="3"/><path d="M5 9h1m4 0h1m4 0h1m3 0h1M5 13h1m4 0h1m4 0h1m3 0h1M7 17h10"/>'],
 cpu:['Процесор','gold','<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M8 1V5M16 1V5M8 19V23M16 19V23M1 8H5M1 16H5M19 8H23M19 16H23"/>'],
 shield:['Цифрова безпека','green','<path d="M12 2 21 6V12Q21 19 12 23Q3 19 3 12V6ZM7 12 11 16 17 9"/>'],
 code:['Програмування та веб','orange','<path d="M8 5 1 12 8 19M16 5 23 12 16 19M14 3 10 21"/>'],
 workflow:['Алгоритми','violet','<rect x="8" y="1" width="8" height="6" rx="1"/><rect x="1" y="17" width="8" height="6" rx="1"/><rect x="15" y="17" width="8" height="6" rx="1"/><path d="M12 7V12M5 17V12H19V17"/>'],
 media:['Мультимедіа','pink','<rect x="2" y="8" width="20" height="14" rx="2"/><path d="M2 8 1 3 21 0 22 5ZM6 2 10 7M15 1 18 6M10 12 16 15 10 19Z"/>'],
 mouse:['Комп’ютерна миша','teal','<rect x="5" y="1" width="14" height="22" rx="7"/><path d="M12 1V10M5 10H19"/>'],
 scan:['Розпізнавання тексту','blue','<path d="M1 7V1H7M17 1H23V7M23 17V23H17M7 23H1V17M6 7H18M6 12H18M6 17H14"/>'],
 wrench:['Діагностика й ремонт','orange','<path d="M14 3A6 6 0 0 0 7 11L1 17Q0 19 2 21T6 22L12 15A6 6 0 0 0 21 7L16 11 12 7 16 2Z"/>'],
 monitor:['Комп’ютерні пристрої','blue','<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17V22M7 22H17"/>'],
 database:['Дані та їх обсяг','sky','<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19C3 23 21 23 21 19V5M3 12C3 16 21 16 21 12"/>'],
 lock:['Кодування та шифрування','violet','<rect x="3" y="10" width="18" height="12" rx="3"/><path d="M7 10V6a5 5 0 0 1 10 0v4M12 15v3"/>'],
 folder:['Документообіг','teal','<path d="M2 5H9L12 8H22V21H2Z"/><path d="M6 13H18M6 17H15"/>'],
 recycle:['Екологія та сортування','green','<path d="M9 3 12 1 16 8M12 8h5V3M21 12l2 4-5 6h-5M16 18l-4 4 4 2M7 22H3l-2-5 4-7M1 11l5-2 2 5"/>'],
 route:['Лабіринт і маршрут','pink','<circle cx="4" cy="19" r="2"/><circle cx="20" cy="5" r="2"/><path d="M6 19H15a4 4 0 0 0 0-8H9a3 3 0 0 1 0-6H18"/>'],
 shapes:['Об’єкти та властивості','gold','<circle cx="6" cy="6" r="4"/><rect x="14" y="2" width="8" height="8" rx="1"/><path d="M12 13 21 22H3Z"/>'],
 math:['Математика','violet','<path d="M3 5H10M6.5 1.5V8.5M15 5H22M3 16l7 7m0-7-7 7M15 17H22M15 21H22"/>'],
 flask:['Хімія','pink','<path d="M9 2H15M10 2V9L3 20Q2 23 6 23H18Q22 23 21 20L14 9V2M7 15H17"/><circle cx="12" cy="18" r="1"/>'],
 atom:['Фізика','sky','<ellipse cx="12" cy="12" rx="11" ry="5"/><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1"/>'],
 leaf:['Біологія','green','<path d="M3 21Q0 5 22 2Q23 23 7 20M3 23 17 8"/>'],
 globe:['Географія','teal','<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="5" ry="10"/><path d="M2 12H22"/>'],
 history:['Історія','gold','<path d="M2 8 12 2 22 8ZM4 9V19M10 9V19M14 9V19M20 9V19M2 19H22M1 22H23"/>'],
 language:['Мови','blue','<path d="M2 3H14V15H8L3 19V15H2ZM17 8H22V21H17L13 17M5 11l3-6 3 6M6 9h4"/>'],
 book:['Література','violet','<path d="M12 5Q7 1 2 4V20Q7 17 12 21Q17 17 22 20V4Q17 1 12 5V21"/>'],
 palette:['Мистецтво','pink','<path d="M12 2C-1 2-2 22 11 22C15 22 12 17 16 17H19C26 17 24 2 12 2Z"/><circle cx="7" cy="8" r="1"/><circle cx="12" cy="6" r="1"/><circle cx="17" cy="9" r="1"/><circle cx="6" cy="14" r="1"/>'],
 music:['Музика','violet','<path d="M9 18V4l12-2v13M9 7l12-2"/><ellipse cx="5" cy="19" rx="4" ry="3"/><ellipse cx="17" cy="16" rx="4" ry="3"/>'],
 sport:['Фізична культура','orange','<circle cx="12" cy="12" r="10"/><path d="M12 2V22M2 12H22M5 5Q12 12 5 19M19 5Q12 12 19 19"/>'],
 chart:['Графіки та статистика','teal','<path d="M2 2V22H23M6 18V12M12 18V8M18 18V4"/>'],
 puzzle:['Логічні вправи','gold','<path d="M2 3H9a3 3 0 1 1 6 0H22V9a3 3 0 1 0 0 6V22H15a3 3 0 1 0-6 0H2V15a3 3 0 1 1 0-6Z"/>']
};
export const COLORS={blue:['Синій','#2867d5','#e3edff'],violet:['Фіолетовий','#7950ca','#eee5ff'],teal:['Бірюзовий','#168477','#dff6ee'],sky:['Блакитний','#247dbb','#e0f2ff'],gold:['Золотистий','#a87613','#fff0cc'],green:['Зелений','#27834f','#def6e7'],orange:['Помаранчевий','#bd622c','#ffeadf'],pink:['Рожевий','#bc3974','#ffe4f0'],slate:['Сіро-синій','#52647e','#e9edf3']};
const rules=[
 ['signature',/\bкеп\b|кваліфікован|електронн.{0,8}підпис|цифрової довіри/iu],
 ['scan',/\bocr\b|розпізнаван/iu],['mouse',/мишк|миші|мишею/iu],['keyboard',/клавіатур|клавіо/iu],
 ['shield',/безпек|кіберзахист|фішинг|парол|врятуй цифровий вулик/iu],
 ['recycle',/еко-патруль|відход|еколог/iu],['route',/лабіринт|маршрут/iu],['media',/медіа|мультимед|відеомонтаж/iu],
 ['wrench',/діагностик|ремонт|system rescue/iu],['binary',/числен|двійков|десятков|binary/iu],
 ['database',/одиниц.{0,12}даних|обсяг даних|datashift/iu],['lock',/декодуван|кодуван|шифруван/iu],
 ['code',/html|css|javascript|python|веб|програм|код майстер/iu],['workflow',/алгоритм/iu],
 ['folder',/документообіг|електронний офіс|документ|pdf/iu],['cpu',/майстерня пк|pc lab|складові пк|процесор|апаратне забезпечення/iu],
 ['monitor',/комп[’'ʼ]?ютер|пристро/iu],['shapes',/об[’'ʼ]?єкт|властивост/iu],['eye',/сприймання|інформаці/iu],
 ['math',/математ|алгебр|геометр/iu],['flask',/хімі/iu],['atom',/фізик/iu],['leaf',/біолог|природ/iu],
 ['globe',/географ/iu],['history',/історі/iu],['language',/мова|мови|англійськ|німецьк/iu],['book',/літератур|читан/iu],['palette',/мистецтв|малюван/iu],['music',/музик/iu],['sport',/фізична культура|спорт/iu],['chart',/статистик|діаграм|графік/iu]
];
export function autoIcon(s={}){
 for(const part of [s.title,s.topic,(s.subjects||[]).join(' '),s.description]){
  const value=String(part||'');for(const [key,re] of rules)if(re.test(value))return key;
 }return 'puzzle';
}
export function appearance(s={}){
 const icon=Object.hasOwn(ICONS,s.icon)?s.icon:autoIcon(s);
 const color=Object.hasOwn(COLORS,s.icon_color)?s.icon_color:ICONS[icon][1];
 return {icon,color};
}
export function validThumbnail(v){return typeof v==='string'&&v.length<=120000&&/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(v);}
export function honey(s={},thumb=true){
 const {icon,color}=appearance(s),[,ink,tint]=COLORS[color];
 if(thumb&&validThumbnail(s.thumbnail))return `<span class="sim-honey sim-honey-photo" style="--sim-ink:${ink};--sim-tint:${tint}" aria-hidden="true"><img src="${s.thumbnail}" alt="" loading="lazy" decoding="async"></span>`;
 return `<span class="sim-honey" style="--sim-ink:${ink};--sim-tint:${tint}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon][2]}</svg></span>`;
}
export function appearanceEditor(s={}){
 const icon=Object.hasOwn(ICONS,s.icon)?s.icon:'',color=Object.hasOwn(COLORS,s.icon_color)?s.icon_color:'';
 return `<fieldset class="sim-appearance"><legend>Оформлення картки</legend><div class="sim-look-head"><div id="sim-look-preview">${honey(s)}</div><div><strong>Попередній перегляд</strong><p class="small">Автоматично — за назвою й темою. Або оберіть свій варіант.</p></div></div><details class="sim-icon-picker"><summary>Піктограма · <span id="sim-icon-label">${icon?ICONS[icon][0]:'Автоматично'}</span></summary><div class="sim-icon-grid"><label class="sim-icon-option"><input type="radio" name="icon" value="" ${!icon?'checked':''}><span>Авто</span></label>${Object.entries(ICONS).map(([k,[label]])=>`<label class="sim-icon-option" title="${label}"><input type="radio" name="icon" value="${k}" ${icon===k?'checked':''}>${honey({icon:k},false)}<span>${label}</span></label>`).join('')}</div></details><label class="field"><span>Колір соти</span><select name="icon_color"><option value="">Автоматично</option>${Object.entries(COLORS).map(([k,[label]])=>`<option value="${k}" ${color===k?'selected':''}>${label}</option>`).join('')}</select></label><label class="field"><span>Власна мініатюра (необов’язково)</span><input name="thumbFile" type="file" accept="image/png,image/jpeg,image/webp"></label><input name="thumbnail" type="hidden" value="${validThumbnail(s.thumbnail)?s.thumbnail:''}"><button type="button" class="outline sim-thumb-clear">Прибрати мініатюру</button><p class="small" id="sim-thumb-status" role="status">Зображення стискається до 256 px. Якщо мініатюру прибрати, знову буде сота з піктограмою.</p></fieldset>`;
}
export function refreshLook(form){
 const d=new FormData(form),s={title:d.get('title'),topic:d.get('topic'),description:d.get('description'),subjects:d.getAll('subjects'),icon:d.get('icon'),icon_color:d.get('icon_color'),thumbnail:d.get('thumbnail')};
 const preview=form.querySelector('#sim-look-preview');if(preview)preview.innerHTML=honey(s);
 const label=form.querySelector('#sim-icon-label');if(label)label.textContent=Object.hasOwn(ICONS,s.icon)?ICONS[s.icon][0]:'Автоматично · '+ICONS[autoIcon(s)][0];
}
export async function thumbnailData(file){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Оберіть PNG, JPEG або WebP до 8 МБ.');
 const img=await createImageBitmap(file);try{
 const scale=Math.min(1,256/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 for(const q of [.85,.7,.5,.3]){const data=canvas.toDataURL('image/webp',q);if(validThumbnail(data))return data;}throw Error('Не вдалося стиснути мініатюру.');
 }finally{img.close();}
}
