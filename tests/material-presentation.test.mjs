import test from 'node:test';
import assert from 'node:assert/strict';
import {activityCard, blockHTML, imageButton} from '../src/material-players.js';
test('activity cards retain safe destinations, artwork and escaped teacher text',()=>{
 for(const type of ['test','simulator']){
 const html=activityCard({type,url:'https://example.com/activity',title:'<script>bad</script>',text:'A & B'});
 assert.match(html,new RegExp('bee-online-'+type+'\\.png'));
 assert.match(html,/href="https:\/\/example.com\/activity"/);
 assert.match(html,/rel="noopener noreferrer"/);
 assert.ok(!html.includes('<script>'));assert.match(html,/A &amp; B/);
 }
 assert.ok(!activityCard({type:'test',url:'javascript:alert(1)'}).includes('<a'));
});
test('PDF layout controls preserve Drive preview and direct PDF fit preference',()=>{
 const drive=blockHTML({type:'pdf',url:'https://drive.google.com/file/d/abc123/view',title:'PDF'});
 assert.match(drive,/data-layout="portrait"/);assert.match(drive,/data-layout="landscape"/);
 assert.match(drive,/https:\/\/drive.google.com\/file\/d\/abc123\/preview/);
 assert.match(blockHTML({type:'pdf',url:'https://example.com/a.pdf'}),/#view=Fit&amp;zoom=70/);
});
test('image enlargement uses the same safe normalized source as the image',()=>{
 const html=imageButton('https://drive.google.com/file/d/abc123/view','<cover>');
 assert.match(html,/data-act="mat-image"/);assert.match(html,/alt="&lt;cover&gt;"/);
 assert.equal((html.match(/thumbnail\?id=abc123&amp;sz=w1600/g)||[]).length,2);
});
