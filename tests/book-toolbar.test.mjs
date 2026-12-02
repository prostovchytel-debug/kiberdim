import test from 'node:test';
import assert from 'node:assert/strict';
import {bookReaderMarkup} from '../src/kd-book.js';
import {readFileSync} from 'node:fs';
test('reader preferences are compact controls and all reading tools are below paper',()=>{
 const h=bookReaderMarkup(),top=h.slice(0,h.indexOf('class="kd-book-stage"')),bottom=h.slice(h.indexOf('class="kd-book-bottom"'));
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
