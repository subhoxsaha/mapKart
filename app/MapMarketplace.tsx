'use client';
import { useEffect, useState, useRef, useCallback } from 'react';
import { Search, ShoppingCart, LogIn, Plus, LogOut, ZoomIn, ZoomOut, Home, Store, Package, Star, MapPin, Check, Layers, Sun, Moon, Map, Globe, Pencil, ChevronLeft, ChevronRight, User as UserIcon } from 'lucide-react';
import { Shop, User, CartItem, Product, ShopCategory } from './types';
import { CATEGORY_META, loadShops, fetchShopsFromDb, loadSession, clearSession, loadOrders } from './data';
import Loader from './components/Loader';
import AuthModal from './components/AuthModal';
import AccountModal from './components/AccountModal';
import SellerDashboardModal from './components/SellerDashboardModal';
import OrderChatModal from './components/OrderChatModal';
import ShopDetail from './components/ShopDetail';
import CartPanel from './components/CartPanel';
import AddShopForm from './components/AddShopForm';
import { getIframeHtml, shopsToMapData } from './components/MapIframe';
import { getCategoryIcon } from './components/CategoryIcons';
import { Order } from './types';

export default function MapMarketplace() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [filtered, setFiltered] = useState<Shop[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [editingShop, setEditingShop] = useState<Shop | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [phase, setPhase] = useState<'loading' | 'ready'>('loading');
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<ShopCategory | null>(null);
  const [mapTheme, setMapTheme] = useState<'light' | 'dark' | 'street' | 'satellite'>('street');
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showSellerDashboard, setShowSellerDashboard] = useState(false);
  const [activeChatOrder, setActiveChatOrder] = useState<Order | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showAddShop, setShowAddShop] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [showShopList, setShowShopList] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const mapReadyRef = useRef(false);
  const pendingRef = useRef<any[] | null>(null);

  const post = useCallback((msg: any) => { iframeRef.current?.contentWindow?.postMessage(msg, '*'); }, []);

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = dir === 'left' ? -320 : 320;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Load data from MongoDB (or local fallback)
  useEffect(() => {
    fetchShopsFromDb().then(s => setShops(s));
    const u = loadSession(); if (u) setUser(u);
    setTimeout(() => setPhase('ready'), 1800);
  }, []);

  // Filter
  useEffect(() => {
    let f = shops;
    if (activeCat) f = f.filter(s => s.category === activeCat);
    if (search) { const q = search.toLowerCase(); f = f.filter(s => s.name.toLowerCase().includes(q) || s.address.toLowerCase().includes(q)); }
    setFiltered(f);
  }, [shops, activeCat, search]);

  // Send to map
  useEffect(() => {
    const data = shopsToMapData(filtered);
    if (mapReadyRef.current) post({ type: 'setShops', shops: data });
    else pendingRef.current = data;
  }, [filtered, post]);

  // Iframe messages
  useEffect(() => {
    const h = (e: MessageEvent) => {
      if (e.data?.type === 'mapReady') {
        mapReadyRef.current = true;
        if (pendingRef.current) { post({ type: 'setShops', shops: pendingRef.current }); pendingRef.current = null; }
      }
      if (e.data?.type === 'shopClick') {
        const s = shops.find(x => x.id === e.data.shopId);
        if (s) setSelectedShop(s);
      }
    };
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
  }, [shops, post]);

  const addToCart = (product: Product, shop: Shop) => {
    setCart(prev => {
      const ex = prev.find(c => c.product.id === product.id);
      if (ex) return prev.map(c => c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { product, shopId: shop.id, shopName: shop.name, quantity: 1 }];
    });
  };

  const removeFromCart = (pid: string) => {
    setCart(prev => prev.map(c => c.product.id === pid ? { ...c, quantity: c.quantity - 1 } : c).filter(c => c.quantity > 0));
  };

  const cats = Object.entries(CATEGORY_META) as [ShopCategory, typeof CATEGORY_META[ShopCategory]][];
  const orders = user ? loadOrders().filter((o: any) => o.userId === user.id) : [];

  // ─── LOADING SCREEN ───
  if (phase === 'loading') {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-white gap-6">
        <div className="text-4xl font-bold font-[var(--font-syne)] text-slate-800">
          map<span className="text-blue-500">Kart</span>
        </div>
        <Loader text="Discovering local shops..." />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-slate-50">
      {/* ─── HEADER ─── */}
      <header className="h-[56px] px-4 flex items-center justify-between bg-white/80 backdrop-blur-xl border-b border-slate-200 z-50 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-xl font-extrabold font-[var(--font-syne)] text-slate-800 tracking-tight">map<span className="text-blue-500">Kart</span></span>
        </div>
        <div className="flex-1 max-w-[320px] mx-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search shops..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-blue-400" />
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2">
          {user?.role === 'seller' && (
            <>
              <button onClick={() => setShowSellerDashboard(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition shadow-sm">
                <Store className="w-3.5 h-3.5" /> Manage Stores
              </button>
              <button onClick={() => setShowAddShop(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-600 text-xs font-semibold border border-emerald-200 hover:bg-emerald-100 transition">
                <Plus className="w-3.5 h-3.5" /> Add Shop
              </button>
            </>
          )}
          {user && (
            <button onClick={() => setShowOrders(!showOrders)} className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-50 text-slate-600 text-xs font-semibold border border-slate-200 hover:bg-slate-100 transition">
              <Package className="w-3.5 h-3.5" /> Orders
            </button>
          )}
          <button onClick={() => setShowCart(true)} className="relative p-2 rounded-xl hover:bg-slate-100 transition">
            <ShoppingCart className="w-5 h-5 text-slate-600" />
            {cart.length > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-blue-500 text-white text-[9px] font-bold flex items-center justify-center">{cart.length}</span>}
          </button>
          {user ? (
            <button onClick={() => setShowAccount(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition border border-slate-200">
              <UserIcon className="w-3.5 h-3.5 text-blue-600" /> Account
            </button>
          ) : (
            <button onClick={() => setShowAuth(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition">
              <LogIn className="w-3.5 h-3.5" /> Sign In
            </button>
          )}
        </div>
      </header>

      {/* ─── CATEGORY BAR ─── */}
      <div className="flex items-center gap-2 px-4 py-2 bg-white border-b border-slate-100 overflow-x-auto shrink-0 z-40">
        <button onClick={() => setActiveCat(null)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${!activeCat ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
          All
        </button>
        {cats.map(([id, m]) => (
          <button key={id} onClick={() => setActiveCat(activeCat === id ? null : id)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${activeCat === id ? 'text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            style={activeCat === id ? { backgroundColor: m.color } : {}}>
            {getCategoryIcon(id as ShopCategory, "w-3.5 h-3.5")}
            <span>{m.label}</span>
          </button>
        ))}
        <div className="ml-auto hidden md:flex items-center gap-1 shrink-0">
          <button onClick={() => setShowShopList(!showShopList)} className="px-2 py-1.5 rounded-lg hover:bg-slate-100 transition text-slate-500">
            <Store className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─── MAIN AREA ─── */}
      <div className="flex-1 relative flex overflow-hidden">
        {/* MAP */}
        <div className="flex-1 relative">
          <iframe ref={iframeRef} title="Map" className="w-full h-full" frameBorder="0" srcDoc={getIframeHtml()} />
          {/* Map controls */}
          <div className="absolute top-3 right-3 flex flex-col gap-1 z-10">
            <button onClick={() => post({ type: 'recenter' })} className="glass-panel p-2.5 rounded-xl hover:bg-slate-100 transition shadow-md" title="Recenter"><Home className="w-4 h-4 text-slate-600" /></button>
            <button onClick={() => post({ type: 'zoomIn' })} className="glass-panel p-2.5 rounded-xl hover:bg-slate-100 transition shadow-md" title="Zoom In"><ZoomIn className="w-4 h-4 text-slate-600" /></button>
            <button onClick={() => post({ type: 'zoomOut' })} className="glass-panel p-2.5 rounded-xl hover:bg-slate-100 transition shadow-md" title="Zoom Out"><ZoomOut className="w-4 h-4 text-slate-600" /></button>
            
            {/* Map Theme Toggle */}
            <div className="relative mt-1">
              <button onClick={() => setShowThemeMenu(!showThemeMenu)} className="glass-panel p-2.5 rounded-xl hover:bg-slate-100 transition shadow-md flex items-center justify-center text-blue-600" title="Map Theme">
                <Layers className="w-4 h-4" />
              </button>
              {showThemeMenu && (
                <div className="absolute right-0 top-12 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200 p-1.5 w-36 space-y-1 animate-fade-in z-50">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2.5 py-1">Map Theme</p>
                  {[
                    { id: 'light', label: 'Light', Icon: Sun },
                    { id: 'dark', label: 'Dark', Icon: Moon },
                    { id: 'street', label: 'Street', Icon: Map },
                    { id: 'satellite', label: 'Satellite', Icon: Globe },
                  ].map(({ id, label, Icon }) => (
                    <button key={id} onClick={() => {
                      setMapTheme(id as any);
                      post({ type: 'setTheme', theme: id });
                      setShowThemeMenu(false);
                    }} className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition ${mapTheme === id ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-100'}`}>
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          {/* Stats */}
          <div className="absolute top-3 left-3 glass-panel rounded-2xl px-4 py-2 z-10">
            <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">Shops</p>
            <p className="text-xl font-black text-slate-800 font-[var(--font-syne)]">{filtered.length}</p>
          </div>
        </div>



        {/* FLOATING HORIZONTAL SHOP CAROUSEL (PC & MOBILE) */}
        {showShopList && !selectedShop && (
          <div className="absolute bottom-20 sm:bottom-4 left-3 right-3 sm:left-4 sm:right-4 z-30 flex items-center gap-2 animate-fade-in pointer-events-none">
            <button onClick={() => scrollCarousel('left')}
              className="hidden sm:flex p-2.5 rounded-2xl bg-white/95 backdrop-blur-md hover:bg-white text-slate-700 shadow-xl border border-slate-200 transition pointer-events-auto shrink-0 hover:scale-105 active:scale-95">
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div ref={carouselRef} className="flex-1 flex gap-3 overflow-x-auto py-1 px-0.5 scrollbar-none pointer-events-auto">
              {filtered.length === 0 ? (
                <div className="w-full bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-4 text-center text-xs text-slate-500 shadow-lg">
                  No shops found. Sign in as Seller to add your shop!
                </div>
              ) : filtered.map(s => {
                const meta = CATEGORY_META[s.category];
                return (
                  <button key={s.id} onClick={() => { setSelectedShop(s); post({ type: 'flyTo', lat: s.lat, lng: s.lng, zoom: 11 }); }}
                    className="min-w-[240px] max-w-[270px] bg-white/95 backdrop-blur-md hover:bg-blue-50/95 border border-slate-200/90 rounded-2xl p-3 text-left shadow-xl shrink-0 transition hover:-translate-y-1 active:scale-95 group">
                    <div className="flex items-center gap-3">
                      {s.image ? (
                        <img src={s.image} alt={s.name} className="w-11 h-11 rounded-xl object-cover border border-slate-200 shadow-sm shrink-0" />
                      ) : (
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm" style={{ backgroundColor: meta.color + '18', color: meta.color }}>
                          {getCategoryIcon(s.category, "w-5 h-5")}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm text-slate-800 truncate group-hover:text-blue-600 transition">{s.name}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md" style={{ color: meta.color, backgroundColor: meta.color + '15' }}>
                            {meta.label.split(' ')[0]}
                          </span>
                          <span className="text-[10px] text-slate-500 font-semibold flex items-center gap-0.5"><Star className="w-3 h-3 text-amber-400 fill-amber-400" />{s.rating}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 flex items-center gap-0.5 mt-1 truncate"><MapPin className="w-3 h-3 shrink-0" />{s.address}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button onClick={() => scrollCarousel('right')}
              className="hidden sm:flex p-2.5 rounded-2xl bg-white/95 backdrop-blur-md hover:bg-white text-slate-700 shadow-xl border border-slate-200 transition pointer-events-auto shrink-0 hover:scale-105 active:scale-95">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* SHOP DETAIL DRAWER (RESPONSIVE: HALF SCREEN BOTTOM SHEET ON MOBILE, RIGHT PANEL ON DESKTOP) */}
        {selectedShop && (
          <div className="fixed inset-x-0 bottom-0 h-[55vh] max-h-[55vh] md:static md:w-[350px] md:h-full md:max-h-full shrink-0 overflow-hidden z-50 animate-slide-up md:animate-none rounded-t-3xl md:rounded-none bg-white/95 backdrop-blur-xl border-t md:border-t-0 md:border-l border-slate-200 shadow-2xl flex flex-col">
            <ShopDetail shop={selectedShop} cart={cart} currentUser={user}
              onClose={() => setSelectedShop(null)}
              onAddToCart={addToCart} onRemoveFromCart={removeFromCart}
              onEditShop={shop => setEditingShop(shop)}
              onDeleteShop={() => {
                fetchShopsFromDb().then(s => setShops(s));
                setSelectedShop(null);
              }} />
          </div>
        )}
      </div>

      {/* ORDER SUCCESS TOAST */}
      {orderSuccess && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] bg-emerald-600 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-2 animate-fade-in">
          <Check className="w-5 h-5" /> Order placed successfully!
        </div>
      )}

      {/* ORDERS PANEL */}
      {showOrders && user && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={() => setShowOrders(false)}>
          <div className="bg-white rounded-3xl shadow-2xl w-[90vw] max-w-[450px] max-h-[70vh] flex flex-col animate-fade-in" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-lg font-bold font-[var(--font-syne)]">📦 My Orders</h2>
              <button onClick={() => setShowOrders(false)} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {orders.length === 0 ? <p className="text-center text-slate-400 py-8 text-sm">No orders yet</p> :
                orders.map((o: any) => (
                  <div key={o.id} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-sm text-slate-700">{o.shopName}</p>
                        <p className="text-[10px] text-slate-400">{new Date(o.date).toLocaleDateString()}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600">{o.status}</span>
                    </div>
                    <div className="mt-2 text-xs text-slate-500">{o.items.map((i: any) => `${i.name} x${i.qty}`).join(', ')}</div>
                    <p className="text-right text-sm font-bold text-blue-600 mt-1">${o.total.toFixed(2)}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={u => { setUser(u); setShowAuth(false); }} />}
      {showCart && <CartPanel cart={cart} userId={user?.id || 'guest'} onClose={() => setShowCart(false)} onClear={() => setCart([])}
        onRemove={removeFromCart} onSuccess={() => { setShowCart(false); setOrderSuccess(true); setTimeout(() => setOrderSuccess(false), 3000); }} />}
      {(showAddShop || editingShop) && user && (
        <AddShopForm sellerId={user.id} initialShop={editingShop || undefined}
          onClose={() => { setShowAddShop(false); setEditingShop(null); }}
          onCreated={updatedShop => {
            fetchShopsFromDb().then(s => setShops(s));
            setSelectedShop(updatedShop);
            setShowAddShop(false);
            setEditingShop(null);
          }}
          onDeleteShop={() => {
            fetchShopsFromDb().then(s => setShops(s));
            setSelectedShop(null);
            setShowAddShop(false);
            setEditingShop(null);
          }} />
      )}
      {showAccount && user && (
        <AccountModal
          user={user}
          shops={shops}
          orders={orders}
          onClose={() => setShowAccount(false)}
          onLogout={() => { clearSession(); setUser(null); setShowAccount(false); }}
          onEditShop={shop => { setEditingShop(shop); setShowAccount(false); }}
          onAddShop={() => { setShowAddShop(true); setShowAccount(false); }}
          onDeleteShop={() => { fetchShopsFromDb().then(s => setShops(s)); setSelectedShop(null); }}
          onSelectShop={shop => { setSelectedShop(shop); post({ type: 'flyTo', lat: shop.lat, lng: shop.lng, zoom: 11 }); }}
          onOpenSellerDashboard={() => setShowSellerDashboard(true)}
          onOpenChat={order => setActiveChatOrder(order)}
        />
      )}
      {showSellerDashboard && user && user.role === 'seller' && (
        <SellerDashboardModal
          user={user}
          shops={shops}
          orders={orders}
          onClose={() => setShowSellerDashboard(false)}
          onShopsUpdated={() => fetchShopsFromDb().then(s => setShops(s))}
          onOpenAddShop={() => { setShowSellerDashboard(false); setShowAddShop(true); }}
          onOpenEditShop={shop => { setShowSellerDashboard(false); setEditingShop(shop); }}
          onOpenChat={order => setActiveChatOrder(order)}
        />
      )}
      {activeChatOrder && user && (
        <OrderChatModal
          order={activeChatOrder}
          currentUser={user}
          onClose={() => setActiveChatOrder(null)}
        />
      )}

      {/* ─── MOBILE BOTTOM NAVIGATION BAR ─── */}
      <nav className="fixed bottom-0 inset-x-0 h-16 bg-white/95 backdrop-blur-xl border-t border-slate-200/80 z-40 flex items-center justify-around md:hidden px-2 shadow-2xl">
        {/* Explore / Map */}
        <button onClick={() => { setSelectedShop(null); post({ type: 'recenter' }); }}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${!selectedShop ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">Explore</span>
        </button>

        {/* Shops Carousel */}
        <button onClick={() => { if (selectedShop) setSelectedShop(null); setShowShopList(true); }}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${showShopList && !selectedShop ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>
          <Store className="w-5 h-5" />
          <span className="text-[10px] font-semibold mt-0.5">Shops</span>
        </button>

        {/* Cart */}
        <button onClick={() => setShowCart(true)}
          className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-slate-400 hover:text-slate-600 transition relative">
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1.5 w-4 h-4 rounded-full bg-blue-500 text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
                {cart.length}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold mt-0.5">Cart</span>
        </button>

        {/* Orders / Add Shop */}
        {user?.role === 'seller' ? (
          <button onClick={() => setShowAddShop(true)}
            className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-emerald-600 font-bold transition">
            <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm">
              <Plus className="w-3.5 h-3.5" />
            </div>
            <span className="text-[9px] font-bold text-emerald-600 mt-0.5">Add Shop</span>
          </button>
        ) : user ? (
          <button onClick={() => setShowOrders(!showOrders)}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${showOrders ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>
            <Package className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-0.5">Orders</span>
          </button>
        ) : null}

        {/* Account / Sign In */}
        {user ? (
          <button onClick={() => setShowAccount(true)}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${showAccount ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>
            <UserIcon className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-0.5">Account</span>
          </button>
        ) : (
          <button onClick={() => setShowAuth(true)}
            className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-blue-600 transition">
            <LogIn className="w-5 h-5" />
            <span className="text-[10px] font-semibold mt-0.5">Sign In</span>
          </button>
        )}
      </nav>
    </div>
  );
}
