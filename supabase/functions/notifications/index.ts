// Separate service for notifications; custom KD authentication, same token rules as quiz.
const URL=Deno.env.get('SUPABASE_URL')!,KEY=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type, apikey, x-kd-token, authorization','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
class HttpError extends Error{status:number;constructor(message:string,status=400){super(message);this.status=status;}}
const fail=(message:string,status=400):never=>{throw new HttpError(message,status);};
async function db(path:string,method='GET',body?:unknown,prefer='return=representation'){
 const r=await fetch(URL+'/rest/v1/'+path,{method,headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json',Prefer:prefer},body:body===undefined?undefined:JSON.stringify(body)});
 if(!r.ok)throw new HttpError('Не вдалося виконати запит до центру сповіщень.',503);
 const raw=await r.text();return raw?JSON.parse(raw):null;
}
const digest=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('');
async function userFor(raw:string){
 if(!/^[a-f0-9]{64}$/.test(raw))fail('Увійдіть до кабінету.',401);
 const [session]=await db('kd_auth?select=user_id,version&token_hash=eq.'+await digest(raw)+'&expires_at=gt.'+encodeURIComponent(new Date().toISOString()));
 if(!session)fail('Сеанс входу завершився.',401);
 const [user]=await db('kd_users?select=id,role,must_change&id=eq.'+session.user_id+'&blocked=eq.false&deleted_at=is.null&auth_version=eq.'+session.version);
 if(!user||user.must_change||!['admin','teacher','student'].includes(user.role))fail('Сповіщення недоступні.',403);
 return user;
}
const feed=(id:string)=>db('rpc/kd_notification_feed','POST',{p_user:id});
async function limit(id:string,action:string,max:number){
 if(!await db('rpc/kd_limit','POST',{p_key:await digest('notifications:'+id+':'+action),p_max:max,p_seconds:600}))fail('Забагато запитів. Спробуйте пізніше.',429);
}
async function readBody(req:Request){
 const reader=req.body?.getReader();if(!reader)fail('Неправильний запит.');
 let size=0,raw='';const decoder=new TextDecoder();
 while(true){const {done,value}=await reader!.read();if(done)break;size+=value.byteLength;if(size>16000){await reader!.cancel();fail('Завеликий запит.',413);}raw+=decoder.decode(value,{stream:true});}
 raw+=decoder.decode();try{return JSON.parse(raw);}catch{fail('Неправильний формат запиту.');}
}
Deno.serve(async(req:Request)=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 try{
  if(req.method!=='POST')fail('Використайте POST.',405);
  const u=await userFor(req.headers.get('x-kd-token')||''),b=await readBody(req);
  if(!b||typeof b!=='object'||Array.isArray(b))fail('Неправильний запит.');
  const action=b.action;
  if(action==='list'){await limit(u.id,'list',120);return Response.json({items:await feed(u.id)},{headers:cors});}
  if(action==='read'){
   await limit(u.id,'read',120);
   if(!Array.isArray(b.keys)||b.keys.length>100||b.keys.some((v:unknown)=>typeof v!=='string'||v.length>100))fail('Перевірте сповіщення.');
   const visible=await feed(u.id),wanted=new Set(b.keys),keys=visible.filter((e:any)=>wanted.has(e.event_key)&&!e.read).map((e:any)=>({user_id:u.id,event_key:e.event_key}));
   if(keys.length)await db('kd_notification_reads?on_conflict=user_id,event_key','POST',keys,'resolution=ignore-duplicates,return=minimal');
   return Response.json({items:await feed(u.id)},{headers:cors});
  }
  if(action==='dismiss'||action==='dismissAllRead'){
   await limit(u.id,'dismiss',120);
   // Only existing read markers can be dismissed, always scoped to authenticated user.
   let query='kd_notification_reads?user_id=eq.'+u.id+'&dismissed_at=is.null';
   if(action==='dismiss'){
    if(typeof b.key!=='string'||!/^(session|closed|work|assignment|result|material|announcement):[a-f0-9-]{36}$/.test(b.key))fail('Перевірте сповіщення.');
    query+='&event_key=eq.'+encodeURIComponent(b.key);
   }
   await db(query,'PATCH',{dismissed_at:new Date().toISOString()},'return=minimal');
   return Response.json({items:await feed(u.id)},{headers:cors});
  }
  if(action==='publish'){
   if(u.role!=='admin')fail('Лише адміністратор.',403);await limit(u.id,'publish',10);
   const title=typeof b.title==='string'?b.title.trim():'',body=typeof b.body==='string'?b.body.trim():'';
   if(!title||title.length>100||!body||body.length>600||!['all','staff','students'].includes(b.audience))fail('Перевірте заголовок, текст і отримувачів.');
   await db('kd_announcements','POST',{author_id:u.id,audience:b.audience,title,body},'return=minimal');
   return Response.json({items:await feed(u.id)},{headers:cors});
  }
  fail('Невідома дія.',404);
 }catch(e){return Response.json({error:e instanceof HttpError?e.message:'Помилка центру сповіщень.'},{status:e instanceof HttpError?e.status:500,headers:cors});}
});
