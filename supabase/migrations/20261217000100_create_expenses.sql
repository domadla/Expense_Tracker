begin;

-- The category list is shared by all trackers, including categories with zero spending.
create table public.expense_categories (
  name text primary key,
  display_order smallint not null unique check (display_order > 0)
);

insert into public.expense_categories (name, display_order) values
  ('Home & living', 1),
  ('Food & drink', 2),
  ('Transport', 3),
  ('Entertainment', 4);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.users (id) on delete cascade,
  expense_date date not null,
  description text not null check (description ~ '[^[:space:]]'),
  category text not null references public.expense_categories (name) on update cascade,
  amount_cents bigint not null check (amount_cents > 0)
);

-- Use date ranges for month filters so the same indexes support newest-first lists.
create index expenses_user_date_idx on public.expenses (user_id, expense_date desc);
create index expenses_user_category_date_idx on public.expenses (user_id, category, expense_date desc);

alter table public.expense_categories enable row level security;
alter table public.expenses enable row level security;

revoke all on table public.expense_categories, public.expenses from public, anon, authenticated;
grant select on table public.expense_categories to authenticated;
grant select, insert, delete on table public.expenses to authenticated;

create policy "Signed-in users can read categories"
  on public.expense_categories for select to authenticated
  using (true);

create policy "Users can read their own expenses"
  on public.expenses for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users can add their own expenses"
  on public.expenses for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users can delete their own expenses"
  on public.expenses for delete to authenticated
  using (user_id = (select auth.uid()));

commit;
