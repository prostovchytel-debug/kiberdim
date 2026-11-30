const collator=new Intl.Collator('uk',{numeric:true,sensitivity:'base'});
export const compareClasses=(a,b)=>collator.compare(String(a??'').trim(),String(b??'').trim());
export const sortClasses=values=>[...values].sort(compareClasses);
// Normalize display lists at the API boundary so every consumer gets the same
// order, including catalog dialogs, launch checkboxes, reports and join forms.
export function orderClassLists(action,data){
 const sortRecord=r=>{if(Array.isArray(r?.classes))r.classes=sortClasses(r.classes);};
 if(['catalog','deleted'].includes(action)&&Array.isArray(data.items))data.items=[...data.items].sort((a,b)=>collator.compare(a.kind,b.kind)||compareClasses(a.name,b.name));
 sortRecord(data);sortRecord(data.session);
 for(const key of ['sessions','columns'])if(Array.isArray(data[key]))data[key].forEach(sortRecord);
 if(action==='users'&&Array.isArray(data.users))data.users=[...data.users].sort((a,b)=>compareClasses(a.class_name,b.class_name)||collator.compare(a.name,b.name));
 if(action==='journal'&&Array.isArray(data.rows))data.rows=[...data.rows].sort((a,b)=>compareClasses(a.className,b.className)||collator.compare(a.name,b.name));
 return data;
}
