import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import { Banner, Button, card, EmptyState, TextField } from '../components/ui';
import { colors, fonts } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { errorText } from '../lib/errors';
import { formatPrice, pluralItems } from '../lib/format';
import { supabase } from '../lib/supabase';

const phoneDigits = (p: string) => p.replace(/\D/g, '');

export default function CheckoutScreen() {
  const { session } = useAuth();
  const { items, count, total, clear } = useCart();
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<{ phone?: string; address?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // телефон з профілю як значення за замовчуванням
  useEffect(() => {
    const uid = session?.user.id;
    if (!uid) return;
    let active = true;
    (async () => {
      const { data, error: err } = await supabase.from('profiles').select('phone').eq('id', uid).single();
      if (!active) return;
      if (err) setError(errorText(err));
      else if (data?.phone) setPhone((p) => p || data.phone);
    })();
    return () => {
      active = false;
    };
  }, [session?.user.id]);

  async function submit() {
    const next: typeof errors = {};
    const digits = phoneDigits(phone);
    if (!phone.trim()) next.phone = 'Вкажіть телефон для зв’язку';
    else if (digits.length < 10 || digits.length > 13) next.phone = 'Телефон має містити 10–13 цифр';
    if (address.trim().length < 5) next.address = 'Вкажіть адресу доставки (місто, вулиця, будинок)';
    setErrors(next);
    setError(null);
    if (Object.keys(next).length) return;

    setLoading(true);
    // insert() у orders: копія складу кошика (items jsonb), сума, телефон і адреса.
    // user_id заповнюється на сервері значенням auth.uid(), статус — 'new'.
    const { data, error: err } = await supabase
      .from('orders')
      .insert({ items, total, phone: phone.trim(), address: address.trim() })
      .select('id')
      .single();
    setLoading(false);
    if (err) {
      setError(errorText(err));
      return;
    }
    clear();
    router.dismissTo({ pathname: '/orders', params: { created: String(data.id) } });
  }

  if (!items.length) {
    return (
      <EmptyState
        icon="cart-outline"
        title="Кошик порожній"
        action={<Button title="До каталогу" variant="outline" onPress={() => router.dismissTo('/')} />}
      />
    );
  }

  return (
    <Screen>
      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Ваше замовлення</Text>
        {items.map((i) => (
          <View key={i.product_id} style={styles.line}>
            <Text style={styles.lineTitle} numberOfLines={1}>
              {i.title}
            </Text>
            <Text style={styles.lineQty}>× {i.quantity}</Text>
            <Text style={styles.lineSum}>{formatPrice(i.price * i.quantity)}</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Разом · {pluralItems(count)}</Text>
          <Text style={styles.total}>{formatPrice(total)}</Text>
        </View>
      </View>

      <Banner type="error" text={error} />

      <TextField
        label="Телефон *"
        icon="call-outline"
        value={phone}
        onChangeText={(t) => {
          setPhone(t);
          if (errors.phone) setErrors((e) => ({ ...e, phone: undefined }));
        }}
        error={errors.phone}
        placeholder="+380 67 123 45 67"
        keyboardType="phone-pad"
        autoComplete="tel"
        maxLength={20}
      />
      <TextField
        label="Адреса доставки *"
        icon="location-outline"
        value={address}
        onChangeText={(t) => {
          setAddress(t);
          if (errors.address) setErrors((e) => ({ ...e, address: undefined }));
        }}
        error={errors.address}
        placeholder="Місто, вулиця, будинок, квартира або відділення пошти"
        multiline
        maxLength={300}
      />
      <Button title={`Підтвердити замовлення · ${formatPrice(total)}`} icon="checkmark-done" onPress={submit} loading={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { ...card, padding: 14, gap: 8 },
  summaryTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.text, marginBottom: 2 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lineTitle: { flex: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.text },
  lineQty: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  lineSum: { width: 92, textAlign: 'right', fontFamily: fonts.semibold, fontSize: 13, color: colors.text },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    marginTop: 4,
  },
  totalLabel: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textMuted },
  total: { fontFamily: fonts.bold, fontSize: 20, color: colors.text },
});
