'use client';
import { X, Trash2, MapPin, LocateFixed } from 'lucide-react';
import { useState, useEffect } from 'react';
import { CartItem } from '../types';
import { saveOrder } from '../data';
import { getProductIcon } from './CategoryIcons';

interface Props { cart: CartItem[]; userId: string; onClose: () => void; onClear: () => void; onRemove: (pid: string) => void; onSuccess: () => void; }

export default function CartPanel({ cart, userId, onClose, onClear, onRemove, onSuccess }: Props) {
  const [address, setAddress] = useState('');
  const [locating, setLocating] = useState(false);

  // Auto-fetch address on mount
  useEffect(() => { fetchAddress(); }, []);

  const fetchAddress = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`);
          const data = await res.json();
          if (data.display_name) setAddress(data.display_name);
        } catch { /* silently fail */ }
        finally { setLocating(false); }
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };
  const [placing, setPlacing] = useState(false);
  const total = cart.reduce((s, c) => s + c.product.price * c.quantity, 0);

  const placeOrder = async () => {
    if (!address.trim()) return;
    setPlacing(true);
    // Group by shop
    const byShop: Record<string, CartItem[]> = {};
    cart.forEach(c => { (byShop[c.shopId] ??= []).push(c); });
    for (const [shopId, items] of Object.entries(byShop)) {
      await saveOrder({
        id: 'o_' + Date.now() + '_' + shopId,
        userId, shopId, shopName: items[0].shopName,
        items: items.map(i => ({ name: i.product.name, price: i.product.price, qty: i.quantity })),
        total: items.reduce((s, i) => s + i.product.price * i.quantity, 0),
        status: 'confirmed', date: new Date().toISOString(), address,
      });
    }
    setTimeout(() => { setPlacing(false); onClear(); onSuccess(); }, 600);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-[90vw] max-w-[450px] max-h-[80vh] flex flex-col animate-fade-in" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-5 border-b border-slate-100">
          <h2 className="text-lg font-bold font-[var(--font-syne)] flex items-center gap-2">🛒 Your Cart ({cart.length})</h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"><X className="w-4 h-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {cart.length === 0 ? (
            <p className="text-center text-slate-400 py-8">Cart is empty</p>
          ) : cart.map(c => (
            <div key={c.product.id} className="flex items-center justify-between bg-slate-50 rounded-2xl p-3 border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 shadow-sm shrink-0 overflow-hidden">
                  {c.product.image ? (
                    <img src={c.product.image} alt={c.product.name} className="w-full h-full object-cover" />
                  ) : (
                    getProductIcon(c.product.emoji, "w-4 h-4")
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">{c.product.name}</p>
                  <p className="text-[10px] text-slate-400">{c.shopName} · x{c.quantity}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-blue-600">${(c.product.price * c.quantity).toFixed(2)}</span>
                <button onClick={() => onRemove(c.product.id)} className="p-1 text-slate-400 hover:text-red-500 transition"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-100 space-y-3">
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <textarea value={address} onChange={e => setAddress(e.target.value)} rows={2} placeholder={locating ? "Detecting your location..." : "Delivery address"}
                className="w-full pl-10 pr-12 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-blue-400 resize-none" />
              <button type="button" onClick={fetchAddress} disabled={locating} title="Auto-detect location"
                className="absolute right-2 top-2 p-1.5 rounded-lg hover:bg-slate-100 text-blue-500 disabled:opacity-50 transition">
                <LocateFixed className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 text-sm">Total</span>
              <span className="text-xl font-bold text-slate-800">${total.toFixed(2)}</span>
            </div>
            <button onClick={placeOrder} disabled={placing || !address.trim()}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition disabled:opacity-50 shadow-md shadow-emerald-600/20">
              {placing ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
