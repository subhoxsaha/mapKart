'use client';
import {
  Utensils, Shirt, Smartphone, Apple, Pill, Palette, BookOpen, Wrench,
  Package, ShoppingBag, ShoppingCart, Store, Star, MapPin, Sparkles,
  Coffee, Laptop, Heart, Cpu, Shield, Zap, Music, Disc, Lightbulb, Box
} from 'lucide-react';
import { ShopCategory } from '../types';

export const CATEGORY_SVG_ICONS: Record<ShopCategory, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  food: Utensils,
  fashion: Shirt,
  electronics: Smartphone,
  grocery: Apple,
  pharmacy: Pill,
  art: Palette,
  books: BookOpen,
  hardware: Wrench,
};

export function getCategoryIcon(cat: ShopCategory, className = "w-4 h-4") {
  const Icon = CATEGORY_SVG_ICONS[cat] || Package;
  return <Icon className={className} />;
}

// Map product emoji or category fallback to SVG icons
const PRODUCT_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  '🍛': Utensils, '🍗': Utensils, '🥤': Coffee, '🍣': Utensils, '🍜': Utensils, '🍨': Coffee,
  '🧥': Shirt, '👖': Shirt, '👟': ShoppingBag,
  '🎧': Headphones, '🔌': Zap, '⌨️': Laptop,
  '🥦': Apple, '🍞': Apple, '🍯': Apple,
  '💊': Pill, '🩹': Shield, '🥜': Apple,
  '🎨': Palette, '📒': BookOpen, '🖌️': Palette,
  '📚': BookOpen, '📓': BookOpen, '👜': ShoppingBag,
  '🔩': Wrench, '🧰': Wrench, '💡': Lightbulb,
  '🧣': Shirt, '💎': Sparkles, '📱': Smartphone, '🔋': Zap, '🛡️': Shield,
  '🌶️': Apple, '🍚': Utensils, '🧈': Utensils, '🍝': Utensils, '🫒': Apple, '🍰': Utensils,
  '🍵': Coffee, '🫧': Sparkles, '📦': Package,
};

import { Headphones } from 'lucide-react';

export function getProductIcon(emoji: string, className = "w-5 h-5") {
  const Icon = PRODUCT_ICON_MAP[emoji] || Box;
  return <Icon className={className} />;
}

// Convert category SVG to inline SVG string for Leaflet markers
export const CATEGORY_MARKER_SVGS: Record<ShopCategory, string> = {
  food: `<path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2M15 2v16M8 2v4a3 3 0 0 0 3 3v0a3 3 0 0 0 3-3V2M8 2v16" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  fashion: `<path d="M20.38 3.46 16 2l-4 3-4-3-4.38 1.46a2 2 0 0 0-1.29 1.55l-.57 3.42A2 2 0 0 0 3.32 13h1.36l1.32 8a2 2 0 0 0 2 1.7h8a2 2 0 0 0 2-1.7l1.32-8h1.36a2 2 0 0 0 1.56-1.57l-.57-3.42a2 2 0 0 0-1.29-1.55z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  electronics: `<rect width="14" height="20" x="5" y="2" rx="2" ry="2" stroke="white" stroke-width="2" fill="none"/><line x1="12" x2="12.01" y1="18" y2="18" stroke="white" stroke-width="3" stroke-linecap="round"/>`,
  grocery: `<path d="M12 20.94c1.88-1 3-2.6 3-4.14 0-2.6-2.25-4.14-4-5.8-1.75 1.66-4 3.2-4 5.8 0 1.54 1.12 3.14 3 4.14z" stroke="white" stroke-width="2" fill="none"/><path d="M12 11c1-2 2-3 4-3" stroke="white" stroke-width="2" fill="none"/>`,
  pharmacy: `<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" stroke="white" stroke-width="2" fill="none"/><path d="m8.5 8.5 7 7" stroke="white" stroke-width="2"/>`,
  art: `<circle cx="13.5" cy="6.5" r=".5" fill="white"/><circle cx="17.5" cy="10.5" r=".5" fill="white"/><circle cx="8.5" cy="7.5" r=".5" fill="white"/><circle cx="6.5" cy="12.5" r=".5" fill="white"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.92 0 1.5-.72 1.5-1.5 0-.4-.15-.74-.42-1-.27-.27-.43-.65-.43-1.05 0-.83.67-1.5 1.5-1.5H16c3.3 0 6-2.7 6-6 0-5.5-4.5-10-10-10z" stroke="white" stroke-width="2" fill="none"/>`,
  books: `<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" stroke="white" stroke-width="2" fill="none"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="white" stroke-width="2" fill="none"/>`,
  hardware: `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" stroke="white" stroke-width="2" fill="none"/>`,
};
