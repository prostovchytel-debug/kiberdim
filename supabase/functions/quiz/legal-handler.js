export function legalHandler({db,one,allRows,rpc,admin,fail,ids,limit}){
 const code=x=>{if(!/^KD-0[1-8]$/.test(x||''))fail('Документ не знайдено.',404);return x;};
 const revision=x=>{if(!Number.isSafeInteger(x)||x<1)fail('Оновіть чернетку.');return x;};
 const publicFields='id,code,version,title,confirmation,body,sha256,published_at';
 const latest=rows=>[...new Map([...rows].reverse().map(v=>[v.code,v])).values()].sort((a,b)=>a.code.localeCompare(b.code));
 return async (b,u,ip)=>{
  const a=b.action;
  if(a==='legalPublic'){
   await limit('legal-public:'+ip,120,300);
   const versions=await allRows('kd_legal_versions?visibility=eq.public&select='+publicFields+'&order=version.desc,id');
   const documents=latest(versions),mine=u&&!u.must_change?await allRows('kd_legal_acceptances?user_id=eq.'+u.id+'&select=version_id,kind,created_at&order=created_at.desc,id'):[];
   return {documents:documents.map(v=>({...v,confirmed:mine.some(x=>x.version_id===v.id)}))};
  }
  if(a==='legalConfirm'){
   if(!u||u.must_change)fail('Увійдіть до кабінету.',403);
   if(!['acknowledge','accept'].includes(b.kind))fail('Невідомий тип підтвердження.');
   if(b.kind==='accept'&&!['teacher','admin'].includes(u.role))fail('Прийняття умов через учнівський акаунт недоступне. Ознайомлення не замінює підтвердження представника.',403);
   await rpc('kd_legal_confirm',{p_user:u.id,p_version:ids(b.versionId),p_kind:b.kind});return {ok:true};
  }
  if(a==='legalMine'){
   if(!u||u.must_change)fail('Увійдіть до кабінету.',403);
   const records=await allRows('kd_legal_acceptances?user_id=eq.'+u.id+'&select=id,kind,created_at,kd_legal_versions('+publicFields+')&order=created_at.desc,id');
   return {records};
  }
  admin(u);if(u.must_change)fail('Спочатку змініть пароль.',403);
  if(a==='legalAdmin'){
   const documents=await allRows('kd_legal_documents?order=code'),versions=await allRows('kd_legal_versions?select=id,code,version,title,visibility,sha256,published_at,change_note&order=version.desc,id');
   return {documents,versions};
  }
  if(a==='legalVersion'){
   const version=await one('kd_legal_versions?id=eq.'+ids(b.id));if(!version)fail('Редакцію не знайдено.',404);return {version};
  }
  if(a==='legalSave'){
   if(typeof b.body!=='string'||!b.body.trim()||b.body.length>40000)fail('Текст: від 1 до 40 000 символів.');
   await rpc('kd_legal_save',{p_actor:u.id,p_code:code(b.code),p_revision:revision(b.revision),p_body:b.body});return {ok:true};
  }
  if(a==='legalPublish'){
   if(b.reviewed!==true||typeof b.note!=='string'||b.note.trim().length<5||b.note.length>1000)fail('Потрібне погодження та опис змін.');
   await rpc('kd_legal_publish',{p_actor:u.id,p_code:code(b.code),p_revision:revision(b.revision),p_note:b.note});return {ok:true};
  }
  if(a==='legalRegistry'){
   const offset=Number.isInteger(b.offset)&&b.offset>=0?Math.min(b.offset,100000):0;
   const records=await db('kd_legal_acceptances?select=id,user_id,kind,created_at,kd_legal_versions(code,version,title,sha256)&order=created_at.desc,id&offset='+offset+'&limit=100');
   const users=await allRows('kd_users?select=id,name,role,class_name&order=id'),map=new Map(users.map(x=>[x.id,x]));
   return {records:records.map(x=>({...x,user:map.get(x.user_id)||null})),offset,more:records.length===100};
  }
  if(a==='legalEvents'){
   const offset=Number.isInteger(b.offset)&&b.offset>=0?Math.min(b.offset,100000):0;
   const events=await db('kd_rights_events?order=created_at.desc,id&offset='+offset+'&limit=100');
   return {events,offset,more:events.length===100};
  }
  fail('Невідома правова дія.',404);
 };
}
