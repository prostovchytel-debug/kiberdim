import {basicSetup,EditorView} from 'codemirror';
import {Compartment,EditorState} from '@codemirror/state';
import {keymap} from '@codemirror/view';
import {indentWithTab} from '@codemirror/commands';
import {HighlightStyle,syntaxHighlighting} from '@codemirror/language';
import {highlightTree,tagHighlighter,tags} from '@lezer/highlight';
import {python} from '@codemirror/lang-python';
import {html} from '@codemirror/lang-html';
import {css} from '@codemirror/lang-css';
import {javascript} from '@codemirror/lang-javascript';
const langs={python,html,css,javascript};
const specs=[
 [tags.keyword,'keyword'],[tags.controlKeyword,'keyword'],[tags.operator,'operator'],[tags.string,'string'],[tags.special(tags.string),'string'],[tags.number,'number'],[tags.bool,'number'],[tags.null||tags.atom,'number'],[tags.comment,'comment'],[tags.function(tags.variableName),'function'],[tags.function(tags.propertyName),'function'],[tags.definition(tags.variableName),'definition'],[tags.standard(tags.name),'function'],[tags.variableName,'variable'],[tags.propertyName,'property'],[tags.tagName,'tag'],[tags.attributeName,'attribute'],[tags.typeName,'type'],[tags.className,'type'],[tags.standard(tags.variableName),'function'],[tags.punctuation,'operator'],[tags.meta,'comment']
];
const colors={keyword:['#c792ea','#8a36a5'],operator:['#89ddff','#24519e'],string:['#c3e88d','#276e35'],number:['#f7c36f','#995600'],comment:['#8d9db5','#59677c'],function:['#82aaff','#2358b7'],definition:['#f6cf87','#875300'],variable:['#d8e4f4','#233c5b'],property:['#80cbc4','#076e69'],tag:['#f78c8c','#a42636'],attribute:['#f6cf87','#875300'],type:['#80cbc4','#076e69']};
const theme=dark=>[EditorView.theme({'&':{backgroundColor:dark?'#142033':'#f8faff',color:dark?'#d8e4f4':'#233c5b',fontSize:'14px'},'.cm-content':{fontFamily:'Consolas, Menlo, monospace',minHeight:'150px',caretColor:dark?'#fff':'#17294a'},'.cm-gutters':{backgroundColor:dark?'#1b2b42':'#eef2fa',color:dark?'#91a4bd':'#60728c',border:'none'},'.cm-scroller':{maxHeight:'480px',overflow:'auto'},'.cm-activeLine':{backgroundColor:dark?'#ffffff09':'#3451c609'}},{dark}),syntaxHighlighting(HighlightStyle.define(specs.map(([tag,k])=>({tag,color:colors[k][dark?0:1],...(k==='comment'?{fontStyle:'italic'}:{})}))))];
export function createEditor(parent,source,language,dark,onChange){const compartment=new Compartment(),view=new EditorView({parent,state:EditorState.create({doc:source,extensions:[basicSetup,keymap.of([indentWithTab]),...(langs[language]?[langs[language]()]:[]),compartment.of(theme(dark)),EditorView.contentAttributes.of({'aria-label':'Програмний код','spellcheck':'false'}),EditorView.updateListener.of(u=>{if(u.docChanged)onChange(u.state.doc.toString());})]})});return {destroy:()=>view.destroy(),setDark:v=>view.dispatch({effects:compartment.reconfigure(theme(v))})};}
export function highlight(el,source,language){const lang=langs[language]?.();if(!lang)return;const tree=lang.language.parser.parse(source),styler=tagHighlighter(specs.map(([tag,k])=>({tag,class:'kd-syntax-'+k})));const frag=document.createDocumentFragment();let pos=0;highlightTree(tree,styler,(from,to,classes)=>{if(from>pos)frag.append(document.createTextNode(source.slice(pos,from)));const s=document.createElement('span');s.className=classes;s.textContent=source.slice(from,to);frag.append(s);pos=to;});if(pos<source.length)frag.append(document.createTextNode(source.slice(pos)));el.replaceChildren(frag);}
