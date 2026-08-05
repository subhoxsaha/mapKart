'use client';
import { useState } from 'react';
import {
  X, Store, Plus, Pencil, Trash2, Package, DollarSign, Star, MapPin,
  Image as ImageIcon, Check, ChevronRight, Upload, AlertTriangle, MessageSquare,
  Clock, CheckCircle, Truck, User as UserIcon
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
  const sellerShops = shops.filter(s => s.sellerId === user.id || (!s.sellerId && user.role === 'seller'));
  const sellerShopIds = new Set(sellerShops.map(s => s.id));
  const sellerOrders = orders.filter(o => sellerShopIds.has(o.shopId));

  const [activeTab, setActiveTab] = useState<'inventory' | 'orders'>('inventory');
  const [selectedShopId, setSelectedShopId] = useState<string>(sellerShops[0]?.id || '');
  const activeShop = sellerShops.find(s => s.id === selectedShopId) || sellerShops[0];

  // Product modal states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [productForm, setProductForm] = useState({ name: '', price: '', description: '', image: '', emoji: '📦' });
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deletingShop, setDeletingShop] = useState<Shop | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleStatusChange = (orderId: string, status: 'pending' | 'confirmed' | 'delivered') => {
    updateOrderStatus(orderId, status);
    onShopsUpdated();
  };

  // Resize and compress product image to Base64
  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width, h = img.height;
        const max = 500;
        if (w > max || h > max) {
          if (w > h) { h = Math.round((h * max) / w); w = max; }
          else { w = Math.round((w * max) / h); h = max; }
        }
        canvas.width = w; canvas.height = h;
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
          ? { ...p, name: productForm.name, price: priceNum, description: productForm.description, image: productForm.image, emoji: productForm.emoji }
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

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in p-3 md:p-6" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-[880px] h-[90vh] max-h-[750px] flex flex-col overflow-hidden border border-slate-100" onClick={e => e.stopPropagation()}>
        {/* HEADER */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold shadow-md shadow-amber-500/20">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold font-[var(--font-syne)] text-slate-800 flex items-center gap-2">
                Seller Store Manager
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                  {sellerShops.length} Stores
                </span>
              </h2>
              <p className="text-xs text-slate-400">Manage store inventory, customer orders, and live 1-to-1 buyer chat</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200/70 text-slate-400 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TOP VIEW TABS (INVENTORY VS ORDERS) */}
        <div className="flex bg-slate-100 border-b border-slate-200 px-6 py-1.5 gap-2 shrink-0">
          <button onClick={() => setActiveTab('inventory')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'inventory' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'
            }`}>
            <Store className="w-4 h-4 text-blue-500" /> Store Inventory ({totalProducts})
          </button>
          <button onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 relative ${
              activeTab === 'orders' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'
            }`}>
            <Package className="w-4 h-4 text-emerald-500" /> Customer Orders ({sellerOrders.length})
            {sellerOrders.some(o => o.status === 'pending') && (
              <span className="w-2 h-2 rounded-full bg-amber-500 absolute top-2 right-2 animate-ping" />
            )}
          </button>
        </div>

        {/* TAB 1: INVENTORY MANAGEMENT */}
        {activeTab === 'inventory' && (
          sellerShops.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-500 flex items-center justify-center">
                <Store className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-700">No Shops Registered</h3>
                <p className="text-xs text-slate-400 max-w-sm mt-1">Create your first shop on mapKart to pin it on the map and start listing products!</p>
              </div>
              <button type="button" onClick={() => { onClose(); onOpenAddShop(); }}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-2xl shadow-lg transition flex items-center gap-2">
                <Plus className="w-4 h-4" /> Add Your First Store
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* LEFT COLUMN: STORE SELECTOR TABS */}
              <div className="w-full md:w-[260px] bg-slate-50 border-r border-slate-200/80 p-4 flex flex-col shrink-0 space-y-3 overflow-y-auto">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Select Store</span>
                  <button type="button" onClick={() => { onClose(); onOpenAddShop(); }}
                    className="p-1.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition border border-emerald-200">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2 flex-1">
                  {sellerShops.map(shop => {
                    const meta = CATEGORY_META[shop.category];
                    const isSelected = shop.id === activeShop?.id;
                    return (
                      <button key={shop.id} onClick={() => setSelectedShopId(shop.id)}
                        className={`w-full text-left p-3 rounded-2xl border transition flex items-center gap-3 ${
                          isSelected ? 'bg-white border-blue-500 shadow-md ring-2 ring-blue-500/20' : 'bg-white/60 hover:bg-white border-slate-200/70'
                        }`}>
                        {shop.image ? (
                          <img src={shop.image} alt={shop.name} className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: meta.color + '15', color: meta.color }}>
                            {getCategoryIcon(shop.category, "w-4 h-4")}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className={`font-bold text-xs truncate ${isSelected ? 'text-blue-600' : 'text-slate-700'}`}>{shop.name}</p>
                          <p className="text-[10px] text-slate-400 truncate">{shop.products.length} products</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button type="button" onClick={() => { onClose(); onOpenAddShop(); }}
                  className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs rounded-xl transition border border-emerald-200 flex items-center justify-center gap-1.5">
                  <Plus className="w-4 h-4" /> Add New Store
                </button>
              </div>

              {/* RIGHT COLUMN: ACTIVE STORE MANAGEMENT & INVENTORY */}
              {activeShop && (
                <div className="flex-1 flex flex-col overflow-hidden bg-white">
                  {/* ACTIVE STORE HEADER */}
                  <div className="p-4 border-b border-slate-100 bg-slate-50/40 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      {activeShop.image ? (
                        <img src={activeShop.image} alt={activeShop.name} className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0" />
                      ) : (
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: CATEGORY_META[activeShop.category].color + '18', color: CATEGORY_META[activeShop.category].color }}>
                          {getCategoryIcon(activeShop.category, "w-6 h-6")}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-base text-slate-800 truncate">{activeShop.name}</h3>
                        <p className="text-xs text-slate-400 truncate flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" /> {activeShop.address}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button type="button" onClick={() => { onClose(); onOpenEditShop(activeShop); }}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs rounded-xl border border-blue-200 transition flex items-center gap-1">
                        <Pencil className="w-3.5 h-3.5" /> Edit Store
                      </button>
                      <button type="button" onClick={() => setDeletingShop(activeShop)}
                        className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl border border-red-200 transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* INVENTORY / PRODUCT LIST */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">Store Inventory ({activeShop.products.length})</h4>
                        <p className="text-xs text-slate-400">Add, edit prices, or remove items from this shop</p>
                      </div>
                      <button type="button" onClick={openAddProductModal}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5">
                        <Plus className="w-4 h-4" /> Add Item
                      </button>
                    </div>

                    {activeShop.products.length === 0 ? (
                      <div className="bg-slate-50 rounded-2xl p-8 text-center border border-dashed border-slate-200 space-y-2">
                        <Package className="w-10 h-10 text-slate-300 mx-auto" />
                        <p className="text-sm font-semibold text-slate-600">No items listed in this store</p>
                        <p className="text-xs text-slate-400">Add products so customer buyers can browse and place orders.</p>
                        <button type="button" onClick={openAddProductModal}
                          className="mt-2 px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl transition">
                          + Add First Item
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeShop.products.map(product => (
                          <div key={product.id} className="bg-slate-50 border border-slate-200/80 hover:border-blue-300 rounded-2xl p-3 flex gap-3 transition group">
                            {product.image ? (
                              <img src={product.image} alt={product.name} className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0" />
                            ) : (
                              <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shrink-0">
                                {product.emoji || '📦'}
                              </div>
                            )}
                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                              <div>
                                <div className="flex justify-between items-start">
                                  <h5 className="font-bold text-xs text-slate-800 truncate">{product.name}</h5>
                                  <span className="font-black text-sm text-blue-600 ml-1">${product.price.toFixed(2)}</span>
                                </div>
                                <p className="text-[11px] text-slate-400 truncate mt-0.5">{product.description || 'No description'}</p>
                              </div>
                              <div className="flex justify-end gap-1.5 mt-2">
                                <button type="button" onClick={() => openEditProductModal(product)}
                                  className="p-1.5 rounded-lg bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-600 border border-slate-200 text-xs transition">
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button type="button" onClick={() => setDeletingProduct(product)}
                                  className="p-1.5 rounded-lg bg-white hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 text-xs transition">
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
          )
        )}

        {/* TAB 2: ALL CUSTOMER ORDERS & 1-TO-1 CHAT */}
        {activeTab === 'orders' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-base text-slate-800">Incoming Customer Orders</h3>
                <p className="text-xs text-slate-400">View orders placed by different buyers and open 1-to-1 chat</p>
              </div>
            </div>

            {sellerOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 space-y-3 shadow-sm">
                <Package className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-700 text-base">No Customer Orders Received Yet</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto">When buyers place orders at your store, they will appear here with live 1-to-1 messaging!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sellerOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3 transition hover:border-blue-300">
                    {/* ORDER HEADER */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-slate-800">{order.shopName}</span>
                          <span className="text-xs font-semibold text-slate-400">• Order #{order.id.slice(-6)}</span>
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <UserIcon className="w-3.5 h-3.5 text-blue-500" /> Buyer: <span className="font-bold text-slate-700">{order.userName || order.userId}</span>
                          <span className="text-slate-300">•</span>
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> {new Date(order.date).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => handleStatusChange(order.id, 'confirmed')}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition ${
                            order.status === 'confirmed' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 hover:bg-blue-50'
                          }`}>
                          Confirm
                        </button>
                        <button type="button" onClick={() => handleStatusChange(order.id, 'delivered')}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition ${
                            order.status === 'delivered' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-600 hover:bg-emerald-50'
                          }`}>
                          Delivered
                        </button>
                        <button type="button" onClick={() => onOpenChat(order)}
                          className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs border border-blue-200 transition flex items-center gap-1.5 shadow-sm">
                          <MessageSquare className="w-4 h-4" /> 1-to-1 Chat
                        </button>
                      </div>
                    </div>

                    {/* ITEMS & TOTAL */}
                    <div className="flex justify-between items-end">
                      <div className="text-xs text-slate-600 space-y-0.5">
                        <p className="font-bold text-slate-700">Order Items:</p>
                        <p className="text-slate-500">{order.items.map(i => `${i.name} x${i.qty}`).join(', ')}</p>
                        {order.address && <p className="text-[11px] text-slate-400 mt-1">📍 Delivery: {order.address}</p>}
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Total</span>
                        <span className="text-base font-black text-blue-600">${order.total.toFixed(2)}</span>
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
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => setIsAddingProduct(false)}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-[420px] p-6 space-y-4 animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-800">
                {editingProduct ? 'Edit Product Item' : 'Add New Product Item'}
              </h3>
              <button type="button" onClick={() => setIsAddingProduct(false)} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Item Image</label>
                <div className="flex items-center gap-3">
                  {productForm.image ? (
                    <img src={productForm.image} alt="Preview" className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-sm" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}
                  <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer transition border border-slate-200">
                    <Upload className="w-3.5 h-3.5" /> Upload Image
                    <input type="file" accept="image/*" onChange={handleProductImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Product Name *</label>
                <input value={productForm.name} onChange={e => setProductForm(p => ({ ...p, name: e.target.value }))}
                  required placeholder="e.g. Fresh Organic Apples"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500 bg-slate-50" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Price ($) *</label>
                <input value={productForm.price} onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))}
                  required type="number" step="0.01" min="0" placeholder="e.g. 4.99"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500 bg-slate-50" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Description</label>
                <textarea value={productForm.description} onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))}
                  rows={2} placeholder="Short product description..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500 bg-slate-50 resize-none" />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setIsAddingProduct(false)} className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-200">
                  Cancel
                </button>
                <button type="submit" disabled={isSaving} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition shadow-md">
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
