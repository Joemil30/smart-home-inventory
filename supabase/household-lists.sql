-- Additive V1 extension after account-security and account-deletion.
-- Operations are serialized by stocked_lock_scope. No changes to existing rows.
begin;
create or replace function public.stocked_home_revision(target uuid) returns bigint
language plpgsql security definer set search_path='' as $$
begin
  perform public.stocked_lock_scope('household',target);
  -- Each accepted write increments one version, including tombstones.
  return (select coalesce(sum(version),0) from public.stocked_records
    where scope_type='household' and scope_id=target);
end $$;

-- Store just the shopping text needed to recover a list, without photos,
-- identity, credentials, or a copy of the entire inventory.
create table if not exists public.stocked_list_history (
  id bigint generated always as identity primary key,
  home_id uuid not null references public.stocked_homes(id) on delete cascade,
  saved_at timestamptz not null default clock_timestamp(),
  lists jsonb not null
);
create index if not exists stocked_history_by_home on public.stocked_list_history(home_id,id desc);
alter table public.stocked_list_history enable row level security;
revoke all on public.stocked_list_history from public,anon,authenticated;

create or replace function public.stocked_capture_lists() returns trigger
language plpgsql security definer set search_path='' as $$
declare snapshot jsonb;
begin
  select jsonb_agg(jsonb_build_object(
      'store',left(coalesce(s.value->>'name','General'),160),
      'name',left(r.body->>'name',512),'qty',left(r.body->>'qty',80),
      'cart',r.body->>'inCart'='true') order by r.record_id)
    into snapshot
    from public.stocked_records r
    left join public.stocked_records layout on layout.scope_type='household' and layout.scope_id=r.scope_id
      and layout.store='meta' and layout.record_id='household' and not layout.deleted
    left join lateral jsonb_array_elements(case when jsonb_typeof(layout.body->'stores')='array'
      then layout.body->'stores' else '[]'::jsonb end) s on s.value->>'id'=r.body->>'store'
    where r.scope_type='household' and r.scope_id=new.scope_id and r.store='shopping'
      and not r.deleted and r.body->>'deleted' is distinct from 'true'
      and (r.body->>'done' is distinct from 'true' or r.body->>'inCart'='true')
      and length(r.body->>'name')>0;
  if snapshot is not null then
    insert into public.stocked_list_history(home_id,lists) values(new.scope_id,snapshot);
    delete from public.stocked_list_history where home_id=new.scope_id and id in
      (select id from public.stocked_list_history where home_id=new.scope_id order by id desc offset 30);
  end if;
  return new;
end $$;
drop trigger if exists stocked_list_checkpoint on public.stocked_records;
create trigger stocked_list_checkpoint after insert or update of version on public.stocked_records
  for each row when (new.scope_type='household' and new.store='shopping')
  execute function public.stocked_capture_lists();

create or replace function public.stocked_list_backups(target uuid,selected bigint default null) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
  perform public.stocked_lock_scope('household',target);
  if not exists (select from public.stocked_members where home_id=target and user_id=auth.uid() and role='owner') then
    raise exception 'Only the household owner can review old lists.' using errcode='42501';
  end if;
  if selected is null then
    return (select coalesce(jsonb_agg(jsonb_build_object('id',id::text,'at',saved_at,
      'count',jsonb_array_length(lists)) order by id desc),'[]'::jsonb)
      from public.stocked_list_history where home_id=target);
  end if;
  return (select lists from public.stocked_list_history where home_id=target and id=selected);
end $$;
revoke all on function public.stocked_capture_lists(),public.stocked_home_revision(uuid),
  public.stocked_list_backups(uuid,bigint) from public,anon,authenticated;
grant execute on function public.stocked_home_revision(uuid),public.stocked_list_backups(uuid,bigint) to authenticated;
commit;
