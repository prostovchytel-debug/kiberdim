import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const js=readFileSync(new URL('../src/materials.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/materials.css',import.meta.url),'utf8');
test('both viewer action menus share an exclusive native details group',()=>{
 assert.equal((js.match(/<details class="mat-action-menu" name="mat-view-actions">/g)||[]).length,2);
 assert.match(js,/el\.closest\('\.mat-action-menu'\)\?\.removeAttribute\('open'\)/);
});
test('narrow viewer expands menus in flow and removes minimum width',()=>{
 const mobile=css.slice(css.lastIndexOf('@media(max-width:1150px)'));
 assert.match(mobile,/\.mat-action-menu\[open\]>div\{position:static;inset:auto;width:100%;min-width:0;max-width:100%/);
 assert.match(mobile,/\.mat-tool-secondary>\.mat-action-menu\[open\]\{flex:1 0 100%;width:100%/);
 assert.match(css,/\.mat-action-menu:not\(\[open\]\)>div\{display:none\}/);
});
