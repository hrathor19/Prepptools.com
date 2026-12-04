-- ═══════════════════════════════════════════════════════════════════════════
-- Admin panel features: team roles, audit log, coupons, payment events &
-- refunds, analytics, scheduled publishing.
--
-- Run once in Supabase → SQL Editor. Safe to re-run (idempotent).
-- Every new table has RLS enabled with NO policies: only the service-role key
-- (server code) can read or write them; the public anon key cannot.
-- ═══════════════════════════════════════════════════════════════════════════

-- ── 1. Team (editor accounts) ──────────────────────────────────────────────
-- Owners come from the ADMIN_ALLOWED_EMAILS env var; editors live here.
create table if not exists public.admin_team (
  email       text primary key check (email = lower(email)),
  role        text not null default 'editor' check (role in ('editor')),
  added_by    text,
  created_at  timestamptz not null default now()
);
alter table public.admin_team enable row level security;

-- ── 2. Audit log ───────────────────────────────────────────────────────────
create table if not exists public.admin_audit_log (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  actor       text not null,           -- email, or "Owner" for password login
  actor_role  text,                    -- admin | editor
  action      text not null,           -- created | updated | deleted | published | refunded | signed_in …
  entity      text not null,           -- post | course | coupon | order | media | team | session …
  entity_id   text,
  summary     text not null,
  ip          text,
  meta        jsonb
);
create index if not exists admin_audit_log_created_idx on public.admin_audit_log (created_at desc);
create index if not exists admin_audit_log_entity_idx  on public.admin_audit_log (entity, entity_id);
alter table public.admin_audit_log enable row level security;

-- ── 3. Coupons ─────────────────────────────────────────────────────────────
create table if not exists public.coupons (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique check (code = upper(code) and length(code) between 3 and 32),
  description    text,
  kind           text not null check (kind in ('percent', 'fixed')),
  value          integer not null check (value > 0),   -- percent: 1–100 · fixed: paise
  cheatsheet_id  text,                                  -- null = every course
  max_uses       integer check (max_uses is null or max_uses > 0),
  used_count     integer not null default 0,
  expires_at     timestamptz,
  active         boolean not null default true,
  created_at     timestamptz not null default now(),
  constraint coupons_percent_range check (kind <> 'percent' or value <= 100)
);
alter table public.coupons enable row level security;

-- Atomic usage counter, called after a coupon order is paid.
create or replace function public.redeem_coupon(p_code text)
returns void language sql security invoker as $$
  update public.coupons set used_count = used_count + 1 where code = upper(p_code);
$$;

-- ── 4. Purchases: coupon + refund columns ──────────────────────────────────
alter table public.purchases add column if not exists coupon_code     text;
alter table public.purchases add column if not exists discount_amount integer not null default 0;
alter table public.purchases add column if not exists refunded_at     timestamptz;
alter table public.purchases add column if not exists refund_id       text;

-- ── 5. Payment events (Razorpay webhooks) ──────────────────────────────────
create table if not exists public.payment_events (
  id                   bigint generated always as identity primary key,
  created_at           timestamptz not null default now(),
  event_id             text unique,     -- x-razorpay-event-id, for idempotency
  event                text not null,   -- payment.failed | payment.captured | refund.processed …
  razorpay_payment_id  text,
  razorpay_order_id    text,
  user_id              text,
  cheatsheet_id        text,
  email                text,
  amount               integer,         -- paise
  status               text,
  error_code           text,
  error_description    text,
  payload              jsonb
);
create index if not exists payment_events_created_idx on public.payment_events (created_at desc);
create index if not exists payment_events_event_idx   on public.payment_events (event, created_at desc);
alter table public.payment_events enable row level security;

-- ── 6. Analytics ───────────────────────────────────────────────────────────
-- Privacy: no IP address, no user id, no cookies — a random per-tab session id only.
create table if not exists public.analytics_events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  type        text not null check (type in ('view', 'search', 'checkout_start')),
  path        text not null,
  ref         text,          -- search query, or course slug for checkout_start
  session_id  text,
  referrer    text,          -- external referring host only
  results     integer        -- search result count (0 = zero-result search)
);
create index if not exists analytics_events_created_idx on public.analytics_events (created_at desc);
create index if not exists analytics_events_type_idx    on public.analytics_events (type, created_at desc);
alter table public.analytics_events enable row level security;

create or replace function public.admin_analytics_totals(p_since timestamptz)
returns table (views bigint, visitors bigint, searches bigint, checkouts bigint)
language sql stable security invoker as $$
  select
    count(*) filter (where type = 'view'),
    count(distinct session_id) filter (where type = 'view'),
    count(*) filter (where type = 'search'),
    count(*) filter (where type = 'checkout_start')
  from public.analytics_events
  where created_at >= p_since;
$$;

create or replace function public.admin_analytics_daily(p_since timestamptz)
returns table (day date, views bigint, visitors bigint)
language sql stable security invoker as $$
  select (created_at at time zone 'Asia/Kolkata')::date as day,
         count(*), count(distinct session_id)
  from public.analytics_events
  where type = 'view' and created_at >= p_since
  group by 1 order by 1;
$$;

-- p_type 'view' groups by path; 'search' / 'checkout_start' group by ref.
create or replace function public.admin_analytics_top(p_since timestamptz, p_type text, p_limit integer default 20, p_zero_only boolean default false)
returns table (key text, hits bigint, visitors bigint)
language sql stable security invoker as $$
  select case when p_type = 'view' then path else lower(trim(ref)) end as key,
         count(*), count(distinct session_id)
  from public.analytics_events
  where type = p_type and created_at >= p_since
    and (p_type = 'view' or coalesce(trim(ref), '') <> '')
    and (not p_zero_only or results = 0)
  group by 1 order by 2 desc limit p_limit;
$$;

revoke all on function public.admin_analytics_totals(timestamptz)                   from public, anon, authenticated;
revoke all on function public.admin_analytics_daily(timestamptz)                    from public, anon, authenticated;
revoke all on function public.admin_analytics_top(timestamptz, text, integer, boolean) from public, anon, authenticated;
revoke all on function public.redeem_coupon(text)                                    from public, anon, authenticated;
grant execute on function public.admin_analytics_totals(timestamptz)                   to service_role;
grant execute on function public.admin_analytics_daily(timestamptz)                    to service_role;
grant execute on function public.admin_analytics_top(timestamptz, text, integer, boolean) to service_role;
grant execute on function public.redeem_coupon(text)                                    to service_role;

-- ── 7. Scheduled publishing ────────────────────────────────────────────────
alter table public.blog_posts  add column if not exists publish_at timestamptz;
alter table public.cheatsheets add column if not exists publish_at timestamptz;

-- Publishes everything whose time has come; returns how many rows changed.
create or replace function public.publish_scheduled()
returns integer language plpgsql security invoker as $$
declare n1 integer; n2 integer;
begin
  update public.blog_posts  set published = true,    publish_at = null
   where published = false    and publish_at is not null and publish_at <= now();
  get diagnostics n1 = row_count;
  update public.cheatsheets set is_published = true, publish_at = null
   where is_published = false and publish_at is not null and publish_at <= now();
  get diagnostics n2 = row_count;
  return n1 + n2;
end;
$$;
revoke all on function public.publish_scheduled() from public, anon, authenticated;
grant execute on function public.publish_scheduled() to service_role;

-- Run it every minute with pg_cron. If pg_cron isn't available on your
-- plan this block just prints a notice; the app also publishes due items
-- whenever an admin opens the panel, and via GET /api/cron/publish.
do $$
begin
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname = 'publish-scheduled';
  perform cron.schedule('publish-scheduled', '* * * * *', 'select public.publish_scheduled()');
exception when others then
  raise notice 'pg_cron not scheduled (%). Enable it under Database → Extensions, then re-run this block.', sqlerrm;
end;
$$;

-- ── 8. One purchase per Razorpay order ─────────────────────────────────────
-- Stops a double insert when the verify call and the webhook race each other.
-- Skipped with a notice if duplicate order ids already exist.
do $$
begin
  create unique index if not exists purchases_razorpay_order_id_key on public.purchases (razorpay_order_id);
exception when others then
  raise notice 'purchases_razorpay_order_id_key not created (%). Remove duplicate razorpay_order_id rows and re-run.', sqlerrm;
end;
$$;

-- ── 9. Partial refunds ─────────────────────────────────────────────────────
-- Total refunded so far (paise). Full refund → status 'refunded' (access removed);
-- partial refund → stays 'completed' with access, revenue counts amount − refunded_amount.
alter table public.purchases add column if not exists refunded_amount integer not null default 0;

-- ── 10. Coupon reservations (exact usage limits) ───────────────────────────
-- A checkout reserves one use of a coupon for 30 minutes (checkout itself
-- times out after 25). Limits count used + live reservations under a row
-- lock, so simultaneous buyers can never exceed max_uses.
create table if not exists public.coupon_reservations (
  id          uuid primary key default gen_random_uuid(),
  code        text not null,
  user_id     text not null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '30 minutes'
);
create index if not exists coupon_reservations_code_idx on public.coupon_reservations (code, expires_at);
alter table public.coupon_reservations enable row level security;

-- Returns a reservation id, or null if the coupon can't be used right now.
create or replace function public.claim_coupon(p_code text, p_user text)
returns uuid language plpgsql security invoker as $$
declare
  c    public.coupons%rowtype;
  held integer;
  rid  uuid;
begin
  select * into c from public.coupons where code = upper(p_code) for update;
  if not found or not c.active or (c.expires_at is not null and c.expires_at <= now()) then
    return null;
  end if;

  delete from public.coupon_reservations where code = c.code and expires_at <= now();

  -- Same buyer retrying checkout keeps their existing slot.
  select id into rid from public.coupon_reservations where code = c.code and user_id = p_user limit 1;
  if rid is not null then
    update public.coupon_reservations set expires_at = now() + interval '30 minutes' where id = rid;
    return rid;
  end if;

  if c.max_uses is not null then
    select count(*) into held from public.coupon_reservations where code = c.code;
    if c.used_count + held >= c.max_uses then return null; end if;
  end if;

  insert into public.coupon_reservations (code, user_id) values (c.code, p_user) returning id into rid;
  return rid;
end;
$$;

-- Turns a reservation into a use (called once the order is paid).
create or replace function public.consume_coupon(p_code text, p_reservation uuid)
returns void language plpgsql security invoker as $$
begin
  delete from public.coupon_reservations where id = p_reservation;
  update public.coupons set used_count = used_count + 1 where code = upper(p_code);
end;
$$;

create or replace function public.release_coupon(p_reservation uuid)
returns void language sql security invoker as $$
  delete from public.coupon_reservations where id = p_reservation;
$$;

revoke all on function public.claim_coupon(text, text)   from public, anon, authenticated;
revoke all on function public.consume_coupon(text, uuid) from public, anon, authenticated;
revoke all on function public.release_coupon(uuid)       from public, anon, authenticated;
grant execute on function public.claim_coupon(text, text)   to service_role;
grant execute on function public.consume_coupon(text, uuid) to service_role;
grant execute on function public.release_coupon(uuid)       to service_role;


-- ── 11. OPTIONAL: instant blog refresh for scheduled posts ─────────────────
-- The job above publishes in the database; the public blog listing can then
-- take up to 60 s to show it (its normal cache). To make it appear on the
-- very next visit, let pg_cron call the app's publish endpoint, which also
-- clears the site cache. Set CRON_SECRET in your hosting env, replace the two
-- placeholders below, and run this block on its own:
--
--   create extension if not exists pg_net;
--   select cron.unschedule(jobid) from cron.job where jobname = 'publish-scheduled';
--   select cron.schedule('publish-scheduled', '* * * * *', $job$
--     select net.http_get(
--       url     := 'https://www.prepptools.com/api/cron/publish',
--       headers := jsonb_build_object('Authorization', 'Bearer YOUR_CRON_SECRET')
--     );
--   $job$);
