import {ICONS,COLORS,honey,appearance} from './simulator-appearance.js';
import {compareClasses} from './class-order.js';
const gradeColors=[['#2e65bd','#e6efff'],['#168477','#dff6ee'],['#b87813','#fff1ce'],['#8552c4','#f0e5ff'],['#bb4779','#fce5f0'],['#348754','#e1f5e7'],['#be622c','#ffeadf'],['#247dbb','#e0f2ff'],['#6262bd','#e9e9ff'],['#9b6d2f','#f5ead7'],['#546b83','#e8eff6'],['#a14f66','#f9e4eb']];
export function classPalette(name){const grade=Number(String(name).match(/^\s*(\d+)/)?.[1]);return grade>=1&&grade<=12?gradeColors[grade-1]:['#52647e','#e9edf3'];}
const subjectRules=[
 ['sport',/фізичн.{0,5} культур|спорт/iu],['code',/інформатик|програмув|комп[’'ʼ]?ютер/iu],
 ['math',/математ|алгебр|геометр/iu],['atom',/фізик|астроном/iu],['flask',/хімі/iu],
 ['leaf',/біолог|природ|довкіл|здоров/iu],['globe',/географ|досліджую світ/iu],
 ['history',/історі|правознав|громадян/iu],['book',/літератур|читан/iu],
 ['language',/мов[аи]|англійськ|німецьк|французьк/iu],['music',/музик/iu],
 ['palette',/мистецтв|малюван/iu],['wrench',/технологі|трудове/iu],['chart',/економік/iu]
];
export function subjectLook(item={}){
 const auto=subjectRules.find(([,re])=>re.test(item.name||''))?.[0]||'book';
 const icon=Object.hasOwn(ICONS,item.icon)?item.icon:auto;
 return {icon,icon_color:Object.hasOwn(COLORS,item.icon_color)?item.icon_color:ICONS[icon][1]};
}
const trashSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6"/></svg>';
const editSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 5 5 5M4 20l5-1 12-12-5-5L4 14Z"/></svg>';
const control=(act,item,h,svg,label,cls='')=>`<button type="button" class="catalog-icon-action ${cls}" data-act="${act}" data-id="${h(item.id)}" title="${h(label+' '+item.name)}" aria-label="${h(label+' '+item.name)}">${svg}</button>`;
export function catalogCards(items,{h,field,input}){
 const classes=items.filter(x=>x.kind==='class').sort((a,b)=>compareClasses(a.name,b.name));
 const subjects=items.filter(x=>x.kind==='subject').sort((a,b)=>a.name.localeCompare(b.name,'uk'));
 const add=(kind,placeholder)=>`<form class="catalog-add" data-form="catalog" data-kind="${kind}">${field('Додати назву',input('name','','required placeholder="'+placeholder+'"'))}<button type="submit" class="primary">+ Додати</button></form>`;
 return `<div class="catalog-hive-layout"><section class="panel catalog-section"><header class="catalog-section-head"><div><h2>Класи</h2><p class="small">Паралелі та класи в одному стільнику.</p></div><span class="catalog-count">${classes.length}</span></header>${classes.length?`<ul class="catalog-class-grid">${classes.map(x=>{const [ink,tint]=classPalette(x.name);return `<li class="catalog-class-tile" style="--class-ink:${ink};--class-tint:${tint}"><div class="catalog-class-cell"><strong>${h(x.name)}</strong>${control('trashCatalog',x,h,trashSvg,'Видалити клас','catalog-class-delete')}</div></li>`}).join('')}</ul>`:'<p class="small">Класів ще немає.</p>'}${add('class','Наприклад, 7-Б')}</section><section class="panel catalog-section"><header class="catalog-section-head"><div><h2>Предмети</h2><p class="small">Тематичні картки з власними піктограмами.</p></div><span class="catalog-count">${subjects.length}</span></header>${subjects.length?`<ul class="catalog-subject-grid">${subjects.map(x=>{const look=subjectLook(x),[,ink,tint]=COLORS[look.icon_color];return `<li class="catalog-subject-card" style="--subject-ink:${ink};--subject-tint:${tint}">${honey(look,false)}<strong>${h(x.name)}</strong><div class="catalog-subject-actions">${control('catalogEditLook',x,h,editSvg,'Оформлення предмета')}${control('trashCatalog',x,h,trashSvg,'Видалити предмет','catalog-danger')}</div></li>`}).join('')}</ul>`:'<p class="small">Предметів ще немає.</p>'}${add('subject','Наприклад, Інформатика')}</section></div>`;
}
export function subjectEditor(item,h){
 const icon=Object.hasOwn(ICONS,item.icon)?item.icon:'',color=Object.hasOwn(COLORS,item.icon_color)?item.icon_color:'';
 return `<div class="catalog-look-editor"><span class="eyebrow">ОФОРМЛЕННЯ ПРЕДМЕТА</span><h2>${h(item.name)}</h2><form data-form="catalogAppearance" data-id="${h(item.id)}" id="catalog-look-form"><div class="sim-look-head"><div id="catalog-look-preview">${honey(subjectLook(item),false)}</div><div><strong>Попередній перегляд</strong><p class="small">Обирайте піктограму й колір або залиште автоматичний підбір.</p></div></div><fieldset class="sim-appearance"><legend>Піктограма</legend><div class="sim-icon-grid"><label class="sim-icon-option"><input type="radio" name="icon" value="" ${!icon?'checked':''}><span>Автоматично</span></label>${Object.entries(ICONS).map(([k,[label]])=>`<label class="sim-icon-option"><input type="radio" name="icon" value="${k}" ${icon===k?'checked':''}>${honey({icon:k},false)}<span>${label}</span></label>`).join('')}</div><label class="field"><span>Колір соти</span><select name="icon_color"><option value="">Автоматично</option>${Object.entries(COLORS).map(([k,[label]])=>`<option value="${k}" ${color===k?'selected':''}>${label}</option>`).join('')}</select></label></fieldset><button type="submit" class="primary">Зберегти оформлення</button></form></div>`;
}
export function refreshSubjectLook(form,item){const d=new FormData(form);form.querySelector('#catalog-look-preview').innerHTML=honey(subjectLook({...item,icon:d.get('icon'),icon_color:d.get('icon_color')}),false);}
