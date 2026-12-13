// Кошик зберігається виключно в JavaScript-стані застосунку (useState).
// Після перезапуску застосунку або виходу з акаунта кошик порожній.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, ProductListItem } from '../lib/types';

export const MAX_QUANTITY = 99;

type CartValue = {
  items: CartItem[];
  count: number; // кількість одиниць товару
  total: number; // підсумкова сума
  add: (product: ProductListItem, quantity?: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartValue | null>(null);

const clamp = (q: number) => Math.max(1, Math.min(MAX_QUANTITY, Math.floor(q)));

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // повторне додавання того самого товару збільшує кількість
  const add = useCallback((product: ProductListItem, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product_id === product.id ? { ...i, quantity: clamp(i.quantity + quantity) } : i,
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          title: product.title,
          price: Number(product.price),
          image_url: product.image_url,
          quantity: clamp(quantity),
        },
      ];
    });
  }, []);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    setItems((prev) => prev.map((i) => (i.product_id === productId ? { ...i, quantity: clamp(quantity) } : i)));
  }, []);

  const remove = useCallback((productId: number) => {
    setItems((prev) => prev.filter((i) => i.product_id !== productId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + i.quantity, 0);
    const total = Math.round(items.reduce((s, i) => s + i.price * i.quantity, 0) * 100) / 100;
    return { items, count, total, add, setQuantity, remove, clear };
  }, [items, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
