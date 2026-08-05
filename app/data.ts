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

export const INITIAL_SHOPS: Shop[] = [
  {
    id: 's_gourmet_kitchen',
    name: 'The Gourmet Kitchen & Bistro',
    description: 'Authentic woodfired pizzas, handmade pasta, and organic espresso located in downtown Manhattan.',
    category: 'food',
    lat: 40.7128,
    lng: -74.0060,
    sellerId: 'u_seller_demo',
    rating: 4.9,
    emoji: '🍕',
    address: '142 Broadway Ave, New York, NY 10006',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
    products: [
      {
        id: 'p_truffle_pasta',
        name: 'Artisanal Truffle Fettuccine',
        price: 18.50,
        description: 'Fresh egg pasta tossed with black summer truffles and Parmigiano-Reggiano.',
        emoji: '🍝',
        image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_woodfired_pizza',
        name: 'Neapolitan Woodfired Margherita',
        price: 15.00,
        description: 'San Marzano tomato sauce, fresh mozzarella di bufala, and fresh basil.',
        emoji: '🍕',
        image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_signature_espresso',
        name: 'Organic Roast Espresso Blend',
        price: 4.50,
        description: 'Single-origin Ethiopian bean double shot espresso.',
        emoji: '☕',
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80',
      },
    ],
  },
  {
    id: 's_urban_vogue',
    name: 'Urban Vogue Apparel Studio',
    description: 'Curated streetwear, designer hoodies, and luxury sustainable denim in SoHo.',
    category: 'fashion',
    lat: 40.7306,
    lng: -73.9352,
    sellerId: 'u_seller_demo',
    rating: 4.8,
    emoji: '👗',
    address: '88 Spring St, SoHo, NY 10012',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80',
    products: [
      {
        id: 'p_oversized_hoodie',
        name: 'Organic Cotton Oversized Hoodie',
        price: 65.00,
        description: 'Heavyweight 450gsm French terry hoodie with relaxed drop shoulder fit.',
        emoji: '🧥',
        image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_leather_watch',
        name: 'Minimalist Slate Leather Watch',
        price: 120.00,
        description: 'Sapphire glass crystal face with genuine Italian calfskin strap.',
        emoji: '⌚',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_denim_jacket',
        name: 'Vintage Wash Selvedge Denim Jacket',
        price: 89.00,
        description: 'Classic 14oz Japanese selvedge denim jacket with brass hardware.',
        emoji: '👖',
        image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=500&q=80',
      },
    ],
  },
  {
    id: 's_technexus',
    name: 'TechNexus Electronics Hub',
    description: 'Premier destination for noise-canceling headphones, smart accessories, and gaming gear.',
    category: 'electronics',
    lat: 40.7580,
    lng: -73.9855,
    sellerId: 'u_seller_demo',
    rating: 4.9,
    emoji: '📱',
    address: '1500 Broadway, Times Square, NY 10036',
    image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=800&q=80',
    products: [
      {
        id: 'p_anc_headphones',
        name: 'ANC Wireless Over-Ear Headphones',
        price: 199.99,
        description: 'Active noise cancellation with 40-hour battery life and spatial audio support.',
        emoji: '🎧',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_magsafe_charger',
        name: 'Ultra-Fast 3-in-1 Wireless Charging Stand',
        price: 34.99,
        description: '15W fast wireless charging station for smartphone, smartwatch, and earbuds.',
        emoji: '🔌',
        image: 'https://images.unsplash.com/photo-1622445268465-843857580533?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_rgb_keyboard',
        name: 'Mechanical RGB Wireless Gaming Keyboard',
        price: 119.00,
        description: 'Hot-swappable tactile mechanical switches with custom per-key RGB backlight.',
        emoji: '⌨️',
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=500&q=80',
      },
    ],
  },
  {
    id: 's_green_harvest',
    name: 'GreenHarvest Organic Market',
    description: 'Fresh farm-to-table organic produce, raw honey, and non-dairy artisanal milk.',
    category: 'grocery',
    lat: 40.7831,
    lng: -73.9712,
    sellerId: 'u_seller_demo',
    rating: 4.7,
    emoji: '🥬',
    address: '225 Columbus Ave, Upper West Side, NY 10023',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    products: [
      {
        id: 'p_organic_avocados',
        name: 'Hass Organic Avocado 4-Pack',
        price: 6.99,
        description: 'Locally sourced ripe organic Hass avocados high in healthy fats.',
        emoji: '🥑',
        image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_almond_milk',
        name: 'Artisanal Cold-Pressed Almond Milk',
        price: 4.25,
        description: 'Unsweetened organic almond milk pressed fresh daily without preservatives.',
        emoji: '🥛',
        image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_raw_honey',
        name: 'Wildflower Raw Unfiltered Honey',
        price: 8.50,
        description: '100% pure raw local wildflower honey packed with antioxidants.',
        emoji: '🍯',
        image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=500&q=80',
      },
    ],
  },
  {
    id: 's_carefirst',
    name: 'CareFirst Wellness Pharmacy',
    description: 'Comprehensive health essentials, organic skincare, and tactical first aid supplies.',
    category: 'pharmacy',
    lat: 40.7484,
    lng: -73.9857,
    sellerId: 'u_seller_demo',
    rating: 4.9,
    emoji: '💊',
    address: '42 W 34th St, Herald Square, NY 10001',
    image: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=800&q=80',
    products: [
      {
        id: 'p_vitamin_gummies',
        name: 'Multi-Vitamin Daily Complex Gummies',
        price: 19.95,
        description: 'Essential Daily Vitamin A, C, D3, B12 & Zinc immune boost formulation.',
        emoji: '💊',
        image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_first_aid_kit',
        name: 'Tactical Compact First Aid Emergency Kit',
        price: 29.99,
        description: 'Waterproof 120-piece emergency medical response kit for home and travel.',
        emoji: '🩹',
        image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_spf50_sunscreen',
        name: 'Hydrating Mineral SPF 50 Sunscreen',
        price: 16.50,
        description: 'Dermatologist tested broad-spectrum non-greasy facial sunscreen lotion.',
        emoji: '🧴',
        image: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=500&q=80',
      },
    ],
  },
  {
    id: 's_canvas_clay',
    name: 'Canvas & Clay Craft Studio',
    description: 'Fine art supplies, professional oil & acrylic paints, and handmade ceramic pottery.',
    category: 'art',
    lat: 40.7282,
    lng: -74.0021,
    sellerId: 'u_seller_demo',
    rating: 4.8,
    emoji: '🎨',
    address: '120 MacDougal St, Greenwich Village, NY 10012',
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    products: [
      {
        id: 'p_acrylic_paints',
        name: 'Artist Grade Acrylic Paint Set (24 Tubes)',
        price: 32.00,
        description: 'Rich pigment heavy body acrylic paint set with smooth blending quality.',
        emoji: '🎨',
        image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_ceramic_mug',
        name: 'Handcrafted Speckled Ceramic Mug',
        price: 22.50,
        description: 'Wheel-thrown stoneware ceramic coffee mug with matte reactive glaze finish.',
        emoji: '🏺',
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80',
      },
    ],
  },
  {
    id: 's_corner_bookstore',
    name: 'The Corner Bookstore & Cafe',
    description: 'Independent bookstore featuring bestsellers, rare prints, and cozy reading corners.',
    category: 'books',
    lat: 40.7142,
    lng: -74.0064,
    sellerId: 'u_seller_demo',
    rating: 4.9,
    emoji: '📚',
    address: '32 Hudson St, Tribeca, NY 10013',
    image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80',
    products: [
      {
        id: 'p_bestseller_book',
        name: 'Hardcover Contemporary Fiction Novel',
        price: 24.99,
        description: 'Critically acclaimed international bestselling hardcover edition.',
        emoji: '📚',
        image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_leather_journal',
        name: 'Handbound Vintage Leather Travel Journal',
        price: 18.00,
        description: '240 pages of thick recycled cotton deckle edge paper bound in soft leather.',
        emoji: '📓',
        image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80',
      },
    ],
  },
  {
    id: 's_apex_hardware',
    name: 'Apex Industrial Hardware & Tools',
    description: 'Commercial power tools, precision hand tool sets, and home improvement hardware.',
    category: 'hardware',
    lat: 40.7061,
    lng: -74.0088,
    sellerId: 'u_seller_demo',
    rating: 4.8,
    emoji: '🔧',
    address: '75 Wall St, Financial District, NY 10005',
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    products: [
      {
        id: 'p_cordless_drill',
        name: '20V Max Cordless Brushless Drill Kit',
        price: 129.00,
        description: 'High performance brushless motor drill with 2 lithium-ion batteries & charger.',
        emoji: '🪛',
        image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=500&q=80',
      },
      {
        id: 'p_tool_set',
        name: 'Professional 108-Piece Mechanics Tool Set',
        price: 89.99,
        description: 'Chrome vanadium steel ratchets, sockets, and wrenches in blow-molded case.',
        emoji: '🧰',
        image: 'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=500&q=80',
      },
    ],
  },
];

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
  if (typeof window === 'undefined') return INITIAL_SHOPS;
  const saved = localStorage.getItem(KEYS.shops);
  if (!saved) {
    localStorage.setItem(KEYS.shops, JSON.stringify(INITIAL_SHOPS));
    return INITIAL_SHOPS;
  }
  const parsed = JSON.parse(saved);
  return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SHOPS;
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
