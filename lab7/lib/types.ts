// Типи рядків таблиць Supabase

export type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  in_stock: boolean;
  created_at: string;
};

export type ProductListItem = Pick<Product, 'id' | 'title' | 'price' | 'category' | 'image_url' | 'in_stock'>;

// Позиція кошика і водночас елемент копії складу замовлення (orders.items)
export type CartItem = {
  product_id: number;
  title: string;
  price: number;
  image_url: string;
  quantity: number;
};

export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'done' | 'cancelled';

export type Order = {
  id: number;
  user_id: string;
  items: CartItem[];
  total: number;
  phone: string;
  address: string;
  status: OrderStatus;
  created_at: string;
};

export type Profile = {
  id: string;
  username: string;
  phone: string;
  updated_at: string;
};
