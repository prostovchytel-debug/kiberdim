import test from 'node:test';
import assert from 'node:assert/strict';
import {bankCard,testCardStats,bankViewSwitch,bankPreviewMarkup} from '../src/test-cards.js';
const row={id:'t1',data:{title:'<Python>',subject:'Інформатика',topic:'Код',grades:[11,8,9,9],questions:[{section:'a',text:'<script>',correct:'secret',options:[{text:'one'}]}],sections:[{id:'a',name:'Розділ'}],diagnostics:{skills:[{id:'s'}]}}};
test('counts and natural grade order',()=>assert.deepEqual(testCardStats(row.data),{questions:1,sections:1,skills:1,grades:['8','9','11']}));
test('card retains actions and safely escapes title',()=>{const html=bankCard(row);for(const a of ['editTest','launch','trashTest','bankPreview','bankHistory'])assert.ok(html.includes('data-act="'+a+'"'));assert.ok(html.includes('&lt;Python&gt;'));assert.ok(!html.includes('<Python>'));});
test('draft and blocked tests cannot launch from card; practice status remains',()=>{assert.ok(!bankCard({...row,data:{...row.data,isDraft:true}}).includes('data-act="launch"'));assert.ok(!bankCard({...row,moderation_blocked_at:'now'}).includes('data-act="launch"'));assert.ok(bankCard({...row,practice_only:true}).includes('Лише тренування'));});
test('preview escapes content and omits keys; switch records selected mode',()=>{const html=bankPreviewMarkup(row);assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('secret'));assert.match(bankViewSwitch('list'),/data-mode="list" aria-pressed="true"/);});
