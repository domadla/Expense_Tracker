begin;

-- Let in-flight signups finish before replacing their source of starter categories.
lock table public.users in share row exclusive mode;

create or replace function public.seed_user_expense_categories()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.expense_categories (user_id, name, display_order) values
    (new.id, 'Home & living', 1),
    (new.id, 'Food & drink', 2),
    (new.id, 'Transport', 3),
    (new.id, 'Entertainment', 4);
  return new;
end;
$$;

drop table public.expense_category_defaults;

commit;
