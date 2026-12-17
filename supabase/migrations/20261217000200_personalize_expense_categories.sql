begin;

-- Keep signups and expense writes from racing the one-time backfill.
lock table public.users, public.expenses, public.expense_categories in access exclusive mode;

-- Keep the original four rows as the source of defaults for new accounts.
alter table public.expense_categories rename to expense_category_defaults;
drop policy "Signed-in users can read categories" on public.expense_category_defaults;
revoke all on table public.expense_category_defaults from public, anon, authenticated;

create table public.expense_categories (
  user_id uuid not null default auth.uid() references public.users (id) on delete cascade,
  id uuid not null default gen_random_uuid(),
  name text not null check (name ~ '[^[:space:]]'),
  display_order integer check (display_order > 0),
  is_archived boolean not null default false,
  primary key (user_id, id)
);

create unique index expense_categories_user_name_idx
  on public.expense_categories (user_id, lower(btrim(name)));

insert into public.expense_categories (user_id, name, display_order)
select u.id, d.name, d.display_order
from public.users as u cross join public.expense_category_defaults as d;

create function public.seed_user_expense_categories()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.expense_categories (user_id, name, display_order)
  select new.id, name, display_order from public.expense_category_defaults;
  return new;
end;
$$;

revoke all on function public.seed_user_expense_categories() from public, anon, authenticated;
create trigger seed_user_expense_categories
  after insert on public.users
  for each row execute function public.seed_user_expense_categories();

alter table public.expenses add column category_id uuid;
update public.expenses as e
set category_id = c.id
from public.expense_categories as c
where c.user_id = e.user_id and c.name = e.category;

-- Enforce ownership even for inserts made outside row-level security.
alter table public.expenses
  alter column category_id set not null,
  add foreign key (user_id, category_id) references public.expense_categories (user_id, id),
  drop column category;

create index expenses_user_category_date_idx
  on public.expenses (user_id, category_id, expense_date desc);

alter table public.expense_categories enable row level security;
revoke all on table public.expense_categories from public, anon, authenticated;
grant select, insert (name, display_order), update (name, display_order, is_archived)
  on table public.expense_categories to authenticated;

create policy "Users can read their own categories"
  on public.expense_categories for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users can create their own categories"
  on public.expense_categories for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users can customize their own categories"
  on public.expense_categories for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Archived categories remain readable for historical filters and spending totals.
alter policy "Users can add their own expenses" on public.expenses
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.expense_categories as c
      where c.user_id = (select auth.uid()) and c.id = expenses.category_id and not c.is_archived
    )
  );

commit;
