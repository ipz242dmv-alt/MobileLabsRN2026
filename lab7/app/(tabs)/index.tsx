import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import ProductCard from '../../components/ProductCard';
import { Banner, Button, Chip, EmptyState } from '../../components/ui';
import { colors, fonts, radius } from '../../constants/theme';
import {
  activeFilterCount,
  CATEGORIES,
  DEFAULT_FILTERS,
  likePattern,
  PAGE_SIZE,
  SORTS,
  type CatalogFilters,
} from '../../lib/catalog';
import { errorText } from '../../lib/errors';
import { supabase } from '../../lib/supabase';
import type { ProductListItem } from '../../lib/types';

// Запит до таблиці products з усіма фільтрами каталогу і сторінкою з PAGE_SIZE записів
function productsQuery(f: CatalogFilters, page: number) {
  let q = supabase.from('products').select('id, title, price, category, image_url, in_stock');
  const search = f.search.trim();
  if (search) q = q.ilike('title', likePattern(search)); // пошук за назвою без урахування регістру
  if (f.categories.length) q = q.in('category', f.categories); // кілька категорій
  if (f.priceFrom) q = q.gte('price', Number(f.priceFrom)); // ціна «від»
  if (f.priceTo) q = q.lte('price', Number(f.priceTo)); // ціна «до»
  if (f.inStockOnly) q = q.eq('in_stock', true); // лише в наявності
  q = f.sort === 'new'
    ? q.order('created_at', { ascending: false })
    : q.order('price', { ascending: f.sort === 'price_asc' });
  q = q.order('id', { ascending: true }); // стабільний порядок між сторінками
  const from = page * PAGE_SIZE;
  return q.range(from, from + PAGE_SIZE - 1);
}

const SPACER: ProductListItem = { id: -1, title: '', price: 0, category: '', image_url: '', in_stock: true };

function priceError(f: CatalogFilters): string | null {
  if (f.priceFrom && f.priceTo && Number(f.priceFrom) > Number(f.priceTo)) {
    return 'Ціна «від» не може бути більшою за ціну «до»';
  }
  return null;
}

export default function CatalogScreen() {
  const [filters, setFilters] = useState<CatalogFilters>(DEFAULT_FILTERS);
  const [items, setItems] = useState<ProductListItem[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const generation = useRef(0); // номер набору фільтрів: відповіді для старих фільтрів ігноруються
  const nextPage = useRef(0);
  const busy = useRef(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const current = useRef(filters);

  const load = useCallback(async (reset: boolean) => {
    const f = current.current;
    if (reset) {
      generation.current += 1;
      nextPage.current = 0;
    } else if (busy.current) {
      return;
    }
    const gen = generation.current;
    const pErr = priceError(f);
    if (pErr) {
      setItems([]);
      setHasMore(false);
      setError(pErr);
      return;
    }
    busy.current = true;
    setLoading(true);
    const page = nextPage.current;
    const { data, error: err } = await productsQuery(f, page);
    if (gen !== generation.current) return; // фільтри вже змінилися
    busy.current = false;
    setLoading(false);
    setRefreshing(false);
    if (err) {
      setError(errorText(err));
      return;
    }
    setError(null);
    const rows = (data ?? []) as ProductListItem[];
    nextPage.current = page + 1;
    setHasMore(rows.length === PAGE_SIZE);
    setItems((prev) => (page === 0 ? rows : [...prev, ...rows]));
  }, []);

  useEffect(() => {
    load(true);
  }, [load]);

  // Зміна фільтрів: текстові поля — із затримкою 400 мс, решта — одразу
  function update(patch: Partial<CatalogFilters>, delayed = false) {
    const next = { ...current.current, ...patch };
    current.current = next;
    setFilters(next);
    if (debounce.current) clearTimeout(debounce.current);
    if (delayed) {
      debounce.current = setTimeout(() => load(true), 400);
    } else {
      load(true);
    }
  }

  function toggleCategory(c: string) {
    const set = new Set(filters.categories);
    if (set.has(c)) set.delete(c);
    else set.add(c);
    update({ categories: CATEGORIES.filter((x) => set.has(x)) });
  }

  const onlyDigits = (t: string) => t.replace(/[^0-9]/g, '').slice(0, 7);
  const activeCount = activeFilterCount(filters);

  const header = (
    <View style={styles.controls}>
      <View style={styles.searchRow}>
        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={filters.search}
            onChangeText={(t) => update({ search: t }, true)}
            placeholder="Пошук за назвою"
            placeholderTextColor={colors.placeholder}
            style={styles.searchInput}
            aria-label="Пошук за назвою"
            returnKeyType="search"
            autoCorrect={false}
          />
          {filters.search ? (
            <Pressable onPress={() => update({ search: '' })} hitSlop={8} accessibilityLabel="Очистити пошук">
              <Ionicons name="close-circle" size={18} color={colors.placeholder} />
            </Pressable>
          ) : null}
        </View>
        <Pressable
          onPress={() => setShowFilters((s) => !s)}
          accessibilityRole="button"
          accessibilityLabel="Фільтри"
          style={[styles.filterBtn, (showFilters || activeCount > 0) && styles.filterBtnOn]}
        >
          <Ionicons name="options-outline" size={20} color={showFilters || activeCount > 0 ? '#fff' : colors.text} />
          {activeCount > 0 ? (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortRow}>
        <Text style={styles.sortLabel}>Сортування:</Text>
        {SORTS.map((s) => (
          <Chip key={s.key} label={s.label} selected={filters.sort === s.key} onPress={() => update({ sort: s.key })} />
        ))}
      </ScrollView>

      {showFilters ? (
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Категорії</Text>
          <View style={styles.wrap}>
            {CATEGORIES.map((c) => (
              <Chip key={c} label={c} selected={filters.categories.includes(c)} onPress={() => toggleCategory(c)} />
            ))}
          </View>
          <Text style={styles.panelTitle}>Ціна, ₴</Text>
          <View style={styles.priceRow}>
            <TextInput
              value={filters.priceFrom}
              onChangeText={(t) => update({ priceFrom: onlyDigits(t) }, true)}
              placeholder="від"
              keyboardType="number-pad"
              placeholderTextColor={colors.placeholder}
              style={styles.priceInput}
              aria-label="Ціна від"
            />
            <Text style={styles.dash}>—</Text>
            <TextInput
              value={filters.priceTo}
              onChangeText={(t) => update({ priceTo: onlyDigits(t) }, true)}
              placeholder="до"
              keyboardType="number-pad"
              placeholderTextColor={colors.placeholder}
              style={styles.priceInput}
              aria-label="Ціна до"
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Лише в наявності</Text>
            <Switch
              value={filters.inStockOnly}
              onValueChange={(v) => update({ inStockOnly: v })}
              trackColor={{ true: colors.blue, false: '#CBD3E1' }}
              thumbColor="#fff"
              aria-label="Лише в наявності"
            />
          </View>
          {activeCount > 0 ? (
            <Button
              title="Скинути фільтри"
              variant="outline"
              compact
              icon="refresh"
              onPress={() => update({ categories: [], priceFrom: '', priceTo: '', inStockOnly: false })}
            />
          ) : null}
        </View>
      ) : null}
      <Banner type="error" text={error} />
    </View>
  );

  return (
    <View style={styles.screen}>
      {header}
      <FlatList
        // непарна кількість: порожня клітинка, щоб остання картка не розтягувалася на всю ширину
        data={items.length % 2 ? [...items, SPACER] : items}
        keyExtractor={(p) => String(p.id)}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        renderItem={({ item }) =>
          item.id === SPACER.id ? (
            <View style={{ flex: 1 }} />
          ) : (
            <ProductCard product={item} onPress={() => router.push({ pathname: '/product/[id]', params: { id: String(item.id) } })} />
          )
        }
        // підвантаження наступних 10 товарів під час прокручування
        onEndReached={() => {
          if (hasMore && !loading && items.length) load(false);
        }}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load(true);
            }}
            colors={[colors.blue]}
          />
        }
        ListEmptyComponent={
          loading ? undefined : (
            <EmptyState icon="search-outline" title="Нічого не знайдено" text="Змініть пошуковий запит або фільтри" />
          )
        }
        ListFooterComponent={
          loading ? (
            <ActivityIndicator style={{ marginVertical: 20 }} color={colors.blue} />
          ) : items.length && !hasMore ? (
            <Text style={styles.end}>Показано всі товари ({items.length})</Text>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  controls: { paddingHorizontal: 12, paddingTop: 10, gap: 8 },
  searchRow: { flexDirection: 'row', gap: 8 },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.text, outlineStyle: 'none' } as never,
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtnOn: { backgroundColor: colors.blue, borderColor: colors.blue },
  filterBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: { fontFamily: fonts.bold, fontSize: 11, color: '#fff' },
  sortRow: { gap: 6, alignItems: 'center', paddingRight: 12 },
  sortLabel: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted, marginRight: 2 },
  panel: {
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  panelTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  priceInput: {
    flex: 1,
    minWidth: 0,
    width: 0,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },
  dash: { color: colors.textMuted },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchLabel: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },
  list: { padding: 12, gap: 10, flexGrow: 1 },
  column: { gap: 10 },
  end: { textAlign: 'center', marginVertical: 16, fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted },
});
