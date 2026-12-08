import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../constants/theme';
import BrandMark from './BrandMark';

export default function AuthHeader({ title, subtitle }) {
  return (
    <View style={styles.wrap}>
      <BrandMark size={64} />
      <Text style={styles.kicker}>Лабораторна робота №6 · Firebase</Text>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 6, marginBottom: 8 },
  kicker: { marginTop: 10, fontFamily: fonts.semibold, fontSize: 12, color: colors.textMuted, letterSpacing: 0.3 },
  title: { fontFamily: fonts.bold, fontSize: 26, color: colors.text, textAlign: 'center' },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
});
