import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ICONS,COLORS,autoIcon,appearance,honey,validThumbnail,appearanceEditor} from '../src/simulator-appearance.js';
test('specific titles override broad topic labels',()=>{
 const topic='Комп’ютерні пристрої для здійснення дій із інформацією';
 for(const [title,key] of [['Лабіринт Чемпіонів','route'],['Медіамайстерня','media'],['Тренажер мишки','mouse'],['Клавіатурні пригоди','keyboard'],['Еко-Патруль','recycle'],['Врятуй цифровий вулик','shield'],['КЕП — Лабораторія цифрової довіри','signature'],['Перетворення десяткових та двійкових чисел','binary'],['OCR-детектив','scan']]){
  assert.equal(autoIcon({title,topic}),key);
 }
});
test('manual choices override auto, unknown values fall back',()=>{
 assert.deepEqual(appearance({title:'HTML',icon:'eye',icon_color:'green'}),{icon:'eye',color:'green'});
 assert.deepEqual(appearance({title:'HTML',icon:'__proto__',icon_color:'bad'}),{icon:'code',color:'orange'});
 assert.equal(Object.keys(ICONS).length,32);
 assert.equal(Object.keys(COLORS).length,9);
 assert.equal((appearanceEditor({}).match(/name="icon"/g)||[]).length,33);
});
test('custom images only use bounded raster data URLs',()=>{
 assert.equal(validThumbnail('data:image/svg+xml;base64,AAAA'),false);
 assert.equal(validThumbnail('data:image/webp;base64,AAAA'),true);
 assert.equal(validThumbnail('data:image/png;base64,'+'A'.repeat(120001)),false);
 assert.match(honey({thumbnail:'data:image/webp;base64,AAAA'}),/sim-honey-photo/);
 assert.doesNotMatch(honey({thumbnail:'javascript:alert(1)'}),/javascript:/);
});
