'use client';
import { X, Trash2, MapPin, LocateFixed, Plus, Minus, ShoppingBag, Store, CheckCircle2 } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { CartItem, Product } from '../types';
import { saveOrder } from '../data';
import { getProductIcon } from './CategoryIcons';

interface Props {
  cart: CartItem[];
  userId: string;
  userName?: string;
  onClose: () => void;
  onClear: () => void;
  onAdd: (product: Product) => void;
  onRemove: (pid: string) => void;
  onDeleteItem: (pid: string) => void;
  onSuccess: () => void;
}

export default function CartPanel({
  cart,
  userId,
  userName,
  onClose,
  onClear,
  onAdd,
  onRemove,
  onDeleteItem,
  onSuccess,
}: Props) {
  const [address, setAddress] = useState('');
  const [locating, setLocating] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    fetchAddress();
  }, []);

  const fetchAddress = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async pos => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`
          );
          const data = await res.json();
          if (data.display_name) setAddress(data.display_name);
        } catch {
          /* silently fail */
        } finally {
          setLocating(false);
        }
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const total = useMemo(
    () => cart.reduce((s, c) => s + c.product.price * c.quantity, 0),
    [cart]
  );

  const totalQty = useMemo(() => cart.reduce((s, c) => s + c.quantity, 0), [cart]);

  const groupedByShop = useMemo(() => {
    const groups: Record<string, { shopName: string; items: CartItem[] }> = {};
    cart.forEach(item => {
      if (!groups[item.shopId]) {
        groups[item.shopId] = { shopName: item.shopName, items: [] };
      }
      groups[item.shopId].items.push(item);
    });
    return Object.entries(groups);
  }, [cart]);

  const placeOrder = async () => {
    if (!address.trim() || cart.length === 0) return;
    setPlacing(true);
    for (const [shopId, group] of groupedByShop) {
      await saveOrder({
        id: 'o_' + Date.now() + '_' + shopId,
        userId,
        userName: userName || undefined,
        shopId,
        shopName: group.shopName,
        items: group.items.map(i => ({ name: i.product.name, price: i.product.price, qty: i.quantity })),
        total: group.items.reduce((s, i) => s + i.product.price * i.quantity, 0),
        status: 'confirmed',
        date: new Date().toISOString(),
        address: address.trim(),
      });
    }
    setTimeout(() => {
      setPlacing(false);
      onClear();
      onSuccess();
    }, 450);
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-3 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-[480px] max-h-[85vh] flex flex-col overflow-hidden border border-slate-200/80"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold font-[var(--font-syne)] text-slate-900">
                Your Cart
              </h2>
              <p className="text-[11px] text-slate-400">
                {totalQty} {totalQty === 1 ? 'item' : 'items'} across {groupedByShop.length}{' '}
                {groupedByShop.length === 1 ? 'store' : 'stores'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="text-[11px] font-bold text-red-500 hover:bg-red-50 px-2.5 py-1.5 rounded-xl transition"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-200/70 text-slate-400 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40">
          {cart.length === 0 ? (
            <div className="py-12 text-center space-y-2.5">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-300 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-sm font-bold text-slate-700">Your cart is empty</p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Click any shop marker on the map to explore local products and add them here.
              </p>
            </div>
          ) : (
            groupedByShop.map(([shopId, group]) => (
              <div key={shopId} className="space-y-2">
                <div className="flex items-center gap-1.5 px-1 text-xs font-extrabold text-slate-600">
                  <Store className="w-3.5 h-3.5 text-blue-500" />
                  <span>{group.shopName}</span>
                </div>

                <div className="space-y-2">
                  {group.items.map(c => (
                    <div
                      key={c.product.id}
                      className="flex items-center justify-between gap-3 bg-white rounded-2xl p-3 border border-slate-200/80 shadow-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-blue-600 shrink-0 overflow-hidden">
                          {c.product.image ? (
                            <img
                              src={c.product.image}
                              alt={c.product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            getProductIcon(c.product.emoji, 'w-4 h-4')
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                            {c.product.name}
                          </p>
                          <p className="text-[11px] text-slate-400 font-semibold">
                            ${c.product.price.toFixed(2)} each
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-0.5 border border-slate-200/70">
                          <button
                            type="button"
                            onClick={() => onRemove(c.product.id)}
                            className="p-1 rounded-lg hover:bg-white text-slate-600 transition"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-extrabold w-5 text-center text-slate-800">
                            {c.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdd(c.product)}
                            className="p-1 rounded-lg hover:bg-white text-slate-600 transition"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-xs sm:text-sm font-black text-blue-600 min-w-[52px] text-right">
                          ${(c.product.price * c.quantity).toFixed(2)}
                        </span>

                        <button
                          type="button"
                          onClick={() => onDeleteItem(c.product.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Checkout Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-100 space-y-3.5 bg-white">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Delivery Address
                </label>
                <button
                  type="button"
                  onClick={fetchAddress}
                  disabled={locating}
                  className="text-[11px] font-bold text-blue-600 hover:underline flex items-center gap-1 disabled:opacity-50"
                >
                  <LocateFixed className={`w-3 h-3 ${locating ? 'animate-spin' : ''}`} />
                  {locating ? 'Detecting...' : 'Use Current GPS'}
                </button>
              </div>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <textarea
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  rows={2}
                  placeholder={locating ? 'Detecting your location...' : 'Enter street, city, or landmark'}
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 resize-none transition"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-1">
              <div>
                <span className="text-slate-400 text-xs font-semibold block">Order Total</span>
                <span className="text-[10px] text-emerald-600 font-bold">Instant local dispatch</span>
              </div>
              <span className="text-2xl font-black text-slate-900 font-[var(--font-syne)]">
                ${total.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              onClick={placeOrder}
              disabled={placing || !address.trim()}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-bold transition disabled:opacity-50 shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              {placing ? 'Placing Order...' : 'Place Order Now'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
