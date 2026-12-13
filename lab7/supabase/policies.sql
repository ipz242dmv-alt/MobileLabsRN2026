-- =====================================================================
-- ЛР7. Права доступу та політики Row Level Security
-- Виконати після schema.sql. Повторний запуск безпечний.
-- =====================================================================

-- RLS для всіх таблиць магазину
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders   enable row level security;

-- Права ролі authenticated (автоматичну видачу прав вимкнено під час
-- створення проєкту, тож доступ видаємо явно і лише потрібні операції).
-- Роль anon (без входу) не отримує жодних прав на таблиці магазину.
revoke all on public.profiles, public.products, public.orders from anon, authenticated;

grant select                  on public.products to authenticated;
grant select, update (username, phone) on public.profiles to authenticated;
grant select, insert (items, total, phone, address) on public.orders to authenticated;

-- ---------- profiles: свій профіль читати й змінювати ----------
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
on public.profiles for select
to authenticated
using ( (select auth.uid()) = id );

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
on public.profiles for update
to authenticated
using ( (select auth.uid()) = id )
with check ( (select auth.uid()) = id );

-- ---------- products: каталог бачать усі, хто увійшов; змінює лише адміністратор у Dashboard ----------
drop policy if exists "Products are visible to signed-in users" on public.products;
create policy "Products are visible to signed-in users"
on public.products for select
to authenticated
using ( true );

-- ---------- orders: лише свої; статус змінює адміністратор ----------
drop policy if exists "Users can view their own orders" on public.orders;
create policy "Users can view their own orders"
on public.orders for select
to authenticated
using ( (select auth.uid()) = user_id );

drop policy if exists "Users can create their own orders" on public.orders;
create policy "Users can create their own orders"
on public.orders for insert
to authenticated
with check ( (select auth.uid()) = user_id );
