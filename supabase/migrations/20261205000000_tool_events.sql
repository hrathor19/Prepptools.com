-- ═══════════════════════════════════════════════════════════════════════════
-- Tool crash reporting: allow analytics_events.type = 'tool_error'.
-- ref holds the tool slug; no personal data is stored.
--
-- Run once in Supabase → SQL Editor, after 20261204000000_admin_features.sql.
-- Safe to re-run.
-- ═══════════════════════════════════════════════════════════════════════════

alter table public.analytics_events drop constraint if exists analytics_events_type_check;
alter table public.analytics_events
  add constraint analytics_events_type_check
  check (type in ('view', 'search', 'checkout_start', 'tool_error'));
