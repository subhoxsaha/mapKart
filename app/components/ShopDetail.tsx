'use client';
import { useState } from 'react';
import {
  X, Star, MapPin, Plus, Minus, ShoppingCart, Pencil, Trash2, Search, Package, ArrowRight
} from 'lucide-react';
import { Shop, Product, CartItem, User } from '../types';
import { CATEGORY_META, deleteShop } from '../data';
import { getCategoryIcon, getProductIcon } from './CategoryIcons';
import DeleteConfirmModal from './DeleteConfirmModal';

interface Props {
  shop: Shop;
  cart: CartItem[];
  currentUser?: User | null;
  cartTotalQty?: number;
  cartTotalPrice?: number;
  onOpenCart?: () => void;
  onClose: () => void;
  onAddToCart: (product: Product, shop: Shop) => void;
  onRemoveFromCart: (productId: string) => void;
  onEditShop?: (shop: Shop) => void;
  onDeleteShop?: (shopId: string) => void;
}

export default function ShopDetail({
  shop,
  cart,
  currentUser,
  cartTotalQty = 0,
  cartTotalPrice = 0,
  onOpenCart,
  onClose,
  onAddToCart,
  onRemoveFromCart,
  onEditShop,
  onDeleteShop,
}: Props) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [prodSearch, setProdSearch] = useState('');
  const meta = CATEGORY_META[shop.category];
  const getQty = (pid: string) => cart.find(c => c.product.id === pid)?.quantity || 0;
  const isOwner = currentUser?.role === 'seller' && (shop.sellerId === currentUser.id || !shop.sellerId);

  const visibleProducts = prodSearch.trim()
    ? shop.products.filter(
        p =>
          p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
          p.description?.toLowerCase().includes(prodSearch.toLowerCase())
      )
    : shop.products;

  const confirmDelete = async () => {
    setDeleting(true);
    await deleteShop(shop.id);
    setDeleting(false);
    setShowConfirm(false);
    if (onDeleteShop) onDeleteShop(shop.id);
    onClose();
  };

  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Mobile drag pill handle */}
      <div className="w-12 h-1.5 rounded-full bg-slate-300 mx-auto mt-2.5 mb-1 md:hidden shrink-0" />

      {/* Hero Header */}
      <div className="relative shrink-0 border-b border-slate-100">
        {shop.image ? (
          <div className="relative h-32 md:h-36 w-full overflow-hidden bg-slate-100">
            <img src={shop.image} alt={shop.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-md hover:bg-white text-slate-700 shadow-lg transition"
              aria-label="Close shop details"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
              <span
                className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md shadow-sm flex items-center gap-1"
                style={{ color: meta.color }}
              >
                {getCategoryIcon(shop.category, 'w-3 h-3')}
                {meta.label}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-slate-800 text-xs font-extrabold flex items-center gap-1 shadow-sm">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                {shop.rating}
              </span>
            </div>
          </div>
        ) : (
          <div
            className="relative h-24 w-full flex items-center px-4"
            style={{ background: `linear-gradient(135deg, ${meta.color}18, ${meta.color}08)` }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-white"
              style={{ color: meta.color }}
            >
              {getCategoryIcon(shop.category, 'w-6 h-6')}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white text-slate-600 shadow-sm transition"
              aria-label="Close shop details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-lg font-extrabold font-[var(--font-syne)] text-slate-900 leading-snug">
              {shop.name}
            </h2>
            {!shop.image && (
              <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold flex items-center gap-1 shrink-0 border border-amber-200/70">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                {shop.rating}
              </span>
            )}
          </div>

          {shop.description && (
            <p className="text-xs text-slate-500 leading-relaxed">{shop.description}</p>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-blue-500" />
              <span className="truncate">{shop.address}</span>
            </p>
          </div>

          {isOwner && (
            <div className="flex items-center gap-2 pt-1.5">
              {onEditShop && (
                <button
                  type="button"
                  onClick={() => onEditShop(shop)}
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl transition border border-blue-200/60"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit Shop & Catalog
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowConfirm(true)}
                className="flex items-center justify-center gap-1 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-xl transition border border-red-200/60"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Product Catalog */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-blue-500" />
            Catalog ({shop.products.length})
          </h3>
        </div>

        {shop.products.length > 3 && (
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
            <input
              value={prodSearch}
              onChange={e => setProdSearch(e.target.value)}
              placeholder="Filter items in this store..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-blue-400"
            />
          </div>
        )}

        {visibleProducts.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-slate-200/70 text-xs text-slate-400">
            No products match your search.
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleProducts.map(prod => {
              const qty = getQty(prod.id);
              return (
                <div
                  key={prod.id}
                  className={`bg-white rounded-2xl p-3.5 border transition shadow-sm ${
                    qty > 0
                      ? 'border-blue-300 ring-2 ring-blue-500/10'
                      : 'border-slate-200/80 hover:border-blue-200'
                  }`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3 items-start min-w-0">
                      <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-center text-blue-600 shrink-0 overflow-hidden">
                        {prod.image ? (
                          <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                        ) : (
                          getProductIcon(prod.emoji, 'w-5 h-5')
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm leading-snug">{prod.name}</h4>
                        {prod.description && (
                          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                            {prod.description}
                          </p>
                        )}
                        <p className="font-black text-blue-600 text-sm mt-1.5">
                          ${prod.price.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end mt-2.5 pt-2 border-t border-slate-100">
                    {qty > 0 ? (
                      <div className="flex items-center gap-1.5 bg-blue-50 rounded-xl border border-blue-200 p-0.5">
                        <button
                          type="button"
                          onClick={() => onRemoveFromCart(prod.id)}
                          className="p-1.5 hover:bg-white rounded-lg text-blue-700 transition"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-extrabold w-6 text-center text-blue-900">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAddToCart(prod, shop)}
                          className="p-1.5 hover:bg-white rounded-lg text-blue-700 transition"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToCart(prod, shop)}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition shadow-sm shadow-blue-600/20 active:scale-95"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sticky Quick Checkout Bar */}
      {cartTotalQty > 0 && onOpenCart && (
        <div className="p-3.5 border-t border-slate-200/80 bg-white shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs flex items-center justify-between shadow-lg shadow-blue-600/25 transition active:scale-[0.99]"
          >
            <span className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-lg bg-white/20 text-[11px] font-extrabold">
                {cartTotalQty} {cartTotalQty === 1 ? 'item' : 'items'}
              </span>
              <span>View Cart & Checkout</span>
            </span>
            <span className="flex items-center gap-1.5 text-sm font-black">
              ${cartTotalPrice.toFixed(2)}
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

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
