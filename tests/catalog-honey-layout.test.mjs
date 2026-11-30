import {test} from 'node:test';
import assert from 'node:assert/strict';
import {classHoneyPositions} from '../src/catalog-honey-layout.js';
test('class cells have uniform point-up hex dimensions, alternating rows and a common origin',()=>{
 const {positions,height}=classHoneyPositions(23,950);
 assert.equal(positions.length,23);
 const rows=new Map();for(const p of positions){if(!rows.has(p.top))rows.set(p.top,[]);rows.get(p.top).push(p);}
 const r=[...rows.values()];assert.equal(r[0].length,10);assert.equal(r[1].length,9);assert.equal(r[2].length,4);
 assert.ok(Math.abs(r[1][0].left-r[0][0].left-(r[0][0].width+8)/2)<.001);
 assert.equal(r[2][0].left,r[0][0].left);
 assert.ok(Math.abs(positions[0].height/positions[0].width-2/Math.sqrt(3))<.001);
 assert.equal(height,positions.at(-1).top+positions.at(-1).height);
});
test('all cells fit narrow and wide containers without shifting every other cell vertically',()=>{
 for(const width of [75,180,230,280,320,375,520,768,1100]){
  const {positions,height}=classHoneyPositions(23,width);
  assert.equal(positions.length,23);assert.ok(positions.every(p=>p.left>=-.0001&&p.left+p.width<=width+.0001&&p.top+p.height<=height+.0001));
  for(let i=1;i<positions.length;i++)assert.ok(positions[i].top>=positions[i-1].top);
 }
 assert.deepEqual(classHoneyPositions(0,320),{positions:[],height:0});
 assert.deepEqual(classHoneyPositions(23,0),{positions:[],height:0});
});
