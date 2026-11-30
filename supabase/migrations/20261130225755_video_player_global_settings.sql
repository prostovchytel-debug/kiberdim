create table public.kd_video_settings (
 id integer primary key check (id=1),
 enabled boolean not null default true,
 updated_at timestamptz not null default now()
);
alter table public.kd_video_settings enable row level security;
revoke all on table public.kd_video_settings from public, anon, authenticated;
grant select, update on table public.kd_video_settings to service_role;
insert into public.kd_video_settings(id,enabled) values(1,true);
