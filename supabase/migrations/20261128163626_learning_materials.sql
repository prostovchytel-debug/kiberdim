begin;
create table public.kd_materials (
 id uuid primary key, owner uuid not null references public.kd_users(id), author_name text not null,
 title text not null, subject text not null, grades integer[] not null default '{}', classes text[] not null default '{}',
 section text not null default '', topic text not null default '', description text not null default '', cover text not null default '', keywords text[] not null default '{}',
 visibility text not null default 'draft' check (visibility in ('draft','public','classes')), allow_copy boolean not null default false,
 "skillIds" text[] not null default '{}', "resultGroupIds" text[] not null default '{}', blocks jsonb not null default '[]', types text[] not null default '{}',
 revision integer not null default 1, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), deleted_at timestamptz
);
create index on public.kd_materials(owner, updated_at desc);
create index on public.kd_materials(visibility,updated_at desc) where deleted_at is null;
create table public.kd_material_topics(id uuid primary key default gen_random_uuid(),subject text not null,section text not null,topic text not null,unique(subject,section,topic));
create table public.kd_material_favorites(user_id uuid references public.kd_users(id) on delete cascade,material_id uuid references public.kd_materials(id) on delete cascade,primary key(user_id,material_id));
create index on public.kd_material_favorites(material_id);
create table public.kd_material_views(material_id uuid references public.kd_materials(id) on delete cascade,viewer text not null,day date not null,primary key(material_id,viewer,day));
create table public.kd_material_reports(id uuid primary key default gen_random_uuid(),material_id uuid not null references public.kd_materials(id),user_id uuid not null references public.kd_users(id),reason text not null,resolved boolean not null default false,created_at timestamptz not null default now());
create index on public.kd_material_reports(material_id);
create index on public.kd_material_reports(user_id);
alter table public.kd_materials enable row level security;
alter table public.kd_material_topics enable row level security;
alter table public.kd_material_favorites enable row level security;
alter table public.kd_material_views enable row level security;
alter table public.kd_material_reports enable row level security;
-- The quiz API authenticates kd_auth sessions and checks ownership/access on every action.
revoke all on public.kd_materials,public.kd_material_topics,public.kd_material_favorites,public.kd_material_views,public.kd_material_reports from public,anon,authenticated;
grant all on public.kd_materials,public.kd_material_topics,public.kd_material_favorites,public.kd_material_views,public.kd_material_reports to service_role;
commit;
