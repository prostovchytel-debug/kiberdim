import {test} from 'node:test';
import assert from 'node:assert/strict';
import {progressModel,timerModel,hudMarkup} from '../src/player-hud.js';

test('progress counts confirmed answers, including feedback and completion',()=>{
 assert.deepEqual(progressModel({index:5,count:20}),{total:20,done:5,percent:25,ratio:.25});
 assert.equal(progressModel({index:5,count:20},true).done,6);
 assert.equal(progressModel({index:19,count:20,done:true}).percent,100);
 assert.equal(progressModel({index:20,count:20},true).done,20);
 assert.equal(progressModel({index:0,count:20}).done,0);
});
test('timer zones use original question duration, including exact thresholds',()=>{
 for(const seconds of [30,60,80,90,120]){
  const total=seconds*1000;
  assert.equal(timerModel(total,seconds).zone,'green');
  assert.equal(timerModel(total*70/100,seconds).zone,'green');
  assert.equal(timerModel(total*70/100-1,seconds).zone,'amber');
  assert.equal(timerModel(total*34/100,seconds).zone,'amber');
  assert.equal(timerModel(total*34/100-1,seconds).zone,'red');
  assert.equal(timerModel(0,seconds).zone,'red');
 }
 assert.equal(timerModel(74000,90).label,'01:14');
 assert.equal(timerModel(1,90).label,'00:01');
 assert.equal(timerModel(5000,90).critical,true);
 assert.equal(timerModel(6000,90).critical,false);
});
test('HUD markup handles timed, untimed, paused, feedback, stopped and completed attempts',()=>{
 const p={id:'test',count:20,index:5,status:'active',timer:true,question:{seconds:90},remainingMs:74000};
 assert.match(hudMarkup(p),/5\/20/);
 assert.match(hudMarkup(p),/01:14/);
 assert.match(hudMarkup(p),/data-zone="green"/);
 assert.match(hudMarkup(p,true),/6\/20/);
 assert.match(hudMarkup(p,true),/data-zone="neutral"/);
 assert.match(hudMarkup({...p,status:'paused'}),/Пауза/);
 assert.doesNotMatch(hudMarkup({...p,timer:false}),/id="timer"/);
 assert.equal(hudMarkup({...p,stopped:true}),'');
 assert.match(hudMarkup({...p,done:true}),/20\/20/);
 assert.doesNotMatch(hudMarkup({...p,done:true}),/id="timer"/);
});
