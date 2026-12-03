import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';import {spawnSync} from 'node:child_process';
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser'].filter(Boolean).find(bin=>spawnSync(bin,['--version'],{encoding:'utf8',timeout:10000}).status===0);
test('Chromium: KD Colors shared history, presentation overlay, and theme form values',{skip:!chrome,timeout:30000},()=>{
 const dir=mkdtempSync(join(tmpdir(),'kd-shared-colors-'));
 try{
 symlinkSync(resolve('src'),join(dir,'src'),'dir');
 const script=String.raw`
import {openNoteColors,themeColorMarkup,installThemeColors} from './src/note-colors.js';
import {COLORS} from './src/simulator-appearance.js';
const check=(c,m)=>{if(!c)throw Error(m)},out=document.querySelector('#result'),host=document.querySelector('#player');
try{
 let chosen='';
 const first=openNoteColors({title:'Текст',scope:'test',onSelect:c=>chosen=c});
 first.querySelector('[data-color-table] [data-note-color="#dbeafe"]').click();check(chosen==='#dbeafe','text color missing');
 const next=openNoteColors({title:'Маркер',scope:'test',mount:host,highlight:true,allowClear:false,onSelect:c=>chosen=c});
 check(next.parentElement===host&&next.open,'player dialog not mounted');check(next.querySelector('[data-color-recent] [data-note-color="#dbeafe"]'),'shared recent missing');
 check(next.querySelector('[data-color-clear]').hidden,'drawing clear should be hidden');
 const rect=next.getBoundingClientRect();check(rect.width>0&&rect.height<=innerHeight+1&&rect.top>=-1,'palette exceeds viewport');
 next.querySelector('[data-color-highlights] [data-note-color="#fff59d"]').click();check(chosen==='#fff59d','marker color missing');
 const form=document.querySelector('#theme');form.innerHTML=themeColorMarkup(COLORS,'blue');installThemeColors(COLORS,()=> 'test');
 let changes=0;form.addEventListener('change',()=>changes++);
 form.querySelector('button').click();let d=document.querySelector('.kd-colors-dialog[open]');check(d.querySelectorAll('[data-color-standard] button').length===9,'theme choices wrong');d.querySelector('[data-note-color="#7950ca"]').click();
 check(new FormData(form).get('icon_color')==='violet'&&changes===1,'form key or preview event missing');
 form.querySelector('button').click();d=document.querySelector('.kd-colors-dialog[open]');d.querySelector('[data-color-clear]').click();check(new FormData(form).get('icon_color')===''&&changes===2,'automatic mode missing');
 out.textContent='PASS';
}catch(e){out.textContent='FAIL: '+e.message;}
`;
 const file=join(dir,'test.html');writeFileSync(file,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="./src/style.css"><link rel="stylesheet" href="./src/kd-slides.css"><link rel="stylesheet" href="./src/kd-colors.css"></head><body><output id="result">PENDING</output><div id="player" class="kd-slides kd-slides-expanded"></div><form id="theme"></form><script type="module">'+script+'</script></body></html>');
 const r=spawnSync(chrome,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--allow-file-access-from-files','--virtual-time-budget=5000','--window-size=760,360','--dump-dom','file://'+file],{encoding:'utf8',timeout:22000,maxBuffer:8*1024*1024});
 assert.equal(r.status,0,r.stderr?.slice(-1500));assert.match(r.stdout,/<output id="result">PASS<\/output>/,r.stdout.match(/<output id="result">[^<]*<\/output>/)?.[0]||'Browser did not report');
 }finally{rmSync(dir,{recursive:true,force:true});}
});
