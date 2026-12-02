-- ORBI · "i'm interested" and your starboard order.
-- Run once in Supabase → SQL Editor (safe to run again). Needs app.sql already applied.
-- Same rules as the rest of the app: the tables are closed, the app only goes through
-- the functions below, and nothing ever says who.

-- ---------------------------------------------------------------- i'm interested
-- Save a plan without joining it. You see your own; everyone who can see the plan
-- sees only how many people are interested, never who.
create table if not exists public.plan_interests (
  plan_id uuid not null references public.plans (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (plan_id, user_id)
);
alter table public.plan_interests enable row level security;
revoke all on public.plan_interests from anon, authenticated;

-- a plan you can see (the same rule as my_plans: yours, joined, or your connections' upcoming)
create or replace function public.can_see_plan(p uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from my_plans() m where m.id = p);
$$;

-- tap once to save, again to unsave. returns true when it's saved.
create or replace function public.toggle_interest(p uuid)
returns boolean
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
begin
  if me is null or not can_see_plan(p) then raise exception 'plan not found'; end if;
  if exists (select 1 from plan_interests where plan_id = p and user_id = me) then
    delete from plan_interests where plan_id = p and user_id = me;
    return false;
  end if;
  insert into plan_interests (plan_id, user_id) values (p, me);
  return true;
end;
$$;

-- the plans you saved
create or replace function public.my_interests()
returns table (plan_id uuid)
language sql stable security definer set search_path = public
as $$
  select i.plan_id from plan_interests i where i.user_id = auth.uid();
$$;

-- how many are interested, per plan you can see. a number, never names.
create or replace function public.interest_counts(ids uuid[])
returns table (plan_id uuid, n int)
language sql stable security definer set search_path = public
as $$
  select i.plan_id, count(*)::int
  from plan_interests i
  where i.plan_id = any (ids)
    and i.plan_id in (select m.id from my_plans() m)
  group by i.plan_id;
$$;

-- ---------------------------------------------------------------- your starboard order
-- Your own order of the experiences you ranked, per type of plan, so two with the same
-- score stay in the order you chose ("which did you like more?"). Only you ever see it.
create table if not exists public.memory_ranks (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  memory_id uuid not null references public.memories (id) on delete cascade,
  kind text not null,
  position int not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, memory_id)
);
alter table public.memory_ranks enable row level security;
revoke all on public.memory_ranks from anon, authenticated;

-- replace your order for one type: ids best first. only experiences you were at are kept.
create or replace function public.save_rank_order(k text, ids uuid[])
returns void
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then raise exception 'sign in first'; end if;
  delete from memory_ranks where user_id = me and kind = k;
  insert into memory_ranks (user_id, memory_id, kind, position)
  select me, t.id, k, t.ord::int
  from unnest(ids) with ordinality as t (id, ord)
  where can_see_memory(t.id, me)
  on conflict (user_id, memory_id) do update set kind = excluded.kind, position = excluded.position, updated_at = now();
end;
$$;

-- your order, every type
create or replace function public.my_rank_order()
returns table (memory_id uuid, kind text, "position" int)
language sql stable security definer set search_path = public
as $$
  select r.memory_id, r.kind, r.position from memory_ranks r where r.user_id = auth.uid();
$$;

grant execute on function public.can_see_plan (uuid), public.toggle_interest (uuid), public.my_interests (),
  public.interest_counts (uuid[]), public.save_rank_order (text, uuid[]), public.my_rank_order () to authenticated;
