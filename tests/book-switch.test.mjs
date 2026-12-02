import test from 'node:test';
import assert from 'node:assert/strict';
import {bookSwitchLabel,bookMarkup} from '../src/kd-book.js';
import {readFileSync} from 'node:fs';
test('switch labels identify both directions',()=>{
 assert.equal(bookSwitchLabel(false),'Звичайний переглядач');
 assert.equal(bookSwitchLabel(true),'Повернутися до KD Book');
 assert.match(bookMarkup({id:'a',title:'PDF'},{url:'https://example.org/a.pdf'},null),/data-book-action="original"/);
});
test('return removes fallback iframe and starts a new guarded loading cycle',()=>{
 const s=readFileSync(new URL('../src/kd-book.js',import.meta.url),'utf8');
 assert.match(s,/if\(a==='return-book'\)\{returnBook\(\);return;\}/);
 assert.match(s,/view='book';fallback.hidden=true;fallback.replaceChildren\(\);paintSwitch\(\)/);
 assert.match(s,/loadGeneration\+\+;started=false;readerController\?\.abort\(\)/);
 assert.match(s,/generation===loadGeneration/);
 assert.match(s,/const p=await loaded.getPage\(n\);if\(!current\(\)\)return/);
 assert.match(s,/const readerSignal=readerController.signal/);
 assert.doesNotMatch(s,/location\.reload\(/);
});

test('standard viewer places layout options in header, not inside the document',()=>{
 const h=bookMarkup({id:'a',title:'PDF'},{url:'https://example.org/a.pdf'},null);
 const header=h.slice(h.indexOf('class="kd-book-header"'),h.indexOf('class="kd-book-status"'));
 assert.match(header,/class="kd-book-fallback-tools"[^>]*hidden/);
 for(const layout of ['portrait','landscape','wide'])assert.ok(header.includes('data-book-action="fallback-'+layout+'"'));
 const s=readFileSync(new URL('../src/kd-book.js',import.meta.url),'utf8');
 assert.match(s,/function showOriginal\(reason=''\)/);
 assert.match(s,/fallbackTools.hidden=!host.dataset.bookFallback;paintFallbackLayout\(\);msg\(reason\)/);
 assert.match(s,/fallbackTools.hidden=true;host.dataset.viewer='book'/);
 assert.doesNotMatch(s,/fallback\.append\(tools\)/);
 assert.match(s,/fallbackLayout=layout;paintFallbackLayout\(\)/);
 const css=readFileSync(new URL('../src/kd-book.css',import.meta.url),'utf8');
 assert.match(css,/\.kd-book \.kd-book-original iframe\{[^}]*height:var\(--fallback-height\)/);
 assert.match(css,/\.kd-book \.kd-book-header>\.kd-book-fallback-tools\{grid-column:2;grid-row:1/);
});

test('external viewer offers full screen and explicit reopen for resetting zoom',()=>{
 const h=bookMarkup({id:'a',title:'PDF'},{url:'https://example.org/a.pdf'},null);
 assert.match(h,/data-book-action="fallback-fullscreen"/);
 assert.match(h,/data-book-action="fallback-reset"/);
 const s=readFileSync(new URL('../src/kd-book.js',import.meta.url),'utf8');
 assert.match(s,/function toggleFallbackFullscreen/);
 assert.match(s,/function resetFallback/);
 assert.match(s,/frame\.src=frame\.src/);
 assert.match(s,/Поточна сторінка звичайного переглядача може не зберегтися/);
 const css=readFileSync(new URL('../src/kd-book.css',import.meta.url),'utf8');
 assert.match(css,/\.kd-book:fullscreen\[data-viewer=original\]>\.kd-book-original iframe/);
 assert.match(css,/\.kd-book \.kd-book-original\[data-layout=wide\] iframe\{width:100%\}/);
});

test('fallback portrait and landscape use height-based proportions without forced minimum widths',()=>{
 const css=readFileSync(new URL('../src/kd-book.css',import.meta.url),'utf8');
 assert.match(css,/\.kd-book \.kd-book-original\[data-layout=portrait\] iframe\{width:min\(100%,calc\(\(var\(--fallback-height\) - 48px\) \* \.7071 \+ 32px\)\)\}/);
 assert.match(css,/\.kd-book \.kd-book-original\[data-layout=landscape\] iframe\{width:min\(100%,calc\(\(var\(--fallback-height\) - 48px\) \* 1\.4142 \+ 32px\)\)\}/);
 assert.doesNotMatch(css,/min\(820px,100%\)|65%\)\)|80%\)\)/);
 assert.doesNotMatch(css,/\.kd-book \.kd-book-original\[data-layout\] iframe\{width:100%\}/);
});
