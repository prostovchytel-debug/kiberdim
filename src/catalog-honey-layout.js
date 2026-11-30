// Same point-up, alternating N / N-1 geometry as the achievement map,
// scaled down for short class labels. A partial final row shares the origin.
export function classHoneyPositions(count,width){
 if(!Number.isFinite(width)||width<=0||count<=0)return {positions:[],height:0};
 const gap=8,max=108,min=86;
 const cols=Math.max(1,Math.min(count,Math.floor((width+gap)/(min+gap))));
 const w=Math.min(max,(width-gap*(cols-1))/cols),h=w*2/Math.sqrt(3);
 const step=w+gap,origin=(width-(cols*w+(cols-1)*gap))/2;
 const rowStep=cols>1?h*.75+gap:h+gap,positions=[];
 for(let row=0,index=0;index<count;row++){
  const offset=cols>1&&row%2?step/2:0,n=cols>1&&row%2?cols-1:cols;
  for(let col=0;col<n&&index<count;col++,index++)positions.push({left:origin+offset+col*step,top:row*rowStep,width:w,height:h});
 }
 return {positions,height:positions.at(-1).top+h};
}
let observer;
export function mountClassHoneycomb(){
 observer?.disconnect();observer=undefined;
 const box=document.querySelector('.catalog-class-grid');if(!box)return;
 const layout=()=>{
  if(!box.clientWidth)return;
  const {positions,height}=classHoneyPositions(box.children.length,box.clientWidth);
  if(!positions.length)return;
  Array.from(box.children).forEach((cell,i)=>Object.assign(cell.style,Object.fromEntries(Object.entries(positions[i]).map(([k,v])=>[k,v+'px']))));
  box.style.height=height+'px';box.classList.add('catalog-class-arranged');
 };
 layout();
 if(typeof ResizeObserver!=='undefined'){observer=new ResizeObserver(layout);observer.observe(box);}
}
