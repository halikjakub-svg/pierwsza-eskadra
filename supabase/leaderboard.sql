-- Pierwsza Eskadra: shared record table for all players.
-- Paste the whole file into Supabase → SQL Editor → Run. Running it again is safe.
--
-- Players can read the list and add a score only through submit_score(), which checks the
-- campaign, the nick (3–4 letters, Polish letters allowed) and the score, and limits how
-- often one address may post. The address is kept only as a salted hash, for one day.

create schema if not exists private;

create table if not exists public.scores (
  id bigint generated always as identity primary key,
  campaign smallint not null check (campaign between 0 and 9),
  name text not null check (name ~ '^[AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻ]{3,4}$'),
  score integer not null check (score between 1 and 10000000),
  created_at timestamptz not null default now()
);
create index if not exists scores_campaign_score on public.scores (campaign, score desc);

alter table public.scores enable row level security;
drop policy if exists "everyone reads scores" on public.scores;
create policy "everyone reads scores" on public.scores for select to anon, authenticated using (true);
grant usage on schema public to anon, authenticated;
grant select on public.scores to anon, authenticated;
revoke insert, update, delete on public.scores from anon, authenticated;

-- Not exposed through the API: posting limits and the salt for hashing addresses.
create table if not exists private.score_hits (ip_hash text not null, at timestamptz not null default now());
create index if not exists score_hits_ip_at on private.score_hits (ip_hash, at);
create table if not exists private.secrets (salt text not null);
insert into private.secrets (salt) select gen_random_uuid()::text where not exists (select 1 from private.secrets);
revoke all on schema private from anon, authenticated;

create or replace function public.submit_score(p_campaign smallint, p_name text, p_score integer)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
declare
  ip text := split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for', ''), ',', 1);
  h text;
begin
  if p_campaign is null or p_campaign not between 0 and 9 then raise exception 'bad campaign'; end if;
  if p_name is null or p_name !~ '^[AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻ]{3,4}$' then raise exception 'bad name'; end if;
  if p_score is null or p_score not between 1 and 10000000 then raise exception 'bad score'; end if;
  select md5(trim(ip) || salt) into h from private.secrets limit 1;
  delete from private.score_hits where at < now() - interval '1 day';
  if (select count(*) from private.score_hits where ip_hash = h and at > now() - interval '1 minute') >= 3
     or (select count(*) from private.score_hits where ip_hash = h) >= 60 then
    raise exception 'too many scores, try later';
  end if;
  insert into private.score_hits (ip_hash) values (h);
  insert into public.scores (campaign, name, score) values (p_campaign, p_name, p_score);
end;
$$;

revoke all on function public.submit_score(smallint, text, integer) from public;
grant execute on function public.submit_score(smallint, text, integer) to anon, authenticated;
