import test from 'node:test';import assert from 'node:assert/strict';import {slideFit,slideNumber,hitStroke,elapsedLabel,slideReadingMode,slideReadingFit,slideStageBudget} from '../src/slides-model.js';import {slidesMarkup,slidesSource,slidesControls} from '../src/kd-slides.js';import {blockHTML,playerSource} from '../src/material-players.js';
test('slide geometry respects aspect ratio and both axes',()=>{for(const [w,h] of [[1600,900],[400,300],[900,1600]]){const r=slideFit(w,h,900,500);assert.ok(r.width<=900.001&&r.height<=500.001);assert.ok(Math.abs(r.width/r.height-w/h)<.0001);}assert.equal(slideNumber(55,10),10);assert.equal(slideNumber(-1,10),1);});
test('annotation hit testing and timer',()=>{const stroke={points:[{x:.1,y:.1},{x:.9,y:.9}]};assert.ok(hitStroke(stroke,{x:.5,y:.5}));assert.ok(!hitStroke(stroke,{x:.1,y:.9}));assert.equal(elapsedLabel(3661000),'01:01:01');});
test('PDF presentation uses KD Slides; original embed is retained',()=>{const b={type:'presentation',id:'a',url:'https://example.org/slides.pdf',title:'<Test>'};const h=blockHTML(b);assert.match(h,/class="kd-slides"/);assert.match(h,/data-slides-url="https:\/\/example.org\/slides.pdf"/);assert.match(h,/data-slides-fallback="https:\/\/example.org\/slides.pdf"/);assert.ok(!h.includes('<Test>'));assert.equal(playerSource(b.url,b.type).url,b.url);const native='https://docs.google.com/presentation/d/native123/edit';assert.equal(slidesSource(native,null,null),'https://docs.google.com/presentation/d/native123/export/pdf');assert.equal(slidesSource('https://evil.org/?html=1',null,null),'');assert.match(blockHTML({...b,url:native}),/data-slides-fallback="https:\/\/docs.google.com\/presentation\/d\/native123\/preview"/);});
test('native controls have accessible names and no external iframe in initial markup',()=>{const h=slidesControls();for(const a of ['prev','next','thumbs','pen','marker','laser','focus','erase','undo','clear','black','fit','timer'])assert.ok(h.includes('data-slides-action="'+a+'"'));assert.match(h,/aria-label="Номер слайда"/);assert.doesNotMatch(slidesMarkup({id:'a',url:'https://example.org/a.pdf'},null,null),/<iframe/);});

test('compact mobile controls retain all desktop tools behind a named disclosure',()=>{
 const h=slidesControls();assert.match(h,/data-slides-action="tools" aria-expanded="false" aria-label="Інструменти та масштаб"/);assert.match(h,/class="kd-slides-quick"[^]*data-slides-action="thumbs"[^]*data-slides-action="tools"[^]*class="kd-slides-tools"/);
});
test('mobile stage follows actual slide ratio and fullscreen bypasses the inline cap',async()=>{
 const {readFileSync}=await import('node:fs');const css=readFileSync(new URL('../src/kd-slides.css',import.meta.url),'utf8'),js=readFileSync(new URL('../src/kd-slides.js',import.meta.url),'utf8');
 assert.match(css,/aspect-ratio:var\(--kd-slides-page-ratio,var\(--kd-slides-ratio,16\/9\)\)/);
 assert.match(js,/stage.style.setProperty\('--kd-slides-page-ratio',v.width\+' \/ '\+v.height\)/);
 assert.match(css,/\.kd-slides:not\(\[data-tools-open=true\]\) \.kd-slides-tools/);
 assert.match(css,/max-height:none;min-height:0;aspect-ratio:auto;flex:1 1 0/);
 assert.match(js,/setAttribute\('aria-expanded',String\(toolsOpen\)\)/);
});

test('portrait reading is larger than width fit and auto landscape/fullscreen fits',()=>{
 const w=320,h=270,fit=slideReadingFit(1600,900,w,h,'fit'),width=slideReadingFit(1600,900,w,h,'width'),read=slideReadingFit(1600,900,w,h,'read');
 assert.ok(Math.abs(fit.width-320)<.001);assert.equal(width.width,320);assert.equal(read.width,480);assert.equal(read.height,270);
 assert.equal(slideReadingMode('auto',true,false),'read');assert.equal(slideReadingMode('auto',true,true),'fit');assert.equal(slideReadingMode('auto',false,false),'fit');assert.equal(slideReadingMode('auto',false,false,false),'fit');assert.equal(slideReadingMode('width',true,true),'width');
 const vertical=slideReadingFit(900,1600,w,200,'width');assert.equal(vertical.width,320);assert.ok(vertical.height>200);
});
test('mobile fit control is directly accessible and panning is not treated as page swipe',async()=>{
 const h=slidesControls();assert.match(h,/data-slides-action="reading-mode"/);assert.match(h,/kd-slides-rotate-hint/);
 const {readFileSync}=await import('node:fs');const js=readFileSync(new URL('../src/kd-slides.js',import.meta.url),'utf8'),css=readFileSync(new URL('../src/kd-slides.css',import.meta.url),'utf8');
 assert.match(js,/stage.dataset.canPan!=='true'/);assert.match(js,/stage.scrollLeft=0;stage.scrollTop=0/);
 assert.match(css,/\.kd-slides \.kd-slides-stage\.is-zoomed\{overflow:auto/);assert.match(css,/touch-action:pan-x pan-y pinch-zoom/);
});

test('landscape inline fits both axes and keeps explicit width mode available',async()=>{
 const h=slidesControls(),foot=h.slice(h.indexOf('class="kd-slides-foot"'));
 assert.ok(foot.includes('data-slides-action="reading-mode"'));assert.doesNotMatch(h,/class="kd-slides-mobile-reading"/);
 assert.equal(slideReadingMode('auto',false,false,true),'fit');assert.equal(slideReadingMode('auto',false,true,true),'fit');
 const r=slideReadingFit(1600,900,740,170,'width');assert.equal(r.width,740);assert.ok(r.height>170);
 const {readFileSync}=await import('node:fs');const css=readFileSync(new URL('../src/kd-slides.css',import.meta.url),'utf8');
 assert.match(css,/max-height:var\(--kd-slide-height-budget,calc\(100svh - 88px\)\)/);
 assert.match(css,/\.kd-slides \.kd-slides-quick \[data-slides-action=reading-mode\]\{display:inline-flex/);
});

test('short landscape budget includes controls and wide fullscreen has an exit rail',async()=>{
 const h=slidesControls();assert.match(h,/data-slides-action="fullscreen-exit"/);
 for(const [w,height,chrome] of [[850,320,78],[760,360,80],[1024,400,86]]){
  const budget=slideStageBudget(height,chrome);
  const r=slideReadingFit(1600,900,w-6,budget-6,'fit');
  assert.ok(r.height+chrome+8<=height);assert.ok(r.width<=w);
  assert.ok(Math.abs(r.width/r.height-16/9)<1e-8);
 }
 const {readFileSync}=await import('node:fs');const js=readFileSync(new URL('../src/kd-slides.js',import.meta.url),'utf8'),css=readFileSync(new URL('../src/kd-slides.css',import.meta.url),'utf8');
 assert.match(js,/slideStageBudget\(height,chrome\)/);assert.match(js,/resize.observe\(\$\('\.kd-slides-foot'\)\)/);assert.match(css,/grid-template-columns:minmax\(0,1fr\) 104px/);
 assert.match(js,/a==='fullscreen'\|\|a==='fullscreen-exit'/);
});

test('slides use one shared color picker instead of fixed swatches',async()=>{const h=slidesControls();assert.match(h,/data-slides-action="palette"/);assert.doesNotMatch(h,/data-slides-color=/);const {readFileSync}=await import('node:fs');const js=readFileSync(new URL('../src/kd-slides.js',import.meta.url),'utf8');assert.match(js,/openNoteColors\(\{title:kind/);assert.match(js,/mount:host/);assert.match(js,/inkColors\[tool\]/);assert.match(js,/paletteDialog\?\.open/);});
