'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import {
  Layers, Filter, X, ChevronLeft, ChevronRight, Activity,
  Info, Newspaper, ZoomIn, ZoomOut, Home, Search, Map
} from 'lucide-react';

// ─── Constants ───
const CATEGORY_COLORS: Record<string, string> = {
  wildfires: '#f97316', severestorms: '#3b82f6', volcanoes: '#ef4444',
  landslides: '#a855f7', floods: '#06b6d4', earthquakes: '#f59e0b',
  drought: '#84cc16', snow: '#14b8a6', tempextremes: '#ec4899',
  dusthaze: '#d97706', sealakeice: '#60a5fa', watercolor: '#2dd4bf',
  manmade: '#6b7280',
};

const getPinSvg = (catId: string, path: string) => {
  const color = CATEGORY_COLORS[catId] || '#6b7280';
  return `<svg xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%" viewBox="0 0 28 36">
  <path d="M14 0C6.268 0 0 6.268 0 14C0 24.5 14 36 14 36C14 36 28 24.5 28 14C28 6.268 21.732 0 14 0Z" fill="${color}"/>
  <circle cx="14" cy="14" r="9" fill="white"/>
  <g transform="translate(8, 8) scale(0.5)" fill="none" stroke="black" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    ${path}
  </g>
</svg>`;
};

const CATEGORY_ICONS: Record<string, string> = {
  wildfires: getPinSvg('wildfires', '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
  severestorms: getPinSvg('severestorms', '<path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9"/><polyline points="13 11 9 17 15 17 11 23"/>'),
  volcanoes: getPinSvg('volcanoes', '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>'),
  landslides: getPinSvg('landslides', '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>'),
  floods: getPinSvg('floods', '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>'),
  earthquakes: getPinSvg('earthquakes', '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>'),
  drought: getPinSvg('drought', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'),
  snow: getPinSvg('snow', '<line x1="12" y1="2" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="19.07" y2="4.93"/>'),
  tempextremes: getPinSvg('tempextremes', '<path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/>'),
  dusthaze: getPinSvg('dusthaze', '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>'),
  sealakeice: getPinSvg('sealakeice', '<line x1="12" y1="2" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="19.07" y2="4.93"/>'),
  watercolor: getPinSvg('watercolor', '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>'),
  manmade: getPinSvg('manmade', '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v16Z"/>'),
};

const NEWS_API_KEY = '31ab6065eaa84b0a8beed04ee334ab9e';

// ─── Fallback Data ───
const FALLBACK_CATEGORIES: Category[] = [
  { id: 'wildfires', title: 'Wildfires' },
  { id: 'severestorms', title: 'Severe Storms' },
  { id: 'volcanoes', title: 'Volcanoes' },
  { id: 'landslides', title: 'Landslides' },
  { id: 'earthquakes', title: 'Earthquakes' },
  { id: 'floods', title: 'Floods' }
];

const FALLBACK_EVENTS: EventFeature[] = [
  {
    id: 'FB-001',
    geometry: { type: 'Point', coordinates: [-120.45, 38.67] },
    properties: {
      id: 'FB-001', title: 'Active Wildfire - California Sierra', closed: null,
      categories: [{ id: 'wildfires', title: 'Wildfires' }],
      date: new Date().toISOString(), sources: [{ id: 'NASA', title: 'NASA' }]
    }
  },
  {
    id: 'FB-002',
    geometry: { type: 'Point', coordinates: [138.73, 35.36] },
    properties: {
      id: 'FB-002', title: 'Volcanic Activity - Mt. Fuji Alert', closed: null,
      categories: [{ id: 'volcanoes', title: 'Volcanoes' }],
      date: new Date().toISOString(), sources: [{ id: 'GVP', title: 'GVP' }]
    }
  },
  {
    id: 'FB-003',
    geometry: { type: 'Point', coordinates: [-74.00, 40.71] },
    properties: {
      id: 'FB-003', title: 'Severe Storm Warning - NYC Metro', closed: null,
      categories: [{ id: 'severestorms', title: 'Severe Storms' }],
      date: new Date().toISOString(), sources: [{ id: 'NWS', title: 'NWS' }]
    }
  },
  {
    id: 'FB-004',
    geometry: { type: 'Point', coordinates: [121.56, 25.03] },
    properties: {
      id: 'FB-004', title: 'Earthquake Alert - Taipei Region', closed: null,
      categories: [{ id: 'earthquakes', title: 'Earthquakes' }],
      date: new Date().toISOString(), sources: [{ id: 'USGS', title: 'USGS' }]
    }
  }
];

const DEFAULT_ICON = getPinSvg('other', '<circle cx="12" cy="12" r="10"/>');

// ─── Types ───
interface Category { id: string; title: string; }
interface Source { id: string; title: string; url?: string; }
interface EventFeature {
  id: string;
  geometry: { type: string; coordinates: number[]; };
  properties: {
    id: string; title: string; closed: string | null;
    categories: Category[]; date: string;
    magnitudeValue?: number; magnitudeUnit?: string;
    description?: string; sources: Source[]; link?: string;
  };
}

// ─── Static Iframe HTML ───
const IFRAME_HTML = `<!DOCTYPE html>
<html><head>
<link href="https://fonts.googleapis.com/css2?family=Exo+2:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-family:'Exo 2',sans-serif}
html,body{height:100%;width:100%;overflow:hidden;background:#f8fafc}
#map{height:100%;width:100%;background:#f8fafc}
.leaflet-control-zoom{display:none!important}
.leaflet-popup-content-wrapper{background:rgba(255,255,255,.95);backdrop-filter:blur(12px);border:1px solid rgba(148,163,184,.25);border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.12);color:#1e293b}
.leaflet-popup-tip{background:rgba(255,255,255,.95);border-left:1px solid rgba(148,163,184,.25);border-bottom:1px solid rgba(148,163,184,.25)}
.leaflet-popup-content{margin:16px}
.popup-title{font-size:15px;font-weight:700;margin-bottom:10px;color:#0f172a;line-height:1.4}
.popup-row{font-size:13px;color:#64748b;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center}
.popup-row span:first-child{font-weight:500;color:#334155}
@keyframes pulse-ring{0%{transform:scale(1);opacity:1}100%{transform:scale(2.5);opacity:0}}
.marker-highlight{animation:pulse-ring 1.2s ease-out infinite}
</style>
</head><body>
<div id="map"></div>
<script>
var map=L.map('map',{zoomControl:false,attributionControl:false}).setView([20,0],2);
var themes={
  dark:'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
  light:'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
  street:'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
};
var currentThemeLayer=L.tileLayer(themes.light,{subdomains:'abcd',maxZoom:19}).addTo(map);

var markersGroup = L.featureGroup().addTo(map);

var colors={},icons={},markerMap={},highlightedMarker=null;

function getPopupHtml(e){
  var p=e.properties,cat=p.categories&&p.categories[0],catId=cat?cat.id.toLowerCase():'other';
  var h='<div class="popup-title">'+p.title+'</div>';
  h+='<div class="popup-row"><span>Status</span><span style="color:'+(p.closed?'#ef4444':'#10b981')+';background:'+(p.closed?'rgba(239,68,68,.1)':'rgba(16,185,129,.1)')+';padding:2px 8px;border-radius:12px;font-weight:600;font-size:11px;text-transform:uppercase">'+(p.closed?'Closed':'Active')+'</span></div>';
  h+='<div class="popup-row"><span>Category</span><span>'+(cat?cat.title:'Other')+'</span></div>';
  h+='<div class="popup-row"><span>Date</span><span>'+(p.date?new Date(p.date).toLocaleDateString():'Ongoing')+'</span></div>';
  if(p.magnitudeValue)h+='<div class="popup-row"><span>Magnitude</span><span style="color:#fff;font-weight:600">'+p.magnitudeValue+' '+(p.magnitudeUnit||'')+'</span></div>';
  return h;
}

function renderEvents(events){
  markersGroup.clearLayers();markerMap={};
  if(!events || events.length === 0) return;
  
  var toAdd = [];
  events.forEach(function(e){
    var g=e.geometry;
    if(g&&g.type==='Point'&&g.coordinates&&g.coordinates.length>=2){
      var cat = e.properties.categories && e.properties.categories[0];
      var catId = cat ? cat.id.toLowerCase() : 'other';
      var icon = icons[catId] || icons['other'] || defaultIcon;
      
      var di=L.divIcon({
        className:'',
        html:'<div data-eid="'+e.id+'" style="position:relative;width:28px;height:36px;cursor:pointer;transition:transform .2s;filter:drop-shadow(0px 6px 12px rgba(0,0,0,0.4))" onmouseover="this.style.transform=\'scale(1.2)\'" onmouseout="this.style.transform=\'scale(1)\'">'+icon+'</div>',
        iconSize:[28,36],
        iconAnchor:[14,36],
        popupAnchor:[0,-36]
      });
      
      var m=L.marker([g.coordinates[1],g.coordinates[0]],{icon:di});
      m._eventId=e.id;markerMap[e.id]=m;
      m.bindPopup(L.popup({closeButton:false,maxWidth:280,className:'custom-popup'}).setContent(getPopupHtml(e)));
      m.on('click',function(){window.parent.postMessage({type:'markerClick',eventId:e.id},'*')});
      toAdd.push(m);
    }
  });

  var chunk = 100;
  var idx = 0;
  function plotNext() {
    var limit = Math.min(idx + chunk, toAdd.length);
    for (; idx < limit; idx++) {
      toAdd[idx].addTo(markersGroup);
    }
    if (idx < toAdd.length) {
      setTimeout(plotNext, 4);
    } else {
      window.parent.postMessage({type:'eventsRendered',count:events.length},'*');
    }
  }
  plotNext();
}

function highlightMarker(eid){
  if(highlightedMarker){var pe=highlightedMarker.getElement();if(pe){pe.classList.remove('marker-highlight');}}
  if(eid&&markerMap[eid]){
    highlightedMarker=markerMap[eid];
    var pe=highlightedMarker.getElement();
    if(pe){pe.classList.add('marker-highlight');}
  }
}

var defaultIcon = '';
window.addEventListener('message',function(evt){
  var d=evt.data;if(!d||!d.type)return;
  if(d.type==='setColors'){
    colors=d.colors||{};
    icons=d.icons||{};
    defaultIcon=d.defaultIcon||'';
  }
  if(d.type==='setTheme'){
    if(themes[d.theme]){
      map.removeLayer(currentThemeLayer);
      currentThemeLayer=L.tileLayer(themes[d.theme],{subdomains:'abcd',maxZoom:19}).addTo(map);
    }
  }
  if(d.type==='setEvents')renderEvents(d.events||[]);
  if(d.type==='setView')map.flyTo([d.lat,d.lng],d.zoom||6,{duration:1.5});
  if(d.type==='recenter')map.flyTo([20,0],2,{duration:1.5});
  if(d.type==='zoomIn')map.zoomIn(1);
  if(d.type==='zoomOut')map.zoomOut(1);
  if(d.type==='highlightMarker')highlightMarker(d.eventId);
  if(d.type==='getBounds'){
    var b=map.getBounds();
    window.parent.postMessage({type:'mapBounds',north:b.getNorth(),south:b.getSouth(),east:b.getEast(),west:b.getWest()},'*');
  }
});

map.whenReady(function(){
  window.parent.postMessage({type:'mapReady'},'*');
});
</script>
</body></html>`;

// ─── Component ───
export default function MapClient() {
  // Data
  const [events, setEvents] = useState<EventFeature[]>([]);
  const [filtered, setFiltered] = useState<EventFeature[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCats, setSelectedCats] = useState<Set<string>>(new Set());
  const [daysBack, setDaysBack] = useState(365);

  // Loading phases
  const [phase, setPhase] = useState<'init' | 'fetching' | 'rendering' | 'ready'>('init');
  const [isUpdatingMap, setIsUpdatingMap] = useState(false);

  // Selection
  const [selectedEvent, setSelectedEvent] = useState<EventFeature | null>(null);
  const [eventIndex, setEventIndex] = useState(0);

  // News
  const [news, setNews] = useState<any[]>([]);
  const [loadingNews, setLoadingNews] = useState(false);
  const [showNewsPanel, setShowNewsPanel] = useState(true);
  const [newsQuery, setNewsQuery] = useState('');

  // UI
  const [isMobile, setIsMobile] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [mapTheme, setMapTheme] = useState<'dark' | 'light' | 'street' | 'satellite'>('light');

  // Refs
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const filteredRef = useRef<EventFeature[]>([]);
  const mapReadyRef = useRef(false);
  const pendingRef = useRef<EventFeature[] | null>(null);

  // Keep ref in sync
  useEffect(() => { filteredRef.current = filtered; }, [filtered]);

  // ─── Post message helper ───
  const postToMap = useCallback((msg: any) => {
    iframeRef.current?.contentWindow?.postMessage(msg, '*');
  }, []);

  // ─── Responsive ───
  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) setShowNewsPanel(false);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // ─── Phase 1: Fetch data ───
  useEffect(() => {
    let active = true;
    setPhase('fetching');
    const controller = new AbortController();

    async function load() {
      try {
        const timeoutId = setTimeout(() => controller.abort(), 12000);
        
        const [evR, catR] = await Promise.all([
          fetch('https://eonet.gsfc.nasa.gov/api/v3/events/geojson?status=all&limit=1000&days=365', { signal: controller.signal }),
          fetch('https://eonet.gsfc.nasa.gov/api/v3/categories', { signal: controller.signal })
        ]);
        
        clearTimeout(timeoutId);
        if (!active) return;
        
        if (!evR.ok || !catR.ok) throw new Error(`API error: ${evR.status} / ${catR.status}`);

        const evData = await evR.json();
        const catData = await catR.json();

        setEvents(evData.features || FALLBACK_EVENTS);
        
        const cats: Category[] = catData.categories || FALLBACK_CATEGORIES;
        const known = [...cats];
        if (!known.find(c => c.id === 'dustHaze')) known.push({ id: 'dustHaze', title: 'Dust & Haze' });
        if (!known.find(c => c.id === 'seaLakeIce')) known.push({ id: 'seaLakeIce', title: 'Sea & Lake Ice' });
        if (!known.find(c => c.id === 'waterColor')) known.push({ id: 'waterColor', title: 'Water Color' });
        setCategories(known);
        setSelectedCats(new Set(known.map(c => c.id)));
      } catch (e: any) {
        if (!active) return;
        if (e?.name === 'AbortError') return;
        
        console.error('Fetch failed, using fallback:', e);
        setEvents(FALLBACK_EVENTS);
        setCategories(FALLBACK_CATEGORIES);
        setSelectedCats(new Set(FALLBACK_CATEGORIES.map(c => c.id)));
        setPhase('ready');
      }
    }
    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  // ─── Filter logic ───
  useEffect(() => {
    if (!selectedCats.size || !events.length) { setFiltered([]); return; }
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysBack);
    setFiltered(events.filter(e => {
      const passCat = e.properties.categories?.some(c => selectedCats.has(c.id));
      const passDate = e.properties.date ? new Date(e.properties.date) >= cutoff : true;
      return passCat && passDate;
    }));
  }, [selectedCats, events, daysBack]);

  // ─── Send events to map ───
  useEffect(() => {
    if (mapReadyRef.current) {
      setIsUpdatingMap(true);
      postToMap({ type: 'setEvents', events: filtered });
    } else {
      pendingRef.current = filtered;
    }
  }, [filtered, postToMap]);

  // ─── Listen for iframe messages ───
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      const d = e.data;
      if (!d?.type) return;

      if (d.type === 'mapReady') {
        mapReadyRef.current = true;
        postToMap({ 
          type: 'setColors', 
          colors: CATEGORY_COLORS, 
          icons: CATEGORY_ICONS,
          defaultIcon: DEFAULT_ICON
        });
        if (pendingRef.current) {
          postToMap({ type: 'setEvents', events: pendingRef.current });
          pendingRef.current = null;
        }
        setPhase(prev => prev === 'fetching' ? 'rendering' : 'ready');
      }

      if (d.type === 'eventsRendered') {
        setPhase('ready');
        setIsUpdatingMap(false);
      }

      if (d.type === 'markerClick' && d.eventId) {
        const f = filteredRef.current;
        const ev = f.find(x => x.id === d.eventId);
        if (ev) { setSelectedEvent(ev); setEventIndex(f.indexOf(ev)); }
      }

      if (d.type === 'mapBounds') {
        // Search news for events visible in the current map area
        const visible = filteredRef.current.filter(ev => {
          if (!ev.geometry?.coordinates) return false;
          const [lng, lat] = ev.geometry.coordinates;
          const inLat = lat >= d.south && lat <= d.north;
          if (!inLat) return false;
          
          if (d.east - d.west >= 360) return true;
          
          let adjLng = lng;
          while (adjLng > d.east) adjLng -= 360;
          while (adjLng < d.west) adjLng += 360;
          return adjLng >= d.west && adjLng <= d.east;
        });

        const doSearch = async () => {
          if (visible.length > 0) {
            // Find exactly which specific events we are looking at to pull hyper-localized news
            const exactQueries = visible.slice(0, 3).map(v => `"${v.properties.title.replace(/["\\]/g, '')}"`).join(' OR ');
            await fetchNews(exactQueries || 'natural disaster');
            setNewsQuery(`Locating specific news for: ${visible.slice(0,2).map(v => v.properties.title).join(', ')}${visible.length > 2 ? ' ...' : ''}`);
          } else {
            await fetchNews('natural disaster OR extreme weather');
            setNewsQuery('No specific events in this exact view — showing global trends');
          }
          setIsUpdatingMap(false);
        };
        doSearch();
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [postToMap]);

  // ─── Timeout fallback ───
  useEffect(() => {
    const t = setTimeout(() => {
      if (phase !== 'ready') {
        mapReadyRef.current = true;
        setPhase('ready');
      }
    }, 8000);
    return () => clearTimeout(t);
  }, [phase]);

  // ─── News fetcher ───
  const fetchNews = async (query: string) => {
    setLoadingNews(true);
    try {
      const res = await fetch(`https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=relevancy&pageSize=15&apiKey=${NEWS_API_KEY}`);
      const data = await res.json();
      setNews(data.articles?.filter((a: any) => a.title && a.url && a.title !== '[Removed]') || []);
    } catch { setNews([]); }
    finally { setLoadingNews(false); }
  };

  // ─── News context updates ───
  useEffect(() => {
    if (selectedEvent) {
      const cat = selectedEvent.properties.categories?.[0]?.title || '';
      fetchNews(`"${selectedEvent.properties.title}" OR "${cat}"`);
      setNewsQuery(`Context: ${selectedEvent.properties.title}`);
      if (isMobile) setShowNewsPanel(true);
    } else {
      fetchNews('natural disaster OR earthquake OR wildfire OR flood');
      setNewsQuery('Trending global disaster news');
    }
  }, [selectedEvent, isMobile]);

  // ─── Highlight marker ───
  useEffect(() => {
    postToMap({ type: 'highlightMarker', eventId: selectedEvent?.id || null });
  }, [selectedEvent, postToMap]);

  // ─── Helpers ───
  const toggleCat = (id: string) => {
    setSelectedCats(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const goToEvent = useCallback((dir: 'prev' | 'next') => {
    if (!filtered.length) return;
    const idx = dir === 'next' ? (eventIndex + 1) % filtered.length : (eventIndex - 1 + filtered.length) % filtered.length;
    setEventIndex(idx);
    setSelectedEvent(filtered[idx]);
    const ev = filtered[idx];
    if (ev?.geometry?.coordinates) {
      postToMap({ type: 'setView', lat: ev.geometry.coordinates[1], lng: ev.geometry.coordinates[0], zoom: 6 });
    }
  }, [filtered, eventIndex, postToMap]);

  const searchVisibleArea = () => {
    setIsUpdatingMap(true);
    postToMap({ type: 'getBounds' });
  };

  const recenter = () => { postToMap({ type: 'recenter' }); setSelectedEvent(null); };
  const formatDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Ongoing';
  const getColor = (id: string) => CATEGORY_COLORS[id.toLowerCase()] || '#6b7280';
  const getIcon = (id: string) => CATEGORY_ICONS[id.toLowerCase()] || '📍';
  const curIdx = selectedEvent ? filtered.indexOf(selectedEvent) + 1 : 0;

  // ─── Main UI ───
  return (
    <div className="relative w-full h-full flex overflow-hidden bg-slate-50">
      
      {/* FULL-SCREEN PRELOADER */}
      <div className={`absolute inset-0 z-[100] flex flex-col items-center justify-center bg-white transition-opacity duration-700 pointer-events-none ${phase !== 'ready' ? 'opacity-100' : 'opacity-0'}`}>
        <div className="relative mb-8">
          <div className="absolute -inset-6 bg-blue-500/15 rounded-full blur-2xl animate-pulse" />
          <div className="animate-spin rounded-full h-20 w-20 border-[3px] border-slate-200 border-t-blue-500 relative z-10" />
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <Activity className="w-6 h-6 text-blue-500" />
          </div>
        </div>
        <h2 className="text-slate-800 text-2xl font-syne font-bold tracking-wide">
          GlobalNews<span className="text-blue-500">.</span>
        </h2>
        <div className="mt-4 flex flex-col items-center gap-2">
          <p className="font-mono text-xs text-blue-500/80 tracking-widest uppercase">
            {phase === 'init' && 'Initializing systems...'}
            {phase === 'fetching' && 'Fetching NASA satellite data...'}
            {phase === 'rendering' && 'Plotting events on map...'}
            {phase === 'ready' && 'Systems online'}
          </p>
          <div className="flex gap-1 mt-2">
            {['init', 'fetching', 'rendering'].map((s, i) => (
              <div key={s} className={`h-1 rounded-full transition-all duration-500 ${
                ['init', 'fetching', 'rendering'].indexOf(phase) >= i || phase === 'ready'
                  ? 'w-10 bg-blue-500' : 'w-10 bg-slate-200'
              }`} />
            ))}
          </div>
        </div>
      </div>

      {/* MAP */}
      <div className="absolute inset-0 z-0">
        <iframe ref={iframeRef} title="Map" className="w-full h-full" frameBorder="0"
          srcDoc={IFRAME_HTML} onLoad={() => {
            if (!mapReadyRef.current) {
              mapReadyRef.current = true;
              postToMap({ type: 'setColors', colors: CATEGORY_COLORS, icons: CATEGORY_ICONS });
              if (pendingRef.current) {
                setIsUpdatingMap(true);
                postToMap({ type: 'setEvents', events: pendingRef.current });
                pendingRef.current = null;
              }
            }
          }}
        />

        {/* MAP INLINE LOADER - 4 DOTS */}
        <div className={`absolute top-[40%] left-1/2 -translate-x-1/2 flex items-center justify-center px-8 py-5 rounded-3xl bg-white/90 backdrop-blur-md border border-slate-200 shadow-xl transition-all duration-300 pointer-events-none z-50 ${isUpdatingMap ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
           <div className="flex space-x-2.5">
             <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
             <div className="w-2.5 h-2.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
             <div className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
             <div className="w-2.5 h-2.5 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '450ms' }} />
           </div>
        </div>
      </div>

      {/* LEFT: NEWS PANEL */}
      <div className={"absolute left-0 top-0 bottom-0 z-20 transition-transform duration-300 " + (showNewsPanel ? "translate-x-0" : "-translate-x-full")}
        style={{ width: isMobile ? '100%' : '350px' }}>
        <div className="glass-panel w-full h-full flex flex-col pt-4 pb-4 border-r border-slate-200 bg-white/90">
          <div className="px-5 flex justify-between items-center mb-3">
            <h2 className="text-lg font-syne font-bold bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-blue-500" /> Live News
            </h2>
            <button onClick={() => setShowNewsPanel(false)} className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-5 mb-3 space-y-2">
            <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 flex gap-2 text-xs text-slate-500">
              <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <p>{newsQuery || 'Trending disaster news globally.'}</p>
            </div>
            <button onClick={searchVisibleArea}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 text-xs font-semibold transition-colors">
              <Search className="w-3.5 h-3.5" /> Search Visible Map Area
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4">
            {loadingNews ? (
              <div className="flex flex-col items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent mb-3" />
                <p className="text-xs text-slate-400">Fetching sources...</p>
              </div>
            ) : news.length > 0 ? (
              <div className="space-y-3">
                {news.map((n, i) => (
                  <a href={n.url} target="_blank" rel="noreferrer" key={i} className="block group">
                    <div className="bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-blue-400 rounded-2xl p-3 transition-all duration-300">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">{n.source?.name}</span>
                        <span className="text-[10px] text-slate-400">{new Date(n.publishedAt).toLocaleDateString()}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-700 group-hover:text-slate-900 leading-snug line-clamp-2">{n.title}</h3>
                      {n.urlToImage && (
                        <div className="w-full h-20 mt-2 rounded-lg overflow-hidden bg-slate-100">
                          <img src={n.urlToImage} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                        </div>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-slate-400 text-sm">No articles found.</div>
            )}
          </div>
        </div>
      </div>

      {/* TOP-LEFT: STATS + NEWS TOGGLE */}
      <div className="absolute top-4 left-4 z-10 flex gap-2" style={showNewsPanel && !isMobile ? { left: '366px' } : {}}>
        {!showNewsPanel && (
          <button onClick={() => setShowNewsPanel(true)} className="glass-panel p-3 rounded-2xl hover:bg-slate-100 transition text-blue-500">
            <Newspaper className="w-5 h-5" />
          </button>
        )}
        <div className="glass-panel rounded-2xl px-4 py-2 flex flex-col">
          <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">Events</p>
          <p className="text-xl font-black text-slate-800 font-syne">{filtered.length}</p>
        </div>
      </div>

      {/* RIGHT: MAP CONTROLS + FILTERS */}
      <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-2 pointer-events-none">
        <div className="pointer-events-auto glass-panel rounded-2xl flex flex-col overflow-hidden border border-slate-200">
          <button onClick={recenter} className="p-3 hover:bg-slate-100 transition border-b border-slate-100 group" title="Recenter">
            <Home className="w-4 h-4 text-slate-500 group-hover:text-slate-800 transition" />
          </button>
          <button onClick={() => postToMap({ type: 'zoomIn' })} className="p-3 hover:bg-slate-100 transition border-b border-slate-100 group" title="Zoom In">
            <ZoomIn className="w-4 h-4 text-slate-500 group-hover:text-slate-800 transition" />
          </button>
          <button onClick={() => postToMap({ type: 'zoomOut' })} className="p-3 hover:bg-slate-100 transition border-b border-slate-100 group" title="Zoom Out">
            <ZoomOut className="w-4 h-4 text-slate-500 group-hover:text-slate-800 transition" />
          </button>
          <button onClick={() => {
            const themes: ('dark'|'light'|'street'|'satellite')[] = ['dark', 'light', 'street', 'satellite'];
            const next = themes[(themes.indexOf(mapTheme) + 1) % themes.length];
            setMapTheme(next);
            postToMap({ type: 'setTheme', theme: next });
          }} className="p-3 hover:bg-slate-100 transition border-b border-slate-100 group relative" title={`Toggle Theme (${mapTheme})`}>
            <Map className="w-4 h-4 text-slate-500 group-hover:text-slate-800 transition" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          </button>
          <button onClick={() => setShowFilters(!showFilters)} className={`p-3 hover:bg-slate-100 transition group ${showFilters ? 'bg-slate-100' : ''}`} title="Filters">
            <Filter className="w-4 h-4 text-slate-500 group-hover:text-slate-800 transition" />
          </button>
        </div>

        {showFilters && (
          <div className="pointer-events-auto glass-panel rounded-3xl w-72 p-5 border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-syne font-semibold text-slate-800 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-500" /> Filters
              </h3>
              <button onClick={() => setShowFilters(false)} className="text-slate-400 hover:text-slate-700 transition">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-5">
              <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-wider">
                <span>Timeframe</span>
                <span className="text-emerald-500">{daysBack}d</span>
              </div>
              <input type="range" min="1" max="365" value={daysBack}
                onChange={e => setDaysBack(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500" />
            </div>

            <div className="flex gap-2 mb-3">
              <button onClick={() => setSelectedCats(new Set(categories.map(c => c.id)))}
                className="flex-1 py-1.5 text-xs font-semibold rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 transition">All On</button>
              <button onClick={() => setSelectedCats(new Set())}
                className="flex-1 py-1.5 text-xs font-semibold rounded-xl bg-slate-50 text-slate-500 hover:text-slate-700 border border-slate-200 transition">Clear</button>
            </div>

            <div className="flex flex-col gap-0.5 max-h-[35vh] overflow-y-auto">
              {categories.map(cat => {
                const on = selectedCats.has(cat.id); const c = getColor(cat.id);
                return (
                  <button key={cat.id} onClick={() => toggleCat(cat.id)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left group ${on ? 'bg-slate-50' : 'hover:bg-slate-50 opacity-60 hover:opacity-100'}`}>
                    
                    <div className="relative flex items-center justify-center w-4 h-4 shrink-0 transition-all duration-300" 
                         style={{ 
                           filter: on ? `drop-shadow(0 0 6px ${c}88)` : 'none' 
                         }}>
                      <div className={`absolute inset-0 rounded-full border-[2px] transition-all duration-300 ${on ? 'scale-100' : 'scale-100'}`} 
                           style={{ 
                             borderColor: c,
                             backgroundColor: on ? c : 'transparent' 
                           }} />
                      {on && (
                        <svg className="w-2.5 h-2.5 text-white absolute z-10 animate-[zoomIn_0.2s_ease-out]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3.5} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    
                    <span className={`text-[13px] tracking-wide transition-all ${on ? 'text-slate-800 font-semibold' : 'text-slate-400 group-hover:text-slate-600'}`}>
                      {cat.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM: EVENT DETAIL */}
      <div className={`absolute bottom-5 left-1/2 -translate-x-1/2 z-20 transition-all duration-500 ${selectedEvent ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0 pointer-events-none'}`}>
        {selectedEvent && (
          <div className="glass-panel w-[92vw] max-w-[600px] rounded-[1.5rem] border border-slate-200 shadow-xl bg-white/95">
            <div className="p-5">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                    <span className="shrink-0 flex items-center justify-center w-[18px] h-[23px]" dangerouslySetInnerHTML={{ __html: getIcon(selectedEvent.properties.categories?.[0]?.id || '') }}></span>
                    <span className="text-[10px] font-bold uppercase tracking-widest leading-none pt-0.5" style={{ color: getColor(selectedEvent.properties.categories?.[0]?.id || '') }}>
                      {selectedEvent.properties.categories?.[0]?.title || 'Unknown'}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${selectedEvent.properties.closed ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-600 animate-pulse'}`}>
                      {selectedEvent.properties.closed ? 'CLOSED' : 'ACTIVE'}
                    </span>
                  </div>
                  <h3 className="text-lg font-syne font-bold text-slate-800 leading-tight truncate">{selectedEvent.properties.title}</h3>
                </div>
                <button onClick={() => setSelectedEvent(null)} className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition ml-3 shrink-0">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                <div className="flex-1 min-w-[100px] bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Date</p>
                  <p className="text-xs text-slate-700 font-medium">{formatDate(selectedEvent.properties.date)}</p>
                </div>
                
                <div className="flex-1 min-w-[120px] bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Location</p>
                  <p className="text-xs text-slate-700 font-medium">
                    {selectedEvent.geometry?.coordinates ? 
                      `${Math.abs(selectedEvent.geometry.coordinates[1]).toFixed(2)}° ${selectedEvent.geometry.coordinates[1] >= 0 ? 'N' : 'S'}, ` + 
                      `${Math.abs(selectedEvent.geometry.coordinates[0]).toFixed(2)}° ${selectedEvent.geometry.coordinates[0] >= 0 ? 'E' : 'W'}` 
                      : 'Unknown'}
                  </p>
                </div>

                {selectedEvent.properties.magnitudeValue && (
                  <div className="flex-1 min-w-[100px] bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Magnitude</p>
                    <p className="text-xs text-slate-700 font-medium">{selectedEvent.properties.magnitudeValue} {selectedEvent.properties.magnitudeUnit}</p>
                  </div>
                )}
                
                <div className="flex-[2] min-w-[140px] bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Sources</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEvent.properties.sources?.slice(0, 3).map((s, i) => (
                      <a key={i} href={s.url} target="_blank" rel="noreferrer" className="text-[11px] text-blue-500 hover:text-blue-600 underline underline-offset-2">{s.id}</a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <button onClick={() => goToEvent('prev')} className="flex items-center gap-1 px-3 py-1.5 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-700 text-sm transition">
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                <p className="text-[11px] text-slate-400 font-medium">{curIdx} / {filtered.length}</p>
                <button onClick={() => goToEvent('next')} className="flex items-center gap-1 px-3 py-1.5 hover:bg-slate-100 rounded-xl text-slate-500 hover:text-slate-700 text-sm transition">
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}