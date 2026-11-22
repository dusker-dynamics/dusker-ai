-- Public discovery exposes role content and safe step summaries, not internal
-- assessment URLs/instructions, creator IDs or screening definitions.
revoke select on public.opportunities, public.step_templates, public.quiz_questions from anon;
grant select (id, slug, title, type, currency, pay_min, pay_max, pay_unit,
  contract_label, location_label, country_gating, description_md, requirements_md,
  status, published_at, created_at, updated_at) on public.opportunities to anon;
grant select (id, name, kind, description) on public.step_templates to anon;
