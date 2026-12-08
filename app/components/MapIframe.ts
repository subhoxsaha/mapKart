import { CATEGORY_META } from '../data';
import { ShopCategory } from '../types';
import { CATEGORY_MARKER_SVGS } from './CategoryIcons';

export function getIframeHtml() {
  return `<!DOCTYPE html>
<html><head>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-family:'Exo 2',system-ui,-apple-system,sans-serif}
html,body{height:100%;width:100%;overflow:hidden;background:#f1f5f9}
#map{height:100%;width:100%;background:#f1f5f9}
.leaflet-control-zoom{display:none!important}
.leaflet-popup-content-wrapper{background:rgba(255,255,255,.97);backdrop-filter:blur(14px);border:1px solid rgba(226,232,240,.9);border-radius:18px;box-shadow:0 14px 36px rgba(15,23,42,.14);color:#0f172a;padding:0}
.leaflet-popup-tip{background:rgba(255,255,255,.97);border-left:1px solid rgba(226,232,240,.9);border-bottom:1px solid rgba(226,232,240,.9)}
.leaflet-popup-content{margin:12px 14px;min-width:170px}
.mk-pin{transition:transform .2s cubic-bezier(.16,1,.3,1),filter .2s ease}
.mk-pin:hover{transform:scale(1.16) translateY(-2px);z-index:999!important}
.mk-pin.is-active{transform:scale(1.2) translateY(-3px)}
.mk-ring{position:absolute;inset:-5px;border-radius:999px;border:2.5px solid currentColor;opacity:0;pointer-events:none}
.mk-pin.is-active .mk-ring{opacity:.85;animation:mkPulse 1.8s infinite cubic-bezier(.22,1,.36,1)}
@keyframes mkPulse{0%{transform:scale(.92);opacity:.9}70%{transform:scale(1.38);opacity:0}100%{transform:scale(1.38);opacity:0}}
.mk-user-dot{width:16px;height:16px;border-radius:999px;background:#2563eb;border:3px solid #fff;box-shadow:0 2px 10px rgba(37,99,235,.55);position:relative}
.mk-user-dot:after{content:'';position:absolute;inset:-8px;border-radius:999px;background:rgba(37,99,235,.22);animation:mkPulse 2s infinite}
</style>
</head><body>
<div id="map"></div>
<script>
function esc(str){
  return String(str||'').replace(/[&<>"']/g,function(m){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];
  });
}

var map=L.map('map',{zoomControl:false,attributionControl:false}).setView([20,0],2);
var themes={
  light:'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png',
  dark:'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
  street:'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  satellite:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
};
var currentTileLayer=L.tileLayer(themes.street,{subdomains:'abc',maxZoom:19}).addTo(map);
var markersGroup=L.featureGroup().addTo(map);
var markerMap={};
var activeShopId=null;
var userMarker=null;

function setMapTheme(t){
  if(!themes[t])return;
  map.removeLayer(currentTileLayer);
  var sub=(t==='satellite'||t==='street')?'abc':'abcd';
  currentTileLayer=L.tileLayer(themes[t],{subdomains:sub,maxZoom:19}).addTo(map);
}

function updateActiveMarker(id){
  activeShopId=id||null;
  var els=document.querySelectorAll('.mk-pin');
  els.forEach(function(el){
    if(el.getAttribute('data-sid')===activeShopId){
      el.classList.add('is-active');
    } else {
      el.classList.remove('is-active');
    }
  });
}

function renderShops(shops){
  markersGroup.clearLayers();
  markerMap={};
  shops.forEach(function(s){
    var color=s.color||'#2563eb';
    var svgPath=s.svgPath||'';
    var isActive=activeShopId===s.id;
    var innerContent=s.image
      ?'<img src="'+esc(s.image)+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%" />'
      :'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+svgPath+'</svg>';

    var html='<div data-sid="'+esc(s.id)+'" class="mk-pin'+(isActive?' is-active':'')+'" style="position:relative;cursor:pointer;color:'+color+';filter:drop-shadow(0 6px 12px '+color+'45)">'
      +'<div class="mk-ring" style="border-color:'+color+'"></div>'
      +'<div style="width:42px;height:42px;border-radius:50%;background:'+color+';display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 4px 12px rgba(15,23,42,.18);overflow:hidden">'
      +innerContent
      +'</div>'
      +'<div style="position:absolute;left:50%;bottom:-5px;transform:translateX(-50%) rotate(45deg);width:10px;height:10px;background:white;border-radius:2px;box-shadow:2px 2px 4px rgba(15,23,42,.12);z-index:-1"></div>'
      +'</div>';

    var di=L.divIcon({className:'',html:html,iconSize:[42,46],iconAnchor:[21,42],popupAnchor:[0,-40]});
    var m=L.marker([s.lat,s.lng],{icon:di});

    var popupHeader=s.image
      ?'<img src="'+esc(s.image)+'" style="width:100%;height:78px;border-radius:12px;object-fit:cover;margin-bottom:8px;box-shadow:0 2px 8px rgba(15,23,42,.1)" />'
      :'<div style="display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:12px;background:'+color+'18;color:'+color+';margin-bottom:6px"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="'+color+'" stroke-width="2">'+svgPath+'</svg></div>';

    var countBadge = s.productCount ? '<span style="background:#f1f5f9;color:#475569;padding:2px 7px;border-radius:8px;font-size:10px;font-weight:700">'+s.productCount+' items</span>' : '';

    m.bindPopup(
      '<div style="text-align:center">'
      +popupHeader
      +'<div style="font-weight:800;font-size:13px;color:#0f172a;line-height:1.25">'+esc(s.name)+'</div>'
      +'<div style="font-size:11px;color:#64748b;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px">'+esc(s.address)+'</div>'
      +'<div style="margin-top:8px;display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap">'
      +'<span style="background:'+color+'18;color:'+color+';padding:2px 8px;border-radius:8px;font-size:10px;font-weight:800">'+esc(s.categoryLabel)+'</span>'
      +'<span style="color:#f59e0b;font-size:11px;font-weight:700">★ '+esc(s.rating)+'</span>'
      +countBadge
      +'</div></div>',
      {closeButton:false,maxWidth:220}
    );
    m.on('click',function(){
      updateActiveMarker(s.id);
      window.parent.postMessage({type:'shopClick',shopId:s.id},'*');
    });
    m.addTo(markersGroup);
    markerMap[s.id]=m;
  });
}

window.addEventListener('message',function(evt){
  var d=evt.data;if(!d||!d.type)return;
  if(d.type==='setShops')renderShops(d.shops||[]);
  if(d.type==='setTheme')setMapTheme(d.theme);
  if(d.type==='selectShop'){
    updateActiveMarker(d.shopId);
    if(d.shopId&&markerMap[d.shopId]){
      markerMap[d.shopId].openPopup();
    }else if(!d.shopId){
      map.closePopup();
    }
  }
  if(d.type==='setUserLocation'){
    if(userMarker)map.removeLayer(userMarker);
    var uIcon=L.divIcon({className:'',html:'<div class="mk-user-dot"></div>',iconSize:[16,16],iconAnchor:[8,8]});
    userMarker=L.marker([d.lat,d.lng],{icon:uIcon}).addTo(map);
    map.flyTo([d.lat,d.lng],d.zoom||13,{duration:1});
  }
  if(d.type==='flyTo'){
    var zoom=d.zoom||11;
    if(window.innerWidth<768){
      var pt=map.project([d.lat,d.lng],zoom);
      pt=pt.add([0,Math.round(window.innerHeight*0.22)]);
      var target=map.unproject(pt,zoom);
      map.flyTo(target,zoom,{duration:0.9});
    }else{
      map.flyTo([d.lat,d.lng],zoom,{duration:0.9});
    }
  }
  if(d.type==='recenter')map.flyTo([20,0],2,{duration:0.9});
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
      id: s.id,
      name: s.name,
      lat: s.lat,
      lng: s.lng,
      address: s.address,
      rating: s.rating,
      image: s.image,
      productCount: Array.isArray(s.products) ? s.products.length : 0,
      color: CATEGORY_META[cat]?.color || '#2563eb',
      categoryLabel: CATEGORY_META[cat]?.label || s.category,
      svgPath: CATEGORY_MARKER_SVGS[cat] || `<circle cx="12" cy="12" r="10" stroke="white" stroke-width="2"/>`,
    };
  });
}
