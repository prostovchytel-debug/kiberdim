import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeVideoPolicy,videoEnabled,acceptVideoPolicy,refreshVideoPolicy} from '../src/video-policy.js';
import {securityStatus,securityMarkup} from '../src/security-monitoring.js';
import {readFileSync} from 'node:fs';
test('global video policy defaults to safe original player and fails closed',async()=>{
 acceptVideoPolicy(null);assert.equal(videoEnabled(),false);
 assert.throws(()=>normalizeVideoPolicy({enabled:'true'}));
 await refreshVideoPolicy(async()=>({enabled:true}));assert.equal(videoEnabled(),true);
 await refreshVideoPolicy(async()=>{throw Error('network');});assert.equal(videoEnabled(),false);
 acceptVideoPolicy({enabled:false});assert.equal(videoEnabled(),false);
});
test('status never equates a configured key with a verified Google API connection',()=>{
 assert.equal(securityStatus({enabled:true},false).tone,'unknown');
 assert.equal(securityStatus({enabled:false},true).tone,'off');
 assert.match(securityStatus({enabled:true},true).detail,/не підтверджує/);
 assert.match(securityMarkup(),/Аварійне|аварійне/);
});
test('UI and backend restrict changing settings to administrators and keep fallback',()=>{
 const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
 assert.match(read('../src/app.js'),/S\.view==='rights'&&S\.user\?\.role==='admin'&&!S\.user\.must_change/);assert.match(read('../src/rights-center.js'),/mountSecurity\(api,toast\)/);
 assert.match(read('../supabase/functions/quiz/index.ts'),/if\(action==='videoSettingsUpdate'\)\{\s*admin\(u\);/);
 assert.match(read('../src/material-video-pilot.js'),/addEventListener\('kd-video-disabled',onDisabled\)/);
 assert.match(read('../src/materials.js'),/await refreshVideoPolicy\(api\);if\(el\.isConnected&&videoEnabled\(\)\)/);
});
