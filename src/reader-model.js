// Geometry of the continuous reader, independent of DOM and PDF.js.
export function readerLayout(pages,width,height,fit='page',zoom=1,gap=12){
 let top=0,maxWidth=width;
 const rows=pages.map(p=>{
  const scale=Math.max(.001,fit==='width'?width/p.width:Math.min(width/p.width,height/p.height))*zoom;
  const w=p.width*scale,h=p.height*scale,row={top,width:w,height:h,scale};
  top+=h+gap;maxWidth=Math.max(maxWidth,w);return row;
 });
 return {rows,width:Math.ceil(maxWidth),height:Math.max(0,top-gap)};
}
export function readerIndex(rows,y){
 if(!rows.length)return 0;
 let lo=0,hi=rows.length-1;
 while(lo<hi){const mid=(lo+hi)>>1;if(rows[mid].top+rows[mid].height<y)lo=mid+1;else hi=mid;}
 return lo;
}
export function readerWindow(rows,top,height,limit=6){
 if(!rows.length)return [];
 const first=readerIndex(rows,Math.max(0,top)),last=readerIndex(rows,top+height),center=readerIndex(rows,top+height/2);
 // Prioritize visible pages, then nearby pages; limit live canvases.
 const result=[];
 for(let i=Math.max(0,first-1);i<=Math.min(rows.length-1,last+1);i++)result.push(i);
 return result.sort((a,b)=>Math.abs(a-center)-Math.abs(b-center)).slice(0,limit);
}
export function readerAnchor(rows,top,height){
 const y=top+height*.35,index=readerIndex(rows,y),r=rows[index];
 return {index,fraction:r?Math.max(0,Math.min(1,(y-r.top)/r.height)):0};
}
export function readerAnchorTop(rows,anchor,height){
 const r=rows[anchor.index];return r?Math.max(0,r.top+r.height*anchor.fraction-height*.35):0;
}
