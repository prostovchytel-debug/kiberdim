import test from 'node:test';
import assert from 'node:assert/strict';
import {bookReaderMarkup,bookPreferencesMarkup,bookMarkup} from '../src/kd-book.js';
import {readFileSync} from 'node:fs';
test('reader preferences are compact controls and all reading tools are below paper',()=>{
 const h=bookReaderMarkup(),top=bookPreferencesMarkup(),bottom=h.slice(h.indexOf('class="kd-book-bottom"'));
 const host=bookMarkup({id:'test',title:'PDF'},{url:'https://example.org/book.pdf'},null);
 const header=host.slice(host.indexOf('class="kd-book-header"'),host.indexOf('class="kd-book-status"'));
 assert.ok(header.includes(top));assert.match(top,/class="kd-book-tools" hidden/);
 assert.doesNotMatch(h,/data-book-mode|data-book-action="cover"|data-book-action="theme"/);
 assert.match(top,/data-book-mode/);assert.match(top,/data-book-action="cover" aria-pressed="false"/);assert.match(top,/data-book-action="theme"/);
 assert.doesNotMatch(top,/type="checkbox"|data-book-theme|data-book-action="(?:thumbs|search|bookmark|fullscreen)"/);
 for(const action of ['prev','next','thumbs','search','bookmark','fullscreen','minus','fit','plus'])assert.ok(bottom.includes('data-book-action="'+action+'"'));
});
test('compact toolbar overrides full width fields and fullscreen preserves available reading space',()=>{
 const css=readFileSync(new URL('../src/kd-book.css',import.meta.url),'utf8');
 assert.match(css,/select\[data-book-mode\]\{width:auto/);assert.match(css,/\.kd-book \.kd-book-stage\.is-zoomed\{overflow:auto\}/);assert.match(css,/flex:1 1 0;min-height:0;height:auto/);
});

test('thumbnail strip cannot determine width of the book grid or move the document',()=>{
 const css=readFileSync(new URL('../src/kd-book.css',import.meta.url),'utf8');
 const js=readFileSync(new URL('../src/kd-book.js',import.meta.url),'utf8');
 assert.match(css,/\.kd-book\{width:100%;box-sizing:border-box;grid-template-columns:minmax\(0,1fr\)\}/);
 assert.match(css,/\.kd-book \.kd-book-panel\{contain:inline-size;overflow:hidden\}/);
 assert.match(css,/\.kd-book \.kd-book-thumbs\{[^}]*overflow-x:auto;overflow-y:hidden;flex-wrap:nowrap/);
 assert.match(css,/\.kd-book \.kd-book-paper\{margin:auto;flex:0 0 auto\}/);
 assert.match(js,/list\.scrollLeft\+=/);
 assert.doesNotMatch(js,/\.scrollIntoView\(/);
});

test('header owns reading preferences and returns them on reader setup only',()=>{
 const js=readFileSync(new URL('../src/kd-book.js',import.meta.url),'utf8');
 const css=readFileSync(new URL('../src/kd-book.css',import.meta.url),'utf8');
 assert.match(js,/function release\(\)\{preferences.hidden=true/);
 assert.match(js,/preferences.querySelector\('\[data-book-mode\]'\).value=mode;paintPreferences\(\);preferences.hidden=false/);
 assert.match(js,/host.addEventListener\('change',e=>\{if\(e.target.matches\('\[data-book-mode\]'\)\)/);
 assert.match(css,/grid-template-columns:auto minmax\(0,1fr\) auto/);
 assert.match(css,/@container\(max-width:759px\)/);
 assert.match(css,/calc\(76vh \+ 40px\)/);
});

test('redundant caption is outside the footer and visually hidden; render errors remain visible',()=>{
 const h=bookReaderMarkup(),css=readFileSync(new URL('../src/kd-book.css',import.meta.url),'utf8'),js=readFileSync(new URL('../src/kd-book.js',import.meta.url),'utf8');
 assert.match(h,/<\/div><\/div><div class="kd-book-caption" role="status" aria-live="polite"><\/div><div class="kd-book-render-error" role="alert" hidden>/);
 assert.match(css,/\.kd-book \.kd-book-caption\{position:absolute;[^}]*clip-path:inset\(50%\)/);
 assert.match(js,/renderError.hidden=true;renderError.textContent=''/);
 assert.match(js,/renderError.hidden=false/);
});
