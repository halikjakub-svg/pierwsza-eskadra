-- Pierwsza Eskadra: shared best score of each mission ("Rekord eskadry").
-- Run after leaderboard.sql (it uses the private schema and salt from there).
-- Paste the whole file into Supabase → SQL Editor → Run. Running it again is safe.
--
-- A player sends their mission bests in one batch through submit_stages(); the batch is
-- checked row by row and counts once against the same per-address limit as scores.

create table if not exists public.stage_scores (
  id bigint generated always as identity primary key,
  stage numeric(6,2) not null check (stage > 0 and stage < 100),
  name text not null check (name ~ '^[AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻ]{3,4}$'),
  score integer not null check (score between 0 and 10000000),
  kills integer not null check (kills between 0 and 10000),
  created_at timestamptz not null default now()
);
create index if not exists stage_scores_stage_score on public.stage_scores (stage, score desc, kills desc);

alter table public.stage_scores enable row level security;
drop policy if exists "everyone reads stage scores" on public.stage_scores;
create policy "everyone reads stage scores" on public.stage_scores for select to anon, authenticated using (true);
grant select on public.stage_scores to anon, authenticated;
revoke insert, update, delete on public.stage_scores from anon, authenticated;

-- The best entry of each mission (earliest wins a tie).
create or replace view public.stage_best with (security_invoker = on) as
  select distinct on (stage) stage, name, score, kills
  from public.stage_scores
  order by stage, score desc, kills desc, created_at asc;
grant select on public.stage_best to anon, authenticated;

create or replace function public.submit_stages(p_name text, p_rows jsonb)
returns void
language plpgsql
security definer
set search_path = public, private
as $$
declare
  ip text := split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for', ''), ',', 1);
  h text;
  r jsonb;
begin
  if p_name is null or p_name !~ '^[AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻ]{3,4}$' then raise exception 'bad name'; end if;
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) not between 1 and 60 then raise exception 'bad rows'; end if;
  select md5(trim(ip) || salt) into h from private.secrets limit 1;
  delete from private.score_hits where at < now() - interval '1 day';
  if (select count(*) from private.score_hits where ip_hash = h and at > now() - interval '1 minute') >= 3
     or (select count(*) from private.score_hits where ip_hash = h) >= 60 then
    raise exception 'too many scores, try later';
  end if;
  insert into private.score_hits (ip_hash) values (h);
  for r in select * from jsonb_array_elements(p_rows) loop
    -- rows that fail the table checks are skipped, the others are kept
    begin
      insert into public.stage_scores (stage, name, score, kills)
      values ((r->>'stage')::numeric, p_name, (r->>'score')::integer, (r->>'kills')::integer);
    exception when others then null;
    end;
  end loop;
end;
$$;

revoke all on function public.submit_stages(text, jsonb) from public;
grant execute on function public.submit_stages(text, jsonb) to anon, authenticated;
