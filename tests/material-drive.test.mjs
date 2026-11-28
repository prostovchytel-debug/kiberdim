import test from 'node:test';import assert from 'node:assert/strict';
import {driveFile,imageSource,playerSource,blockHTML,materialHTML} from '../src/material-players.js';
test('Drive sharing links become image thumbnails across cover, banner, gallery and carousel',()=>{
 const raw='https://drive.google.com/file/d/abc_123-xyz/view?usp=sharing&resourcekey=key-123',want='https://drive.google.com/thumbnail?id=abc_123-xyz&sz=w1600&resourcekey=key-123';assert.equal(imageSource(raw),want);
 for(const type of ['image','banner','gallery','carousel']){const b={type,url:raw,items:[{url:raw,alt:'Фото'}],credit:{},text:''};assert.ok(blockHTML(b).includes(want.replaceAll('&','&amp;')));}
 assert.ok(materialHTML({cover:raw,title:'Тема',grades:[9],blocks:[]}).includes('thumbnail?id='));
});
test('Drive video/audio/PDF/presentation embed with resource key and alternate share URL',()=>{
 for(const type of ['video','audio','pdf','presentation'])for(const url of ['https://drive.google.com/open?id=abc123&resourcekey=key','https://drive.google.com/file/d/abc123/view?resourcekey=key'])assert.deepEqual(playerSource(url,type),{kind:'frame',url:'https://drive.google.com/file/d/abc123/preview?resourcekey=key'});
});
test('Office files opened in Google Slides use Drive preview; native and published Slides retain their own viewer',()=>{
 assert.equal(playerSource('https://docs.google.com/presentation/d/office123/edit?rtpof=true&sd=true','presentation').url,'https://drive.google.com/file/d/office123/preview');
 assert.equal(playerSource('https://docs.google.com/presentation/d/native123/edit','presentation').url,'https://docs.google.com/presentation/d/native123/preview');
 assert.equal(playerSource('https://docs.google.com/presentation/d/e/published123/pub?start=false','presentation').url,'https://docs.google.com/presentation/d/e/published123/embed');
});
test('normal image URLs unchanged; lookalike hosts and unsafe schemes not interpreted as Drive',()=>{assert.equal(imageSource('https://example.org/image.png'),'https://example.org/image.png');assert.equal(imageSource('javascript:alert(1)'),'');assert.equal(driveFile('https://drive.google.com.evil.org/file/d/abc/view'),null);assert.equal(playerSource('https://drive.google.com.evil.org/file/d/abc/view','video'),null);});
