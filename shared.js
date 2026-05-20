/* ── shared.js — loaded on every page ── */

let contactsMap = null;

/* ── colour helpers ── */
function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const value = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
  const num = parseInt(value, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}
function rgbToHex(rgb) {
  const toHex = n => n.toString(16).padStart(2, '0');
  return '#' + toHex(rgb.r) + toHex(rgb.g) + toHex(rgb.b);
}
function mix(hex1, hex2, weight) {
  const a = hexToRgb(hex1), b = hexToRgb(hex2);
  return rgbToHex({
    r: Math.round(a.r * (1 - weight) + b.r * weight),
    g: Math.round(a.g * (1 - weight) + b.g * weight),
    b: Math.round(a.b * (1 - weight) + b.b * weight)
  });
}
function hexToRgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ── theme ── */
function setDefaultTheme() {
  document.documentElement.style.setProperty('--page-bg', '#ffffff');
  document.documentElement.style.setProperty('--page-text', '#111111');
  document.documentElement.style.setProperty('--muted', '#666666');
  document.documentElement.style.setProperty('--tag-color', '#666666');
  document.documentElement.style.setProperty('--header-bg', '#ffffff');
  document.documentElement.style.setProperty('--header-text', '#111111');
}
function setProjectTheme(project) {
  if (!project) { setDefaultTheme(); return; }
  const bg = project.color;
  const text = project.textColor;
  if (!project.fallback) {
    setDefaultTheme();
    document.documentElement.style.setProperty('--header-bg', '#ffffff');
    document.documentElement.style.setProperty('--header-text', '#111111');
    return;
  }
  const muted = mix(bg, text, 0.58);
  const tag = mix(bg, text, 0.48);
  document.documentElement.style.setProperty('--page-bg', bg);
  document.documentElement.style.setProperty('--page-text', text);
  document.documentElement.style.setProperty('--muted', muted);
  document.documentElement.style.setProperty('--tag-color', tag);
  document.documentElement.style.setProperty('--header-bg', hexToRgba(bg, 0.82));
  document.documentElement.style.setProperty('--header-text', text);
}

/* ── globe style ── */
function makeGlobeStyle(landColor, borderColor, bgColor) {
  return {
    version: 8,
    glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
    sources: {
      'ne-countries': {
        type: 'geojson',
        data: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson'
      }
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': bgColor } },
      { id: 'land', type: 'fill', source: 'ne-countries', paint: { 'fill-color': landColor } },
      { id: 'borders', type: 'line', source: 'ne-countries', paint: { 'line-color': borderColor, 'line-width': 0.4 } }
    ]
  };
}

/* ── drawer globe ── */
function initContactsGlobe() {
  if (!window.maplibregl || contactsMap) return;
  const bg = '#000000';
  const landColor = '#1f1f1f';
  const borderColor = '#3a3a3a';
  const pointColor = '#ffffff';
  const pointStroke = '#7a7a7a';
  contactsMap = new maplibregl.Map({
    container: 'contacts-globe',
    style: makeGlobeStyle(landColor, borderColor, bg),
    center: [114.1694, 22.3193],
    zoom: 1.0,
    pitch: 15,
    interactive: false,
    attributionControl: false,
    projection: { type: 'globe' }
  });
  contactsMap.on('load', () => {
    try { contactsMap.setProjection({ type: 'globe' }); } catch (e) {}
    try {
      contactsMap.setFog({
        color: 'rgba(0,0,0,0.05)',
        'high-color': 'rgba(0,0,0,0.1)',
        'space-color': '#000000',
        'horizon-blend': 0.05,
        'star-intensity': 0
      });
    } catch (e) {}
    contactsMap.addSource('hk-point', {
      type: 'geojson',
      data: { type: 'Feature', geometry: { type: 'Point', coordinates: [114.1694, 22.3193] }, properties: {} }
    });
    contactsMap.addLayer({
      id: 'hk-dot',
      type: 'circle',
      source: 'hk-point',
      paint: {
        'circle-radius': 5,
        'circle-color': pointColor,
        'circle-stroke-color': pointStroke,
        'circle-stroke-width': 1
      }
    });
  });
}

/* ── drawer open/close ── */
function openDrawer() {
  document.getElementById('contacts-drawer').classList.add('is-open');
  document.getElementById('drawer-backdrop').classList.add('is-open');
  initContactsGlobe();
  setTimeout(() => { if (contactsMap) contactsMap.resize(); }, 260);
}
function closeDrawer() {
  document.getElementById('contacts-drawer').classList.remove('is-open');
  document.getElementById('drawer-backdrop').classList.remove('is-open');
}

/* ── project globe (only used on project pages) ── */
let projectGlobeMap = null;
function initProjectGlobe(project) {
  const container = document.getElementById('project-globe-map');
  if (!container) return;
  let bg, text, landColor, borderColor;
  if (!project.fallback) {
    bg = '#ffffff';
    text = '#111111';
    landColor = '#e5e5e5';
    borderColor = '#999999';
  } else {
    bg = project.color;
    text = project.textColor;
    landColor = mix(bg, text, 0.12);
    borderColor = mix(bg, text, 0.30);
  }
  projectGlobeMap = new maplibregl.Map({
    container,
    style: makeGlobeStyle(landColor, borderColor, bg),
    center: project.coords,
    zoom: 1.0,
    minZoom: 0.5,
    maxZoom: 4,
    pitch: 15,
    interactive: true,
    dragPan: false,
    dragRotate: false,
    touchPitch: false,
    attributionControl: false,
    projection: { type: 'globe' }
  });
  projectGlobeMap.on('load', () => {
    try { projectGlobeMap.setProjection({ type: 'globe' }); } catch (e) {}
    try { projectGlobeMap.touchZoomRotate.disableRotation(); } catch (e) {}
    try { projectGlobeMap.keyboard.disable(); } catch (e) {}
    try {
      projectGlobeMap.setFog({
        color: 'rgba(0,0,0,0.05)',
        'high-color': 'rgba(0,0,0,0.1)',
        'space-color': mix(bg, '#000000', 0.85),
        'horizon-blend': 0.05,
        'star-intensity': 0
      });
    } catch (e) {}
    projectGlobeMap.addSource('proj-point', {
      type: 'geojson',
      data: { type: 'Feature', geometry: { type: 'Point', coordinates: project.coords }, properties: {} }
    });
    projectGlobeMap.addLayer({
      id: 'proj-dot',
      type: 'circle',
      source: 'proj-point',
      paint: {
        'circle-radius': 5,
        'circle-color': text,
        'circle-stroke-color': mix(bg, text, 0.5),
        'circle-stroke-width': 1
      }
    });
  });
}

/* ── header hide on scroll ── */
let lastScrollY = 0;
let headerTicking = false;
function onScrollHeader() {
  const header = document.getElementById('site-header');
  if (!header) { headerTicking = false; return; }
  const y = window.scrollY || window.pageYOffset;
  const down = y > lastScrollY;
  if (y > 120 && down) header.classList.add('is-hidden');
  else header.classList.remove('is-hidden');
  lastScrollY = y;
  headerTicking = false;
}

/* ── wire up shared elements on every page ── */
document.addEventListener('DOMContentLoaded', () => {
  const navContact = document.getElementById('nav-contact');
  if (navContact) navContact.addEventListener('click', e => { e.preventDefault(); openDrawer(); });
  const closeBtn = document.getElementById('close-drawer');
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  const backdrop = document.getElementById('drawer-backdrop');
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  window.addEventListener('scroll', () => {
    if (!headerTicking) {
      window.requestAnimationFrame(onScrollHeader);
      headerTicking = true;
    }
  }, { passive: true });
});
