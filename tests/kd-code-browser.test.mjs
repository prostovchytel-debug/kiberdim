import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,mkdirSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';import {spawnSync} from 'node:child_process';
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser'].filter(Boolean).find(bin=>spawnSync(bin,['--version'],{encoding:'utf8',timeout:10000}).status===0);
test('Chromium: language editor, highlighting and editable flowchart round trip',{skip:!chrome,timeout:40000},async()=>{
 const dir=mkdtempSync(join(tmpdir(),'kd-code-browser-'));
 try{
 symlinkSync(resolve('src'),join(dir,'src'),'dir');mkdirSync(join(dir,'vendor'));
 const {build}=await import('esbuild');await build({entryPoints:['scripts/kd-code-engine.js'],outfile:join(dir,'vendor','kd-code-engine.mjs'),bundle:true,format:'esm',target:'es2022'});const {pathToFileURL}=await import('node:url');const engine=await import(pathToFileURL(join(dir,'vendor','kd-code-engine.mjs')).href);assert.equal(typeof engine.createEditor,'function');assert.equal(typeof engine.highlight,'function');const {copyFileSync}=await import('node:fs');copyFileSync(join(dir,'vendor','kd-code-engine.mjs'),join(dir,'vendor','kd-code-engine.js'));
 const script=String.raw`
import './vendor/kd-code-engine.js';
import {mountCodeEditors,codeHTML} from './src/kd-code-ui.js';
import {writeCode,readCode} from './src/kd-code-model.js';
const check=(c,m)=>{if(!c)throw Error(m)},wait=ms=>new Promise(r=>setTimeout(r,ms)),out=document.querySelector('#result'),root=document.querySelector('#editor'),view=document.querySelector('#viewer');
try{
 const source='def greet(name):\n    print("Привіт", name)\n',b={id:'b',type:'code',text:writeCode({language:'python',source})};
 const mount=()=>{root.innerHTML='<div data-block-id="b"><div data-kd-code-editor></div></div>';mountCodeEditors([b],(_,v)=>{b.text=v;});};mount();
 for(let i=0;i<100&&!root.querySelector('.cm-editor');i++)await wait(50);
 check(root.querySelector('.cm-editor .cm-line'),'CodeMirror not loaded: '+root.textContent);
 check(root.querySelector('.cm-lineNumbers'),'missing line numbers');
 view.innerHTML=codeHTML(b);for(let i=0;i<100&&!view.querySelector('[class^=kd-syntax-]');i++)await wait(30);
 check(view.querySelector('.kd-syntax-keyword'),'no keyword highlight');
 check(view.querySelector('code').textContent===source,'viewer altered code');
 const sel=root.querySelector('[data-code-language]');sel.value='algorithm';sel.dispatchEvent(new Event('change'));
 root.querySelector('[data-template]').value='branch';root.querySelector('[data-load-template]').click();
 check(root.querySelectorAll('[data-node]').length===6,'template missing nodes');
 root.querySelector('[data-node="c"]').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
 const label=root.querySelector('[data-node-label]');label.value='x ≥ 10?';label.dispatchEvent(new Event('input'));
 check(readCode(b.text).diagram.nodes.find(n=>n.id==='c').label==='x ≥ 10?','diagram edit missing');
 mount();check(root.querySelectorAll('[data-node]').length===6,'diagram missing on reopen');
 view.innerHTML=codeHTML(b);check(view.querySelector('svg').textContent.includes('x ≥ 10?'),'diagram viewer missing text');
 const sel2=root.querySelector('[data-code-language]');sel2.value='python';sel2.dispatchEvent(new Event('change'));check(readCode(b.text).source===source,'switching types lost code');
 out.textContent='PASS';
}catch(e){out.textContent='FAIL: '+e.message;}
`;
 const file=join(dir,'test.html');writeFileSync(file,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="./src/kd-code.css"></head><body><output id="result">PENDING</output><div id="editor"></div><div id="viewer"></div><script>window.addEventListener("error",e=>document.querySelector("#result").textContent="FAIL: "+e.message);window.addEventListener("unhandledrejection",e=>document.querySelector("#result").textContent="FAIL: "+e.reason);</script><script type="module">'+script+'</script></body></html>');
 const r=spawnSync(chrome,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--allow-file-access-from-files','--virtual-time-budget=18000','--window-size=1100,900','--dump-dom','file://'+file],{encoding:'utf8',timeout:30000,maxBuffer:10*1024*1024});
 assert.equal(r.status,0,r.stderr?.slice(-1500));assert.match(r.stdout,/<output id="result">PASS<\/output>/,r.stdout.match(/<output id="result">[^<]*<\/output>/)?.[0]||'Browser did not report');
 }finally{rmSync(dir,{recursive:true,force:true});}
});
