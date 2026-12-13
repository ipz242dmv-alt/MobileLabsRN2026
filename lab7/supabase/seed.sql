-- =====================================================================
-- ЛР7. Каталог товарів: 25 товарів у 6 категоріях (фото — Unsplash)
-- Виконати після schema.sql та policies.sql.
-- =====================================================================

truncate table public.products restart identity cascade;

insert into public.products (title, description, price, category, image_url, in_stock, created_at)
values
  ('Смартфон Nova X12 128 ГБ', '6,1" OLED-екран, подвійна камера 48 Мп, NFC, акумулятор 4000 мА·год.', 18999, 'Смартфони', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80', true, now() - interval '2 days'),
  ('Смартфон Orbit A54 256 ГБ', 'AMOLED 120 Гц, процесор 8 ядер, швидка зарядка 33 Вт, Android 15.', 12499, 'Смартфони', 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&q=80', true, now() - interval '9 days'),
  ('Смартфон Zeta S24 Ultra 512 ГБ', 'Флагман із камерою 200 Мп, стилусом у корпусі та титановою рамкою.', 47999, 'Смартфони', 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80', true, now() - interval '1 days'),
  ('Смартфон Pixelon Pro 256 ГБ', 'Потрійна камера з нічним режимом, 7 років оновлень системи.', 36999, 'Смартфони', 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&q=80', false, now() - interval '14 days'),
  ('Смартфон Lumo Mini 64 ГБ', 'Компактний 5,4" смартфон для дзвінків і месенджерів.', 6999, 'Смартфони', 'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=600&q=80', true, now() - interval '30 days'),
  ('Ноутбук AirBook 13 M3 8/256', 'Легкий алюмінієвий корпус, Retina-дисплей, до 18 годин роботи.', 52999, 'Ноутбуки', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80', true, now() - interval '4 days'),
  ('Ноутбук Vertex 15 i5/16/512', '15,6" IPS Full HD, Intel Core i5, підсвічування клавіатури.', 28999, 'Ноутбуки', 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=600&q=80', true, now() - interval '11 days'),
  ('Ноутбук ZenSlim 14 OLED', '14" OLED 2,8K, Ryzen 7, 16 ГБ RAM, вага 1,2 кг.', 41499, 'Ноутбуки', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&q=80', true, now() - interval '6 days'),
  ('Ігровий ноутбук Raptor 16 RTX', 'RTX 4070, екран 165 Гц, RGB-клавіатура, система охолодження з 4 вентиляторами.', 64999, 'Ноутбуки', 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&q=80', false, now() - interval '3 days'),
  ('Ноутбук AirBook 15 Silver', '15,3" Liquid Retina, 16 ГБ пам’яті, безшумне пасивне охолодження.', 61999, 'Ноутбуки', 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=600&q=80', true, now() - interval '20 days'),
  ('Планшет Tab Pro 11 128 ГБ', '11" екран 120 Гц, підтримка стилуса й клавіатури-чохла.', 27999, 'Планшети', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80', true, now() - interval '8 days'),
  ('Планшет Tab Lite 10 64 ГБ', '10,1" екран для фільмів і навчання, 4 динаміки, LTE.', 9999, 'Планшети', 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=600&q=80', true, now() - interval '16 days'),
  ('Навушники SoundWave Max', 'Повнорозмірні бездротові навушники з активним шумоподавленням, 40 год роботи.', 8999, 'Аудіо', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80', true, now() - interval '5 days'),
  ('Портативна колонка Boom Go 3', 'Захист IP67, 20 год музики, потужний бас.', 4299, 'Аудіо', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80', true, now() - interval '12 days'),
  ('TWS-навушники Pulse Buds', 'Бездротові вкладиші з кейсом-зарядкою, 24 год роботи.', 2499, 'Аудіо', 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600&q=80', true, now() - interval '7 days'),
  ('TWS-навушники Echo Pods 2', 'Просторове звучання, автоматичне перемикання між пристроями.', 6499, 'Аудіо', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80', true, now() - interval '18 days'),
  ('Полична акустика Studio 2.0', 'Пара активних колонок 2×30 Вт, Bluetooth і оптичний вхід.', 7999, 'Аудіо', 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&q=80', false, now() - interval '25 days'),
  ('Навушники Calm ANC 700', 'Шумоподавлення, 8 мікрофонів для чистих дзвінків, м’які амбушури.', 11999, 'Аудіо', 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&q=80', true, now() - interval '10 days'),
  ('Смарт-годинник Fit Watch Classic', 'Круглий AMOLED-екран, пульсометр, SpO2, 14 днів без підзарядки.', 5999, 'Смарт-годинники', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80', true, now() - interval '13 days'),
  ('Смарт-годинник Pulse Watch 9', 'Датчики ЕКГ і температури, вологозахист 50 м.', 15999, 'Смарт-годинники', 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80', true, now() - interval '2 days'),
  ('Смарт-годинник Pulse Watch SE', 'Відстеження сну й тренувань, сповіщення зі смартфона.', 9499, 'Смарт-годинники', 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&q=80', true, now() - interval '22 days'),
  ('Фітнес-годинник Active 4', 'Вбудований GPS, понад 100 режимів тренувань.', 7499, 'Смарт-годинники', 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&q=80', true, now() - interval '28 days'),
  ('Бездротова миша Glide M2', 'Тиха миша з акумулятором, Bluetooth і радіоприймач USB.', 899, 'Аксесуари', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80', true, now() - interval '15 days'),
  ('Клавіатура Slim Keys', 'Тонка бездротова клавіатура з алюмінієвою основою.', 2199, 'Аксесуари', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80', true, now() - interval '19 days'),
  ('Зарядний пристрій USB-C 65 Вт', 'GaN-зарядка з кабелем 1,5 м для ноутбука та смартфона.', 1299, 'Аксесуари', 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80', true, now() - interval '24 days');

-- Перевірка: кількість товарів у кожній категорії
select category, count(*) as products, count(*) filter (where in_stock) as in_stock
from public.products
group by category
order by category;
