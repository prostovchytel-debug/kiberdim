import {readerLayout,readerIndex,readerWindow,readerAnchor,readerAnchorTop} from './reader-model.js';
// A continuous scroll surface with inexpensive placeholders and bounded live canvases.
export function createContinuousReader({stage,paper,doc,pages,onPage,onError}){
 let layout=null,holders=[],active=new Map(),frame=0,dead=false,epoch=0,scheduled=false;
 const abort=new AbortController();
 const padding=()=>{const c=getComputedStyle(stage);return {x:(parseFloat(c.paddingLeft)||0)+(parseFloat(c.paddingRight)||0),y:(parseFloat(c.paddingTop)||0)+(parseFloat(c.paddingBottom)||0)};};
 function dimensions(){const p=padding();return {width:Math.max(1,stage.clientWidth-p.x-2),height:Math.max(1,stage.clientHeight-p.y-2)};}
 function remove(i){const entry=active.get(i);if(!entry)return;active.delete(i);try{entry.task?.cancel();}catch{}entry.canvas?.remove();if(entry.canvas){entry.canvas.width=0;entry.canvas.height=0;}}
 function clear(){epoch++;for(const i of [...active.keys()])remove(i);}
 async function render(i){
  const row=layout.rows[i],holder=holders[i],entry={task:null,canvas:null},token=epoch;active.set(i,entry);
  try{
   const p=await doc.getPage(i+1);if(dead||token!==epoch||active.get(i)!==entry)return;
   const viewport=p.getViewport({scale:row.scale}),dpr=Math.min(window.devicePixelRatio||1,2,Math.sqrt(3500000/Math.max(1,viewport.width*viewport.height)),4096/Math.max(viewport.width,viewport.height));
   const canvas=document.createElement('canvas');entry.canvas=canvas;canvas.width=Math.max(1,Math.floor(viewport.width*dpr));canvas.height=Math.max(1,Math.floor(viewport.height*dpr));canvas.style.width=row.width+'px';canvas.style.height=row.height+'px';canvas.setAttribute('aria-label','Сторінка '+(i+1));holder.append(canvas);
   entry.task=p.render({canvas,canvasContext:canvas.getContext('2d'),viewport,transform:dpr!==1?[dpr,0,0,dpr,0,0]:null});
   await entry.task.promise;if(active.get(i)===entry)entry.task=null;
  }catch(e){if(!dead&&token===epoch&&active.get(i)===entry&&e.name!=='RenderingCancelledException'){holder.dataset.error='true';onError(i+1);}}
 }
 function update(){
  frame=0;if(dead||!layout)return;
  const d=dimensions(),top=stage.scrollTop,indices=readerWindow(layout.rows,top,d.height);
  const keep=new Set(indices);for(const i of [...active.keys()])if(!keep.has(i))remove(i);
  // Bound simultaneous PDF rendering; prioritize the viewport center.
  for(const i of indices)if(!active.has(i))void render(i);
  onPage(readerIndex(layout.rows,top+d.height*.35)+1);
 }
 function queue(){if(!frame)frame=requestAnimationFrame(update);}
 stage.addEventListener('scroll',queue,{passive:true,signal:abort.signal});
 function reflow({fit,zoom,page,jump=false}){
  if(dead)return;
  const d=dimensions(),anchor=layout&&!jump?readerAnchor(layout.rows,stage.scrollTop,d.height):null;
  const center=layout?(stage.scrollLeft+stage.clientWidth/2)/Math.max(stage.scrollWidth,1):.5;
  clear();layout=readerLayout(pages,d.width,d.height,fit,zoom);
  paper.replaceChildren();paper.style.width=layout.width+'px';paper.style.height=layout.height+'px';
  holders=layout.rows.map((row,i)=>{const el=document.createElement('div');el.className='kd-book-sheet kd-reader-sheet';el.style.width=row.width+'px';el.style.height=row.height+'px';el.style.top=row.top+'px';el.setAttribute('aria-label','Сторінка '+(i+1));paper.append(el);return el;});
  stage.scrollTop=anchor?readerAnchorTop(layout.rows,anchor,d.height):layout.rows[Math.max(0,page-1)]?.top||0;
  stage.scrollLeft=Math.max(0,center*stage.scrollWidth-stage.clientWidth/2);queue();
 }
 function jump(page){if(!layout)return;stage.scrollTop=layout.rows[page-1]?.top||0;queue();}
 function dispose(){dead=true;abort.abort();if(frame)cancelAnimationFrame(frame);clear();paper.replaceChildren();paper.style.removeProperty('width');paper.style.removeProperty('height');}
 return {reflow,jump,dispose};
}
