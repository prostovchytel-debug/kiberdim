import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hiveItems,hiveAside,hiveToggle,hiveColors} from '../src/hive-navigation.js';
const icon=v=>'<svg data-icon="'+v+'"></svg>';
test('each supplied route retains its action and gets a distinct colored hexagon',()=>{
 const routes=[['home','Простір учителя'],['tests','Мої тести'],['live','Тестування наживо'],['journal','Журнал та звіти'],['users','Користувачі'],['catalog','Класи та предмети'],['materials','Навчальні матеріали'],['simulators','Симулятори'],['settings','Налаштування']];
 const html=hiveItems(routes,'tests',icon);
 assert.equal((html.match(/data-act="nav"/g)||[]).length,9);
 assert.equal(new Set(routes.map(([v])=>hiveColors[v])).size,9);
 assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
 assert.match(html,/hive-violet selected[^>]*data-view="tests"/);
 assert.match(html,/data-icon="materials"/);
});
test('student and teacher menus never gain extra admin routes',()=>{
 const html=hiveItems([['home','Мій простір'],['chart','Карта досягнень']],'home',icon);
 assert.doesNotMatch(html,/data-view="(?:users|catalog|tests)"/);
 assert.match(html,/data-view="chart"/);
});
test('builder selects tests and navigation labels are escaped',()=>{
 const html=hiveItems([['tests','<Тести & "назва">']],'builder',icon);
 assert.match(html,/aria-current="page"/);
 assert.match(html,/&lt;Тести &amp; &quot;назва&quot;&gt;/);
});
test('bee trigger and drawer expose accessible controls',()=>{
 assert.match(hiveToggle(),/bee-brand-full\.png/);
 assert.match(hiveToggle('hive-mobile-toggle'),/bee-brand-full\.png/);
 assert.doesNotMatch(hiveToggle(),/bee-brand-compact\.png/);
 assert.match(hiveToggle(),/aria-controls="hive-navigation"/);
 const html=hiveAside([['home','Home']],'home',icon,true);
 assert.match(html,/id="hive-navigation"/);
 assert.match(html,/data-hive-close/);
 assert.match(html,/hive-backdrop/);
 assert.match(html,/ТВІЙ МАРШРУТ/);
 assert.equal((html.match(/bee-brand-full\.png/g)||[]).length,1);
 assert.doesNotMatch(html,/class="brand"|bee-brand-compact\.png/);
 assert.equal((html.match(/data-hive-toggle/g)||[]).length,1);
 assert.match(hiveAside([['home','Home']],'home',icon,false),/РОБОЧИЙ ПРОСТІР/);
});
