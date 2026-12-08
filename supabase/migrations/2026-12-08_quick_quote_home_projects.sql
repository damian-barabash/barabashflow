-- 2026-12-08 — quick quote pop-up + editable home projects.
-- 1) The quick quote form asks for ONE contact channel (e-mail OR phone),
--    so e-mail is no longer mandatory — but at least one channel is.
alter table public.contact_submissions alter column email drop not null;
alter table public.contact_submissions drop constraint if exists contact_submissions_channel_chk;
alter table public.contact_submissions add constraint contact_submissions_channel_chk
  check (nullif(btrim(coalesce(email, '')), '') is not null or nullif(btrim(coalesce(phone, '')), '') is not null);

-- 2) "Wybrane realizacje" on the home page = ordered list of project ids in
--    site_settings.home_projects.value_meta.ids (admin → Projekty → panel
--    "Na stronie głównej"). Seeded from the previously starred projects.
insert into public.site_settings (key, value_meta)
select 'home_projects', jsonb_build_object('ids', coalesce(jsonb_agg(id order by sort_order, created_at), '[]'::jsonb))
from public.projects where is_featured and is_published
on conflict (key) do nothing;
