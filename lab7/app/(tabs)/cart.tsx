import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, card, EmptyState, QtyStepper } from '../../components/ui';
import { colors, fonts, radius } from '../../constants/theme';
import { useCart } from '../../context/CartContext';
import { formatPrice, pluralItems } from '../../lib/format';

export default function CartScreen() {
  const { items, count, total, setQuantity, remove } = useCart();

  if (!items.length) {
    return (
      <EmptyState
        icon="cart-outline"
        title="Кошик порожній"
        text="Додайте товари з каталогу"
        action={<Button title="Перейти до каталогу" icon="grid-outline" onPress={() => router.navigate('/')} />}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.product_id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable onPress={() => router.push({ pathname: '/product/[id]', params: { id: String(item.product_id) } })}>
              <Image source={{ uri: item.image_url }} style={styles.thumb} contentFit="cover" />
            </Pressable>
            <View style={styles.rowBody}>
              <Text style={styles.title} numberOfLines={2}>
                {item.title}
              </Text>
              <Text style={styles.unit}>{formatPrice(item.price)} за шт.</Text>
              <View style={styles.rowBottom}>
                <QtyStepper small value={item.quantity} onChange={(q) => setQuantity(item.product_id, q)} />
                <Text style={styles.sum}>{formatPrice(item.price * item.quantity)}</Text>
              </View>
            </View>
            <Pressable
              onPress={() => remove(item.product_id)}
              hitSlop={8}
              accessibilityLabel={`Видалити ${item.title}`}
              style={styles.remove}
            >
              <Ionicons name="trash-outline" size={20} color={colors.red} />
            </Pressable>
          </View>
        )}
      />
      <View style={styles.summary}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Разом · {pluralItems(count)}</Text>
          <Text style={styles.total}>{formatPrice(total)}</Text>
        </View>
        <Button title="Оформити замовлення" icon="bag-check-outline" onPress={() => router.push('/checkout')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: 12, gap: 10 },
  row: { ...card, flexDirection: 'row', gap: 12, padding: 10, borderRadius: radius.md },
  thumb: { width: 84, height: 84, borderRadius: radius.sm, backgroundColor: '#EEF1F6' },
  rowBody: { flex: 1, gap: 4 },
  title: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 19, color: colors.text, paddingRight: 18 },
  unit: { fontFamily: fonts.regular, fontSize: 12, color: colors.textMuted },
  rowBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  sum: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  remove: { position: 'absolute', top: 8, right: 8 },
  summary: {
    gap: 12,
    padding: 16,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  totalLabel: { fontFamily: fonts.semibold, fontSize: 15, color: colors.textMuted },
  total: { fontFamily: fonts.bold, fontSize: 22, color: colors.text },
});
