alter table public.kd_sessions add column mode text not null default 'graded' check(mode in ('graded','diagnostic','practice'));
alter table public.kd_tests add column practice_only boolean not null default false;
create function public.kd_guard_test_mode() returns trigger language plpgsql security invoker set search_path='' as $$
declare t public.kd_tests;
begin
 select * into t from public.kd_tests where id=new.test_id for update;
 if t.id is null or t.deleted_at is not null or t.moderation_blocked_at is not null then raise exception 'Тест недоступний.';end if;
 if new.mode='practice' then
  if exists(select 1 from public.kd_sessions where test_id=new.test_id and mode<>'practice') then raise exception 'Для тренування потрібен окремий тест, який не використовувався для оцінювання чи діагностики.';end if;
  update public.kd_tests set practice_only=true where id=new.test_id;
 elsif t.practice_only then raise exception 'Тренувальний тест не можна використовувати для оцінювання чи діагностики.';
 end if;
 return new;
end $$;
revoke all on function public.kd_guard_test_mode() from public,anon,authenticated;
grant execute on function public.kd_guard_test_mode() to service_role;
create trigger kd_a_guard_test_mode before insert on public.kd_sessions for each row execute function public.kd_guard_test_mode();
create function public.kd_guard_attempt_mode() returns trigger language plpgsql security invoker set search_path='' as $$
declare m text;
begin
 select mode into m from public.kd_sessions where id=new.session_id;
 if m='practice' then raise exception 'Тренування не зберігає спроб.';end if;
 if m='diagnostic' then
  if new.user_id is not null or new.name<>'' then raise exception 'Діагностика не приймає імен або профілів.';end if;
 end if;
 return new;
end $$;
revoke all on function public.kd_guard_attempt_mode() from public,anon,authenticated;
grant execute on function public.kd_guard_attempt_mode() to service_role;
create trigger kd_guard_attempt_mode before insert or update of name,user_id on public.kd_attempts for each row execute function public.kd_guard_attempt_mode();