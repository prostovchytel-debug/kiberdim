import test from 'node:test';import assert from 'node:assert/strict';
import {BLOCKS,blankMaterial} from '../src/material-model.js';import {languages} from '../src/kd-code-model.js';import {blockGroups,blockPaletteHTML} from '../src/material-block-palette.js';import {materialEditor} from '../src/material-editor.js';
test('block library lists every existing block exactly once and offers every typed code shortcut',()=>{
 const all=blockGroups.flatMap(g=>g.items),plain=all.filter(x=>!x[4]).map(x=>x[0]);assert.deepEqual(plain.sort(),Object.keys(BLOCKS).sort());assert.deepEqual(all.filter(x=>x[4]).map(x=>x[4]).sort(),Object.keys(languages).filter(x=>x!=='plain').sort());
 const html=blockPaletteHTML();assert.equal((html.match(/data-act="mat-add"/g)||[]).length,24);assert.equal((html.match(/class="kd-block-glyph"/g)||[]).length,24);assert.match(html,/data-type="code" data-code-language="algorithm"/);assert.match(html,/type="button"/);
});
test('material editor renders the new library instead of duplicate legacy menu',()=>{const user={role:'teacher',subjects:['Інформатика'],name:'Учитель'};const html=materialEditor(blankMaterial(user),[],[],user);assert.equal((html.match(/data-act="mat-add"/g)||[]).length,24);assert.match(html,/kd-block-library/);assert.doesNotMatch(html,/kd-code-palette/);});
