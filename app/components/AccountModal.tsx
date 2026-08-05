'use client';
import { useState } from 'react';
import { X, User as UserIcon, Store, Package, Plus, Pencil, Trash2, LogOut, Star, MapPin, ChevronRight, Mail, ShieldCheck, MessageSquare } from 'lucide-react';
import { User, Shop, Order } from '../types';
import { CATEGORY_META, deleteShop } from '../data';
import { getCategoryIcon } from './CategoryIcons';
import DeleteConfirmModal from './DeleteConfirmModal';

interface Props {
  user: User;
  shops: Shop[];
  orders: Order[];
  onClose: () => void;
  onLogout: () => void;
  onEditShop: (shop: Shop) => void;
  onAddShop: () => void;
  onDeleteShop: (shopId: string) => void;
  onSelectShop: (shop: Shop) => void;
  onOpenSellerDashboard?: () => void;
  onOpenChat?: (order: Order) => void;
}

export default function AccountModal({
  user,
  shops,
  orders,
  onClose,
  onLogout,
  onEditShop,
  onAddShop,
  onDeleteShop,
  onSelectShop,
  onOpenSellerDashboard,
  onOpenChat,
}: Props) {
  const [deletingShop, setDeletingShop] = useState<Shop | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sellers see shops that belong to them (or matching sellerId)
  const myShops = shops.filter(s => s.sellerId === user.id || (!s.sellerId && user.role === 'seller'));
  const myOrders = orders.filter(o => o.userId === user.id);

  const handleDeleteConfirm = async () => {
    if (!deletingShop) return;
    setIsDeleting(true);
    await deleteShop(deletingShop.id);
    setIsDeleting(false);
    onDeleteShop(deletingShop.id);
    setDeletingShop(null);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-[92vw] max-w-[480px] max-h-[85vh] flex flex-col overflow-hidden border border-slate-100" onClick={e => e.stopPropagation()}>
        {/* HEADER */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-blue-500/20">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-base font-bold font-[var(--font-syne)] text-slate-800 flex items-center gap-2">
                {user.name}
                <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                  user.role === 'seller' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {user.role === 'seller' ? 'Seller Account' : 'Customer'}
                </span>
              </h2>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <Mail className="w-3 h-3" /> {user.email}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200/60 text-slate-400 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* SELLER STORE MANAGEMENT LAUNCHER BANNER */}
          {user.role === 'seller' && onOpenSellerDashboard && (
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-4 text-white shadow-lg space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Store className="w-5 h-5" />
                  <h3 className="font-extrabold text-sm font-[var(--font-syne)]">Seller Store Manager</h3>
                </div>
                <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full">Full Control</span>
              </div>
              <p className="text-xs text-amber-50">Manage store inventory, edit product prices, upload product photos & update locations.</p>
              <button type="button" onClick={() => { onClose(); onOpenSellerDashboard(); }}
                className="w-full py-2 bg-white text-slate-800 font-extrabold text-xs rounded-xl hover:bg-amber-50 transition shadow-md flex items-center justify-center gap-1.5">
                <Store className="w-4 h-4 text-amber-600" /> Open Store Manager Dashboard
              </button>
            </div>
          )}

          {/* SELLER SECTION: MY SHOPS */}
          {user.role === 'seller' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-blue-500" /> My Managed Shops ({myShops.length})
                  </h3>
                </div>
                <button type="button" onClick={() => { onClose(); onAddShop(); }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-xs font-bold transition border border-emerald-200/60">
                  <Plus className="w-3.5 h-3.5" /> Create New Shop
                </button>
              </div>

              {myShops.length === 0 ? (
                <div className="bg-slate-50 rounded-2xl p-6 text-center border border-dashed border-slate-200 space-y-2">
                  <Store className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold text-slate-600">No shops created yet</p>
                  <p className="text-xs text-slate-400">Add your first shop to start selling items on mapKart.</p>
                  <button type="button" onClick={() => { onClose(); onAddShop(); }}
                    className="mt-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-md transition">
                    + Add My Shop
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {myShops.map(shop => {
                    const meta = CATEGORY_META[shop.category];
                    return (
                      <div key={shop.id} className="bg-slate-50 hover:bg-blue-50/40 border border-slate-200/80 rounded-2xl p-3.5 transition space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => { onClose(); onSelectShop(shop); }}>
                            {shop.image ? (
                              <img src={shop.image} alt={shop.name} className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0 shadow-sm" />
                            ) : (
                              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm" style={{ backgroundColor: meta.color + '15', color: meta.color }}>
                                {getCategoryIcon(shop.category, "w-5 h-5")}
                              </div>
                            )}
                            <div className="min-w-0">
                              <h4 className="font-bold text-sm text-slate-800 truncate flex items-center gap-1.5">
                                {shop.name}
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                              </h4>
                              <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                                <MapPin className="w-3 h-3 shrink-0" /> {shop.address}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ color: meta.color, backgroundColor: meta.color + '15' }}>
                            {shop.products.length} Products
                          </span>
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => { onClose(); onEditShop(shop); }}
                              className="flex items-center gap-1 text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-xl transition border border-blue-200/50">
                              <Pencil className="w-3 h-3" /> Edit
                            </button>
                            <button type="button" onClick={() => setDeletingShop(shop)}
                              className="flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-xl transition border border-red-200/50">
                              <Trash2 className="w-3 h-3" /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ORDERS HISTORY */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Package className="w-4 h-4 text-emerald-500" /> Recent Order History ({myOrders.length})
            </h3>
            {myOrders.length === 0 ? (
              <div className="bg-slate-50 rounded-2xl p-5 text-center text-xs text-slate-400 border border-slate-100">
                No past orders found.
              </div>
            ) : (
              <div className="space-y-2">
                {myOrders.map(o => (
                  <div key={o.id} className="bg-slate-50 rounded-xl p-3 border border-slate-200/70 text-xs space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-bold text-slate-700">{o.shopName}</span>
                        <p className="text-[10px] text-slate-400">{new Date(o.date).toLocaleDateString()} • {o.items?.length || 0} items</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200/50">
                        {o.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
                      <span className="font-black text-blue-600 text-sm">${o.total?.toFixed(2) || '0.00'}</span>
                      {onOpenChat && (
                        <button type="button" onClick={() => { onClose(); onOpenChat(o); }}
                          className="flex items-center gap-1 text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-xl transition border border-blue-200/50">
                          <MessageSquare className="w-3.5 h-3.5" /> 1-to-1 Chat
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <button type="button" onClick={() => { onLogout(); onClose(); }}
            className="w-full py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition border border-red-200 flex items-center justify-center gap-2">
            <LogOut className="w-4 h-4" /> Sign Out Account
          </button>
        </div>
      </div>

      {deletingShop && (
        <DeleteConfirmModal
          title="Delete Shop?"
          message={`Are you sure you want to delete "${deletingShop.name}"? This action cannot be undone.`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingShop(null)}
          deleting={isDeleting}
        />
      )}
    </div>
  );
}
