import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matchesSimulator,facetOptions,reconcileFacets} from '../src/simulator-filters.js';
const rows=[
 {title:'Клавіатура',classes:['2'],subjects:['Інформатика'],topic:'Пристрої'},
 {title:'Код',classes:['8','11'],subjects:['Інформатика'],topic:'Програмування'},
 {title:'Геометрія',classes:['8'],subjects:['Математика'],topic:'Фігури'},
 {title:'Лічба',classes:['2'],subjects:['Математика'],topic:'Числа'},
 {title:'Спільна вправа',classes:['8'],subjects:['Інформатика','Математика'],topic:'Моделі'},
 {title:'Без теми',classes:['11'],subjects:['Інформатика'],topic:''}
];
const options=(f,k)=>facetOptions(rows,f,k).map(x=>x.value);
test('subject, class and topic constrain each other in any order',()=>{
 assert.deepEqual(options({subject:'Інформатика'},'className'),['2','8','11']);
 assert.deepEqual(options({subject:'Математика'},'className'),['2','8']);
 assert.deepEqual(options({className:'11'},'subject'),['Інформатика']);
 assert.deepEqual(options({subject:'Інформатика',className:'8'},'topic'),['Моделі','Програмування']);
 assert.deepEqual(options({topic:'Фігури'},'subject'),['Математика']);
 assert.deepEqual(options({topic:'Фігури'},'className'),['8']);
 assert.deepEqual(options({subject:'Інформатика',className:'8'},'subject'),['Інформатика','Математика']);
});
test('counts, multi-subject records, search, no results and numeric ordering',()=>{
 assert.deepEqual(facetOptions(rows,{className:'8'},'subject'),[{value:'Інформатика',count:2},{value:'Математика',count:2}]);
 assert.deepEqual(options({q:'КОД'},'className'),['8','11']);
 assert.deepEqual(facetOptions(rows,{q:'неіснуючий',className:'8'},'className'),[{value:'8',count:0}]);
 assert.deepEqual(options({q:'неіснуючий'},'topic'),[]);
 assert.equal(rows.filter(r=>matchesSimulator(r,{subject:'Інформатика',className:'8',topic:'Моделі'})).length,1);
 assert.equal(rows.filter(r=>matchesSimulator(r,{})).length,6);
});
test('metadata updates clear only incompatible selections, not search',()=>{
 assert.deepEqual(reconcileFacets(rows,{subject:'Інформатика',className:'8',topic:'Фігури',q:'невідомо'}),{subject:'Інформатика',className:'8',topic:'',q:'невідомо'});
 assert.deepEqual(reconcileFacets([],{subject:'Інформатика',className:'8',topic:'Фігури',q:''}),{subject:'',className:'',topic:'',q:''});
});
