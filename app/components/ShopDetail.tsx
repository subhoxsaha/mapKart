'use client';
import { useState } from 'react';
import { X, Star, MapPin, Plus, Minus, ShoppingCart, Pencil, Trash2 } from 'lucide-react';
import { Shop, Product, CartItem, User } from '../types';
import { CATEGORY_META, deleteShop } from '../data';
import { getCategoryIcon, getProductIcon } from './CategoryIcons';
import DeleteConfirmModal from './DeleteConfirmModal';

interface Props {
  shop: Shop;
  cart: CartItem[];
  currentUser?: User | null;
  onClose: () => void;
  onAddToCart: (product: Product, shop: Shop) => void;
  onRemoveFromCart: (productId: string) => void;
  onEditShop?: (shop: Shop) => void;
  onDeleteShop?: (shopId: string) => void;
}

export default function ShopDetail({ shop, cart, currentUser, onClose, onAddToCart, onRemoveFromCart, onEditShop, onDeleteShop }: Props) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const meta = CATEGORY_META[shop.category];
  const getQty = (pid: string) => cart.find(c => c.product.id === pid)?.quantity || 0;
  const isOwner = currentUser?.role === 'seller' && (shop.sellerId === currentUser.id || !shop.sellerId);

  const confirmDelete = async () => {
    setDeleting(true);
    await deleteShop(shop.id);
    setDeleting(false);
    setShowConfirm(false);
    if (onDeleteShop) onDeleteShop(shop.id);
    onClose();
  };

  return (
    <div className="glass-panel w-full h-full flex flex-col bg-white/95 border-l border-slate-200">
      {/* Mobile drag pill handle */}
      <div className="w-12 h-1.5 rounded-full bg-slate-300 mx-auto my-2 md:hidden shrink-0" />
      <div className="p-4 md:p-5 border-b border-slate-100">
        <div className="flex justify-between items-start">
          <div className="flex gap-3 items-start">
            {shop.image ? (
              <img src={shop.image} alt={shop.name} className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm shrink-0" style={{ backgroundColor: meta.color + '15', color: meta.color }}>
                {getCategoryIcon(shop.category, "w-5 h-5")}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full" style={{ color: meta.color, backgroundColor: meta.color + '15' }}>
                  {meta.label}
                </span>
                {isOwner && onEditShop && (
                  <button onClick={() => onEditShop(shop)}
                    className="flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full transition">
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                )}
                {isOwner && (
                  <button onClick={() => setShowConfirm(true)}
                    className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 px-2 py-0.5 rounded-full transition">
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                )}
              </div>
              <h2 className="text-lg font-bold font-[var(--font-syne)] text-slate-800 leading-tight">{shop.name}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{shop.description}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"><X className="w-4 h-4" /></button>
        </div>
        <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1 font-semibold"><Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> {shop.rating}</span>
          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {shop.address}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Products</h3>
          {isOwner && onEditShop && (
            <button onClick={() => onEditShop(shop)} className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
              <Pencil className="w-3 h-3" /> Manage Catalog
            </button>
          )}
        </div>

        <div className="space-y-3">
          {shop.products.map(prod => {
            const qty = getQty(prod.id);
            return (
              <div key={prod.id} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 hover:border-blue-200 transition animate-fade-in">
                <div className="flex justify-between items-start">
                  <div className="flex gap-3 items-center">
                    <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 shadow-sm shrink-0 overflow-hidden">
                      {prod.image ? (
                        <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                      ) : (
                        getProductIcon(prod.emoji, "w-5 h-5")
                      )}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 text-sm">{prod.name}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{prod.description}</p>
                    </div>
                  </div>
                  <span className="font-bold text-blue-600 text-sm whitespace-nowrap">${prod.price.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-end gap-2 mt-3">
                  {qty > 0 ? (
                    <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-200 px-1">
                      <button onClick={() => onRemoveFromCart(prod.id)} className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-600"><Minus className="w-3.5 h-3.5" /></button>
                      <span className="text-sm font-bold w-5 text-center text-slate-800">{qty}</span>
                      <button onClick={() => onAddToCart(prod, shop)} className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-600"><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <button onClick={() => onAddToCart(prod, shop)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition shadow-sm shadow-blue-500/20">
                      <ShoppingCart className="w-3.5 h-3.5" /> Add
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showConfirm && (
        <DeleteConfirmModal
          title="Delete Shop?"
          message={`Are you sure you want to delete "${shop.name}"? This will permanently erase the store and its product catalog from the map.`}
          onConfirm={confirmDelete}
          onCancel={() => setShowConfirm(false)}
          deleting={deleting}
        />
      )}
    </div>
  );
}
