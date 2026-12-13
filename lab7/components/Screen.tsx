// Прокручуваний екран з формами: безпечні зони (виріз, статус-бар,
// системна панель навігації) і підняття вмісту над клавіатурою
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';

type Props = {
  children: ReactNode;
  topInset?: boolean; // екран без заголовка — відступ під статус-бар
  bottomInset?: boolean; // екран без нижньої панелі вкладок
  contentStyle?: StyleProp<ViewStyle>;
};

export default function Screen({ children, topInset = false, bottomInset = true, contentStyle }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: (topInset ? insets.top : 0) + 16,
            paddingBottom: (bottomInset ? insets.bottom : 0) + 24,
            paddingLeft: insets.left + 16,
            paddingRight: insets.right + 16,
          },
          contentStyle,
        ]}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, gap: 14 },
});
