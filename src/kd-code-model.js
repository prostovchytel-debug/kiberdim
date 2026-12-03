import {esc as h} from './material-model.js';
export const CODE_PREFIX='KD_CODE_V1\n';
export const languages={plain:'Звичайний текст',python:'Python',html:'HTML',css:'CSS',javascript:'JavaScript',algorithm:'Алгоритм · блок-схема'};
export const shapes={start:'Початок',end:'Кінець',process:'Дія',io:'Введення / виведення',decision:'Умова',subroutine:'Підпрограма',connector:'З’єднувач'};
const palette={start:['#e5f5ed','#26816b'],end:['#e5f5ed','#26816b'],process:['#e8efff','#3451c6'],io:['#e5f6fb','#187a9a'],decision:['#fff1cf','#a87613'],subroutine:['#f1eaff','#7950ca'],connector:['#f2f4f8','#52647e']};
const bounded=(v,min,max)=>Number.isFinite(v)?Math.round(Math.max(min,Math.min(max,v))):min;
export function normalizeDiagram(d){
 const nodes=[],ids=new Set();for(const n of Array.isArray(d?.nodes)?d.nodes.slice(0,30):[]){if(!n||typeof n.id!=='string'||!/^[a-zA-Z0-9_-]{1,40}$/.test(n.id)||ids.has(n.id)||!Object.hasOwn(shapes,n.kind))continue;ids.add(n.id);nodes.push({id:n.id,kind:n.kind,label:String(n.label??'').slice(0,100),x:bounded(n.x,110,890),y:bounded(n.y,60,1740)});}
 const edges=[];for(const e of Array.isArray(d?.edges)?d.edges.slice(0,60):[]){if(!e||!ids.has(e.from)||!ids.has(e.to)||e.from===e.to)continue;const label=String(e.label??'').slice(0,24);if(!edges.some(x=>x.from===e.from&&x.to===e.to&&x.label===label))edges.push({from:e.from,to:e.to,label});}return {nodes,edges};
}
export function readCode(text){
 const value=String(text??'');if(value.startsWith(CODE_PREFIX))try{const d=JSON.parse(value.slice(CODE_PREFIX.length));if(d&&Object.hasOwn(languages,d.language)&&typeof d.source==='string')return {language:d.language,source:d.source,diagram:normalizeDiagram(d.diagram)};}catch{}
 return {language:'plain',source:value,diagram:{nodes:[],edges:[]}};
}
export function writeCode(d){return CODE_PREFIX+JSON.stringify({language:Object.hasOwn(languages,d.language)?d.language:'plain',source:String(d.source??''),diagram:normalizeDiagram(d.diagram)});}
export function diagramTemplate(kind='branch'){
 const n=(id,kind,label,x,y)=>({id,kind,label,x,y}),e=(from,to,label='')=>({from,to,label});
 if(kind==='sequence')return {nodes:[n('a','start','Початок',500,70),n('b','io','Ввести a, b',500,205),n('c','process','s = a + b',500,340),n('d','io','Вивести s',500,475),n('f','end','Кінець',500,610)],edges:[e('a','b'),e('b','c'),e('c','d'),e('d','f')]};
 if(kind==='loop')return {nodes:[n('a','start','Початок',500,70),n('b','process','i = 1',500,200),n('c','decision','i ≤ 5?',500,340),n('d','io','Вивести i',220,490),n('e','process','i = i + 1',220,625),n('f','end','Кінець',780,490)],edges:[e('a','b'),e('b','c'),e('c','d','Так'),e('d','e'),e('e','c'),e('c','f','Ні')]};
 return {nodes:[n('a','start','Початок',500,70),n('b','io','Ввести x',500,200),n('c','decision','x > 0?',500,340),n('d','process','Додатне',250,490),n('e','process','Недодатне',750,490),n('f','end','Кінець',500,640)],edges:[e('a','b'),e('b','c'),e('c','d','Так'),e('c','e','Ні'),e('d','f'),e('e','f')]};
}
const dims=n=>n.kind==='decision'?[104,58]:n.kind==='connector'?[30,30]:[100,34];
function wrap(s){const lines=[];let line='';for(const word of String(s).split(/\s+/)){if(word.length>24){if(line){lines.push(line);line='';}for(let i=0;i<word.length;i+=24)lines.push(word.slice(i,i+24));continue;}if((line+' '+word).trim().length>24){lines.push(line);line=word;}else line=(line+' '+word).trim();}if(line)lines.push(line);return lines.slice(0,4);}
export function diagramSVG(data,uid='diagram',editing=false,selected=''){
 const {nodes,edges}=normalizeDiagram(data),id='kd-arrow-'+String(uid).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,80),height=Math.max(editing?620:180,...nodes.map(n=>n.y+85)),left=editing?0:Math.max(0,Math.min(...nodes.map(n=>n.x-125),400)),right=editing?1000:Math.min(1000,Math.max(...nodes.map(n=>n.x+125),600)),width=Math.max(200,right-left);
 const connectors=edges.map(e=>{const a=nodes.find(n=>n.id===e.from),b=nodes.find(n=>n.id===e.to),[aw,ah]=dims(a),[bw,bh]=dims(b);let path,lx,ly;const dx=b.x-a.x,dy=b.y-a.y;
 if(dy>80){const sy=a.y+ah,ey=b.y-bh,mid=(sy+ey)/2;path='M'+a.x+' '+sy+' V'+mid+' H'+b.x+' V'+ey;lx=(a.x+b.x)/2;ly=mid-8;}
 else if(dy< -80){const side=a.x<500? -1:1,sx=a.x+side*aw,tx=b.x+side*bw,rail=side<0?Math.max(6,Math.min(sx,tx)-28):Math.min(994,Math.max(sx,tx)+28);path='M'+sx+' '+a.y+' H'+rail+' V'+b.y+' H'+tx;lx=rail+side*16;ly=(a.y+b.y)/2-7;}
 else{const dir=dx>=0?1:-1,sx=a.x+dir*aw,tx=b.x-dir*bw,mid=(sx+tx)/2;path='M'+sx+' '+a.y+' H'+mid+' V'+b.y+' H'+tx;lx=mid;ly=Math.min(a.y,b.y)-9;}
 return '<path d="'+path+'" fill="none" stroke="#657995" stroke-width="2.4" stroke-linejoin="round" marker-end="url(#'+id+')"/>'+(e.label?'<text x="'+lx+'" y="'+ly+'" fill="#334155" text-anchor="middle" font-size="14" font-weight="650" paint-order="stroke" stroke="white" stroke-width="4">'+h(e.label)+'</text>':'');}).join('');
 const figures=nodes.map(n=>{const [bg,ink]=palette[n.kind],[w,hh]=dims(n),stroke=selected===n.id?'#e6a52b':ink,common=' fill="'+bg+'" stroke="'+stroke+'" stroke-width="'+(selected===n.id?4:2.2)+'"',lines=wrap(n.label||shapes[n.kind]);let shape;
 if(n.kind==='decision')shape='<path d="M0 -58 104 0 0 58 -104 0Z"'+common+'/>';
 else if(n.kind==='io')shape='<path d="M-78 -34H112L78 34H-112Z"'+common+'/>';
 else if(n.kind==='connector')shape='<circle r="30"'+common+'/>';
 else shape='<rect x="'+(-w)+'" y="'+(-hh)+'" width="'+(w*2)+'" height="'+(hh*2)+'" rx="'+(['start','end'].includes(n.kind)?34:3)+'"'+common+'/>'+(n.kind==='subroutine'?'<path d="M-83 -34V34M83 -34V34" fill="none" stroke="'+ink+'" stroke-width="2"/>':'');
 return '<g transform="translate('+n.x+' '+n.y+')" data-node="'+h(n.id)+'" '+(editing?'tabindex="0" role="button" aria-label="'+h(n.label||shapes[n.kind])+'"':'')+'>'+shape+'<text pointer-events="none" text-anchor="middle" font-size="'+(n.kind==='connector'?13:15)+'" font-weight="600" fill="#17294a">'+lines.map((l,i)=>'<tspan x="0" y="'+(5+(i-(lines.length-1)/2)*16)+'">'+h(l)+'</tspan>').join('')+'</text></g>';}).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+left+' 0 '+width+' '+height+'" role="img" aria-label="Блок-схема алгоритму" class="kd-algo-svg"><defs><marker id="'+id+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5 0 10Z" fill="#657995"/></marker></defs>'+connectors+figures+'</svg>';
}
