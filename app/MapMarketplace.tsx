'use client';
import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import {
  Search, ShoppingCart, LogIn, Plus, ZoomIn, ZoomOut, Home, Store, Package,
  Star, MapPin, Check, Layers, Sun, Moon, Map, Globe, ChevronLeft, ChevronRight,
  User as UserIcon, X, LocateFixed, MessageSquare, Sparkles, Eye, EyeOff
} from 'lucide-react';
import { Shop, User, CartItem, Product, ShopCategory, Order } from './types';
import { CATEGORY_META, fetchShopsFromDb, loadSession, clearSession, loadOrders } from './data';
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

export default function MapMarketplace() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [filtered, setFiltered] = useState<Shop[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);
  const [editingShop, setEditingShop] = useState<Shop | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [phase, setPhase] = useState<'loading' | 'ready'>('loading');
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<ShopCategory | null>(null);
  const [mapTheme, setMapTheme] = useState<'light' | 'dark' | 'street' | 'satellite'>('street');
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [locatingMap, setLocatingMap] = useState(false);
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

  const post = useCallback((msg: any) => {
    iframeRef.current?.contentWindow?.postMessage(msg, '*');
  }, []);

  const refreshShops = useCallback(async () => {
    const s = await fetchShopsFromDb();
    setShops(s);
    setSelectedShop(prev => (prev ? s.find(x => x.id === prev.id) || null : null));
  }, []);

  const refreshOrders = useCallback(() => {
    setAllOrders(loadOrders());
  }, []);

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = dir === 'left' ? -320 : 320;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Load initial data
  useEffect(() => {
    let mounted = true;
    const minDelay = new Promise(r => setTimeout(r, 650));
    Promise.all([fetchShopsFromDb(), minDelay]).then(([s]) => {
      if (!mounted) return;
      setShops(s);
      setAllOrders(loadOrders());
      const u = loadSession();
      if (u) setUser(u);
      setPhase('ready');
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Filter shops by category & search query (name, address, description, or product names)
  useEffect(() => {
    let f = shops;
    if (activeCat) f = f.filter(s => s.category === activeCat);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      f = f.filter(
        s =>
          s.name.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.products?.some(p => p.name.toLowerCase().includes(q))
      );
    }
    setFiltered(f);
  }, [shops, activeCat, search]);

  // Sync filtered shops to map iframe
  useEffect(() => {
    const data = shopsToMapData(filtered);
    if (mapReadyRef.current) post({ type: 'setShops', shops: data });
    else pendingRef.current = data;
  }, [filtered, post]);

  // Sync active marker selection to map iframe
  useEffect(() => {
    if (mapReadyRef.current) {
      post({ type: 'selectShop', shopId: selectedShop?.id || null });
    }
  }, [selectedShop, post]);

  // Handle iframe messages
  useEffect(() => {
    const h = (e: MessageEvent) => {
      if (e.data?.type === 'mapReady') {
        mapReadyRef.current = true;
        if (pendingRef.current) {
          post({ type: 'setShops', shops: pendingRef.current });
          pendingRef.current = null;
        }
      }
      if (e.data?.type === 'shopClick') {
        const s = shops.find(x => x.id === e.data.shopId);
        if (s) setSelectedShop(s);
      }
    };
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
  }, [shops, post]);

  const locateOnMap = () => {
    if (!navigator.geolocation || locatingMap) return;
    setLocatingMap(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        post({
          type: 'setUserLocation',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          zoom: 13,
        });
        setLocatingMap(false);
      },
      () => setLocatingMap(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const selectShop = (shop: Shop) => {
    setSelectedShop(shop);
    post({ type: 'flyTo', lat: shop.lat, lng: shop.lng, zoom: 12 });
  };

  const addToCart = (product: Product, shop: Shop) => {
    setCart(prev => {
      const ex = prev.find(c => c.product.id === product.id);
      if (ex) return prev.map(c => (c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c));
      return [...prev, { product, shopId: shop.id, shopName: shop.name, quantity: 1 }];
    });
  };

  const removeFromCart = (pid: string) => {
    setCart(prev =>
      prev.map(c => (c.product.id === pid ? { ...c, quantity: c.quantity - 1 } : c)).filter(c => c.quantity > 0)
    );
  };

  const clearItemFromCart = (pid: string) => {
    setCart(prev => prev.filter(c => c.product.id !== pid));
  };

  const totalCartQty = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const totalCartPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const cats = Object.entries(CATEGORY_META) as [ShopCategory, typeof CATEGORY_META[ShopCategory]][];
  const userOrders = useMemo(
    () => (user ? allOrders.filter(o => o.userId === user.id) : []),
    [allOrders, user]
  );

  // ─── LOADING SCREEN ───
  if (phase === 'loading') {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/60 to-indigo-50/50 gap-6 px-4">
        <div className="flex flex-col items-center gap-3 animate-fade-in">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xl shadow-blue-600/25">
            <MapPin className="w-8 h-8" />
          </div>
          <div className="text-4xl font-extrabold font-[var(--font-syne)] text-slate-900 tracking-tight">
            map<span className="text-blue-600">Kart</span>
          </div>
          <p className="text-xs text-slate-400 font-medium tracking-wide">
            Local Commerce on the World Map
          </p>
        </div>
        <Loader text="Discovering nearby & global shops..." />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-slate-100">
      {/* ─── TOP HEADER ─── */}
      <header className="h-[60px] px-3 sm:px-5 flex items-center justify-between gap-3 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 z-50 shrink-0">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            setSelectedShop(null);
            setActiveCat(null);
            setSearch('');
            post({ type: 'recenter' });
          }}
          className="flex items-center gap-2.5 shrink-0 group text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 group-hover:scale-105 transition">
            <MapPin className="w-4 h-4" />
          </div>
          <span className="text-lg sm:text-xl font-extrabold font-[var(--font-syne)] text-slate-900 tracking-tight">
            map<span className="text-blue-600">Kart</span>
          </span>
        </button>

        {/* Search Input */}
        <div className="flex-1 max-w-[400px]">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search shops, streets, or products..."
              className="w-full pl-10 pr-9 py-2 rounded-2xl border border-slate-200/90 bg-slate-50/90 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 p-1 rounded-full hover:bg-slate-200/80 text-slate-400 hover:text-slate-600 transition"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {user?.role === 'seller' && (
            <>
              <button
                type="button"
                onClick={() => setShowSellerDashboard(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold transition shadow-md shadow-amber-500/20"
              >
                <Store className="w-3.5 h-3.5" /> Manage Stores
              </button>
              <button
                type="button"
                onClick={() => setShowAddShop(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200/80 hover:bg-emerald-100 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Shop
              </button>
            </>
          )}

          {user && (
            <button
              type="button"
              onClick={() => setShowOrders(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200/80 hover:bg-slate-100 transition"
            >
              <Package className="w-3.5 h-3.5 text-emerald-600" />
              <span>Orders</span>
              {userOrders.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 text-[10px] font-extrabold">
                  {userOrders.length}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowCart(true)}
            className={`relative flex items-center gap-2 px-3 py-2 rounded-xl border transition ${
              totalCartQty > 0
                ? 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100/80'
                : 'bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            {totalCartQty > 0 ? (
              <span className="text-xs font-extrabold">${totalCartPrice.toFixed(2)}</span>
            ) : (
              <span className="text-xs font-semibold">Cart</span>
            )}
            {totalCartQty > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-extrabold leading-none">
                {totalCartQty}
              </span>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => setShowAccount(true)}
              className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-xs font-bold transition border border-slate-200/80"
            >
              <span className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-[11px] font-extrabold">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition shadow-md shadow-blue-600/20"
            >
              <LogIn className="w-3.5 h-3.5" /> Sign In
            </button>
          )}
        </div>
      </header>

      {/* ─── CATEGORY FILTER BAR ─── */}
      <div className="flex items-center gap-2 px-3 sm:px-5 py-2.5 bg-white/95 backdrop-blur-md border-b border-slate-200/70 z-40 shrink-0">
        <div className="flex-1 flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
          <button
            type="button"
            onClick={() => setActiveCat(null)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 shrink-0 ${
              !activeCat
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>All</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                !activeCat ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {shops.length}
            </span>
          </button>

          {cats.map(([id, m]) => {
            const isActive = activeCat === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveCat(isActive ? null : id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition shrink-0 ${
                  isActive
                    ? 'text-white shadow-md'
                    : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200/80'
                }`}
                style={
                  isActive
                    ? { backgroundColor: m.color, boxShadow: `0 4px 12px ${m.color}40` }
                    : {}
                }
              >
                {getCategoryIcon(id, 'w-3.5 h-3.5')}
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowShopList(!showShopList)}
          className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 border ${
            showShopList
              ? 'bg-blue-50 text-blue-600 border-blue-200'
              : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
          }`}
          title={showShopList ? 'Hide shop cards' : 'Show shop cards'}
        >
          {showShopList ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>Cards</span>
        </button>
      </div>

      {/* ─── MAIN MAP + DRAWER STAGE ─── */}
      <div className="flex-1 relative flex overflow-hidden">
        {/* MAP */}
        <div className="flex-1 relative">
          <iframe ref={iframeRef} title="Map" className="w-full h-full" frameBorder="0" srcDoc={getIframeHtml()} />

          {/* Floating Map Stats Pill (Top Left) */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
            <div className="glass-panel rounded-2xl px-3.5 py-2 flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">
                  Active Shops
                </p>
                <p className="text-base font-extrabold text-slate-900 font-[var(--font-syne)] leading-tight mt-0.5">
                  {filtered.length}{' '}
                  <span className="text-[11px] font-semibold text-slate-400">
                    {filtered.length === 1 ? 'store' : 'stores'}
                  </span>
                </p>
              </div>
              {(activeCat || search) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCat(null);
                    setSearch('');
                  }}
                  className="ml-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-600 transition"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Floating Map Controls (Top Right) */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-20">
            <button
              type="button"
              onClick={locateOnMap}
              disabled={locatingMap}
              className="glass-panel p-2.5 rounded-xl hover:bg-white text-blue-600 transition active:scale-95 disabled:opacity-60"
              title="My Location"
            >
              <LocateFixed className={`w-4 h-4 ${locatingMap ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => post({ type: 'recenter' })}
              className="glass-panel p-2.5 rounded-xl hover:bg-white text-slate-700 transition active:scale-95"
              title="World View"
            >
              <Home className="w-4 h-4" />
            </button>

            <div className="glass-panel rounded-xl flex flex-col overflow-hidden">
              <button
                type="button"
                onClick={() => post({ type: 'zoomIn' })}
                className="p-2.5 hover:bg-slate-100/80 text-slate-700 transition border-b border-slate-200/70"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => post({ type: 'zoomOut' })}
                className="p-2.5 hover:bg-slate-100/80 text-slate-700 transition"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
            </div>

            {/* Map Theme Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowThemeMenu(!showThemeMenu)}
                className={`glass-panel p-2.5 rounded-xl transition active:scale-95 ${
                  showThemeMenu ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-white text-blue-600'
                }`}
                title="Map Style"
              >
                <Layers className="w-4 h-4" />
              </button>
              {showThemeMenu && (
                <div className="absolute right-0 top-12 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/90 p-1.5 w-40 space-y-1 animate-fade-in z-50">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2.5 py-1">
                    Map Style
                  </p>
                  {[
                    { id: 'street', label: 'Street', Icon: Map },
                    { id: 'light', label: 'Clean Light', Icon: Sun },
                    { id: 'dark', label: 'Midnight Dark', Icon: Moon },
                    { id: 'satellite', label: 'Satellite', Icon: Globe },
                  ].map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setMapTheme(id as any);
                        post({ type: 'setTheme', theme: id });
                        setShowThemeMenu(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-bold transition ${
                        mapTheme === id
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5" />
                        <span>{label}</span>
                      </span>
                      {mapTheme === id && <Check className="w-3.5 h-3.5 text-blue-600" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* FLOATING HORIZONTAL SHOP CAROUSEL */}
          {showShopList && !selectedShop && (
            <div className="absolute bottom-20 md:bottom-4 left-3 right-3 sm:left-4 sm:right-4 z-30 flex items-center gap-2 animate-fade-in pointer-events-none">
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                className="hidden sm:flex p-2.5 rounded-2xl bg-white/95 backdrop-blur-md hover:bg-white text-slate-700 shadow-xl border border-slate-200/80 transition pointer-events-auto shrink-0 hover:scale-105 active:scale-95"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div
                ref={carouselRef}
                className="flex-1 flex gap-3 overflow-x-auto py-1.5 px-0.5 scrollbar-none pointer-events-auto"
              >
                {filtered.length === 0 ? (
                  <div className="w-full max-w-md mx-auto bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-4 text-center text-xs text-slate-500 shadow-xl flex items-center justify-center gap-2">
                    <Store className="w-4 h-4 text-slate-400" />
                    <span>No matching shops found. Try another filter or add a new shop!</span>
                  </div>
                ) : (
                  filtered.map(s => {
                    const meta = CATEGORY_META[s.category];
                    const minPrice =
                      s.products && s.products.length > 0
                        ? Math.min(...s.products.map(p => p.price))
                        : null;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => selectShop(s)}
                        className="min-w-[260px] max-w-[285px] bg-white/95 backdrop-blur-xl hover:bg-white border border-slate-200/90 hover:border-blue-300 rounded-2xl p-3 text-left shadow-xl shadow-slate-900/5 shrink-0 transition duration-200 hover:-translate-y-1 active:scale-[0.98] group"
                      >
                        <div className="flex items-center gap-3">
                          {s.image ? (
                            <img
                              src={s.image}
                              alt={s.name}
                              className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-sm shrink-0 group-hover:scale-105 transition"
                            />
                          ) : (
                            <div
                              className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                              style={{ backgroundColor: meta.color + '18', color: meta.color }}
                            >
                              {getCategoryIcon(s.category, 'w-6 h-6')}
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <h3 className="font-extrabold text-sm text-slate-900 truncate group-hover:text-blue-600 transition">
                              {s.name}
                            </h3>
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              <span
                                className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md"
                                style={{ color: meta.color, backgroundColor: meta.color + '15' }}
                              >
                                {meta.label.split(' ')[0]}
                              </span>
                              <span className="text-[11px] text-slate-700 font-bold flex items-center gap-0.5">
                                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                {s.rating}
                              </span>
                              {minPrice !== null && (
                                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md ml-auto">
                                  From ${minPrice.toFixed(0)}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-1.5 truncate">
                              <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                              <span className="truncate">{s.address}</span>
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                className="hidden sm:flex p-2.5 rounded-2xl bg-white/95 backdrop-blur-md hover:bg-white text-slate-700 shadow-xl border border-slate-200/80 transition pointer-events-auto shrink-0 hover:scale-105 active:scale-95"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {/* SHOP DETAIL DRAWER */}
        {selectedShop && (
          <div className="fixed inset-x-0 bottom-0 h-[62vh] max-h-[62vh] md:static md:w-[380px] md:h-full md:max-h-full shrink-0 overflow-hidden z-50 animate-slide-up md:animate-slide-left rounded-t-3xl md:rounded-none bg-white/95 backdrop-blur-xl border-t md:border-t-0 md:border-l border-slate-200 shadow-2xl flex flex-col">
            <ShopDetail
              shop={selectedShop}
              cart={cart}
              currentUser={user}
              cartTotalQty={totalCartQty}
              cartTotalPrice={totalCartPrice}
              onOpenCart={() => setShowCart(true)}
              onClose={() => setSelectedShop(null)}
              onAddToCart={addToCart}
              onRemoveFromCart={removeFromCart}
              onEditShop={shop => setEditingShop(shop)}
              onDeleteShop={() => {
                refreshShops();
                setSelectedShop(null);
              }}
            />
          </div>
        )}
      </div>

      {/* ORDER SUCCESS TOAST */}
      {orderSuccess && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[300] bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl shadow-emerald-600/30 flex items-center gap-2.5 animate-fade-in font-bold text-xs sm:text-sm">
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
            <Check className="w-4 h-4" />
          </div>
          <span>Order placed successfully!</span>
        </div>
      )}

      {/* ORDERS MODAL */}
      {showOrders && user && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-3 animate-fade-in"
          onClick={() => setShowOrders(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-[480px] max-h-[78vh] flex flex-col overflow-hidden border border-slate-200/80"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200/70">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold font-[var(--font-syne)] text-slate-900">
                    My Orders
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {userOrders.length} {userOrders.length === 1 ? 'order' : 'orders'} placed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowOrders(false)}
                className="p-1.5 rounded-full hover:bg-slate-200/70 text-slate-400 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40">
              {userOrders.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Package className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-600">No orders yet</p>
                  <p className="text-xs text-slate-400">
                    Explore shops on the map and add items to your cart.
                  </p>
                </div>
              ) : (
                userOrders.map(o => (
                  <div
                    key={o.id}
                    className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-2.5"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className="font-extrabold text-sm text-slate-800">{o.shopName}</p>
                        <p className="text-[11px] text-slate-400">
                          {new Date(o.date).toLocaleDateString()} • #{o.id.slice(-6)}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                          o.status === 'delivered'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : o.status === 'confirmed'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {o.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                      {o.items.map(i => `${i.name} ×${i.qty}`).join(', ')}
                    </div>

                    {o.address && (
                      <p className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{o.address}</span>
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-sm font-black text-blue-600">
                        ${o.total.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowOrders(false);
                          setActiveChatOrder(o);
                        }}
                        className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl transition border border-blue-200/60"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Chat with Shop
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onLogin={u => {
            setUser(u);
            setShowAuth(false);
          }}
        />
      )}

      {showCart && (
        <CartPanel
          cart={cart}
          userId={user?.id || 'guest'}
          userName={user?.name}
          onClose={() => setShowCart(false)}
          onClear={() => setCart([])}
          onAdd={product => {
            const existing = cart.find(c => c.product.id === product.id);
            if (existing) {
              setCart(prev =>
                prev.map(c => (c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c))
              );
            }
          }}
          onRemove={removeFromCart}
          onDeleteItem={clearItemFromCart}
          onSuccess={() => {
            refreshOrders();
            setShowCart(false);
            setOrderSuccess(true);
            setTimeout(() => setOrderSuccess(false), 3000);
          }}
        />
      )}

      {(showAddShop || editingShop) && user && (
        <AddShopForm
          sellerId={user.id}
          initialShop={editingShop || undefined}
          onClose={() => {
            setShowAddShop(false);
            setEditingShop(null);
          }}
          onCreated={updatedShop => {
            refreshShops();
            setSelectedShop(updatedShop);
            setShowAddShop(false);
            setEditingShop(null);
          }}
          onDeleteShop={() => {
            refreshShops();
            setSelectedShop(null);
            setShowAddShop(false);
            setEditingShop(null);
          }}
        />
      )}

      {showAccount && user && (
        <AccountModal
          user={user}
          shops={shops}
          orders={allOrders}
          onClose={() => setShowAccount(false)}
          onLogout={() => {
            clearSession();
            setUser(null);
            setShowAccount(false);
          }}
          onEditShop={shop => {
            setEditingShop(shop);
            setShowAccount(false);
          }}
          onAddShop={() => {
            setShowAddShop(true);
            setShowAccount(false);
          }}
          onDeleteShop={() => {
            refreshShops();
            setSelectedShop(null);
          }}
          onSelectShop={shop => selectShop(shop)}
          onOpenSellerDashboard={() => setShowSellerDashboard(true)}
          onOpenChat={order => setActiveChatOrder(order)}
        />
      )}

      {showSellerDashboard && user && user.role === 'seller' && (
        <SellerDashboardModal
          user={user}
          shops={shops}
          orders={allOrders}
          onClose={() => setShowSellerDashboard(false)}
          onShopsUpdated={() => {
            refreshShops();
            refreshOrders();
          }}
          onOpenAddShop={() => {
            setShowSellerDashboard(false);
            setShowAddShop(true);
          }}
          onOpenEditShop={shop => {
            setShowSellerDashboard(false);
            setEditingShop(shop);
          }}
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
        <button
          type="button"
          onClick={() => {
            setSelectedShop(null);
            post({ type: 'recenter' });
          }}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${
            !selectedShop ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-0.5">Explore</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (selectedShop) setSelectedShop(null);
            setShowShopList(v => !v);
          }}
          className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${
            showShopList && !selectedShop ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Store className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-0.5">Shops</span>
        </button>

        <button
          type="button"
          onClick={() => setShowCart(true)}
          className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-slate-500 hover:text-blue-600 transition relative"
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            {totalCartQty > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-white text-[9px] font-extrabold flex items-center justify-center shadow-sm">
                {totalCartQty}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold mt-0.5">Cart</span>
        </button>

        {user?.role === 'seller' ? (
          <button
            type="button"
            onClick={() => setShowSellerDashboard(true)}
            className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-amber-600 font-bold transition"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm">
              <Store className="w-3.5 h-3.5" />
            </div>
            <span className="text-[9px] font-extrabold text-amber-600 mt-0.5">Seller</span>
          </button>
        ) : user ? (
          <button
            type="button"
            onClick={() => setShowOrders(!showOrders)}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${
              showOrders ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Package className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Orders</span>
          </button>
        ) : null}

        {user ? (
          <button
            type="button"
            onClick={() => setShowAccount(true)}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${
              showAccount ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Account</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowAuth(true)}
            className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-blue-600 transition"
          >
            <LogIn className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Sign In</span>
          </button>
        )}
      </nav>
    </div>
  );
}
