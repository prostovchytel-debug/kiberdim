// Teacher home: uses only the existing owner-scoped library and session list.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyph={
 tests:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
 classes:'<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v6c4 3 8 3 12 0v-6M22 9v7"/>',
 live:'<circle cx="12" cy="12" r="2"/><path d="M7 7a7 7 0 0 0 0 10m10-10a7 7 0 0 1 0 10M4 4a11 11 0 0 0 0 16m16-16a11 11 0 0 1 0 16"/>',
 materials:'<path d="M3 4h7v16H3zM10 4h5v16h-5zM16 4l4-1 3 16-4 1z"/>',
 plus:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M7 12h10"/>',
 file:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M12 12v6M9 15h6"/>',
 chart:'<path d="M4 19V9M10 19V4M16 19v-7M22 19H2"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 edit:'<path d="m15 4 5 5M4 20l4-1L21 6l-5-5L3 14l-1 7Z"/>',
 arrow:'<path d="m9 6 6 6-6 6"/>',
 refresh:'<path d="M3 11a9 9 0 1 1 3 8M3 4v7h7"/>',
 cancel:'<circle cx="12" cy="12" r="9"/><path d="m8 8 8 8m0-8-8 8"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyph[k]+'</svg>';
const hex=(k,tone)=>'<span class="kd-home-hex kd-home-'+tone+'">'+svg(k)+'</span>';
const action=(act,id)=>'data-act="'+act+'"'+(id?' data-id="'+esc(id)+'"':'');
const nav=view=>'data-act="nav" data-view="'+view+'"';
const time=v=>{const n=typeof v==='string'||typeof v==='number'?Date.parse(v):NaN;return Number.isFinite(n)?n:0;};
const date=v=>new Date(v).toLocaleString('uk-UA',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const classesOf=s=>Array.isArray(s.classes)?s.classes.filter(Boolean):[];
const active=s=>['active','paused'].includes(s.status)&&!s.moderated_at;
const status={active:'Триває',paused:'На паузі',closed:'Завершено',cancelled:'Скасовано'};
const modes={graded:'Оцінювання',diagnostic:'Діагностика',practice:'Тренування'};
export function teacherHomeData(tests=[],sessions=[],materials=null){
 const available=sessions.filter(s=>!s.deleted_at);
 const running=available.filter(active).sort((a,b)=>time(b.created_at)-time(a.created_at));
 const classes=new Set(available.filter(s=>s.status!=='cancelled').flatMap(classesOf));
 const events=[];
 function event(item){if(item.at)events.push(item);}
 for(const t of tests){const created=time(t.created_at),updated=time(t.updated_at);
  event({at:updated||created,kind:updated>created&&created?'edit':'tests',tone:'blue',label:updated>created&&created?'Оновлено тест':created?'Створено тест':'Збережено тест',detail:t.data?.title||'Без назви',id:t.id,act:'homeTest'});
 }
 for(const m of materials||[]){const created=time(m.created_at),updated=time(m.updated_at);
  event({at:updated||created,kind:updated>created&&created?'edit':'materials',tone:'violet',label:updated>created&&created?'Оновлено матеріал':created?'Додано навчальний матеріал':'Збережено матеріал',detail:m.title||'Без назви',id:m.id,act:'homeMaterial'});
 }
 for(const s of available){const ended=time(s.ended_at),created=time(s.created_at),finished=['closed','cancelled'].includes(s.status);
  event({at:finished?ended:created,kind:s.status==='closed'?'check':s.status==='cancelled'?'cancel':'live',tone:s.status==='cancelled'?'neutral':'mint',label:s.status==='closed'?'Завершено тестування':s.status==='cancelled'?'Скасовано сеанс':'Запущено тестування',detail:[s.title,classesOf(s).join(', ')].filter(Boolean).join(' · '),id:s.id,act:'homeSession'});
 }
 return {tests:tests.length,classes:classes.size,active:running.length,materials:materials===null?null:materials.length,running,events:events.sort((a,b)=>b.at-a.at).slice(0,6)};
}
export function renderTeacherHome({tests,sessions,materials}){
 const d=teacherHomeData(tests,sessions,materials);
 const tile=(k,tone,value,label,sub,attrs)=>'<button type="button" class="kd-home-stat" '+attrs+'>'+hex(k,tone)+'<span class="kd-home-stat-value kd-home-'+tone+'">'+(value===null?'—':value)+'</span><span class="kd-home-stat-label">'+label+'</span><small>'+sub+'</small></button>';
 const quick=(k,tone,label,sub,attrs)=>'<button type="button" class="kd-home-quick" '+attrs+'>'+hex(k,tone)+'<span><b>'+label+'</b><small>'+sub+'</small></span>'+svg('arrow')+'</button>';
 const live=d.running.slice(0,4).map(s=>'<button type="button" class="kd-home-live-row" '+action('homeSession',s.id)+'>'+hex('live','mint')+'<span class="kd-home-row-copy"><b>'+esc(s.title||'Без назви')+'</b><small>'+esc([modes[s.mode||'graded']||'Тестування',classesOf(s).join(', ')].filter(Boolean).join(' · '))+'</small></span><span class="kd-home-session-status '+(s.status==='paused'?'is-paused':'')+'">'+esc(status[s.status])+'</span>'+svg('arrow')+'</button>').join('');
 const events=d.events.map(e=>'<button type="button" class="kd-home-event" '+action(e.act,e.id)+'>'+hex(e.kind,e.tone)+'<span class="kd-home-row-copy"><b>'+esc(e.label)+'</b><small>'+esc(e.detail)+'</small></span><time datetime="'+new Date(e.at).toISOString()+'">'+esc(date(e.at))+'</time>'+svg('arrow')+'</button>').join('');
 return '<div class="kd-teacher-home"><header class="kd-home-welcome"><div><span class="eyebrow">ВАШ ОСВІТНІЙ ПРОСТІР</span><h1>Вітаємо у КіберДомі!</h1><p>Створюйте, навчайте, спостерігайте за прогресом.</p></div><img src="./assets/bee-wave.gif" alt="" decoding="async"><button type="button" class="kd-home-refresh" data-act="homeRefresh" title="Оновити панель" aria-label="Оновити панель">'+svg('refresh')+'</button></header><div class="kd-home-stats">'+tile('tests','blue',d.tests,'Мої тести','У власній бібліотеці',nav('tests'))+tile('classes','gold',d.classes,'Класи','У моїх сеансах',nav('live'))+tile('live','mint',d.active,'Активні сеанси','Тривають або на паузі',nav('live'))+tile('materials','violet',d.materials,'Мої матеріали',d.materials===null?'Не вдалося завантажити':'У власній бібліотеці',nav('materials'))+'</div><section class="kd-home-section"><h2>Швидкі дії</h2><div class="kd-home-quick-grid">'+quick('plus','blue','Створити тест','Новий тест у конструкторі',action('newTest'))+quick('live','mint','Запустити сеанс','Обрати готовий тест',action('homeLaunch'))+quick('file','violet','Додати матеріал','Створити навчальний матеріал',action('homeMaterialNew'))+quick('chart','gold','Журнал та звіти','Переглянути результати',nav('journal'))+'</div></section><div class="kd-home-columns"><section class="kd-home-panel"><div class="kd-home-panel-head"><h2>Активні сеанси <span class="kd-home-count">'+d.active+'</span></h2><button type="button" class="kd-home-link" '+nav('live')+'>Усі сеанси '+svg('arrow')+'</button></div>'+(live||'<div class="kd-home-empty">'+hex('live','mint')+'<p>Наразі немає активних сеансів.</p><button type="button" class="kd-home-link" data-act="homeLaunch">Запустити тестування '+svg('arrow')+'</button></div>')+'</section><section class="kd-home-panel"><div class="kd-home-panel-head"><h2>Остання активність</h2>'+hex('clock','blue')+'</div>'+(events||'<div class="kd-home-empty"><p>Тут з’являтимуться ваші тести, матеріали та сеанси.</p></div>')+'</section></div><p class="kd-home-note">Показники з власної бібліотеки та останніх до 200 сеансів. Класи — унікальні назви класів у нескасованих сеансах, не кількість учнів. Дані оновлюються при відкритті панелі або натисканні кнопки оновлення.</p></div>';
}
export function eligibleHomeTests(tests){return tests.filter(t=>t.id&&t.data&&!t.data.isDraft&&!t.moderation_blocked_at&&!t.deleted_at);}
export function homeLaunchMarkup(tests){
 const items=eligibleHomeTests(tests);
 return '<h2>Запустити сеанс</h2><p>Оберіть тест зі своєї бібліотеки. Далі налаштуйте режим та класи.</p><div class="kd-home-launch-list">'+items.map(t=>'<button type="button" class="kd-home-launch-choice" '+action('homeLaunchChoose',t.id)+'>'+hex('tests','blue')+'<span><b>'+esc(t.data.title||'Без назви')+'</b><small>'+esc(t.data.subject||'')+(t.practice_only?' · Лише тренування':'')+'</small></span>'+svg('arrow')+'</button>').join('')+(!items.length?'<p>Немає готових незаблокованих тестів.</p><button type="button" class="primary" data-act="homeCreateFromLaunch">Створити тест</button>':'')+'</div>';
}
