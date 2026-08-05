'use client';
import { useState, useRef, useEffect } from 'react';
import { X, MapPin, LocateFixed, Check, Image as ImageIcon, Upload, Trash2 } from 'lucide-react';
import { Shop, ShopCategory } from '../types';
import { CATEGORY_META, saveShop, deleteShop } from '../data';
import { getCategoryIcon } from './CategoryIcons';
import DeleteConfirmModal from './DeleteConfirmModal';

interface Props { sellerId: string; initialShop?: Shop; onClose: () => void; onCreated: (s: Shop) => void; onDeleteShop?: (id: string) => void; }

const MINI_MAP_HTML = `<!DOCTYPE html>
<html><head>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body,#map{height:100%;width:100%;background:#f8fafc;cursor:crosshair}
.leaflet-control-zoom{display:none!important}
</style>
</head><body>
<div id="map"></div>
<script>
var map=L.map('map',{zoomControl:false,attributionControl:false}).setView([20,0],2);
L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',{subdomains:'abcd',maxZoom:19}).addTo(map);
var marker=null;

map.on('click', function(e){
  var lat = parseFloat(e.latlng.lat.toFixed(6));
  var lng = parseFloat(e.latlng.lng.toFixed(6));
  if(marker) map.removeLayer(marker);
  marker = L.marker([lat, lng]).addTo(map);
  window.parent.postMessage({type: 'locationSelected', lat: lat, lng: lng}, '*');
});

window.addEventListener('message', function(evt){
  var d=evt.data;
  if(d && d.type==='setPin'){
    if(marker) map.removeLayer(marker);
    marker = L.marker([d.lat, d.lng]).addTo(map);
    map.setView([d.lat, d.lng], 12);
  }
});
<\/script>
</body></html>`;

const compressAndResizeImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } else {
          resolve(event.target?.result as string);
        }
      };
      img.onerror = () => resolve(event.target?.result as string);
      img.src = event.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

export default function AddShopForm({ sellerId, initialShop, onClose, onCreated, onDeleteShop }: Props) {
  const isEdit = !!initialShop;
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    name: initialShop?.name || '',
    description: initialShop?.description || '',
    category: (initialShop?.category || 'food') as ShopCategory,
    address: initialShop?.address || '',
    lat: initialShop?.lat ? initialShop.lat.toString() : '',
    lng: initialShop?.lng ? initialShop.lng.toString() : '',
    image: initialShop?.image || '',
  });

  const [products, setProducts] = useState(
    initialShop && initialShop.products.length > 0
      ? initialShop.products.map(p => ({
          name: p.name,
          price: p.price.toString(),
          emoji: p.emoji || '📦',
          description: p.description || '',
          image: p.image || '',
        }))
      : [{ name: '', price: '', emoji: '📦', description: '', image: '' }]
  );

  const [locating, setLocating] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const addProduct = () => setProducts(p => [...p, { name: '', price: '', emoji: '📦', description: '', image: '' }]);
  const removeProduct = (idx: number) => setProducts(p => p.filter((_, i) => i !== idx));
  const setProd = (i: number, k: string, v: string) => setProducts(p => p.map((x, j) => j === i ? { ...x, [k]: v } : x));

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, callback: (base64: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAndResizeImage(file);
      callback(compressed);
    } catch (err) {
      console.error('Error processing image upload:', err);
    } finally {
      e.target.value = '';
    }
  };

  // Set pin if editing
  useEffect(() => {
    if (initialShop?.lat && initialShop?.lng) {
      setTimeout(() => {
        iframeRef.current?.contentWindow?.postMessage({ type: 'setPin', lat: initialShop.lat, lng: initialShop.lng }, '*');
      }, 500);
    }
  }, [initialShop]);

  // Listen to map click selection
  useEffect(() => {
    const handleMsg = (evt: MessageEvent) => {
      if (evt.data?.type === 'locationSelected') {
        const { lat, lng } = evt.data;
        setForm(p => ({ ...p, lat: lat.toString(), lng: lng.toString() }));
        reverseGeocode(lat, lng);
      }
    };
    window.addEventListener('message', handleMsg);
    return () => window.removeEventListener('message', handleMsg);
  }, []);

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`);
      const data = await res.json();
      if (data.display_name) {
        setForm(p => ({ ...p, address: data.display_name }));
      }
    } catch { /* silently fail */ }
  };

  const locateMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(6));
        const lng = parseFloat(pos.coords.longitude.toFixed(6));
        setForm(p => ({ ...p, lat: lat.toString(), lng: lng.toString() }));
        iframeRef.current?.contentWindow?.postMessage({ type: 'setPin', lat, lng }, '*');
        reverseGeocode(lat, lng);
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true }
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.lat || !form.lng) return;
    const shop: Shop = {
      id: initialShop?.id || ('s_' + Date.now()),
      name: form.name,
      description: form.description,
      category: form.category,
      lat: parseFloat(form.lat),
      lng: parseFloat(form.lng),
      sellerId: initialShop?.sellerId || sellerId,
      rating: initialShop?.rating || 4.8,
      emoji: CATEGORY_META[form.category].emoji,
      address: form.address,
      image: form.image || undefined,
      products: products.filter(p => p.name && p.price).map((p, i) => ({
        id: (initialShop?.products[i]?.id) || ('p_' + Date.now() + '_' + i),
        name: p.name,
        price: parseFloat(p.price),
        description: p.description,
        emoji: p.emoji,
        image: p.image || undefined,
      })),
    };
    await saveShop(shop);
    onCreated(shop);
  };

  const cats = Object.entries(CATEGORY_META) as [ShopCategory, typeof CATEGORY_META[ShopCategory]][];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-[90vw] max-w-[520px] max-h-[88vh] flex flex-col animate-fade-in" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-5 border-b border-slate-100">
          <h2 className="text-lg font-bold font-[var(--font-syne)]">{isEdit ? '✏️ Edit Your Shop' : '🏪 Add Your Shop'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={submit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Shop Profile Picture (PFP) */}
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Shop Profile Picture (PFP)</label>
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                {form.image ? (
                  <img src={form.image} alt="Shop PFP" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-slate-400" />
                )}
              </div>
              <div className="flex-1 space-y-1.5">
                <input value={form.image} onChange={e => set('image', e.target.value)} placeholder="Paste image URL..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-blue-400" />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold cursor-pointer transition border border-blue-200 shadow-sm">
                  <Upload className="w-3.5 h-3.5" /> Upload File
                  <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, base64 => set('image', base64))} />
                </label>
              </div>
            </div>
          </div>

          <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Shop Name *"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-blue-400" />
          
          <input value={form.description} onChange={e => set('description', e.target.value)} placeholder="Description"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-blue-400" />

          {/* Category selection */}
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Category</label>
            <div className="grid grid-cols-4 gap-1.5">
              {cats.map(([id, m]) => (
                <button key={id} type="button" onClick={() => set('category', id)}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition ${form.category === id ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                  {getCategoryIcon(id, "w-3.5 h-3.5")}
                  <span>{m.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Location Map Picker */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Pin Shop Location on Map *</label>
              <button type="button" onClick={locateMe} disabled={locating}
                className="flex items-center gap-1 text-xs text-blue-600 font-semibold hover:underline disabled:opacity-50">
                <LocateFixed className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} /> Detect Location
              </button>
            </div>

            <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-slate-200 shadow-inner">
              <iframe ref={iframeRef} title="Location Picker" className="w-full h-full" frameBorder="0" srcDoc={MINI_MAP_HTML} />
              {!form.lat && (
                <div className="absolute inset-0 bg-slate-900/10 pointer-events-none flex items-center justify-center">
                  <span className="bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 shadow-md">
                    📍 Click anywhere on map to drop pin
                  </span>
                </div>
              )}
            </div>

            {/* Coordinates status badge */}
            <div className="mt-2 flex items-center justify-between text-xs px-1">
              {form.lat && form.lng ? (
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Coordinates: {form.lat}, {form.lng}
                </span>
              ) : (
                <span className="text-slate-400 italic">No coordinates selected yet</span>
              )}
            </div>
          </div>

          {/* Address 2-row textarea */}
          <div className="relative">
            <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={2} placeholder="Address (auto-filled on map click or type manually)"
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-blue-400 resize-none" />
          </div>

          {/* Products Section with Item Images */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Products & Item Images</h3>
            <div className="space-y-3">
              {products.map((p, i) => (
                <div key={i} className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2 relative group">
                  {products.length > 1 && (
                    <button type="button" onClick={() => removeProduct(i)} className="absolute right-2 top-2 p-1 text-slate-400 hover:text-red-500 transition">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <div className="grid grid-cols-[1fr_4.5rem] gap-2 items-center pr-6">
                    <input value={p.name} onChange={e => setProd(i, 'name', e.target.value)} placeholder="Product name"
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-blue-400" />
                    <input value={p.price} onChange={e => setProd(i, 'price', e.target.value)} placeholder="Price $" type="number" step="0.01"
                      className="px-2 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-blue-400" />
                  </div>
                  
                  {/* Product Item Image upload & preview */}
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                      {p.image ? (
                        <img src={p.image} alt="Item" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <input value={p.image} onChange={e => setProd(i, 'image', e.target.value)} placeholder="Item image URL or upload →"
                      className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-blue-400" />
                    <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-blue-600 text-xs font-semibold cursor-pointer transition shadow-sm">
                      <Upload className="w-3.5 h-3.5" /> Upload
                      <input type="file" accept="image/*" className="hidden" onChange={e => handleFileUpload(e, base64 => setProd(i, 'image', base64))} />
                    </label>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" onClick={addProduct} className="text-blue-600 text-xs font-semibold hover:underline mt-2 inline-block">
              + Add Product Item
            </button>
          </div>

          <div className="flex gap-2 pt-2">
            {isEdit && initialShop && (
              <button type="button" onClick={() => setShowConfirm(true)}
                className="px-4 py-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs transition border border-red-200 flex items-center gap-1.5 shrink-0">
                <Trash2 className="w-4 h-4" /> Delete Shop
              </button>
            )}
            <button type="submit" disabled={!form.name || !form.lat || !form.lng}
              className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition disabled:opacity-50 shadow-md shadow-blue-500/20">
              {isEdit ? 'Save Changes' : 'Create Shop'}
            </button>
          </div>
        </form>
      </div>

      {showConfirm && initialShop && (
        <DeleteConfirmModal
          title="Delete Shop?"
          message={`Are you sure you want to delete "${initialShop.name}"? This action cannot be undone.`}
          onConfirm={async () => {
            setDeleting(true);
            await deleteShop(initialShop.id);
            setDeleting(false);
            setShowConfirm(false);
            if (onDeleteShop) onDeleteShop(initialShop.id);
            onClose();
          }}
          onCancel={() => setShowConfirm(false)}
          deleting={deleting}
        />
      )}
    </div>
  );
}
