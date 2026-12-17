begin;

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;
revoke all on table public.users from public, anon, authenticated;
grant select on table public.users to authenticated;

create policy "Users can read their own row"
  on public.users for select to authenticated
  using ((select auth.uid()) = id);

create function public.create_expense_tracker_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.users (id, created_at) values (new.id, coalesce(new.created_at, now()));
  return new;
end;
$$;

revoke all on function public.create_expense_tracker_user() from public, anon, authenticated;

create trigger create_expense_tracker_user
  after insert on auth.users
  for each row execute function public.create_expense_tracker_user();

insert into public.users (id, created_at)
select id, coalesce(created_at, now()) from auth.users;

commit;
