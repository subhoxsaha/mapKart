export type ShopCategory = 'food' | 'fashion' | 'electronics' | 'grocery' | 'pharmacy' | 'art' | 'books' | 'hardware';

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  emoji: string;
  image?: string;
}

export interface Shop {
  id: string;
  name: string;
  description: string;
  category: ShopCategory;
  lat: number;
  lng: number;
  products: Product[];
  sellerId: string;
  rating: number;
  emoji: string;
  address: string;
  image?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'customer' | 'seller';
}

export interface CartItem {
  product: Product;
  shopId: string;
  shopName: string;
  quantity: number;
}

export interface Message {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'seller';
  text: string;
  timestamp: string;
}

export interface Order {
  id: string;
  userId: string;
  userName?: string;
  shopId: string;
  shopName: string;
  items: { name: string; price: number; qty: number }[];
  total: number;
  status: 'pending' | 'confirmed' | 'delivered';
  date: string;
  address: string;
}