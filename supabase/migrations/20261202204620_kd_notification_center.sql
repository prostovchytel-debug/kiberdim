-- KD notification center: service-only, scoped to authenticated platform accounts.
create table public.kd_notification_reads (
 user_id uuid not null references public.kd_users(id) on delete cascade,
 event_key text not null check (length(event_key) between 1 and 100),
 read_at timestamptz not null default now(),
 primary key(user_id,event_key)
);
create table public.kd_announcements (
 id uuid primary key default gen_random_uuid(),
 author_id uuid references public.kd_users(id) on delete set null,
 audience text not null check (audience in ('all','staff','students')),
 title text not null check (length(title) between 1 and 100),
 body text not null check (length(body) between 1 and 600),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '30 days')
);
alter table public.kd_notification_reads enable row level security;
alter table public.kd_announcements enable row level security;
revoke all on public.kd_notification_reads,public.kd_announcements from public,anon,authenticated;
grant select,insert,update,delete on public.kd_notification_reads to service_role;
grant select,insert on public.kd_announcements to service_role;
create index kd_notifications_announcement_date on public.kd_announcements(created_at desc);
create index kd_notifications_attempt_finished on public.kd_attempts(session_id,finished_at desc) where done and deleted_at is null;
create or replace function public.kd_notification_feed(p_user uuid)
returns table(event_key text,kind text,title text,body text,occurred_at timestamptz,target_id uuid,read boolean)
language sql stable security invoker set search_path = '' as $$
 with u as (
  select id,role,class_name,created_at from public.kd_users
  where id=p_user and blocked=false and deleted_at is null and must_change=false
 ), events as (
  select 'session:'||s.id as event_key,'session'::text as kind,'Розпочато тестування'::text as title,
    s.title as body,s.created_at as occurred_at,s.id as target_id
  from u join public.kd_sessions s on s.owner=u.id
  where u.role in ('admin','teacher') and s.deleted_at is null and s.moderated_at is null
    and s.status in ('active','paused')
  union all
  select 'closed:'||s.id,'closed','Завершено тестування',s.title,s.ended_at,s.id
  from u join public.kd_sessions s on s.owner=u.id
  where u.role in ('admin','teacher') and s.deleted_at is null and s.moderated_at is null and s.status='closed'
  union all
  select 'work:'||a.id,'work','Нова завершена робота',s.title||' · '||coalesce(nullif(a.class_name,''),'Без класу'),a.finished_at,s.id
  from u join public.kd_sessions s on s.owner=u.id
  join public.kd_attempts a on a.session_id=s.id
  where u.role in ('admin','teacher') and s.mode='graded' and s.deleted_at is null and s.moderated_at is null
    and a.done and a.deleted_at is null
  union all
  select 'assignment:'||s.id,'assignment','Тестування для твого класу',s.title||' · '||s.subject||' · Код: '||s.code,s.created_at,s.id
  from u join public.kd_sessions s on u.class_name=any(s.classes)
  where u.role='student' and s.mode='graded' and s.deleted_at is null and s.moderated_at is null and s.status='active'
    and not exists(select 1 from public.kd_attempts a where a.session_id=s.id and a.user_id=u.id and a.deleted_at is null)
  union all
  select 'result:'||a.id,'result','Результат готовий',s.title||' · '||s.subject,a.finished_at,a.id
  from u join public.kd_attempts a on a.user_id=u.id
  join public.kd_sessions s on s.id=a.session_id
  where u.role='student' and s.mode='graded' and a.done and a.deleted_at is null and s.deleted_at is null and s.moderated_at is null
  union all
  select 'material:'||m.id,'material','Новий навчальний матеріал',m.title||' · '||m.subject,m.created_at,m.id
  from u join public.kd_materials m on u.role='student'
  where m.deleted_at is null and m.moderation_blocked_at is null and m.visibility in ('public','classes')
    and (case when coalesce(cardinality(m.classes),0)>0 then u.class_name=any(m.classes)
      else substring(u.class_name from '^[0-9]+')::integer=any(m.grades) end)
  union all
  select 'announcement:'||n.id,'announcement',n.title,n.body,n.created_at,n.id
  from u join public.kd_announcements n on (n.audience='all' or (n.audience='staff' and u.role in ('admin','teacher')) or (n.audience='students' and u.role='student'))
  where n.expires_at>now()
 ), recent as (
  select e.* from events e cross join u
  where e.occurred_at>=greatest(now()-interval '30 days',u.created_at)
  order by e.occurred_at desc,e.event_key limit 100
 )
 select e.event_key,e.kind,e.title,e.body,e.occurred_at,e.target_id,(r.event_key is not null) as read
 from recent e left join public.kd_notification_reads r on r.user_id=p_user and r.event_key=e.event_key
 order by e.occurred_at desc,e.event_key;
$$;
revoke all on function public.kd_notification_feed(uuid) from public,anon,authenticated;
grant execute on function public.kd_notification_feed(uuid) to service_role;
