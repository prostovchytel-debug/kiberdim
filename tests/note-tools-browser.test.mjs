import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync,mkdirSync,symlinkSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';import {spawnSync} from 'node:child_process';
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser'].filter(Boolean).find(bin=>spawnSync(bin,['--version'],{encoding:'utf8',timeout:10000}).status===0);
const mathRoot=existsSync('node_modules/mathlive/mathlive.min.js')?'node_modules/mathlive':'node_modules/mathlive/dist';
test('Chromium: visual equation editor, symbol insertion and styled paragraphs survive round trip',{skip:!chrome||!existsSync(mathRoot+'/mathlive.min.js'),timeout:45000},()=>{
 const dir=mkdtempSync(join(tmpdir(),'kd-note-tools-'));
 try{
  symlinkSync(resolve('src'),join(dir,'src'),'dir');mkdirSync(join(dir,'vendor'));symlinkSync(resolve(mathRoot),join(dir,'vendor','mathlive'),'dir');
  symlinkSync(resolve('node_modules/quill/dist'),join(dir,'quill'),'dir');symlinkSync(resolve('node_modules/katex/dist'),join(dir,'katex'),'dir');
  const script=String.raw`
import {mountRichEditors} from './src/material-rich-editor.js';
import {readRich,richHTML} from './src/material-rich.js';
const out=document.querySelector('#result'),check=(cond,msg)=>{if(!cond)throw Error(msg);},wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
 let b={id:'a',text:'First paragraph\nSecond paragraph\n'},saved='';
 mountRichEditors([b],(_,v)=>{saved=v;b.text=v;},'test-teacher');
 const q=Quill.find(document.querySelector('.mat-rich-canvas'));
 q.setSelection(0,5,'user');document.querySelector('[data-note-palette=color]').click();
 let pal=document.querySelector('.kd-colors-dialog[open]');check(pal,'palette missing');check(pal.querySelectorAll('[data-color-table] button').length===72,'shade grid incomplete');pal.querySelector('[data-color-standard] [data-note-color="#ff0000"]').click();await wait(30);check(q.getFormat(0,5).color==='#ff0000','text color missing');
 q.setSelection(0,5,'user');document.querySelector('[data-note-palette=background]').click();pal=document.querySelector('.kd-colors-dialog[open]');pal.querySelector('[data-color-highlights] [data-note-color="#fff59d"]').click();await wait(30);check(q.getFormat(0,5).background==='#fff59d','highlight missing');
 q.setSelection(0,q.getLength()-1,'user');
 document.querySelector('[data-note-action=blocks]').click();
 const d=document.querySelector('dialog[open]');check(d,'block dialog missing');d.querySelector('[data-kind=formula]').click();d.querySelector('[data-block-palette=bg]').click();pal=document.querySelector('.kd-colors-dialog[open]');pal.querySelector('[data-color-table] [data-note-color="#dbeafe"]').click();await wait(30);check(d.querySelector('[data-block-palette=bg]').dataset.color==='#dbeafe','block palette missing');d.querySelector('[value=save]').click();await wait(100);
 check(readRich(saved).ops.some(x=>x.attributes?.kdblock),'styled delta missing: '+JSON.stringify(q.getContents().ops));
 check(richHTML(saved).includes('kd-note-block'),'styled rendering missing');
 q.setSelection(0,0,'user');document.querySelector('[data-note-action=symbols]').click();
 const s=document.querySelector('dialog[open]');s.querySelector('[data-symbol-query]').value='U+221E';s.querySelector('[data-symbol-query]').dispatchEvent(new Event('input'));s.querySelector('.kd-symbol-grid button').click();s.close('save');await wait(30);check(q.getText().startsWith('∞'),'symbol missing');
 q.setSelection(1,0,'user');document.querySelector('[data-note-action=formula]').click();
 const f=document.querySelector('dialog[open]');for(let i=0;i<100&&!f.querySelector('math-field');i++)await wait(50);
 const mf=f.querySelector('math-field');check(mf&&typeof mf.insert==='function','MathLive unavailable');f.querySelector('[data-math-category="1"]').click();const exponent=f.querySelector('.kd-formula-example .msupsub');check(exponent,'superscript preview missing');check(getComputedStyle(exponent).overflowX==='visible','superscript clipped');f.querySelector('[data-math-grid] button').click();check(mf.value.length>0,'template not inserted');mf.value='\\frac{a}{b}';mf.dispatchEvent(new Event('input'));check(!f.querySelector('[value=save]').disabled,'valid visual formula rejected');f.close('save');await wait(50);
 check(readRich(saved).ops.some(x=>x.insert?.formula==='\\frac{a}{b}'),'formula missing after insertion');
 const wrapper=document.querySelector('[data-block-id]');wrapper.innerHTML='<div class="mat-rich-field"><div data-rich-editor></div></div>';mountRichEditors([b],(_,v)=>{saved=v;},'test-teacher');const q2=Quill.find(document.querySelector('.mat-rich-canvas'));check(q2.getContents().ops.some(x=>x.insert?.formula),'formula missing after reopen');check(q2.getContents().ops.some(x=>x.attributes?.kdblock),'style missing after reopen');
 out.textContent='PASS';
}catch(e){out.textContent='FAIL: '+e.message;}
`;
 const file=join(dir,'test.html');writeFileSync(file,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="./quill/quill.snow.css"><link rel="stylesheet" href="./katex/katex.min.css"><link rel="stylesheet" href="./src/material-rich.css"><link rel="stylesheet" href="./src/kd-colors.css"><script src="./quill/quill.js"></script><script src="./katex/katex.min.js"></script></head><body><output id="result">PENDING</output><div data-block-id="a"><div class="mat-rich-field"><div data-rich-editor></div></div></div><script type="module">'+script+'</script></body></html>');
 const r=spawnSync(chrome,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--allow-file-access-from-files','--virtual-time-budget=18000','--window-size=1000,900','--dump-dom','file://'+file],{encoding:'utf8',timeout:35000,maxBuffer:12*1024*1024});
 assert.equal(r.status,0,r.stderr?.slice(-2000));assert.match(r.stdout,/<output id="result">PASS<\/output>/,r.stdout.match(/<output id="result">[^<]*<\/output>/)?.[0]||'Browser did not report');
 }finally{rmSync(dir,{recursive:true,force:true});}
});