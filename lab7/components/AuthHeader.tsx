import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, SHOP_NAME } from '../constants/theme';
import BrandMark from './BrandMark';

export default function AuthHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.wrap}>
      <BrandMark size={60} />
      <Text style={styles.shop}>{SHOP_NAME}</Text>
      <Text style={styles.kicker}>Лабораторна робота №7 · Supabase</Text>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 4, marginBottom: 6 },
  shop: { marginTop: 8, fontFamily: fonts.bold, fontSize: 24, color: colors.blue, letterSpacing: 0.5 },
  kicker: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted },
  title: { marginTop: 10, fontFamily: fonts.bold, fontSize: 22, color: colors.text, textAlign: 'center' },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
});
