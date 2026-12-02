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
