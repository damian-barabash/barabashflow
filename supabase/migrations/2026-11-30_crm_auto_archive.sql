-- CRM pipeline automation (2026-11-30).
--
-- 1. crm_auto_archive(days): a client we are only WAITING on (automatic next
--    step "Sprawdzić odpowiedź na ofertę" / "Czekam na odpowiedź") that is
--    `days` past the due date and has not written since our last e-mail goes
--    to status 'archive' (out of the list, the board and the "po terminie"
--    bar). Manual next steps (the owner's own to-dos) are never touched.
--    pg_cron: every day 04:10 UTC.
-- 2. A reply brings the client back: edge mail-in sets lead / archive / lost →
--    'contact' on an incoming e-mail, edge leads does the same when a brief is
--    left on /oferta/, and the trigger below does it when someone whose e-mail
--    is already in the CRM sends a form on the site.

create or replace function public.crm_auto_archive(p_days int default 3)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  with gone as (
    update crm_clients c
       set status = 'archive', next_action = null, next_action_at = null
     where c.status in ('lead', 'contact', 'offer')
       and c.next_action in ('Sprawdzić odpowiedź na ofertę', 'Czekam na odpowiedź')
       and c.next_action_at <= (now() at time zone 'Europe/Warsaw')::date - p_days
       and not exists (
         select 1 from crm_activities a
          where a.client_id = c.id and a.kind = 'email' and a.meta->>'dir' = 'in'
            and a.happened_at > coalesce((
              select max(o.happened_at) from crm_activities o
               where o.client_id = c.id and o.kind = 'email' and o.meta->>'dir' = 'out'), '-infinity'::timestamptz))
    returning c.id
  ), logged as (
    insert into crm_activities (client_id, kind, body, meta)
    select id, 'status', 'Brak odpowiedzi ' || p_days || ' dni po terminie: przeniesiono do archiwum (automatycznie).', jsonb_build_object('auto', 'archive')
      from gone
    returning 1
  )
  select count(*) into n from logged;
  return n;
end $$;
revoke all on function public.crm_auto_archive(int) from public, anon;
grant execute on function public.crm_auto_archive(int) to authenticated, service_role;

-- Form on the site from an address that is already a CRM client → link the
-- message, wake the client up (archive / lost / lead → contact) and ask for an
-- answer today. Never blocks the form itself.
create or replace function public.crm_on_submission()
returns trigger language plpgsql security definer set search_path = public as $$
declare cl record;
begin
  begin
    select id, status into cl from crm_clients where lower(email::text) = lower(new.email) limit 1;
    if cl.id is not null then
      if new.client_id is null then new.client_id := cl.id; end if;
      update crm_clients
         set status = case when status in ('archive', 'lost', 'lead') then 'contact' else status end,
             next_action = 'Odpowiedzieć na zapytanie ze strony',
             next_action_at = (now() at time zone 'Europe/Warsaw')::date
       where id = cl.id;
      insert into crm_activities (client_id, kind, body, meta)
      values (cl.id, 'status',
              case when cl.status = 'archive' then 'Napisał przez formularz na stronie: przywrócono z archiwum (automatycznie).'
                   else 'Napisał przez formularz na stronie.' end,
              jsonb_build_object('auto', 'form', 'prev', cl.status, 'source', new.source, 'ref', new.ref));
    end if;
  exception when others then
    raise warning 'crm_on_submission: %', sqlerrm;
  end;
  return new;
end $$;
drop trigger if exists crm_on_submission on public.contact_submissions;
create trigger crm_on_submission before insert on public.contact_submissions
  for each row execute function public.crm_on_submission();

select cron.unschedule('crm-auto-archive') where exists (select 1 from cron.job where jobname = 'crm-auto-archive');
select cron.schedule('crm-auto-archive', '10 4 * * *', $job$select public.crm_auto_archive(3)$job$);
