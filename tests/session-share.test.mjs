import test from 'node:test';
import assert from 'node:assert/strict';
import {inviteLink,inviteQR} from '../src/session-share.js';
import {renderDiagnosticReport} from '../src/diagnostics-view.js';
test('invite keeps deployment path and leading zeros, removes unrelated query and hash',()=>{
 assert.equal(inviteLink('https://example.com/kiberdim/?view=reports#old','012345'),'https://example.com/kiberdim/?pin=012345');
 assert.throws(()=>inviteLink('https://example.com/','<bad>'));
});
test('QR encodes the same invite and reserves a four-module quiet zone',()=>{
 const url=inviteLink('https://example.com/kiberdim/','123456');let encoded,options;
 const html=inviteQR(url,()=>({addData:x=>encoded=x,make(){},createSvgTag:x=>{options=x;return '<svg></svg>'}}));
 assert.equal(encoded,url);assert.ok(options.margin>=4*options.cellSize);assert.match(html,/<svg>/);
 assert.match(inviteQR(url,null),/недоступний/);
});
test('tablet displays the actual mark or level and keeps student identity',()=>{
 for(const [scale,result,value] of [['points',{mark:12},'12'],['level',{level:'Д'},'Д']]){
 const html=renderDiagnosticReport({...result,score:5,total:10,percent:50,name:'Учень',className:'9-А'},'Тест',scale);
 assert.match(html,/bee-grade-tablet.png/);assert.ok(html.includes('<strong>'+value+'</strong>'));assert.match(html,/9-А/);assert.ok(!html.includes('class="grade-badge"'));
 }
});

test('tablet colors follow mark boundaries and level scale without coloring absent grades',()=>{
 for(const [mark,level] of [[1,0],[3,0],[4,1],[6,1],[7,2],[9,2],[10,3],[12,3],[null,-1]]){
 assert.ok(renderDiagnosticReport({mark,level:'В'}).includes('bee-grade-level-'+level+'"'));
 }
 for(const [level,index] of [['П',0],['С',1],['Д',2],['В',3]]){
 assert.ok(renderDiagnosticReport({level},'','level').includes('bee-grade-level-'+index+'"'));
 }
});
