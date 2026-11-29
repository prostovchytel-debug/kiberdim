// The shell supplies role-filtered routes. This module controls presentation only.
export const hiveColors={home:'blue',tests:'violet',live:'teal',journal:'orange',users:'green',catalog:'gold',materials:'sky',simulators:'pink',settings:'slate',chart:'violet'};
let collapsed=false,opened=false,root=null,focusBefore=null;
try{collapsed=localStorage.getItem('kd-hive-collapsed')==='1'}catch{}
const mobile=typeof window!=='undefined'?window.matchMedia('(max-width: 850px)'):null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function hiveItems(nav,view,icon){
 const selected=view==='builder'?'tests':view;
 return nav.map(([v,t],i)=>`<button type="button" class="nav-item hive-item hive-${hiveColors[v]||'slate'}${selected===v?' selected':''}" data-act="nav" data-view="${esc(v)}" title="${esc(t)}" aria-label="${esc(t)}"${selected===v?' aria-current="page"':''} style="--hive-order:${i}"><span class="hive-cell-icon">${icon(v)}</span><span class="hive-nav-label">${esc(t)}</span><span class="hive-active-dot" aria-hidden="true">✓</span></button>`).join('');
}
export function hiveToggle(extra=''){
 return `<button type="button" class="hive-toggle ${extra}" data-hive-toggle aria-controls="hive-navigation" aria-expanded="false" aria-label="Відкрити меню КіберДому" title="Меню КіберДому"><span class="hive-bee-wrap"><img src="./assets/bee-brand-compact.png" alt="" width="64" height="64"><span class="hive-menu-mark" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 6h10M5 10h10M5 14h10"/></svg></span></span></button>`;
}
export function hiveAside(nav,view,icon,brand,student){
 return `<aside id="hive-navigation" class="hive-sidebar" aria-label="Навігація КіберДому"><div class="hive-head">${brand}${hiveToggle('hive-desktop-toggle')}<button class="hive-close" type="button" data-hive-close aria-label="Закрити меню">×</button></div><div class="sidebar-label">${student?'ТВІЙ МАРШРУТ':'РОБОЧИЙ ПРОСТІР'}</div><nav aria-label="Розділи КіберДому">${hiveItems(nav,view,icon)}</nav><div class="sidebar-bottom"><div class="tiny-hex">${icon('check')}</div><p>Навчаємося сьогодні.<br><b>Зростаємо щодня.</b></p></div></aside><button type="button" class="hive-backdrop" data-hive-close aria-label="Закрити меню" tabindex="-1"></button>`;
}
function apply(){
 if(!root)return;
 const isMobile=!!mobile?.matches,visible=isMobile?opened:!collapsed;
 root.classList.toggle('hive-collapsed',!isMobile&&collapsed);
 root.classList.toggle('hive-open',isMobile&&opened);
 const aside=root.querySelector('.hive-sidebar'),workspace=root.querySelector('.workspace');
 if(aside){aside.inert=isMobile&&!opened;if(isMobile&&opened){aside.setAttribute('role','dialog');aside.setAttribute('aria-modal','true')}else{aside.removeAttribute('role');aside.removeAttribute('aria-modal')}}
 if(workspace)workspace.inert=isMobile&&opened;
 document.body.classList.toggle('hive-scroll-lock',isMobile&&opened);
 root.querySelectorAll('[data-hive-toggle]').forEach(b=>{b.setAttribute('aria-expanded',String(visible));b.setAttribute('aria-label',visible?'Згорнути меню КіберДому':'Відкрити меню КіберДому')});
}
export function closeHive(restore=false){
 if(!opened)return;
 opened=false;apply();
 if(restore&&focusBefore?.isConnected)focusBefore.focus();
 focusBefore=null;
}
export function mountHive(){
 const next=document.querySelector('.app-shell.hive-shell');
 if(next!==root){root=next;opened=false;focusBefore=null}
 if(!root){document.body.classList.remove('hive-scroll-lock');return}
 apply();
}
if(typeof document!=='undefined'){
 document.addEventListener('click',e=>{
  if(!root)return;
  const toggle=e.target.closest('[data-hive-toggle]'),close=e.target.closest('[data-hive-close]');
  if(toggle&&root.contains(toggle)){
   e.preventDefault();
   if(mobile?.matches){if(opened)closeHive(true);else{focusBefore=toggle;opened=true;apply();root.querySelector('.hive-close')?.focus()}}
   else{collapsed=!collapsed;try{localStorage.setItem('kd-hive-collapsed',collapsed?'1':'0')}catch{}apply();toggle.focus()}
  }else if(close&&root.contains(close)){e.preventDefault();closeHive(true)}
 });
 document.addEventListener('keydown',e=>{
  if(!root||!opened||!mobile?.matches)return;
  if(e.key==='Escape'){e.preventDefault();closeHive(true);return}
  if(e.key!=='Tab')return;
  const items=[...root.querySelectorAll('.hive-sidebar button,.hive-sidebar a[href]')].filter(el=>el.getClientRects().length&& !el.disabled);
  if(!items.length)return;
  if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}
  else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
 });
 mobile?.addEventListener('change',()=>{opened=false;focusBefore=null;apply()});
}
