import {readBlock,writeBlock,blockStyle,blockLabel} from './note-tools-model.js';
import {esc as h,safeURL} from './material-model.js';
export const PREFIX='kd-rich:v1:';
export const sizes=['12px','14px','16px','18px','20px','24px','28px','32px','40px'];
export const fonts=['Arial','Georgia','Verdana','monospace'];
export const spacing=['1','1.15','1.5','1.75','2'];
export const lines=['solid','double','dotted','dashed','wavy'];
export function cleanDelta(delta){return {ops:(Array.isArray(delta?.ops)?delta.ops:[]).slice(0,15000).flatMap(op=>{
 if(!op||typeof op!=='object')return [];let insert=op.insert;if(typeof insert!=='string'){if(typeof insert?.formula!=='string')return [];insert={formula:insert.formula.slice(0,2000)};}
 const a=op.attributes||{},attributes={};for(const k of ['bold','italic','underline','strike','blockquote'])if(a[k]===true)attributes[k]=true;
 for(const k of ['color','background'])if(/^#[\da-f]{6}$/i.test(a[k]||''))attributes[k]=a[k];
 for(const [k,values] of Object.entries({font:fonts,lineheight:spacing,size:sizes,decoration:lines,script:['sub','super'],align:['center','right','justify'],list:['ordered','bullet'],header:[1,2,3],indent:[1,2,3,4,5,6,7,8]}))if(values.includes(a[k]))attributes[k]=a[k];
 if(a.link)try{attributes.link=safeURL(a.link)}catch{}
 const block=readBlock(a.kdblock);if(block&&typeof insert==='string'&&insert.includes('\n'))attributes.kdblock=writeBlock(block);
 return [{insert,...(Object.keys(attributes).length?{attributes}:{})}];})};}
export function readRich(value){if(typeof value!=='string'||!value.startsWith(PREFIX))return null;try{return cleanDelta(JSON.parse(value.slice(PREFIX.length)))}catch{return null}}
export function writeRich(delta){return PREFIX+JSON.stringify(cleanDelta(delta));}
function inline(value,a){let s=typeof value==='string'?h(value):globalThis.katex?globalThis.katex.renderToString(value.formula,{throwOnError:false,trust:false,maxExpand:100,maxSize:20}):`<code>${h(value.formula)}</code>`;
 for(const [key,tag] of [['bold','strong'],['italic','em'],['strike','s']])if(a[key])s=`<${tag}>${s}</${tag}>`;
 if(a.underline)s=`<u style="text-decoration-style:${a.decoration||'solid'}">${s}</u>`;
 if(a.script)s=`<${a.script==='sub'?'sub':'sup'}>${s}</${a.script==='sub'?'sub':'sup'}>`;
 const css=[a.font&&`font-family:${a.font}`,a.color&&`color:${a.color}`,a.background&&`background-color:${a.background}`,a.size&&`font-size:${a.size}`].filter(Boolean).join(';');if(css)s=`<span style="${css}">${s}</span>`;
 if(a.link)s=`<a href="${h(a.link)}" target="_blank" rel="noopener noreferrer">${s}</a>`;return s;
}
export function richHTML(value){const d=readRich(value);if(!d)return `<div class="mat-text">${h(value)}</div>`;let out='',line='',list='',activeBlock='';
 const close=()=>{if(list){out+=`</${list}>`;list=''}};
 const flush=a=>{const block=readBlock(a.kdblock),token=block?writeBlock(block):'';if(token!==activeBlock){close();if(activeBlock)out+='</section>';activeBlock=token;if(block){const label=blockLabel(block);out+=`<section class="kd-note-block" data-kd-edge="${block.edge}" style="${blockStyle(block)}">${label?`<div class="kd-note-block-label">${h(label)}</div>`:''}`;}}const kind=a.list==='ordered'?'ol':a.list==='bullet'?'ul':'';if(kind!==list){close();if(kind){out+=`<${kind}>`;list=kind;}}const tag=kind?'li':a.header?'h'+a.header:a.blockquote?'blockquote':'p';const style=[a.lineheight&&`line-height:${a.lineheight}`,a.align&&`text-align:${a.align}`,a.indent&&`margin-left:${a.indent*1.5}em`].filter(Boolean).join(';');out+=`<${tag}${style?` style="${style}"`:''}>${line||'<br>'}</${tag}>`;line='';};
 for(const op of d.ops){const a=op.attributes||{};if(typeof op.insert!=='string'){line+=inline(op.insert,a);continue;}const parts=op.insert.split('\n');parts.forEach((part,i)=>{if(i)flush(a);if(part)line+=inline(part,a);});}if(line)flush({});close();if(activeBlock)out+='</section>';return `<div class="mat-rich-output">${out}</div>`;
}
