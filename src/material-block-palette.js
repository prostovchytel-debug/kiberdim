import {BLOCKS,esc as h} from './material-model.js';
import {COLORS} from './simulator-appearance.js';
import {languages} from './kd-code-model.js';

// A shared visual catalogue of the existing block types; no new storage types.
const icons={
 columns:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
 heading:'<path d="M5 4v16M19 4v16M5 12h14"/>',
 text:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 7h8m-8 5h8m-8 5h5"/>',
 table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16m6-16v16"/>',
 divider:'<path d="M3 12h18M8 5h8M8 19h8"/>',
 presentation:'<rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v5m-5 0 5-5 5 5M9 7l6 3-6 3Z"/>',
 pdf:'<path d="M5 2h9l5 5v15H5zM14 2v5h5M8 11h8M8 15h8M8 18h5"/>',
 video:'<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
 audio:'<path d="M9 18V5l11-2v13M9 9l11-2"/><ellipse cx="5.5" cy="18.5" rx="3.5" ry="2.5"/><ellipse cx="16.5" cy="16.5" rx="3.5" ry="2.5"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m3 18 6-6 4 4 3-3 5 5"/>',
 banner:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M6 9h12M6 13h8M6 16h5"/>',
 gallery:'<rect x="6" y="3" width="15" height="15" rx="2"/><path d="M3 7v14h14M6 15l5-5 3 3 2-2 5 5"/><circle cx="16.5" cy="7.5" r="1.5"/>',
 carousel:'<rect x="6" y="4" width="12" height="16" rx="2"/><path d="m4 9-3 3 3 3m16-6 3 3-3 3M9 15l3-4 3 4"/>',
 accordion:'<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="m15 6 2 2 2-2m-4 10 2 2 2-2M6 7h5m-5 10h5"/>',
 info:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="8" r="1"/><path d="M12 11v6m-2 0h4"/>',
 link:'<path d="m10 14 4-4m-6 6-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 2 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0)"/>',
 simulator:'<path d="M6 7h12q3 0 4 5l1 5q0 4-4 2l-4-4H9l-4 4q-4 2-4-2l1-5q1-5 4-5Z"/><path d="M7 9v6m-3-3h6m5-1h1m3 3h1"/>',
 test:'<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8 11 2 2 3-3m1 3h2m-8 4 2 2 3-3m1 3h2"/>',
 algorithm:'<rect x="8" y="2" width="8" height="5" rx="2.5"/><path d="M12 7v2m0 0 5 4-5 4-5-4zM7 13H3v7h5m9-7h4v7h-5"/><rect x="8" y="18" width="8" height="4" rx="1"/>',
 code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
 python:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 8 4 4-4 4m6 0h4"/>',
 html:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6"/>',
 css:'<path d="M10 3 6 21M18 3l-4 18M3 9h18M2 15h18"/>',
 javascript:'<path d="M8 3H6q-2 0-2 3v3l-2 3 2 3v3q0 3 2 3h2m8-18h2q2 0 2 3v3l2 3-2 3v3q0 3-2 3h-2"/>'
};
export const blockGroups=[
 {id:'structure',title:'Текст та структура',tone:'blue',items:[
 ['columns','blue','Мультиблок','2–3 колонки'],['heading','blue','Заголовок','Назва розділу'],['text','blue','Текст / конспект','KD Notes'],['table','teal','Таблиця','Рядки й стовпці'],['divider','slate','Розділювач','Між розділами']]},
 {id:'media',title:'Мультимедіа та документи',tone:'violet',items:[
 ['presentation','violet','Презентація','KD Slides'],['pdf','orange','PDF-документ','KD Book / Reader'],['video','pink','Відео','Навчальний ролик'],['audio','violet','Аудіо','Звуковий матеріал'],['image','sky','Зображення','Ілюстрація'],['banner','gold','Банер','Візуальний акцент'],['gallery','teal','Галерея','Добірка зображень'],['carousel','sky','Карусель','Гортання зображень']]},
 {id:'interactive',title:'Інтерактив та навчальні дії',tone:'teal',items:[
 ['accordion','violet','Акордеон','Розгортання тексту'],['info','sky','Інфокартка','Важлива інформація'],['link','slate','Посилання','Зовнішній ресурс'],['simulator','teal','Симулятор','Практична вправа'],['test','green','Тестування','Перевірка знань']]},
 {id:'code',title:'Код та алгоритми',tone:'gold',items:[
 ['code','slate','Програмний код','Звичайний текст'],['code','sky','Python','Програмування','python'],['code','orange','HTML','Розмітка','html'],['code','blue','CSS','Оформлення','css'],['code','gold','JavaScript','Веблогіка','javascript'],['code','violet','Алгоритм','Блок-схема','algorithm']]}
];
const glyph=(key)=>'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" class="kd-block-glyph"><path class="kd-block-hex" d="M24 2.5 43 13.5v21L24 45.5 5 34.5v-21Z"/><g transform="translate(12 12)" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</g></svg>';
function tile([type,tone,label,desc,lang]){
 const [,ink,tint]=COLORS[tone];
 const full=lang?languages[lang]:BLOCKS[type];
 return '<button type="button" class="kd-block-tile" data-act="mat-add" data-type="'+h(type)+'" '+(lang?'data-code-language="'+h(lang)+'" ':'')+'aria-label="'+h('Додати: '+full)+'" style="--block-ink:'+ink+';--block-tint:'+tint+'">'+glyph(lang||type)+'<span class="kd-block-copy"><strong>'+h(label)+'</strong><small>'+h(desc)+'</small></span><span class="kd-block-plus" aria-hidden="true">+</span></button>';
}
export function blockPaletteHTML(){
 return '<section class="panel mat-palette kd-block-library" aria-label="Додати блок"><header class="kd-block-library-head"><div><span class="eyebrow">МАЙСТЕРНЯ КОНТЕНТУ</span><h2>Додати блок</h2><p>Оберіть потрібний елемент, щоб доповнити навчальну сторінку.</p></div><span class="kd-block-library-count">'+blockGroups.reduce((n,g)=>n+g.items.length,0)+' типи</span></header>'+blockGroups.map(g=>'<section class="kd-block-group" aria-label="'+h(g.title)+'"><h3 style="--group-ink:'+COLORS[g.tone][1]+'"><span aria-hidden="true"></span>'+h(g.title)+'</h3><div class="kd-block-grid">'+g.items.map(tile).join('')+'</div></section>').join('')+'</section>';
}
