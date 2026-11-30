// Global setting. Fail closed to the original player, never to a blank video.
let state=null,serial=0;
export const videoEnabled=()=>state?.enabled===true;
export function normalizeVideoPolicy(value){if(typeof value?.enabled!=='boolean')throw Error('Некоректна відповідь сервера.');return {enabled:value.enabled,updatedAt:typeof value.updatedAt==='string'?value.updatedAt:null};}
export function setVideoPolicy(value){
 state=value?normalizeVideoPolicy(value):null;
 if(typeof document!=='undefined'&&!videoEnabled()){
  document.dispatchEvent(new Event('kd-video-disabled'));
  for(const pilot of document.querySelectorAll('.kd-drive-pilot')){
   const frame=pilot.closest('.mat-drive-video')?.querySelector('iframe');
   if(frame){if(!frame.getAttribute('src')&&frame.dataset.originalSrc)frame.src=frame.dataset.originalSrc;frame.hidden=false;}
   pilot.hidden=true;
  }
 }
 return state;
}
export async function refreshVideoPolicy(api){
 const request=++serial;let timer;
 try{
  const value=normalizeVideoPolicy(await Promise.race([api('videoSettings'),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Час очікування вичерпано.')),8000);})]));
  if(request===serial)setVideoPolicy(value);
  return state;
 }catch{if(request===serial)setVideoPolicy(null);return state;}finally{clearTimeout(timer);}
}
export function acceptVideoPolicy(value){serial++;return setVideoPolicy(value);}
export function watchVideoPolicy(api){
 let busy=false;
 const tick=async()=>{if(busy||!document.querySelector('.kd-drive-pilot:not([hidden])'))return;busy=true;try{await refreshVideoPolicy(api);}finally{busy=false;}};
 const timer=setInterval(tick,60000);
 const visible=()=>{if(!document.hidden)tick();};
 document.addEventListener('visibilitychange',visible);
 return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',visible);};
}
