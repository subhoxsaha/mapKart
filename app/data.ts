import { Shop, ShopCategory } from './types';

export const CATEGORY_META: Record<ShopCategory, { label: string; emoji: string; color: string }> = {
  food:        { label: 'Food & Dining',  emoji: '🍕', color: '#ef4444' },
  fashion:     { label: 'Fashion',        emoji: '👗', color: '#ec4899' },
  electronics: { label: 'Electronics',    emoji: '📱', color: '#3b82f6' },
  grocery:     { label: 'Grocery',        emoji: '🥬', color: '#22c55e' },
  pharmacy:    { label: 'Pharmacy',       emoji: '💊', color: '#06b6d4' },
  art:         { label: 'Art & Crafts',   emoji: '🎨', color: '#a855f7' },
  books:       { label: 'Books',          emoji: '📚', color: '#f59e0b' },
  hardware:    { label: 'Hardware',       emoji: '🔧', color: '#64748b' },
};

const KEYS = { users: 'mm_users', orders: 'mm_orders', shops: 'mm_shops', session: 'mm_session' };

export async function fetchShopsFromDb(): Promise<Shop[]> {
  try {
    const res = await fetch('/api/shops');
    const data = await res.json();
    if (data.success && Array.isArray(data.shops) && data.shops.length > 0) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(KEYS.shops, JSON.stringify(data.shops));
      }
      return data.shops;
    }
  } catch { /* fallback to local storage */ }
  return loadShops();
}

export function loadShops(): Shop[] {
  if (typeof window === 'undefined') return [];
  const saved = localStorage.getItem(KEYS.shops);
  return saved ? JSON.parse(saved) : [];
}

export async function saveShop(shop: Shop) {
  const shops = loadShops();
  const idx = shops.findIndex(s => s.id === shop.id);
  if (idx >= 0) shops[idx] = shop;
  else shops.push(shop);
  if (typeof window !== 'undefined') {
    localStorage.setItem(KEYS.shops, JSON.stringify(shops));
  }
  try {
    await fetch('/api/shops', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(shop),
    });
  } catch { /* saved locally */ }
}

export async function deleteShop(shopId: string) {
  const shops = loadShops().filter(s => s.id !== shopId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(KEYS.shops, JSON.stringify(shops));
  }
  try {
    await fetch(`/api/shops?id=${shopId}`, { method: 'DELETE' });
  } catch { /* deleted locally */ }
}

export function loadUsers() {
  if (typeof window === 'undefined') return [];
  return JSON.parse(localStorage.getItem(KEYS.users) || '[]');
}

export function saveUser(user: { id: string; name: string; email: string; password: string; role: string }) {
  const users = loadUsers();
  users.push(user);
  if (typeof window !== 'undefined') {
    localStorage.setItem(KEYS.users, JSON.stringify(users));
  }
}

export function loadSession() {
  if (typeof window === 'undefined') return null;
  const s = localStorage.getItem(KEYS.session);
  return s ? JSON.parse(s) : null;
}

export function saveSession(user: any) { if (typeof window !== 'undefined') localStorage.setItem(KEYS.session, JSON.stringify(user)); }
export function clearSession() { if (typeof window !== 'undefined') localStorage.removeItem(KEYS.session); }

export function loadOrders() {
  if (typeof window === 'undefined') return [];
  return JSON.parse(localStorage.getItem(KEYS.orders) || '[]');
}

export async function saveOrder(order: any) {
  const orders = loadOrders();
  orders.push(order);
  if (typeof window !== 'undefined') {
    localStorage.setItem(KEYS.orders, JSON.stringify(orders));
  }
  try {
    await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
  } catch { /* saved locally */ }
}

export function updateOrderStatus(orderId: string, status: 'pending' | 'confirmed' | 'delivered') {
  const orders = loadOrders();
  const idx = orders.findIndex((o: any) => o.id === orderId);
  if (idx >= 0) {
    orders[idx].status = status;
    if (typeof window !== 'undefined') {
      localStorage.setItem(KEYS.orders, JSON.stringify(orders));
    }
  }
  return orders;
}

export function loadMessages(orderId: string): any[] {
  if (typeof window === 'undefined') return [];
  const saved = localStorage.getItem(`mm_chat_${orderId}`);
  return saved ? JSON.parse(saved) : [];
}

export function saveMessage(msg: any): any[] {
  if (typeof window === 'undefined') return [];
  const msgs = loadMessages(msg.orderId);
  msgs.push(msg);
  localStorage.setItem(`mm_chat_${msg.orderId}`, JSON.stringify(msgs));
  return msgs;
}
