// Compact test library cards; no new server permissions or mutations.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyphs={
 tests:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 skills:'<path d="M4 19V14M10 19V9M16 19V5M22 19H2"/>',
 edit:'<path d="m14 5 5 5M4 20l4-1L21 6l-5-5L3 14l-1 7 6-2"/>',
 play:'<path d="m8 4 13 8-13 8Z"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
 history:'<path d="M3 11a9 9 0 1 1 3 8M3 4v7h7M12 7v5l3 2"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01"/>'
};
export const bankIcon=k=>'<svg class="kd-bank-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[k]+'</svg>';
export function testCardStats(t){return {questions:Array.isArray(t.questions)?t.questions.length:0,sections:Array.isArray(t.sections)?t.sections.length:0,skills:Array.isArray(t.diagnostics?.skills)?t.diagnostics.skills.length:0,grades:[...new Set((Array.isArray(t.grades)&&t.grades.length?t.grades:[t.grade]).filter(v=>v!=null&&String(v).trim()).map(String))].sort((a,b)=>a.localeCompare(b,'uk',{numeric:true}))};}
const action=(label,key,act,cls,id)=>'<button type="button" class="'+cls+'" data-act="'+act+'" data-id="'+esc(id)+'">'+bankIcon(key)+'<span>'+label+'</span></button>';
export function bankCard(row){
 const t=row.data||{},id=row.id||t.id,stats=testCardStats(t),blocked=Boolean(row.moderation_blocked_at);
 const statuses=(blocked?'<span class="kd-moderation-badge">Заблоковано</span>':t.isDraft?'<span class="kd-bank-status kd-bank-draft">Чернетка</span>':'')+(row.practice_only?'<span class="kd-bank-status kd-bank-practice">Лише тренування</span>':'');
 const metric=(key,n,label)=>'<div class="kd-bank-metric kd-bank-metric-'+key+'">'+bankIcon(key)+'<span><b>'+n+'</b><small>'+label+'</small></span></div>';
 return '<article class="test-card kd-bank-card"><div class="kd-bank-card-head"><span class="kd-bank-hex">'+bankIcon('tests')+'</span><div class="kd-bank-copy"><span class="kd-bank-subject">'+esc(t.subject)+'</span><h3>'+esc(t.title||'Без назви')+'</h3><p>'+esc(t.topic||'Діагностика знань')+'</p></div></div><div class="kd-bank-tags">'+stats.grades.map(g=>'<span class="kd-bank-grade">'+esc(g)+' клас</span>').join('')+statuses+'</div><div class="kd-bank-metrics">'+metric('tests',stats.questions,'Запитань')+metric('layers',stats.sections,'Розділів')+metric('skills',stats.skills,'Навичок')+'</div><div class="kd-bank-actions">'+action('Редагувати','edit','editTest','kd-bank-edit',id)+(!blocked&&!t.isDraft?action('Запустити','play','launch','primary kd-bank-launch',id):'')+'<details class="kd-bank-more"><summary aria-label="Інші дії" title="Інші дії">'+bankIcon('more')+'</summary><div class="kd-bank-menu">'+action('Попередній перегляд','eye','bankPreview','kd-bank-menu-item',id)+action('Історія запусків','history','bankHistory','kd-bank-menu-item',id)+action('Видалити','trash','trashTest','kd-bank-menu-item kd-bank-delete',id)+'</div></details></div>'+(blocked?'<p class="kd-moderation-notice"><b>Причина блокування:</b> '+esc(row.moderation_reason)+'<br>Після виправлення зверніться до адміністратора. Редагування не знімає блокування.</p>':'')+'</article>';
}
export function bankViewSwitch(mode){return '<div class="kd-bank-switch" role="group" aria-label="Вигляд бібліотеки">'+[['grid','Плитки'],['list','Список']].map(([v,l])=>'<button type="button" data-act="bankView" data-mode="'+v+'" aria-pressed="'+(mode===v)+'">'+bankIcon(v)+'<span>'+l+'</span></button>').join('')+'</div>';}
export function bankPreviewMarkup(row){
 const t=row.data||{},stats=testCardStats(t),sections=Array.isArray(t.sections)?t.sections:[],questions=Array.isArray(t.questions)?t.questions:[];
 const known=new Set(sections.map(s=>s.id));
 const group=(name,items)=>'<details class="kd-bank-preview-section"><summary>'+esc(name)+' <span>'+items.length+' запитань</span></summary>'+items.map(q=>'<div class="kd-bank-preview-question"><small>№ '+(questions.indexOf(q)+1)+'</small><div class="kd-bank-question-text">'+esc(q.text||'Без тексту')+'</div>'+((Array.isArray(q.options)?q.options:[]).length?'<ul>'+q.options.map(o=>'<li>'+esc(o.text)+'</li>').join('')+'</ul>':'')+'</div>').join('')+'</details>';
 return '<h2>'+esc(t.title||'Без назви')+'</h2><p>'+esc(t.subject)+' · '+esc(t.topic||'Без теми')+'</p><p class="small">'+stats.questions+' запитань · '+stats.sections+' розділів · '+stats.skills+' навичок</p><p class="small">Огляд змісту банку запитань для вчителя. Це не симуляція учнівської спроби; ключі відповідей не показуються.</p><div class="kd-bank-preview">'+sections.map(s=>group(s.name||'Розділ',questions.filter(q=>q.section===s.id))).join('')+(questions.some(q=>!known.has(q.section))?group('Без розділу',questions.filter(q=>!known.has(q.section))):'')+'</div>';
}
