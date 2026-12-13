import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Banner, Button, card, EmptyState, Loader } from '../../components/ui';
import { colors, fonts, radius } from '../../constants/theme';
import { errorText } from '../../lib/errors';
import { formatDateTime, formatPrice, STATUS } from '../../lib/format';
import { supabase } from '../../lib/supabase';
import type { Order } from '../../lib/types';

function OrderCard({ order, highlight }: { order: Order; highlight: boolean }) {
  const st = STATUS[order.status] ?? STATUS.new;
  return (
    <View style={[styles.card, highlight && { borderColor: colors.green, borderWidth: 2 }]}>
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Text style={styles.number}>Замовлення №{order.id}</Text>
          <Text style={styles.date}>{formatDateTime(order.created_at)}</Text>
        </View>
        <View style={[styles.status, { backgroundColor: st.bg }]}>
          <Text style={[styles.statusText, { color: st.color }]}>{st.label}</Text>
        </View>
      </View>
      <View style={styles.items}>
        {order.items.map((i) => (
          <View key={i.product_id} style={styles.line}>
            <Text style={styles.lineTitle} numberOfLines={1}>
              {i.title}
            </Text>
            <Text style={styles.lineQty}>
              {i.quantity} × {formatPrice(i.price)}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.meta}>
        <Ionicons name="location-outline" size={14} color={colors.textMuted} />
        <Text style={styles.metaText} numberOfLines={2}>
          {order.address}
        </Text>
      </View>
      <View style={styles.meta}>
        <Ionicons name="call-outline" size={14} color={colors.textMuted} />
        <Text style={styles.metaText}>{order.phone}</Text>
      </View>
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Сума</Text>
        <Text style={styles.total}>{formatPrice(order.total)}</Text>
      </View>
    </View>
  );
}

export default function OrdersScreen() {
  const { created } = useLocalSearchParams<{ created?: string }>();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    // RLS повертає лише замовлення поточного користувача; новіші — зверху
    const { data, error: err } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    setRefreshing(false);
    if (err) {
      setError(errorText(err));
      return;
    }
    setError(null);
    setOrders((data ?? []) as Order[]);
  }, []);

  // оновлення щоразу, коли вкладка стає активною
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!orders && !error) return <Loader text="Завантаження замовлень…" />;

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      data={orders ?? []}
      keyExtractor={(o) => String(o.id)}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={{ gap: 10 }}>
          <Banner type="error" text={error} />
          <Banner type="success" text={created ? `Замовлення №${created} оформлено. Статус: «Нове».` : null} />
        </View>
      }
      renderItem={({ item }) => <OrderCard order={item} highlight={String(item.id) === created} />}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
          colors={[colors.blue]}
        />
      }
      ListEmptyComponent={
        error ? undefined : (
          <EmptyState
            icon="receipt-outline"
            title="Замовлень ще немає"
            text="Тут з’явиться історія ваших покупок"
            action={<Button title="До каталогу" icon="grid-outline" onPress={() => router.navigate('/')} />}
          />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 12, gap: 10, flexGrow: 1 },
  card: { ...card, padding: 14, gap: 10, borderRadius: radius.md },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  number: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  date: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted, marginTop: 2 },
  status: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontFamily: fonts.bold, fontSize: 12 },
  items: { gap: 4, paddingVertical: 6, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  line: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  lineTitle: { flex: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.text },
  lineQty: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { flex: 1, fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  totalLabel: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textMuted },
  total: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
});
