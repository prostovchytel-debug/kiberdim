// Shared compact filter panel. Native controls remain the source of truth.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const normalFilterText=v=>String(v??'').normalize('NFC').toLocaleLowerCase('uk').trim();
export function countFacet(rows,values,selected=''){
 const counts=new Map();
 for(const row of rows)for(const v of new Set(values(row).filter(v=>v!==null&&v!==undefined&&String(v)!=='').map(String)))counts.set(v,(counts.get(v)||0)+1);
 if(selected&&!counts.has(String(selected)))counts.set(String(selected),0);
 return [...counts].sort(([a],[b])=>a.localeCompare(b,'uk',{numeric:true,sensitivity:'base'})).map(([value,count])=>({value,count}));
}
export function optionMarkup(items,selected='',all='Усі',label=v=>v){
 return '<option value="">'+esc(all)+'</option>'+items.map(({value,count})=>'<option value="'+esc(value)+'" data-kd-count="'+Number(count)+'" '+(String(selected)===String(value)?'selected':'')+'>'+esc(label(value))+' ('+Number(count)+')</option>').join('');
}
const glyphs={
 sliders:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>',
 book:'<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-3-1-6-2-10 1v15"/>',
 grade:'<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v6c4 3 8 3 12 0v-6M22 9v7"/>',
 folder:'<path d="M3 6h7l2 2h9v12H3z"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 file:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h7"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 chevron:'<path d="m6 9 6 6 6-6"/>',
 reset:'<path d="M3 11a9 9 0 1 1 3 8M3 4v7h7"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 check:'<path d="m5 12 4 4 10-10"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[k]+'</svg>';
const meta=label=>/предмет/i.test(label)?['book','blue','Усі предмети']:/клас|потік/i.test(label)?['grade','gold','Усі класи']:/розділ/i.test(label)?['folder','mint','Усі розділи']:/тема/i.test(label)?['layers','violet','Усі теми']:/учител|вчител|роль/i.test(label)?['user','sky','Усі']:/тип|статус|режим/i.test(label)?['file','peach','Усі'] :['layers','violet','Усі'];
const labelOf=el=>el.dataset.kdLabel||el.closest('label')?.querySelector(':scope > span')?.textContent?.trim()||[...el.closest('label')?.childNodes||[]].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||el.getAttribute('aria-label')||'Фільтр';
const keyOf=el=>el.id||el.dataset.matFilter||el.dataset.kdFilter||'';
const selectedText=el=>el.selectedOptions?.[0]?.textContent?.replace(/\s*\(\d+\)\s*$/,'')||'';
const panelStates=new Map(),records=new WeakMap();
let opened=null,serial=0,installed=false;
const element=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
const btn=(cls,html)=>{const b=element('button',cls,html);b.type='button';return b};
function closePopup(focus=false){
 if(!opened)return;const {popup,trigger}=opened;opened=null;popup.remove();trigger.setAttribute('aria-expanded','false');if(focus&&trigger.isConnected)trigger.focus({preventScroll:true});
}
function positionPopup(){
 if(!opened)return;const {trigger,popup}=opened;if(!trigger.isConnected){closePopup();return;}
 const r=trigger.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight;
 const width=Math.min(vw-20,Math.max(240,r.width));popup.style.width=width+'px';
 popup.style.left=Math.max(10,Math.min(r.left,vw-width-10))+'px';
 const roomBelow=vh-r.bottom-15,roomAbove=r.top-15,up=roomBelow<210&&roomAbove>roomBelow;
 popup.style.maxHeight=Math.max(100,Math.min(340,up?roomAbove:roomBelow))+'px';
 popup.style.top=up?Math.max(10,r.top-popup.offsetHeight-7)+'px':Math.min(vh-popup.offsetHeight-10,r.bottom+7)+'px';
}
function restoreFocus(panelKey,key){
 queueMicrotask(()=>{for(const panel of document.querySelectorAll('[data-kd-filter-panel]'))if(panel.dataset.kdFilterPanel===panelKey){const rec=records.get(panel)||mount(panel);const item=rec?.items.find(x=>keyOf(x.el)===key);if(item?.trigger)item.trigger.focus({preventScroll:true});}});
}
function choose(item,value){
 const {el,panel}=item,key=keyOf(el),panelKey=panel.dataset.kdFilterPanel;closePopup();
 if(el.value!==value){el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));}
 restoreFocus(panelKey,key);
}
function openPopup(item){
 const {el,trigger}=item;if(opened?.trigger===trigger){closePopup(true);return;}closePopup();
 const popup=element('div','kd-filter-popup');popup.id='kd-filter-popup-'+(++serial);popup.setAttribute('role','dialog');popup.setAttribute('aria-label',item.label);
 const options=[...el.options].map(o=>({value:o.value,text:o.value?o.textContent.trim():(item.all||o.textContent.trim()),disabled:o.disabled}));
 const search=element('input','kd-filter-option-search');search.type='search';search.placeholder='Знайти у списку…';search.setAttribute('aria-label','Пошук: '+item.label);
 const list=element('div','kd-filter-options');
 const draw=()=>{list.replaceChildren();const q=normalFilterText(search.value);for(const o of options.filter(o=>normalFilterText(o.text).includes(q))){
  const b=btn('kd-filter-option'+(o.value===el.value?' is-selected':''),'');b.textContent=o.text;b.disabled=o.disabled;b.setAttribute('aria-pressed',String(o.value===el.value));
  if(o.value===el.value)b.insertAdjacentHTML('beforeend',svg('check'));b.addEventListener('click',()=>choose(item,o.value));list.append(b);
 }if(!list.children.length){const empty=element('p','kd-filter-empty');empty.textContent='Нічого не знайдено';list.append(empty);}positionPopup();};
 if(options.length>6)popup.append(search);popup.append(list);document.body.append(popup);opened={popup,trigger,el};trigger.setAttribute('aria-controls',popup.id);trigger.setAttribute('aria-expanded','true');draw();positionPopup();
 search.addEventListener('input',draw);
 popup.addEventListener('keydown',e=>{const buttons=[...list.querySelectorAll('button:not(:disabled)')],i=buttons.indexOf(document.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=e.key==='ArrowDown'?Math.min(buttons.length-1,i+1):Math.max(0,i<0?buttons.length-1:i-1);buttons[n]?.focus();}if(e.key==='Escape'){e.preventDefault();closePopup(true);}if(e.key==='Enter'&&e.target===search&&buttons.length===1){e.preventDefault();buttons[0].click();}});
 if(options.length>6)search.focus({preventScroll:true});else (list.querySelector('.is-selected:not(:disabled)')||list.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
}
function activeValue(item){return item.el.value&&(!item.el.matches('select')||[...item.el.options].some(o=>o.value===''));}
function sync(rec){
 const chips=[];for(const item of rec.items){const {el,trigger,wrap}=item;if(trigger){const text=el.value?selectedText(el):item.all;const value=trigger.querySelector('.kd-filter-value');if(value.textContent!==text)value.textContent=text;trigger.setAttribute('aria-label',item.label+': '+text);trigger.disabled=el.disabled;wrap.classList.toggle('is-active',Boolean(activeValue(item)));}wrap.classList.toggle('is-active',Boolean(activeValue(item)));if(activeValue(item))chips.push({item,text:item.label==='Пошук'?el.value:selectedText(el)});}
 const signature=JSON.stringify(chips.map(c=>[keyOf(c.item.el),c.text]));if(rec.signature===signature)return;rec.signature=signature;rec.chips.replaceChildren();for(const {item,text} of chips){const b=btn('kd-filter-chip','');b.textContent=text;b.insertAdjacentHTML('beforeend',svg('close'));b.setAttribute('aria-label','Прибрати фільтр '+item.label+': '+text);b.addEventListener('click',()=>{if(item.el.matches('select'))choose(item,'');else{item.el.value='';item.el.dispatchEvent(new Event('input',{bubbles:true}));item.el.focus();}});rec.chips.append(b);}rec.chips.hidden=!chips.length;rec.count.textContent=chips.length?' · '+chips.length+' активних':'';rec.reset.disabled=!chips.length&&!rec.panel.dataset.kdResetAction;
}
function mount(panel){
 if(records.has(panel))return records.get(panel);
 const key=panel.dataset.kdFilterPanel,controls=[...panel.querySelectorAll('select,input[type="search"],input[data-mat-filter="search"],input#search')];if(!controls.length)return null;
 const head=element('div','kd-filter-head'),title=element('div','kd-filter-heading',svg('sliders')+'<span>Фільтри<small></small></span>');const count=title.querySelector('small');
 const reset=btn('kd-filter-reset',svg('reset')+'<span>Скинути</span>');reset.setAttribute('aria-label','Скинути всі фільтри');
 const toggle=btn('kd-filter-toggle',svg('chevron'));toggle.setAttribute('aria-label','Розгорнути або згорнути фільтри');
 head.append(title,reset,toggle);
 const body=element('div','kd-filter-body');body.id='kd-filter-body-'+(++serial);toggle.setAttribute('aria-controls',body.id);
 const grid=element('div','kd-filter-grid'),chips=element('div','kd-filter-chips');body.append(grid);
 const items=[];
 for(const el of controls){const label=labelOf(el),[glyph,tone,all]=meta(label),wrap=element('div','kd-filter-tile kd-filter-'+tone);const native=el.closest('label')||el;
  if(el.matches('select')){const trigger=btn('kd-filter-trigger','<span class="kd-filter-icon">'+svg(glyph)+'</span><span class="kd-filter-copy"><small>'+esc(label)+'</small><span class="kd-filter-value"></span></span>'+svg('chevron'));trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');native.hidden=true;native.classList.add('kd-filter-native');wrap.append(native,trigger);const item={el,trigger,wrap,label,all:el.options[0]?.value===''&&el.options[0]?.textContent.trim()!=='Усі'?el.options[0].textContent.trim():all,panel};items.push(item);trigger.addEventListener('click',()=>openPopup(item));trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();openPopup(item);}});
  }else{wrap.classList.add('kd-filter-search');const labelText=el.closest('label');if(labelText){const caption=labelText.querySelector(':scope > span');if(caption)caption.classList.add('kd-filter-search-label');}wrap.append(element('span','kd-filter-icon',svg('search')),native);el.setAttribute('aria-label','Пошук');items.push({el,wrap,label:'Пошук',panel});}grid.append(wrap);
 }
 panel.classList.add('kd-filter-ready');panel.replaceChildren(head,body,chips);const rec={panel,items,count,reset,chips,signature:null};records.set(panel,rec);
 const apply=(collapsed)=>{panelStates.set(key,collapsed);panel.classList.toggle('is-collapsed',collapsed);body.inert=collapsed;toggle.setAttribute('aria-expanded',String(!collapsed));if(collapsed)closePopup();};
 apply(panelStates.get(key)??window.matchMedia('(max-width:600px)').matches);toggle.addEventListener('click',()=>apply(!panel.classList.contains('is-collapsed')));
 reset.addEventListener('click',()=>{closePopup();const action=panel.dataset.kdResetAction;if(action){panel.dispatchEvent(new CustomEvent('kd-filter-reset',{bubbles:true,detail:{action}}));return;}const item=items.find(x=>x.el.matches('select')&&x.el.value&&[...x.el.options].some(o=>o.value===''));if(item)choose(item,'');});
 sync(rec);return rec;
}
export function installFilterPanels(root){
 if(installed||!root)return;installed=true;
 const scan=()=>{if(opened&&!opened.trigger.isConnected)closePopup();for(const p of root.querySelectorAll('[data-kd-filter-panel]')){const rec=mount(p);if(rec)sync(rec);}};
 let pending=false;const schedule=()=>{if(!pending){pending=true;queueMicrotask(()=>{pending=false;scan();});}};
 new MutationObserver(schedule).observe(root,{childList:true,subtree:true});
 root.addEventListener('input',schedule);root.addEventListener('change',schedule);
 document.addEventListener('pointerdown',e=>{if(opened&&!opened.popup.contains(e.target)&&!opened.trigger.contains(e.target))closePopup();},true);
 document.addEventListener('focusin',e=>{if(opened&&!opened.popup.contains(e.target)&&!opened.trigger.contains(e.target))closePopup();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){e.preventDefault();closePopup(true);}});
 window.addEventListener('resize',()=>{if(opened)positionPopup();});
 window.addEventListener('scroll',e=>{if(opened&&!opened.popup.contains(e.target))closePopup();},true);scan();
}
