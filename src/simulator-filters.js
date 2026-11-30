// Disjunctive facets: each selector applies all other active filters.
export const FACETS={className:'classes',subject:'subjects',topic:'topic'};
const values=(row,key)=>key==='topic'?(row.topic?[String(row.topic)]:[]):(Array.isArray(row[FACETS[key]])?row[FACETS[key]].map(String):[]);
const normalize=v=>String(v??'').normalize('NFC').toLocaleLowerCase('uk').trim();
export function matchesSimulator(row,filters={},except=''){
 for(const key of Object.keys(FACETS))if(key!==except&&filters[key]&&!values(row,key).includes(String(filters[key])))return false;
 const q=normalize(filters.q);
 return !q||normalize([row.title,row.topic,row.description,...values(row,'subject')].join(' ')).includes(q);
}
export function facetOptions(rows,filters,key){
 if(!Object.hasOwn(FACETS,key))return [];
 const counts=new Map();
 for(const row of rows){
  if(!matchesSimulator(row,filters,key))continue;
  for(const value of new Set(values(row,key)))if(value)counts.set(value,(counts.get(value)||0)+1);
 }
 // Keep an active selection even when a text search temporarily returns zero.
 if(filters[key]&&!counts.has(String(filters[key])))counts.set(String(filters[key]),0);
 return [...counts].sort(([a],[b])=>key==='className'?Number(a)-Number(b):a.localeCompare(b,'uk',{numeric:true})).map(([value,count])=>({value,count}));
}
export function reconcileFacets(rows,filters){
 // Metadata can change after import, editing, or deleting a simulator.
 // Retain compatible selections, independent of the temporary text search.
 const next={...filters,className:'',subject:'',topic:''};
 for(const key of ['subject','className','topic']){
  const value=filters[key];if(!value)continue;
  const trial={...next,[key]:value,q:''};
  if(rows.some(row=>matchesSimulator(row,trial)))next[key]=value;
 }
 return next;
}
