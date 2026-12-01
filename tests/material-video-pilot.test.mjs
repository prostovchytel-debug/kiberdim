import test from 'node:test';
import assert from 'node:assert/strict';
import {driveCandidate,drivePilotMarkup,mediaTime,playerControlsMarkup} from '../src/material-video-pilot.js';
import {blockHTML} from '../src/material-players.js';
import {esc} from '../src/material-model.js';
const key='test_key_not_a_real_credential_123';
test('Drive media uses the documented API and a configured browser key',()=>{
 assert.equal(driveCandidate({id:'abc_123-xyz'},key),'https://www.googleapis.com/drive/v3/files/abc_123-xyz?supportsAllDrives=true&alt=media&key='+key);
 assert.equal(driveCandidate({id:'https://evil.org'},key),'');
 assert.equal(driveCandidate({id:'abc'},''),'');
 assert.equal(driveCandidate({id:'abc',key:'resource-key'},key),'');
 const markup=drivePilotMarkup({id:'abc'},esc,key);
 assert.match(markup,/data-act="mat-drive-try"/);assert.match(markup,/data-act="mat-drive-original"/);assert.doesNotMatch(markup,/test_key_not_a_real/);
});
test('Drive preview remains default without deployment configuration; other sources unaffected',()=>{
 const html=(type,url)=>blockHTML({type,url,credit:{},text:''});
 const drive='https://drive.google.com/file/d/abc/view';
 assert.match(html('video',drive),/src="https:\/\/drive.google.com\/file\/d\/abc\/preview"/);
 for(const [type,url] of [['video',drive],['pdf',drive],['video','https://example.org/a.mp4'],['video','https://youtu.be/dQw4w9WgXcQ']])assert.doesNotMatch(html(type,url),/data-act="mat-drive-try"/);
});
test('time formatting handles long videos and unknown metadata',()=>{
 assert.equal(mediaTime(NaN),'00:00');assert.equal(mediaTime(62.7),'01:02');assert.equal(mediaTime(3662),'1:01:02');
});

test('compact controls retain all actions and accessible icon labels',()=>{const m=playerControlsMarkup();for(const a of ['play','back','forward','mute','fullscreen','restore'])assert.match(m,new RegExp('data-control="'+a+'"'));assert.match(m,/aria-label="Швидкість відтворення"/);assert.match(m,/aria-label="Позиція відтворення"/);assert.match(m,/aria-hidden="true"/);assert.doesNotMatch(m,/>На весь екран<|>Відтворити</);});
