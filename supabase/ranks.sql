-- Pierwsza Eskadra: the pilot's rank next to each shared record.
-- Run after leaderboard.sql. Paste the whole file into Supabase → SQL Editor → Run.
-- Running it again is safe. Older game versions keep posting through the three-argument
-- submit_score(), which stays as it is; new ones send the rank as a fourth argument.

alter table public.scores add column if not exists rank smallint check (rank between 0 and 10);

create or replace function public.submit_score(p_campaign smallint, p_name text, p_score integer, p_rank smallint)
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
  if p_rank is not null and p_rank not between 0 and 10 then raise exception 'bad rank'; end if;
  select md5(trim(ip) || salt) into h from private.secrets limit 1;
  delete from private.score_hits where at < now() - interval '1 day';
  if (select count(*) from private.score_hits where ip_hash = h and at > now() - interval '1 minute') >= 3
     or (select count(*) from private.score_hits where ip_hash = h) >= 60 then
    raise exception 'too many scores, try later';
  end if;
  insert into private.score_hits (ip_hash) values (h);
  insert into public.scores (campaign, name, score, rank) values (p_campaign, p_name, p_score, p_rank);
end;
$$;

revoke all on function public.submit_score(smallint, text, integer, smallint) from public;
grant execute on function public.submit_score(smallint, text, integer, smallint) to anon, authenticated;
notify pgrst, 'reload schema';
