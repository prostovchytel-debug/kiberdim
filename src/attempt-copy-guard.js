// UI-level copying deterrent, not a security boundary. No clipboard reads/writes or telemetry.
export function protectAttempt(p,review=false){
 return !!p&&!p.stopped&&(!p.done||review)&&(['active','paused'].includes(p.status)||!!review);
}
export function clipboardShortcut(e){
 if(e.altKey||e.isComposing)return false;
 const key=String(e.key||'').toLowerCase(),code=e.code;
 return Boolean(((e.ctrlKey||e.metaKey)&&(['c','x','с','ч'].includes(key)||['KeyC','KeyX'].includes(code)))||
  (e.ctrlKey&&!e.metaKey&&key==='insert')||(e.shiftKey&&!e.ctrlKey&&!e.metaKey&&key==='delete'));
}
const editable='textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),[contenteditable]:not([contenteditable=false])';
const installed=new WeakMap();
export function installAttemptCopyGuard(doc=document,onBlocked=()=>{}){
 if(installed.has(doc))return installed.get(doc);
 const controller=new AbortController(),opts={capture:true,signal:controller.signal};
 let lastNotice=-Infinity;
 const root=()=>doc.querySelector('.player[data-kd-copy-protected]');
 const inRoot=(r,target)=>!!target&&r.contains(target);
 function block(e,notify=false){
  if(!e.cancelable)return;
  e.preventDefault();
  if(notify&&!e.repeat){const now=performance.now();if(now-lastNotice>=2500){lastNotice=now;onBlocked();}}
 }
 const keyboard=e=>{if(root()&&clipboardShortcut(e))block(e,true);};
 const clipboard=e=>{if(root())block(e,true);};
 const menu=e=>{const r=root();if(r&&inRoot(r,e.target))block(e);};
 const select=e=>{const r=root(),el=e.target;if(r&&inRoot(r,el)&&!el.closest?.(editable))block(e);};
 const drag=e=>{const r=root(),el=e.target;if(r&&inRoot(r,el)&&el.closest?.('img')&&!el.closest?.('[data-drag],[draggable=true]:not(img)'))block(e);};
 for(const [type,fn] of [['keydown',keyboard],['copy',clipboard],['cut',clipboard],['contextmenu',menu],['selectstart',select],['dragstart',drag]])doc.addEventListener(type,fn,opts);
 const dispose=()=>{controller.abort();installed.delete(doc);};installed.set(doc,dispose);return dispose;
}
