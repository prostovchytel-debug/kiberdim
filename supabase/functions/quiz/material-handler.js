import {readable,editable,validateMaterial} from './material-model.js';
import {materialMetadata} from './material-metadata.js';
const summary='id,owner,author_name,title,subject,grades,classes,section,topic,description,cover,keywords,visibility,allow_copy,skillIds,resultGroupIds,types,revision,created_at,updated_at,deleted_at,moderation_blocked_at,moderation_reason';
export function materialHandler({db,one,allRows,ids,teacher,admin,fail,limit,digest}){return async(b,u,ip)=>{
 const a=b.action,login=()=>{if(!u)fail('Увійдіть до кабінету.',401)},get=async()=>{const m=await one(`kd_materials?id=eq.${ids(b.id)}`);if(!m||!readable(m,u))fail('Матеріал недоступний.',404);return m;};
 if(a==='materials'){
 if(b.mine||b.deleted)teacher(u);
 const rows=await allRows(`kd_materials?select=${summary}&deleted_at=${b.deleted?'not.is.null':'is.null'}${b.mine?'&owner=eq.'+u.id:''}&order=updated_at.desc,id`);
 const favorites=u?await allRows(`kd_material_favorites?user_id=eq.${u.id}&select=material_id`):[];
 return {materials:rows.filter(m=>b.deleted?editable(m,u):readable(m,u)),favorites:favorites.map(x=>x.material_id)};
 }
 if(a==='materialCatalog')return {items:await allRows('kd_catalog?deleted_at=is.null&select=kind,name&order=name'),topics:await allRows('kd_material_topics?select=*&order=section,topic')};
 if(a==='materialGet'){const material=await get();return {material,views:editable(material,u)?(await allRows(`kd_material_views?material_id=eq.${material.id}&select=day`)).length:null};}
 if(a==='materialMetadata'){teacher(u);await limit('material-metadata:'+u.id,50);return materialMetadata(b.url);}
 if(a==='materialSave'){
 teacher(u);await limit('material-save:'+u.id,180);const id=ids(b.material?.id),old=await one(`kd_materials?id=eq.${id}`);if(old&&(!editable(old,u)||old.deleted_at))fail('Редагування недоступне.',403);
 if(old&&b.material.revision!==old.revision)fail('Матеріал змінено в іншому вікні. Відкрийте актуальну версію.',409);
 let data;try{data=validateMaterial(b.material,u,await allRows('kd_catalog?deleted_at=is.null'),old)}catch(e){fail(e.message)}
 data={...data,types:[...new Set(data.blocks.map(x=>x.type))],updated_at:new Date().toISOString(),revision:(old?.revision||0)+1};
 const saved=await db(old?`kd_materials?id=eq.${id}&revision=eq.${old.revision}`:'kd_materials',old?'PATCH':'POST',old?data:{...data,id,owner:u.id,author_name:u.name});if(!saved.length)fail('Матеріал змінено. Оновіть сторінку.',409);
 if(data.section&&data.topic&&data.visibility!=='draft')await db('kd_material_topics?on_conflict=subject,section,topic','POST',{subject:data.subject,section:data.section,topic:data.topic},{Prefer:'resolution=ignore-duplicates,return=representation'});
 return {material:saved[0]};
 }
 if(a==='materialTrash'){teacher(u);const m=await one(`kd_materials?id=eq.${ids(b.id)}`);if(!m||!editable(m,u))fail('Матеріал недоступний.',404);const rows=await db(`kd_materials?id=eq.${m.id}&revision=eq.${m.revision}`,'PATCH',{deleted_at:b.restore?null:new Date().toISOString(),revision:m.revision+1,updated_at:new Date().toISOString()});if(!rows.length)fail('Стан змінився. Оновіть список.',409);return {ok:true};}
 if(a==='materialFavorite'){login();await get();if(b.selected)await db('kd_material_favorites?on_conflict=user_id,material_id','POST',{user_id:u.id,material_id:b.id},{Prefer:'resolution=ignore-duplicates,return=representation'});else await db(`kd_material_favorites?user_id=eq.${u.id}&material_id=eq.${b.id}`,'DELETE');return {ok:true};}
 if(a==='materialView'){const m=await get();await limit('material-view:'+ip,200);await db('kd_material_views?on_conflict=material_id,viewer,day','POST',{material_id:m.id,viewer:await digest('material:'+m.id+':'+(u?.id||ip)),day:new Date().toISOString().slice(0,10)},{Prefer:'resolution=ignore-duplicates,return=representation'});return {ok:true};}
 if(a==='materialReport'){login();await get();await limit('material-report:'+u.id,10);const reason=String(b.reason||'').trim();if(reason.length<5||reason.length>2000)fail('Опишіть причину (5–2000 символів).');await db('kd_material_reports','POST',{material_id:b.id,user_id:u.id,reason});return {ok:true};}
 if(a==='materialMergeTopics'){admin(u);const from=ids(b.from),to=ids(b.to);if(from===to)fail('Оберіть дві різні теми.');await db('rpc/kd_merge_material_topics','POST',{p_from:from,p_to:to});return {ok:true};}
 if(a==='materialReports'){admin(u);return {reports:await allRows('kd_material_reports?resolved=eq.false&order=created_at.desc,id')};}
 if(a==='materialResolve'){admin(u);await db(`kd_material_reports?id=eq.${ids(b.id)}`,'PATCH',{resolved:true});return {ok:true};}
 fail('Невідома дія бібліотеки.',400);
};}
