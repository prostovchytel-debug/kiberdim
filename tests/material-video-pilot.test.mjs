import test from 'node:test';
import assert from 'node:assert/strict';
import {driveCandidate,drivePilotMarkup,mediaTime} from '../src/material-video-pilot.js';
import {blockHTML} from '../src/material-players.js';
import {esc} from '../src/material-model.js';
test('Drive pilot is explicit and uses only a fixed Google download host',()=>{
 assert.equal(driveCandidate({id:'abc_123-xyz',key:'key&x'}),'https://drive.google.com/uc?export=download&id=abc_123-xyz&resourcekey=key%26x');
 assert.equal(driveCandidate({id:'https://evil.org'}),'');
 assert.match(drivePilotMarkup({id:'abc'},esc),/data-act="mat-drive-try"/);
 assert.match(drivePilotMarkup({id:'abc'},esc),/export=download&amp;id=abc/);
});
test('Drive preview remains default; beta does not affect other materials',()=>{
 const html=(type,url)=>blockHTML({type,url,credit:{},text:''});
 const drive='https://drive.google.com/file/d/abc/view';
 assert.match(html('video',drive),/src="https:\/\/drive.google.com\/file\/d\/abc\/preview"/);
 assert.match(html('video',drive),/data-act="mat-drive-try"/);
 assert.doesNotMatch(html('pdf',drive),/data-act="mat-drive-try"/);
 assert.doesNotMatch(html('video','https://example.org/a.mp4'),/data-act="mat-drive-try"/);
 assert.doesNotMatch(html('video','https://youtu.be/dQw4w9WgXcQ'),/data-act="mat-drive-try"/);
});
test('time formatting handles long videos and unknown metadata',()=>{
 assert.equal(mediaTime(NaN),'00:00');assert.equal(mediaTime(62.7),'01:02');assert.equal(mediaTime(3662),'1:01:02');
});
