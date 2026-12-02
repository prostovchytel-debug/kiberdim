// Page order is invariant; portrait pairs never cross a landscape or square page.
export function bookSpreads(pages,{double=true,cover=false}={}){
 const portrait=p=>p&&p.height>p.width;
 const groups=[];
 for(let i=0;i<pages.length;){const pair=double&&!(cover&&i===0)&&portrait(pages[i])&&portrait(pages[i+1]);groups.push(pair?[i+1,i+2]:[i+1]);i+=pair?2:1;}
 return groups;
}
export function bookFit(pages,width,height,gap=4,zoom=1){
 if(!pages.length||width<=0||height<=0)return 0;
 const total=pages.reduce((n,p)=>n+p.width,0),max=Math.max(...pages.map(p=>p.height));
 return Math.max(.01,Math.min((width-gap*(pages.length-1))/total,height/max))*zoom;
}
export function bookSpreadIndex(groups,page){return Math.max(0,groups.findIndex(g=>g.includes(page)));}
export function bookDouble(width,height,mode='auto'){return mode==='auto'&&width>=520&&width/height>=.85;}
