-- V206 : exécuter une fois dans Supabase SQL Editor, avant le déploiement.
-- Ne modifie aucune table existante, aucun compte, score, like ou compteur du journal.
-- Compte les navigateurs distincts depuis activation ; pas les personnes physiques.
begin;
create table if not exists public.tssr_v206_visitors (
  visitor_id uuid primary key
);
alter table public.tssr_v206_visitors enable row level security;
revoke all on table public.tssr_v206_visitors from public, anon, authenticated;
create or replace function public.tssr_v206_visitor_count()
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.tssr_v206_visitors;
$$;
create or replace function public.tssr_v206_register_visitor(p_visitor_id uuid)
returns bigint language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor_id is null then raise exception 'Identifiant requis'; end if;
  insert into public.tssr_v206_visitors(visitor_id) values (p_visitor_id) on conflict do nothing;
  return (select count(*) from public.tssr_v206_visitors);
end;
$$;
revoke all on function public.tssr_v206_visitor_count() from public;
revoke all on function public.tssr_v206_register_visitor(uuid) from public;
grant execute on function public.tssr_v206_visitor_count() to anon,authenticated;
grant execute on function public.tssr_v206_register_visitor(uuid) to anon,authenticated;
commit;
-- Lecture seule :
select public.tssr_v206_visitor_count() as visiteurs;
