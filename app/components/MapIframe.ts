import { CATEGORY_META } from '../data';
import { ShopCategory } from '../types';
import { CATEGORY_MARKER_SVGS } from './CategoryIcons';

export function getIframeHtml() {
  return `<!DOCTYPE html>
<html><head>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-family:'Exo 2',sans-serif}
html,body{height:100%;width:100%;overflow:hidden;background:#f8fafc}
#map{height:100%;width:100%;background:#f8fafc}
.leaflet-control-zoom{display:none!important}
.leaflet-popup-content-wrapper{background:rgba(255,255,255,.97);backdrop-filter:blur(12px);border:1px solid rgba(148,163,184,.2);border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.1);color:#1e293b}
.leaflet-popup-tip{background:rgba(255,255,255,.97);border-left:1px solid rgba(148,163,184,.2);border-bottom:1px solid rgba(148,163,184,.2)}
.leaflet-popup-content{margin:14px}
</style>
</head><body>
<div id="map"></div>
<script>
var map=L.map('map',{zoomControl:false,attributionControl:false}).setView([20,0],2);
var themes = {
  light: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
  street: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
};
var currentTileLayer = L.tileLayer(themes.street,{subdomains:'abc',maxZoom:19}).addTo(map);
var markersGroup=L.featureGroup().addTo(map);
var markerMap={};

function setMapTheme(t){
  if(!themes[t]) return;
  map.removeLayer(currentTileLayer);
  var sub = (t==='satellite'||t==='street') ? 'abc' : 'abcd';
  currentTileLayer = L.tileLayer(themes[t], {subdomains:sub, maxZoom:19}).addTo(map);
}

function renderShops(shops){
  markersGroup.clearLayers();markerMap={};
  shops.forEach(function(s){
    var color=s.color||'#3b82f6';
    var svgPath=s.svgPath||'';
    var innerContent = s.image
      ? '<img src="'+s.image+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%" />'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+svgPath+'</svg>';

    var html='<div data-sid="'+s.id+'" style="position:relative;cursor:pointer;filter:drop-shadow(0 4px 10px '+color+'40)" onmouseover="this.style.transform=\\'scale(1.18)\\'" onmouseout="this.style.transform=\\'scale(1)\\'">'
      +'<div style="width:40px;height:40px;border-radius:50%;background:'+color+';display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 3px 10px rgba(0,0,0,.15);overflow:hidden">'
      +innerContent
      +'</div></div>';
    var di=L.divIcon({className:'',html:html,iconSize:[40,40],iconAnchor:[20,20],popupAnchor:[0,-22]});
    var m=L.marker([s.lat,s.lng],{icon:di});

    var popupHeader = s.image
      ? '<img src="'+s.image+'" style="width:48px;height:48px;border-radius:14px;object-fit:cover;margin:0 auto 6px;box-shadow:0 2px 8px rgba(0,0,0,.12)" />'
      : '<div style="display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:12px;background:'+color+'18;color:'+color+';margin-bottom:6px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="2">'+svgPath+'</svg></div>';

    m.bindPopup('<div style="text-align:center">'+popupHeader+'<div style="font-weight:700;font-size:14px;color:#0f172a">'+s.name+'</div><div style="font-size:11px;color:#64748b;margin-top:2px">'+s.address+'</div><div style="margin-top:8px"><span style="background:'+color+'15;color:'+color+';padding:2px 8px;border-radius:8px;font-size:10px;font-weight:700">'+s.categoryLabel+'</span> <span style="color:#f59e0b;font-size:11px">★ '+s.rating+'</span></div></div>',{closeButton:false,maxWidth:200});
    m.on('click',function(){window.parent.postMessage({type:'shopClick',shopId:s.id},'*')});
    m.addTo(markersGroup);markerMap[s.id]=m;
  });
}

window.addEventListener('message',function(evt){
  var d=evt.data;if(!d||!d.type)return;
  if(d.type==='setShops')renderShops(d.shops||[]);
  if(d.type==='setTheme')setMapTheme(d.theme);
  if(d.type==='flyTo') {
    var zoom = d.zoom || 11;
    if (window.innerWidth < 768) {
      var pt = map.project([d.lat, d.lng], zoom);
      pt = pt.add([0, Math.round(window.innerHeight * 0.22)]);
      var target = map.unproject(pt, zoom);
      map.flyTo(target, zoom, { duration: 1 });
    } else {
      map.flyTo([d.lat, d.lng], zoom, { duration: 1 });
    }
  }
  if(d.type==='recenter')map.flyTo([20,0],2,{duration:1});
  if(d.type==='zoomIn')map.zoomIn(1);
  if(d.type==='zoomOut')map.zoomOut(1);
});
map.whenReady(function(){window.parent.postMessage({type:'mapReady'},'*')});
<\/script>
</body></html>`;
}

export function shopsToMapData(shops: any[]) {
  return shops.map(s => {
    const cat = s.category as ShopCategory;
    return {
      id: s.id, name: s.name, lat: s.lat, lng: s.lng,
      address: s.address, rating: s.rating, image: s.image,
      color: CATEGORY_META[cat]?.color || '#3b82f6',
      categoryLabel: CATEGORY_META[cat]?.label || s.category,
      svgPath: CATEGORY_MARKER_SVGS[cat] || `<circle cx="12" cy="12" r="10" stroke="white" stroke-width="2"/>`,
    };
  });
}
