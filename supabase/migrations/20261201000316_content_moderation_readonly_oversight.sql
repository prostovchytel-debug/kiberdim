alter table public.kd_tests add column moderation_blocked_at timestamptz, add column moderation_reason text;
alter table public.kd_materials add column moderation_blocked_at timestamptz, add column moderation_reason text;
alter table public.kd_sessions add column moderated_at timestamptz;
create table public.kd_moderation_events(
 id bigint generated always as identity primary key,
 actor uuid not null, content_kind text not null check(content_kind in ('test','material')), content_id uuid not null,
 action text not null check(action in ('block','unblock')), reason text not null check(char_length(reason) between 5 and 2000),
 created_at timestamptz not null default now()
);
alter table public.kd_moderation_events enable row level security;
revoke all on public.kd_moderation_events from public,anon,authenticated;
grant select,insert on public.kd_moderation_events to service_role;
create function public.kd_moderate_content(p_actor uuid,p_kind text,p_id uuid,p_block boolean,p_reason text) returns void
language plpgsql security invoker set search_path='' as $$
declare stamp timestamptz; existing timestamptz; found_id uuid;
begin
 if not exists(select 1 from public.kd_users where id=p_actor and role='admin' and not blocked and not must_change and deleted_at is null) then raise exception 'Лише адміністратор.'; end if;
 if p_block is null or p_reason is null or char_length(trim(p_reason)) not between 5 and 2000 then raise exception 'Укажіть причину (5–2000 символів).'; end if;
 stamp=case when p_block then now() else null end;
 if p_kind='test' then
  select id,moderation_blocked_at into found_id,existing from public.kd_tests where id=p_id and deleted_at is null for update;
  if found_id is null then raise exception 'Тест не знайдено.'; end if;
  if (existing is not null)=p_block then raise exception 'Стан вже змінено. Оновіть список.'; end if;
  update public.kd_tests set moderation_blocked_at=stamp,moderation_reason=case when p_block then trim(p_reason) else null end where id=p_id;
  if p_block then
   update public.kd_sessions set moderated_at=coalesce(moderated_at,now()),status=case when status in ('active','paused') then 'cancelled' else status end,ended_at=case when status in ('active','paused') then now() else ended_at end,revision=revision+1 where test_id=p_id;
  end if;
 elsif p_kind='material' then
  select id,moderation_blocked_at into found_id,existing from public.kd_materials where id=p_id and deleted_at is null for update;
  if found_id is null then raise exception 'Матеріал не знайдено.'; end if;
  if (existing is not null)=p_block then raise exception 'Стан вже змінено. Оновіть список.'; end if;
  update public.kd_materials set moderation_blocked_at=stamp,moderation_reason=case when p_block then trim(p_reason) else null end,revision=revision+1 where id=p_id;
 else raise exception 'Невідомий тип контенту.'; end if;
 insert into public.kd_moderation_events(actor,content_kind,content_id,action,reason) values(p_actor,p_kind,p_id,case when p_block then 'block' else 'unblock' end,trim(p_reason));
end $$;
revoke all on function public.kd_moderate_content(uuid,text,uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.kd_moderate_content(uuid,text,uuid,boolean,text) to service_role;
create function public.kd_guard_moderated_launch() returns trigger language plpgsql security invoker set search_path='' as $$
declare blocked_at timestamptz;
begin
 select moderation_blocked_at into blocked_at from public.kd_tests where id=new.test_id for share;
 if blocked_at is not null then raise exception 'Тест заблоковано модератором.'; end if;
 return new;
end $$;
revoke all on function public.kd_guard_moderated_launch() from public,anon,authenticated;
grant execute on function public.kd_guard_moderated_launch() to service_role;
create trigger kd_guard_moderated_launch before insert on public.kd_sessions for each row execute function public.kd_guard_moderated_launch();