import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {slidesMarkup,slidesControls} from '../src/kd-slides.js';
const chrome=[process.env.CHROME_BIN,'google-chrome','chromium','chromium-browser'].filter(Boolean).find(bin=>spawnSync(bin,['--version'],{encoding:'utf8',timeout:10000}).status===0);
test('Chromium: short landscape keeps the complete slide and navigation in view; expanded mode has a usable exit rail',{skip:!chrome,timeout:30000},()=>{
 const dir=mkdtempSync(join(tmpdir(),'kd-slides-layout-'));
 try{
  const css=['style.css','materials.css','kd-slides.css'].map(f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8')).join('\n');
  const markup=slidesMarkup({id:'browser',title:'Geometry',url:'https://example.org/a.pdf'},{url:'https://example.org/a.pdf'},null).replace('class="kd-slides-view" hidden></div>','class="kd-slides-view">'+slidesControls()+'</div>').replace('class="kd-slides-status" role="status"','class="kd-slides-status" hidden role="status"').replace('data-slides-action="original" aria-label="Відкрити оригінальний переглядач" title="Оригінал" hidden','data-slides-action="original" aria-label="Відкрити оригінальний переглядач" title="Оригінал"');
  const fixture='<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'\nbody{margin:0!important;padding:0!important;min-width:0!important}html{margin:0!important;padding:0!important}</style></head><body>'+markup+'</body></html>';
  const script=String.raw`const fixture=FIXTURE, cases=[[850,320,false],[760,360,false],[1024,400,false],[850,320,true],[760,360,true]];
const out=document.querySelector('#result');
const check=(cond,desc)=>{if(!cond)throw new Error(desc);};
Promise.all(cases.map(([w,h,full])=>new Promise((resolve,reject)=>{
 const f=document.createElement('iframe');f.width=w;f.height=h;f.style.border='0';f.onload=()=>{try{
 const d=f.contentDocument,win=f.contentWindow,q=s=>d.querySelector(s),host=q('.kd-slides'),stage=q('.kd-slides-stage'),paper=q('.kd-slides-paper'),foot=q('.kd-slides-foot');
 host.dataset.readingMode='fit';host.dataset.toolsOpen='false';host.dataset.teacher='false';host.dataset.theme='dark';q('.kd-slides-nav label span').textContent='/ 86';
 stage.style.setProperty('--kd-slides-page-ratio','1600 / 900');
 if(full)host.classList.add('kd-slides-expanded');else{
  const chrome=['.kd-slides-head','.kd-slides-foot','.kd-slides-thumbs','.kd-slides-status'].reduce((n,s)=>n+q(s).getBoundingClientRect().height,0);
  stage.style.setProperty('--kd-slide-height-budget',Math.max(96,Math.floor(win.innerHeight-chrome-8))+'px');
 }
 const st=win.getComputedStyle(stage),aw=stage.clientWidth-parseFloat(st.paddingLeft)-parseFloat(st.paddingRight)-2,ah=stage.clientHeight-parseFloat(st.paddingTop)-parseFloat(st.paddingBottom)-2,scale=Math.min(aw/1600,ah/900);
 paper.style.width=(1600*scale)+'px';paper.style.height=(900*scale)+'px';
 const p=paper.getBoundingClientRect(),s=stage.getBoundingClientRect(),nav=foot.getBoundingClientRect(),r=host.getBoundingClientRect(),label=w+'x'+h+(full?' expanded':' inline');
 check(p.width>0&&p.height>0,label+' empty slide');check(p.left>=s.left-1&&p.right<=s.right+1&&p.top>=s.top-1&&p.bottom<=s.bottom+1,label+' clipped slide');
 check(r.height<=h+1,label+' player taller than viewport: '+r.height);
 check(nav.bottom<=h+1&&nav.top>=-1,label+' footer offscreen: '+nav.bottom);
 if(full){const exit=q('[data-slides-action=fullscreen-exit]'),e=exit.getBoundingClientRect();check(e.width>0&&e.bottom<=h+1,label+' missing exit');check(s.height>=h-2,label+' slide rail reduces height');}
 resolve(label+': '+Math.round(p.width)+'x'+Math.round(p.height));
 }catch(e){reject(e);}};f.srcdoc=fixture;document.body.append(f);
}))).then(x=>{out.textContent='PASS';document.querySelector('#measurements').textContent=x.join('; ');}).catch(e=>out.textContent='FAIL: '+e.message);`.replace('FIXTURE',JSON.stringify(fixture).replaceAll('<','\\u003c'));
  const file=join(dir,'layout.html');writeFileSync(file,'<!doctype html><html><body><output id="result">PENDING</output><pre id="measurements"></pre><script>'+script+'</script></body></html>');
  const r=spawnSync(chrome,['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--allow-file-access-from-files','--virtual-time-budget=6000','--window-size=1280,900','--dump-dom','file://'+file],{encoding:'utf8',timeout:24000,maxBuffer:8*1024*1024});
  assert.equal(r.status,0,r.stderr?.slice(-1500));
  assert.match(r.stdout,/<output id="result">PASS<\/output>/,r.stdout.match(/<output id="result">[^<]*<\/output>/)?.[0]||'Browser did not report');
  console.log(r.stdout.match(/<pre id="measurements">([^<]*)<\/pre>/)?.[1]||'');
 }finally{rmSync(dir,{recursive:true,force:true});}
});
