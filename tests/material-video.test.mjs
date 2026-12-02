import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {blockHTML} from '../src/material-players.js';
const block=(type,url)=>({type,url,title:'Відео',text:'',ratio:'16/9',credit:{}});
test('Drive video gets extra room and an external viewing fallback',()=>{
 const html=blockHTML(block('video','https://drive.google.com/file/d/abc123/view?resourcekey=key'));
 assert.match(html,/class="mat-video-player mat-drive-video"/);
 assert.match(html,/abc123\/preview\?resourcekey=key/);
 assert.match(html,/allowfullscreen/);
 assert.match(html,/Відкрити відео окремо/);
 assert.match(html,/target="_blank"/);
});
test('native video remains inline, PDF uses KD Book and presentations retain their embed',()=>{
 const native=blockHTML(block('video','https://example.org/video.mp4'));
 assert.match(native,/class="mat-video-player"/);
 assert.match(native,/controls preload="metadata" playsinline/);
 assert.doesNotMatch(native,/mat-drive-video/);
 const youtube=blockHTML(block('video','https://youtu.be/dQw4w9WgXcQ'));
 assert.match(youtube,/class="mat-video-player"/);
 assert.doesNotMatch(youtube,/mat-drive-video/);
 const pdf=blockHTML(block('pdf','https://drive.google.com/file/d/abc123/view'));
 assert.doesNotMatch(pdf,/mat-video-player/);
 assert.match(pdf,/class="kd-book"/);
});
test('responsive rules reserve player chrome space and contain direct video',()=>{
 const css=readFileSync(new URL('../src/materials.css',import.meta.url),'utf8');
 assert.match(css,/\.mat-video-player\.mat-drive-video iframe\{min-height:400px;min-height:max\(400px,calc\(56\.25cqw \+ 96px\)\)\}/);
 assert.match(css,/\.mat-video-player video\{[^}]*object-fit:contain/);
});
