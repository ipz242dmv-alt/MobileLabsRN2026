import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../constants/theme';
import { formatPrice } from '../lib/format';
import type { ProductListItem } from '../lib/types';

// Картка товару в сітці каталогу (FlatList, numColumns={2})
export default function ProductCard({ product, onPress }: { product: ProductListItem; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${product.title}, ${formatPrice(product.price)}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View>
        <Image
          source={{ uri: product.image_url }}
          style={[styles.image, !product.in_stock && { opacity: 0.45 }]}
          contentFit="cover"
          transition={150}
        />
        {!product.in_stock ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Немає в наявності</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.body}>
        <Text style={styles.category} numberOfLines={1}>
          {product.category}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
        <Text style={[styles.price, !product.in_stock && { color: colors.textMuted }]}>{formatPrice(product.price)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  image: { width: '100%', aspectRatio: 1, backgroundColor: '#EEF1F6' },
  badge: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(27,35,51,0.82)',
    alignItems: 'center',
  },
  badgeText: { fontFamily: fonts.semibold, fontSize: 11, color: '#fff' },
  body: { padding: 10, gap: 3, flex: 1 },
  category: { fontFamily: fonts.medium, fontSize: 11, color: colors.textMuted },
  title: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: colors.text, minHeight: 36 },
  price: { marginTop: 4, fontFamily: fonts.bold, fontSize: 15, color: colors.blue },
});
