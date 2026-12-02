import test from 'node:test';import assert from 'node:assert/strict';
import {readerLayout,readerIndex,readerWindow,readerAnchor,readerAnchorTop} from '../src/reader-model.js';
import {bookPreferencesMarkup} from '../src/kd-book.js';
const p={width:210,height:297},l={width:297,height:210};
test('continuous layout keeps every page in order and allows real horizontal overflow',()=>{const pages=Array.from({length:300},(_,i)=>i%3? p:l),a=readerLayout(pages,900,650,'page'),b=readerLayout(pages,900,650,'width',2);assert.equal(a.rows.length,300);assert.ok(a.rows.every(x=>x.width<=900.001&&x.height<=650.001));assert.equal(b.width,1800);assert.ok(b.rows[299].top>b.rows[298].top);assert.ok(b.height>b.rows[299].top);});
test('bounded rendering and page lookup across long files',()=>{const a=readerLayout(Array(1000).fill(p),900,650);assert.equal(readerIndex(a.rows,a.rows[500].top+10),500);const win=readerWindow(a.rows,a.rows[500].top,650);assert.ok(win.includes(500));assert.ok(win.length<=6);assert.ok(readerWindow(a.rows,0,100000).length<=6);});
test('zoom keeps the same reading anchor',()=>{const a=readerLayout([p,l,p],900,650),b=readerLayout([p,l,p],900,650,'width',2),anchor=readerAnchor(a.rows,710,650);const top=readerAnchorTop(b.rows,anchor,650);assert.equal(readerAnchor(b.rows,top,650).index,anchor.index);assert.ok(Math.abs(readerAnchor(b.rows,top,650).fraction-anchor.fraction)<.001);});
test('reader mode replaces limited three-page stream',()=>{assert.match(bookPreferencesMarkup(),/KD Reader · стрічка/);assert.doesNotMatch(bookPreferencesMarkup(),/3 сторінки/);});

test('mixed-size pages keep independent proportions and fit width uses all available room',()=>{
 const a=readerLayout([p,l],600,400,'width');
 assert.equal(a.rows[0].width,600);assert.equal(a.rows[1].width,600);
 assert.ok(a.rows[0].height>a.rows[1].height);
});
