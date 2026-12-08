'use client';
import { useState, useMemo } from 'react';
import {
  X, Store, Plus, Pencil, Trash2, Package, MapPin, Image as ImageIcon,
  Upload, MessageSquare, Clock, User as UserIcon, DollarSign
} from 'lucide-react';
import { User, Shop, Product, Order } from '../types';
import { CATEGORY_META, saveShop, deleteShop, updateOrderStatus } from '../data';
import { getCategoryIcon } from './CategoryIcons';
import DeleteConfirmModal from './DeleteConfirmModal';

interface Props {
  user: User;
  shops: Shop[];
  orders: Order[];
  onClose: () => void;
  onShopsUpdated: () => void;
  onOpenAddShop: () => void;
  onOpenEditShop: (shop: Shop) => void;
  onOpenChat: (order: Order) => void;
}

export default function SellerDashboardModal({
  user,
  shops,
  orders,
  onClose,
  onShopsUpdated,
  onOpenAddShop,
  onOpenEditShop,
  onOpenChat,
}: Props) {
  const sellerShops = useMemo(
    () => shops.filter(s => s.sellerId === user.id || (!s.sellerId && user.role === 'seller')),
    [shops, user]
  );
  const sellerShopIds = useMemo(() => new Set(sellerShops.map(s => s.id)), [sellerShops]);
  const sellerOrders = useMemo(
    () => orders.filter(o => sellerShopIds.has(o.shopId)),
    [orders, sellerShopIds]
  );

  const [activeTab, setActiveTab] = useState<'inventory' | 'orders'>('inventory');
  const [selectedShopId, setSelectedShopId] = useState<string>(sellerShops[0]?.id || '');
  const activeShop = sellerShops.find(s => s.id === selectedShopId) || sellerShops[0];

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    description: '',
    image: '',
    emoji: '📦',
  });
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deletingShop, setDeletingShop] = useState<Shop | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleStatusChange = (orderId: string, status: 'pending' | 'confirmed' | 'delivered') => {
    updateOrderStatus(orderId, status);
    onShopsUpdated();
  };

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = event => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        const max = 500;
        if (w > max || h > max) {
          if (w > h) {
            h = Math.round((h * max) / w);
            w = max;
          } else {
            w = Math.round((w * max) / h);
            h = max;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, w, h);
        const base64 = canvas.toDataURL('image/jpeg', 0.85);
        setProductForm(p => ({ ...p, image: base64 }));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const openAddProductModal = () => {
    setProductForm({ name: '', price: '', description: '', image: '', emoji: '📦' });
    setEditingProduct(null);
    setIsAddingProduct(true);
  };

  const openEditProductModal = (prod: Product) => {
    setProductForm({
      name: prod.name,
      price: prod.price.toString(),
      description: prod.description || '',
      image: prod.image || '',
      emoji: prod.emoji || '📦',
    });
    setEditingProduct(prod);
    setIsAddingProduct(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShop || !productForm.name || !productForm.price) return;
    setIsSaving(true);

    const priceNum = parseFloat(productForm.price) || 0;
    let updatedProducts: Product[] = [];

    if (editingProduct) {
      updatedProducts = activeShop.products.map(p =>
        p.id === editingProduct.id
          ? {
              ...p,
              name: productForm.name,
              price: priceNum,
              description: productForm.description,
              image: productForm.image,
              emoji: productForm.emoji,
            }
          : p
      );
    } else {
      const newProd: Product = {
        id: 'p_' + Date.now(),
        name: productForm.name,
        price: priceNum,
        description: productForm.description,
        image: productForm.image,
        emoji: productForm.emoji || '📦',
      };
      updatedProducts = [...activeShop.products, newProd];
    }

    const updatedShop: Shop = { ...activeShop, products: updatedProducts };
    await saveShop(updatedShop);
    setIsSaving(false);
    setIsAddingProduct(false);
    onShopsUpdated();
  };

  const handleDeleteProduct = async () => {
    if (!activeShop || !deletingProduct) return;
    setIsDeleting(true);
    const updatedProducts = activeShop.products.filter(p => p.id !== deletingProduct.id);
    const updatedShop: Shop = { ...activeShop, products: updatedProducts };
    await saveShop(updatedShop);
    setIsDeleting(false);
    setDeletingProduct(null);
    onShopsUpdated();
  };

  const handleDeleteShopConfirm = async () => {
    if (!deletingShop) return;
    setIsDeleting(true);
    await deleteShop(deletingShop.id);
    setIsDeleting(false);
    setDeletingShop(null);
    onShopsUpdated();
  };

  const totalProducts = sellerShops.reduce((acc, s) => acc + s.products.length, 0);
  const totalRevenue = sellerOrders.reduce((acc, o) => acc + (o.total || 0), 0);

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm animate-fade-in p-2 sm:p-4 md:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-[920px] h-[92vh] max-h-[780px] flex flex-col overflow-hidden border border-slate-200/80"
        onClick={e => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-amber-50/40 shrink-0 space-y-3.5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold font-[var(--font-syne)] text-slate-900 flex items-center gap-2">
                  Seller Store Manager
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-400">
                  Manage inventory, fulfill orders, and chat with buyers
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-200/70 text-slate-400 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* KPI STRIP */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { label: 'Active Stores', val: sellerShops.length, icon: Store, tone: 'text-amber-600 bg-amber-50' },
              { label: 'Listed Items', val: totalProducts, icon: Package, tone: 'text-blue-600 bg-blue-50' },
              { label: 'Total Orders', val: sellerOrders.length, icon: Clock, tone: 'text-indigo-600 bg-indigo-50' },
              {
                label: 'Gross Revenue',
                val: `$${totalRevenue.toFixed(2)}`,
                icon: DollarSign,
                tone: 'text-emerald-600 bg-emerald-50',
              },
            ].map(({ label, val, icon: Icon, tone }) => (
              <div
                key={label}
                className="bg-white rounded-2xl px-3.5 py-2.5 border border-slate-200/70 flex items-center gap-2.5 shadow-sm"
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 truncate">
                    {label}
                  </p>
                  <p className="text-sm sm:text-base font-black text-slate-900 font-[var(--font-syne)] truncate">
                    {val}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* VIEW TABS */}
        <div className="flex bg-slate-100/90 border-b border-slate-200/80 px-5 py-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'inventory'
                ? 'bg-white shadow-sm text-slate-900'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Store className="w-3.5 h-3.5 text-blue-600" />
            <span>Store Inventory ({totalProducts})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 relative ${
              activeTab === 'orders'
                ? 'bg-white shadow-sm text-slate-900'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Package className="w-3.5 h-3.5 text-emerald-600" />
            <span>Customer Orders ({sellerOrders.length})</span>
            {sellerOrders.some(o => o.status === 'pending') && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            )}
          </button>
        </div>

        {/* TAB 1: INVENTORY MANAGEMENT */}
        {activeTab === 'inventory' &&
          (sellerShops.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4 bg-slate-50/40">
              <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-500 flex items-center justify-center border border-amber-200/60">
                <Store className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold font-[var(--font-syne)] text-slate-800">
                  No Shops Registered
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mt-1">
                  Create your first shop on mapKart to pin it on the map and start listing products!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAddShop();
                }}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-2xl shadow-lg shadow-emerald-600/20 transition flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Your First Store
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* LEFT SIDEBAR: STORE SELECTOR */}
              <div className="w-full md:w-[260px] bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200/80 p-3.5 flex flex-col shrink-0 gap-3 overflow-y-auto">
                <div className="flex justify-between items-center px-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    Your Stores ({sellerShops.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAddShop();
                    }}
                    className="p-1.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition border border-emerald-200"
                    title="Add new store"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto scrollbar-none pb-1 md:pb-0 flex-1">
                  {sellerShops.map(shop => {
                    const meta = CATEGORY_META[shop.category];
                    const isSelected = shop.id === activeShop?.id;
                    return (
                      <button
                        key={shop.id}
                        type="button"
                        onClick={() => setSelectedShopId(shop.id)}
                        className={`min-w-[200px] md:min-w-0 md:w-full text-left p-2.5 rounded-2xl border transition flex items-center gap-3 shrink-0 ${
                          isSelected
                            ? 'bg-white border-blue-500 shadow-md ring-2 ring-blue-500/15'
                            : 'bg-white/70 hover:bg-white border-slate-200/70'
                        }`}
                      >
                        {shop.image ? (
                          <img
                            src={shop.image}
                            alt={shop.name}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                            style={{ backgroundColor: meta.color + '15', color: meta.color }}
                          >
                            {getCategoryIcon(shop.category, 'w-4 h-4')}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p
                            className={`font-bold text-xs truncate ${
                              isSelected ? 'text-blue-600' : 'text-slate-800'
                            }`}
                          >
                            {shop.name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">
                            {shop.products.length} products
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAddShop();
                  }}
                  className="hidden md:flex w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-xl transition border border-emerald-200 items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add New Store
                </button>
              </div>

              {/* RIGHT PANEL: ACTIVE STORE INVENTORY */}
              {activeShop && (
                <div className="flex-1 flex flex-col overflow-hidden bg-white">
                  <div className="p-4 border-b border-slate-100 bg-slate-50/40 flex flex-wrap justify-between items-center gap-3 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      {activeShop.image ? (
                        <img
                          src={activeShop.image}
                          alt={activeShop.name}
                          className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
                        />
                      ) : (
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: CATEGORY_META[activeShop.category].color + '18',
                            color: CATEGORY_META[activeShop.category].color,
                          }}
                        >
                          {getCategoryIcon(activeShop.category, 'w-6 h-6')}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                          {activeShop.name}
                        </h3>
                        <p className="text-xs text-slate-400 truncate flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" /> {activeShop.address}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenEditShop(activeShop);
                        }}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs rounded-xl border border-blue-200/70 transition flex items-center gap-1.5"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit Store
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingShop(activeShop)}
                        className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl border border-red-200/70 transition"
                        aria-label="Delete store"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-800">
                          Store Inventory ({activeShop.products.length})
                        </h4>
                        <p className="text-xs text-slate-400">
                          Add, update prices, or remove items from this shop
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={openAddProductModal}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-600/20 transition flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" /> Add Item
                      </button>
                    </div>

                    {activeShop.products.length === 0 ? (
                      <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-slate-200 space-y-2">
                        <Package className="w-10 h-10 text-slate-300 mx-auto" />
                        <p className="text-sm font-bold text-slate-700">No items listed yet</p>
                        <p className="text-xs text-slate-400">
                          Add products so customers can browse and place orders.
                        </p>
                        <button
                          type="button"
                          onClick={openAddProductModal}
                          className="mt-2 px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl transition"
                        >
                          + Add First Item
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeShop.products.map(product => (
                          <div
                            key={product.id}
                            className="bg-white border border-slate-200/80 hover:border-blue-300 rounded-2xl p-3 flex gap-3 transition shadow-sm"
                          >
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-xl shrink-0">
                                {product.emoji || '📦'}
                              </div>
                            )}
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between items-start gap-2">
                                  <h5 className="font-bold text-xs text-slate-900 truncate">
                                    {product.name}
                                  </h5>
                                  <span className="font-black text-sm text-blue-600 shrink-0">
                                    ${product.price.toFixed(2)}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                                  {product.description || 'No description'}
                                </p>
                              </div>
                              <div className="flex justify-end gap-1.5 mt-2">
                                <button
                                  type="button"
                                  onClick={() => openEditProductModal(product)}
                                  className="p-1.5 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-slate-200 transition"
                                  aria-label="Edit item"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingProduct(product)}
                                  className="p-1.5 rounded-lg bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 transition"
                                  aria-label="Delete item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

        {/* TAB 2: CUSTOMER ORDERS */}
        {activeTab === 'orders' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">Incoming Customer Orders</h3>
              <p className="text-xs text-slate-400">
                Track orders across your storefronts, update status, and chat with buyers
              </p>
            </div>

            {sellerOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80 space-y-3 shadow-sm">
                <Package className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-700 text-base">No Customer Orders Yet</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  When buyers place orders at your stores, they will appear here with live 1-to-1 messaging.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sellerOrders.map(order => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3 transition hover:border-blue-300"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm text-slate-900">{order.shopName}</span>
                          <span className="text-xs font-semibold text-slate-400">
                            • #{order.id.slice(-6)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <UserIcon className="w-3.5 h-3.5 text-blue-500" />
                          <span>
                            Buyer:{' '}
                            <strong className="text-slate-700">
                              {order.userName || order.userId}
                            </strong>
                          </span>
                          <span className="text-slate-300">•</span>
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{new Date(order.date).toLocaleDateString()}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(['pending', 'confirmed', 'delivered'] as const).map(st => {
                          const active = order.status === st;
                          const style =
                            st === 'delivered'
                              ? active
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-slate-50 text-slate-600 hover:bg-emerald-50 border-slate-200'
                              : st === 'confirmed'
                              ? active
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-slate-50 text-slate-600 hover:bg-blue-50 border-slate-200'
                              : active
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-slate-50 text-slate-600 hover:bg-amber-50 border-slate-200';
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleStatusChange(order.id, st)}
                              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border capitalize transition ${style}`}
                            >
                              {st}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => onOpenChat(order)}
                          className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs border border-blue-200/70 transition flex items-center gap-1.5"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Chat
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between items-end gap-4">
                      <div className="text-xs text-slate-600 space-y-1 min-w-0">
                        <p className="text-slate-700 font-semibold">
                          {order.items.map(i => `${i.name} ×${i.qty}`).join(', ')}
                        </p>
                        {order.address && (
                          <p className="text-[11px] text-slate-400 truncate">
                            📍 {order.address}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                          Total
                        </span>
                        <span className="text-base font-black text-blue-600">
                          ${order.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {isAddingProduct && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setIsAddingProduct(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-[430px] p-6 space-y-4 border border-slate-200/80"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold font-[var(--font-syne)] text-slate-900">
                {editingProduct ? 'Edit Product Item' : 'Add New Product Item'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddingProduct(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Item Image
                </label>
                <div className="flex items-center gap-3">
                  {productForm.image ? (
                    <img
                      src={productForm.image}
                      alt="Preview"
                      className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-sm"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}
                  <label className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-bold rounded-xl cursor-pointer transition border border-blue-200/70">
                    <Upload className="w-3.5 h-3.5" /> Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                  Product Name *
                </label>
                <input
                  value={productForm.name}
                  onChange={e => setProductForm(p => ({ ...p, name: e.target.value }))}
                  required
                  placeholder="e.g. Fresh Organic Apples"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500 bg-slate-50 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                  Price ($) *
                </label>
                <input
                  value={productForm.price}
                  onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))}
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 4.99"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500 bg-slate-50 focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                  Description
                </label>
                <textarea
                  value={productForm.description}
                  onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))}
                  rows={2}
                  placeholder="Short product description..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500 bg-slate-50 focus:bg-white resize-none transition"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingProduct(false)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition shadow-md shadow-blue-600/20"
                >
                  {isSaving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE PRODUCT CONFIRM MODAL */}
      {deletingProduct && (
        <DeleteConfirmModal
          title="Delete Product Item?"
          message={`Are you sure you want to remove "${deletingProduct.name}" from this store?`}
          onConfirm={handleDeleteProduct}
          onCancel={() => setDeletingProduct(null)}
          deleting={isDeleting}
        />
      )}

      {/* DELETE SHOP CONFIRM MODAL */}
      {deletingShop && (
        <DeleteConfirmModal
          title="Delete Store?"
          message={`Are you sure you want to delete "${deletingShop.name}"? This action cannot be undone.`}
          onConfirm={handleDeleteShopConfirm}
          onCancel={() => setDeletingShop(null)}
          deleting={isDeleting}
        />
      )}
    </div>
  );
}
