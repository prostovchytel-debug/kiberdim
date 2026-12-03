export function slideFit(w,h,availableW,availableH,zoom=1){
 const scale=Math.max(.001,Math.min(availableW/w,availableH/h))*zoom;
 return {scale,width:w*scale,height:h*scale};
}
export function slideNumber(n,count){return Math.min(Math.max(1,count),Math.max(1,Math.trunc(Number(n)||1)));}
export function pointDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=dx||dy?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy))):0;return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy);}
export function hitStroke(stroke,p,r=.025){return stroke.points.some((a,i)=>pointDistance(p,a,stroke.points[i+1]||a)<=r);}
export function elapsedLabel(ms){const s=Math.max(0,Math.floor(ms/1000));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');}

export function slideReadingMode(choice,portrait,fullscreen,compact=true){
 if(!compact)return 'fit';
 if(['fit','width','read'].includes(choice))return choice;
 return fullscreen?'fit':portrait?'read':'fit';
}
export function slideReadingFit(w,h,availableW,availableH,mode='fit',zoom=1){
 if(mode==='fit')return slideFit(w,h,availableW,availableH,zoom);
 const width=availableW*(mode==='read'?1.5:1)*zoom;
 return {scale:width/w,width,height:width*h/w};
}

// Inline landscape: reserve the measured controls, not a fixed percentage of the screen.
export function slideStageBudget(viewportHeight,chromeHeight,margin=8){return Math.max(96,Math.floor(viewportHeight-chromeHeight-margin));}
