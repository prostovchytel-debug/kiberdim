begin;
create function public.kd_merge_material_topics(p_from uuid,p_to uuid) returns void
language plpgsql security invoker set search_path = public, pg_temp as $$
declare a public.kd_material_topics; b public.kd_material_topics;
begin
 if p_from=p_to then raise exception 'Оберіть різні теми.'; end if;
 perform id from public.kd_material_topics where id in (p_from,p_to) order by id for update;
 select * into a from public.kd_material_topics where id=p_from;
 select * into b from public.kd_material_topics where id=p_to;
 if a.id is null or b.id is null or a.subject<>b.subject then raise exception 'Оберіть дві теми одного предмета.'; end if;
 update public.kd_materials set section=b.section,topic=b.topic,updated_at=now(),revision=revision+1 where subject=a.subject and section=a.section and topic=a.topic;
 delete from public.kd_material_topics where id=p_from;
end;
$$;
revoke all on function public.kd_merge_material_topics(uuid,uuid) from public,anon,authenticated;
grant execute on function public.kd_merge_material_topics(uuid,uuid) to service_role;
commit;
