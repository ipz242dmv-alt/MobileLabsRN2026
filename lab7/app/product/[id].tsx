import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '../../components/Screen';
import { Banner, Button, card, EmptyState, Loader, QtyStepper } from '../../components/ui';
import { colors, fonts, radius } from '../../constants/theme';
import { MAX_QUANTITY, useCart } from '../../context/CartContext';
import { errorText } from '../../lib/errors';
import { formatPrice } from '../../lib/format';
import { supabase } from '../../lib/supabase';
import type { Product } from '../../lib/types';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { add, items } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      // один запис: single() повертає об'єкт, а не масив
      const { data, error: err } = await supabase.from('products').select('*').eq('id', Number(id)).single();
      if (!active) return;
      if (err) setError(errorText(err));
      else setProduct(data as Product);
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return (
      <EmptyState
        icon="alert-circle-outline"
        title="Не вдалося завантажити товар"
        text={error}
        action={<Button title="До каталогу" variant="outline" onPress={() => router.back()} />}
      />
    );
  }
  if (!product) return <Loader text="Завантаження товару…" />;

  const inCart = items.find((i) => i.product_id === product.id)?.quantity ?? 0;

  function addToCart() {
    if (!product) return;
    add(product, quantity);
    setAdded(Math.min(MAX_QUANTITY, inCart + quantity));
    setQuantity(1);
  }

  return (
    <>
      <Stack.Screen options={{ title: product.category }} />
      <Screen>
        <View style={styles.imageWrap}>
          <Image source={{ uri: product.image_url }} style={styles.image} contentFit="cover" transition={150} />
          {!product.in_stock ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Немає в наявності</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.info}>
          <Text style={styles.title} accessibilityRole="header">
            {product.title}
          </Text>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          <View style={styles.stock}>
            <Ionicons
              name={product.in_stock ? 'checkmark-circle' : 'close-circle'}
              size={16}
              color={product.in_stock ? colors.green : colors.red}
            />
            <Text style={[styles.stockText, { color: product.in_stock ? '#2F7D22' : colors.red }]}>
              {product.in_stock ? 'В наявності' : 'Немає в наявності'}
            </Text>
          </View>
          <Text style={styles.description}>{product.description}</Text>
        </View>

        {product.in_stock ? (
          <View style={styles.buy}>
            <View style={styles.qtyRow}>
              <Text style={styles.qtyLabel}>Кількість</Text>
              <QtyStepper value={quantity} onChange={setQuantity} max={Math.max(1, MAX_QUANTITY - inCart)} />
            </View>
            <Button
              title={`Додати в кошик · ${formatPrice(product.price * quantity)}`}
              icon="cart"
              onPress={addToCart}
              disabled={inCart >= MAX_QUANTITY}
            />
          </View>
        ) : (
          <Banner type="info" text="Товар тимчасово відсутній, тому додати його в кошик не можна." />
        )}

        <Banner
          type="success"
          text={added ? `Додано в кошик. Зараз у кошику: ${added} шт.` : null}
          action={
            added ? (
              <Button title="До кошика" compact variant="ghost" onPress={() => router.navigate('/cart')} />
            ) : undefined
          }
        />
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  imageWrap: { ...card, overflow: 'hidden' },
  image: { width: '100%', aspectRatio: 1.15, backgroundColor: '#EEF1F6' },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: 'rgba(27,35,51,0.85)',
  },
  badgeText: { fontFamily: fonts.semibold, fontSize: 12, color: '#fff' },
  info: { gap: 8 },
  title: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 28, color: colors.text },
  price: { fontFamily: fonts.bold, fontSize: 24, color: colors.blue },
  stock: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stockText: { fontFamily: fonts.semibold, fontSize: 13 },
  description: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.text },
  buy: { ...card, gap: 14, padding: 14, borderRadius: radius.lg },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  qtyLabel: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },
});
