import test from 'node:test';
import assert from 'node:assert/strict';
import {teacherHomeData,renderTeacherHome,eligibleHomeTests,homeLaunchMarkup} from '../src/teacher-home.js';
const d='2026-11-01T10:00:00Z',e='2026-11-02T10:00:00Z';
const tests=[{id:'t',created_at:d,updated_at:e,data:{title:'<Test>'}},{id:'draft',data:{isDraft:true}},{id:'blocked',moderation_blocked_at:d,data:{}}];
const sessions=[{id:'a',classes:['9-А','9-Б'],status:'active',created_at:d},{id:'b',classes:['9-А'],status:'paused',created_at:d},{id:'c',classes:['11-А'],status:'cancelled',created_at:d,ended_at:e},{id:'d',classes:['10-А'],status:'closed',created_at:d,ended_at:e},{id:'x',status:'active',moderated_at:e,classes:[],created_at:d}];
test('counts active and distinct classes without cancelled sessions',()=>{const v=teacherHomeData(tests,sessions,null);assert.equal(v.tests,3);assert.equal(v.classes,3);assert.equal(v.active,2);assert.equal(v.materials,null);assert.ok(v.events.some(x=>x.label==='Завершено тестування'));});
test('material count and actual timestamp only',()=>{const v=teacherHomeData([],[],[{id:'m',title:'M',created_at:d}]);assert.equal(v.materials,1);assert.equal(v.events[0].label,'Додано навчальний матеріал');assert.equal(teacherHomeData([],[],[]).materials,0);});
test('escaped output and permitted launch choices',()=>{const html=renderTeacherHome({tests,sessions,materials:null});assert.ok(html.includes('&lt;Test&gt;'));assert.ok(!html.includes('<Test>'));assert.ok(html.includes('Не вдалося завантажити'));assert.deepEqual(eligibleHomeTests(tests).map(t=>t.id),['t']);assert.ok(!homeLaunchMarkup(tests).includes('data-id="blocked"'));});
