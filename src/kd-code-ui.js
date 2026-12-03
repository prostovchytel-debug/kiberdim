import {esc as h} from './material-model.js';
import {readCode,writeCode,languages,shapes,normalizeDiagram,diagramTemplate,diagramSVG} from './kd-code-model.js';
let enginePromise;
function engine(){if(!enginePromise){const u=new URL('../vendor/kd-code-engine.js',import.meta.url);u.search=new URL(import.meta.url).search;enginePromise=import(u.href).catch(e=>{enginePromise=null;throw e;});}return enginePromise;}
const options=(items,value)=>Object.entries(items).map(([k,n])=>'<option value="'+h(k)+'" '+(k===value?'selected':'')+'>'+h(n)+'</option>').join('');
let unique=0;
export function codeHTML(b){const d=readCode(b.text);if(d.language==='algorithm')return '<div class="kd-code-card"><header><strong>◇ KD Algorithm</strong><span>Блок-схема</span></header><div class="kd-algo-view">'+(d.diagram.nodes.length?diagramSVG(d.diagram,'view-'+(++unique)):'<p>Блок-схема ще порожня.</p>')+'</div></div>';
 return '<kd-code-view class="kd-code-card" data-language="'+d.language+'"><header><strong>&lt;/&gt; KD Code · '+h(languages[d.language])+'</strong><button type="button" data-copy-code aria-label="Скопіювати код">Копіювати</button></header><pre><code>'+h(d.source)+'</code></pre></kd-code-view>';}
if(typeof customElements!=='undefined'&&!customElements.get('kd-code-view'))customElements.define('kd-code-view',class extends HTMLElement{
 connectedCallback(){if(this.ready)return;this.ready=true;const pre=this.querySelector('pre'),source=pre?.textContent||'',button=this.querySelector('[data-copy-code]');if(!pre)return;button.onclick=async()=>{try{await navigator.clipboard.writeText(source);button.textContent='Скопійовано';}catch{button.textContent='Виділіть код вручну';}};if(this.dataset.language!=='plain')engine().then(m=>{if(this.isConnected)m.highlight(pre.querySelector('code'),source,this.dataset.language);}).catch(()=>{});}
});
export function mountCodeEditors(blocks,onChange){for(const slot of document.querySelectorAll('[data-kd-code-editor]')){if(slot.dataset.mounted)continue;const b=blocks.find(x=>x.id===slot.closest('[data-block-id]')?.dataset.blockId);if(!b)continue;slot.dataset.mounted='true';const el=document.createElement('kd-code-edit');slot.append(el);el.setup(b,onChange);}}
if(typeof customElements!=='undefined'&&!customElements.get('kd-code-edit'))customElements.define('kd-code-edit',class extends HTMLElement{
 setup(b,onChange){
  let d=readCode(b.text),editor=null,epoch=0,selected='',uid='edit-'+(++unique);
  const commit=()=>{const value=writeCode(d);if(value.length>30000){this.querySelector('[data-code-status]').textContent='Блок перевищує 30 000 символів разом із налаштуваннями.';}else this.querySelector('[data-code-status]').textContent='';onChange(b,value);};
  this.innerHTML='<section class="kd-code-edit-card"><header><strong>&lt;/&gt; KD Code / KD Algorithm</strong><label>Тип блока<select data-code-language>'+options(languages,d.language)+'</select></label></header><div data-code-content></div><p class="small" data-code-status role="status"></p></section>';
  const area=this.querySelector('[data-code-content]'),select=this.querySelector('select');
  const render=()=>{const run=++epoch;editor?.destroy();editor=null;area.replaceChildren();
   if(d.language==='algorithm'){renderDiagram();return;}
   area.innerHTML='<div class="kd-code-actions"><span>Нумерація рядків · відступи · підсвічування</span><button type="button" data-code-theme>Світла / темна</button></div><div data-code-host><textarea aria-label="Програмний код" rows="8" spellcheck="false" autocapitalize="off"></textarea></div><p class="small">Tab — відступ; Ctrl+Z — скасувати. Код не виконується.</p>';
   const host=area.querySelector('[data-code-host]'),fallback=host.querySelector('textarea');fallback.value=d.source;
   fallback.oninput=()=>{d.source=fallback.value;commit();};let dark=true;area.querySelector('[data-code-theme]').onclick=()=>{dark=!dark;editor?.setDark(dark);};
   engine().then(m=>{if(run!==epoch||!this.isConnected)return;const text=fallback.value;const target=document.createElement('div');host.append(target);try{editor=m.createEditor(target,text,d.language,dark,value=>{d.source=value;commit();});fallback.remove();}catch(e){target.remove();throw e;}}).catch(e=>{console.warn('KD Code editor unavailable',e);if(run===epoch&&this.isConnected)this.querySelector('[data-code-status]').textContent='Підсвічування недоступне, текст можна редагувати.';});
  };
  function nextId(){return 'n'+crypto.randomUUID().replaceAll('-','').slice(0,16);}
  const renderDiagram=()=>{
   area.innerHTML='<div class="kd-algo-toolbar"><label>Фігури<select data-shape>'+options(shapes,'process')+'</select></label><button type="button" data-add-node>+ Додати фігуру</button><label>Готовий алгоритм<select data-template><option value="">Оберіть шаблон</option><option value="sequence">Лінійний</option><option value="branch">Розгалуження</option><option value="loop">Цикл</option></select></label><button type="button" data-load-template>Застосувати</button></div><div class="kd-algo-layout"><div class="kd-algo-canvas" data-algo-canvas></div><div class="kd-algo-inspector" data-algo-inspector></div></div><div class="kd-algo-links"><strong>Зв’язки та стрілки</strong><div data-algo-edges></div><div class="kd-algo-link-form"><label>Звідки<select data-edge-from></select></label><label>Куди<select data-edge-to></select></label><label>Підпис<input data-edge-label maxlength="24" placeholder="Так / Ні"></label><button type="button" data-add-edge>+ Стрілка</button></div></div><p class="small">Оберіть фігуру, редагуйте напис або перетягніть її. Стрілки слідують за фігурами.</p>';
   const $=s=>area.querySelector(s),canvas=$('[data-algo-canvas]'),inspector=$('[data-algo-inspector]');
   function paintCanvas(){canvas.innerHTML=diagramSVG(d.diagram,uid,true,selected);}
   function paint(){
    paintCanvas();const n=d.diagram.nodes.find(n=>n.id===selected);
    inspector.innerHTML=n?'<strong>Вибрана фігура</strong><label>Тип<select data-node-kind>'+options(shapes,n.kind)+'</select></label><label>Напис<textarea data-node-label maxlength="100" rows="3">'+h(n.label)+'</textarea></label><label>По горизонталі<input type="range" data-node-x min="110" max="890" value="'+n.x+'"></label><label>По вертикалі<input type="range" data-node-y min="60" max="1740" value="'+n.y+'"></label><button type="button" data-remove-node>Видалити фігуру</button>':'<p>Натисніть на фігуру для редагування або додайте нову.</p>';
    if(n){for(const [key,sel] of [['kind','[data-node-kind]'],['label','[data-node-label]'],['x','[data-node-x]'],['y','[data-node-y]']])inspector.querySelector(sel).oninput=e=>{n[key]=['x','y'].includes(key)?Number(e.target.value):e.target.value;paintCanvas();commit();if(key==='label')paintLinks();};inspector.querySelector('[data-remove-node]').onclick=()=>{d.diagram.nodes=d.diagram.nodes.filter(x=>x.id!==n.id);d.diagram.edges=d.diagram.edges.filter(x=>x.from!==n.id&&x.to!==n.id);selected='';paint();commit();};}paintLinks();
   }
   function paintLinks(){const choices=Object.fromEntries(d.diagram.nodes.map((n,i)=>[n.id,(i+1)+'. '+(n.label||shapes[n.kind])])),from=$('[data-edge-from]'),to=$('[data-edge-to]'),f=from.value,t=to.value;from.innerHTML=options(choices,f||selected);to.innerHTML=options(choices,t);if(from.value===to.value&&to.options.length>1)to.selectedIndex=1;$('[data-add-edge]').disabled=d.diagram.nodes.length<2;
    $('[data-algo-edges]').innerHTML=d.diagram.edges.map((e,i)=>'<div><span>'+h(choices[e.from])+' → '+h(choices[e.to])+(e.label?' · '+h(e.label):'')+'</span><button type="button" data-edge-remove="'+i+'" aria-label="Видалити стрілку">×</button></div>').join('')||'<p class="small">Стрілок ще немає.</p>';}
   let drag=null;
   canvas.addEventListener('pointerdown',e=>{const node=e.target.closest('[data-node]');if(!node)return;const n=d.diagram.nodes.find(x=>x.id===node.dataset.node);if(!n)return;e.preventDefault();selected=n.id;const svg=canvas.querySelector('svg'),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());drag={id:n.id,dx:p.x-n.x,dy:p.y-n.y,pointer:e.pointerId};canvas.setPointerCapture(e.pointerId);paint();});
   canvas.addEventListener('pointermove',e=>{if(!drag||drag.pointer!==e.pointerId)return;const n=d.diagram.nodes.find(x=>x.id===drag.id),svg=canvas.querySelector('svg');if(!n||!svg)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());n.x=Math.round(Math.min(890,Math.max(110,p.x-drag.dx)));n.y=Math.round(Math.min(1740,Math.max(60,p.y-drag.dy)));paintCanvas();});
   function endDrag(){if(!drag)return;drag=null;paint();commit();}canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
   canvas.addEventListener('keydown',e=>{const n=e.target.closest('[data-node]');if(n&&['Enter',' '].includes(e.key)){e.preventDefault();selected=n.dataset.node;paint();}});
   $('[data-add-node]').onclick=()=>{if(d.diagram.nodes.length>=30)return;const kind=$('[data-shape]').value,n={id:nextId(),kind,label:shapes[kind],x:500,y:Math.min(1740,Math.max(60,...d.diagram.nodes.map(n=>n.y+135)))};d.diagram.nodes.push(n);selected=n.id;paint();commit();};
   $('[data-load-template]').onclick=()=>{const k=$('[data-template]').value;if(!k||d.diagram.nodes.length&&!confirm('Замінити поточну блок-схему готовим шаблоном?'))return;d.diagram=diagramTemplate(k);selected='';paint();commit();};
   $('[data-add-edge]').onclick=()=>{const from=$('[data-edge-from]').value,to=$('[data-edge-to]').value,label=$('[data-edge-label]').value;if(from===to||d.diagram.edges.length>=60)return;d.diagram=normalizeDiagram({...d.diagram,edges:[...d.diagram.edges,{from,to,label}]});$('[data-edge-label]').value='';paint();commit();};
   $('[data-algo-edges]').onclick=e=>{const b=e.target.closest('[data-edge-remove]');if(!b)return;d.diagram.edges.splice(Number(b.dataset.edgeRemove),1);paint();commit();};paint();
  };
  select.onchange=()=>{d.language=select.value;commit();render();};this.cleanup=()=>{epoch++;editor?.destroy();};render();
 }
 disconnectedCallback(){this.cleanup?.();}
});
