import test from 'node:test';import assert from 'node:assert/strict';import {bookSpreads,bookFit,bookSpreadIndex,bookDouble} from '../src/book-model.js';
const p={width:210,height:297},l={width:297,height:210},s={width:210,height:210};
test('mixed orientation preserves all pages and leaves odd portraits alone',()=>assert.deepEqual(bookSpreads([p,p,p,l,l,p,p,p,l]),[[1,2],[3],[4],[5],[6,7],[8],[9]]));
test('cover, square, single and landscape handling',()=>{assert.deepEqual(bookSpreads([p,p,p,s,p,l],{cover:true}),[[1],[2,3],[4],[5],[6]]);assert.deepEqual(bookSpreads([p,p,l],{double:false}),[[1],[2],[3]]);assert.equal(bookSpreadIndex([[1,2],[3]],2),0);});
test('fit honors both axes and keeps aspect ratios',()=>{assert.ok(bookFit([p,p],800,500)*297<=500.0001);assert.ok(bookFit([p,p],400,1000)*420+4<=400.0001);assert.equal(bookFit([p],0,500),0);assert.equal(bookDouble(390,700),false);assert.equal(bookDouble(900,500),true);});
