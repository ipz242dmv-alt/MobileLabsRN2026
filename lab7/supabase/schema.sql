-- =====================================================================
-- ЛР7. Інтернет-магазин «TechBox»: структура бази даних (Supabase / Postgres)
-- Виконати в Dashboard → SQL Editor → Run.
-- Порядок скриптів: schema.sql → policies.sql → seed.sql
-- =====================================================================

-- ---------- profiles: профіль покупця (1:1 з auth.users) ----------
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  username   text not null default '' check (char_length(username) <= 60),
  phone      text not null default '' check (char_length(phone) <= 20),
  updated_at timestamptz not null default now()
);

-- ---------- products: каталог товарів ----------
create table if not exists public.products (
  id          bigint generated always as identity primary key,
  title       text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  price       numeric(10, 2) not null check (price >= 0),
  category    text not null,
  image_url   text not null,
  in_stock    boolean not null default true,
  created_at  timestamptz not null default now()
);

create index if not exists products_category_idx   on public.products (category);
create index if not exists products_price_idx      on public.products (price);
create index if not exists products_created_at_idx on public.products (created_at desc);

-- ---------- orders: замовлення ----------
create table if not exists public.orders (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  items      jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  total      numeric(10, 2) not null check (total > 0),
  phone      text not null check (char_length(btrim(phone)) between 10 and 20),
  address    text not null check (char_length(btrim(address)) between 5 and 300),
  status     text not null default 'new'
             check (status in ('new', 'confirmed', 'shipped', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists orders_user_created_idx on public.orders (user_id, created_at desc);

-- ---------- Тригер: рядок profiles під час реєстрації ----------
-- Ім'я передається з застосунку в signUp({ options: { data: { username } } })
-- і зберігається в auth.users.raw_user_meta_data.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'username', ''), 60));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Тригер: час останньої зміни профілю ----------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------- Тригер: перевірка складу замовлення на сервері ----------
-- Покупець не може підмінити ціну, суму чи замовити відсутній товар:
-- кожна позиція items звіряється з таблицею products.
create or replace function public.validate_order()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  item    jsonb;
  product public.products%rowtype;
  qty     int;
  v_total numeric(10, 2) := 0;
begin
  for item in select * from jsonb_array_elements(new.items) loop
    select * into product from public.products where id = (item ->> 'product_id')::bigint;
    if not found then
      raise exception 'Товар % не знайдено', item ->> 'product_id';
    end if;
    if not product.in_stock then
      raise exception 'Товару «%» немає в наявності', product.title;
    end if;
    qty := (item ->> 'quantity')::int;
    if qty is null or qty < 1 or qty > 99 then
      raise exception 'Некоректна кількість товару «%»', product.title;
    end if;
    if (item ->> 'price')::numeric <> product.price then
      raise exception 'Ціна товару «%» змінилася, оновіть кошик', product.title;
    end if;
    v_total := v_total + product.price * qty;
  end loop;

  if new.total <> v_total then
    raise exception 'Сума замовлення не збігається зі складом кошика';
  end if;

  new.status := 'new';          -- статус змінює лише адміністратор
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists orders_validate on public.orders;
create trigger orders_validate
  before insert on public.orders
  for each row execute function public.validate_order();
