import test from 'node:test';
import assert from 'node:assert/strict';
import {countFacet,optionMarkup,normalFilterText} from '../src/filter-panel.js';
import {readFileSync} from 'node:fs';
test('counts distinct values per row, natural order, preserves selected zero',()=>{
 assert.deepEqual(countFacet([{v:[11,2,2]},{v:[2,1]}],r=>r.v,'3'),[{value:'1',count:1},{value:'2',count:2},{value:'3',count:0},{value:'11',count:1}]);
});
test('option labels are escaped; counts and selected values are visible',()=>{
 const html=optionMarkup([{value:'<x>',count:3}],'<x>','Усі',v=>v);
 assert.match(html,/&lt;x&gt; \(3\)/);assert.match(html,/selected/);assert.ok(!html.includes('<x>'));assert.equal(normalFilterText('  ПИТОН '),'питон');
});
test('shared panel is connected only to explicit filter groups',()=>{
 for(const [file,key] of [['materials.js','materials'],['simulators.js','simulators'],['app.js','tests'],['journal-view.js','journal'],['diagnostics-view.js','reports']]){
  assert.ok(readFileSync(new URL('../src/'+file,import.meta.url),'utf8').includes('data-kd-filter-panel="'+key+'"'));
 }
});
