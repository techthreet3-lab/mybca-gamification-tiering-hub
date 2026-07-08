/**
 * app.js — Router, shell aplikasi (header/bottom nav/toast), dan bootstrap.
 * Pola: hash routing sederhana (#/home, #/hub/tier, dst). Setiap route
 * memanggil renderX() untuk menghasilkan HTML, lalu initX() untuk
 * mem-bind event listener setelah HTML dipasang ke DOM.
 *
 * Struktur navigasi meniru myBCA asli: bottom-nav tetap
 * Home / Activity / QRIS / For You / My Account. Detail Tiering &
 * Gamification (Tier, Misi, Gacha, Simulator) disatukan dalam "Tiering
 * Hub" yang diakses lewat kartu saldo di Home, dengan tab-bar sendiri.
 */

const ROUTES = {
  '/home': { title: 'Home', render: renderHome, init: initHome, headerMode: 'home' },
  '/hub/tier': { title: 'Tier Detail', render: renderTierDetail, init: initTierDetail, headerMode: 'back', backTo: '/home', hub: true },
  '/hub/misi': { title: 'Misi & Aktivitas', render: renderMisi, init: initMisi, headerMode: 'back', backTo: '/home', hub: true },
  '/hub/gacha': { title: 'Gacha Challenge', render: renderGacha, init: initGacha, headerMode: 'back', backTo: '/home', hub: true },
  '/hub/simulator': { title: 'Simulator Poin', render: renderSimulator, init: initSimulator, headerMode: 'back', backTo: '/home', hub: true },
  '/ekosistem': { title: 'Ekosistem Keluarga & Bisnis', render: renderEkosistem, init: initEkosistem, headerMode: 'back', backTo: '/hub/tier', guarded: true },
};

const PLACEHOLDER_ROUTES = {
  '/activity': makePlaceholderView('activity', 'Aktivitas', 'Riwayat transaksi tidak tersedia pada mockup ini. Demo fitur utama ada di Tiering & Gamification Hub — buka lewat kartu saldo di Home.'),
  '/foryou': makePlaceholderView('star', 'For You', 'Rekomendasi personal tidak tersedia pada mockup ini. Demo fitur utama ada di Tiering & Gamification Hub — buka lewat kartu saldo di Home.'),
  '/myaccount': makePlaceholderView('userCircle', 'My Account', 'Pengaturan akun tidak tersedia pada mockup ini. Demo fitur utama ada di Tiering & Gamification Hub — buka lewat kartu saldo di Home.'),
};

Object.keys(PLACEHOLDER_ROUTES).forEach((path) => {
  const view = PLACEHOLDER_ROUTES[path];
  const titleMap = { '/activity': 'Aktivitas', '/foryou': 'For You', '/myaccount': 'My Account' };
  ROUTES[path] = { title: titleMap[path], render: view.render, init: view.init, headerMode: 'title' };
});

const HUB_TABS = [
  { path: '/hub/tier', label: 'Tier' },
  { path: '/hub/misi', label: 'Misi' },
  { path: '/hub/gacha', label: 'Gacha' },
  { path: '/hub/simulator', label: 'Simulator' },
];

const NAV_ITEMS = [
  { path: '/home', label: 'Home', icon: 'home' },
  { path: '/activity', label: 'Activity', icon: 'activity' },
  { path: '/foryou', label: 'For You', icon: 'star', dot: true },
  { path: '/myaccount', label: 'My Account', icon: 'userCircle' },
];

let currentRoute = '/home';

function ekosistemUnlocked() {
  return AppState.currentTier === 'Sapphire' || AppState.currentTier === 'Diamond';
}

function navigateTo(path) {
  window.location.hash = '#' + path;
}

function buildShell() {
  const root = document.getElementById('root');
  root.innerHTML = `
    <div class="desktop-backdrop">
      <div class="backdrop-brand">BCA Innovation Convention &middot; Product Mockup</div>
      <div class="phone-frame">
        <div class="phone-notch"></div>
        <div class="phone-screen" id="phoneScreen">
          <header id="appHeaderContainer"></header>
          <div class="app-content" id="appContent"></div>
          <nav class="bottom-nav" id="bottomNav">
            <button class="nav-item" data-path="/home">${icon('home')}<span>Home</span></button>
            <button class="nav-item" data-path="/activity">${icon('activity')}<span>Activity</span></button>
            <div class="nav-fab-wrap" id="navQris">
              <button class="nav-fab">${icon('qrcode')}</button>
              <span class="nav-fab-label">QRIS</span>
            </div>
            <button class="nav-item nav-item-dot-wrap" data-path="/foryou">
              <span style="position:relative;display:inline-flex;">${icon('star')}<span class="nav-dot"></span></span>
              <span>For You</span>
            </button>
            <button class="nav-item" data-path="/myaccount">${icon('userCircle')}<span>My Account</span></button>
          </nav>
          <div class="toast-host" id="toastHost"></div>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll('.nav-item[data-path]').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-path')));
  });
  document.getElementById('navQris').addEventListener('click', () => {
    showToast('QRIS belum tersedia pada mockup ini.');
  });
}

function renderHeaderContent(path) {
  const route = ROUTES[path];
  const host = document.getElementById('appHeaderContainer');
  const s = AppState;

  if (route.headerMode === 'home') {
    host.innerHTML = `
      <div class="home-header">
        <div class="home-header-row1">
          <span class="brand-logo">my<b>BCA</b></span>
          <div class="home-header-actions">
            <button id="btnHeaderSupport">${icon('headset')}</button>
            <button id="btnHeaderSettings">${icon('cog')}</button>
            <button id="btnHeaderLogout">${icon('logout')}</button>
          </div>
        </div>
        <div class="home-greeting">HALO, <b>${s.nasabah.nama.toUpperCase()}</b></div>
      </div>
    `;
    ['btnHeaderSupport', 'btnHeaderSettings', 'btnHeaderLogout'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => showToast('Fitur ini belum tersedia pada mockup ini.'));
    });
    return;
  }

  if (route.headerMode === 'back') {
    host.innerHTML = `
      <div class="app-header">
        <div style="display:flex;align-items:center;gap:10px;">
          <button class="back-btn" id="btnBack">${icon('chevronRight')}</button>
          <span class="page-title">${route.title}</span>
        </div>
        <span class="header-pill">${icon('ticket')}<span id="ticketPillValue">${s.gacha.tiket}</span></span>
      </div>
    `;
    document.getElementById('btnBack').addEventListener('click', () => navigateTo(route.backTo || '/home'));
    return;
  }

  // headerMode === 'title'
  host.innerHTML = `
    <div class="app-header">
      <span class="page-title">${route.title}</span>
      <span class="header-pill">${icon('ticket')}<span id="ticketPillValue">${s.gacha.tiket}</span></span>
    </div>
  `;
}

function renderHubTabsBar(activePath) {
  return `
    <div class="hub-tabs">
      ${HUB_TABS.map((t) => `<button class="hub-tab ${t.path === activePath ? 'active' : ''}" data-path="${t.path}">${t.label}</button>`).join('')}
    </div>
  `;
}

function initHubTabs() {
  document.querySelectorAll('.hub-tab').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-path')));
  });
}

function updateBottomNavActive(path) {
  const homeAreaActive = path === '/home' || path.indexOf('/hub') === 0 || path === '/ekosistem';
  document.querySelectorAll('.nav-item[data-path]').forEach((btn) => {
    const btnPath = btn.getAttribute('data-path');
    const isActive = btnPath === '/home' ? homeAreaActive : btnPath === path;
    btn.classList.toggle('active', isActive);
  });
}

function renderView(path) {
  const route = ROUTES[path];
  const content = document.getElementById('appContent');
  content.innerHTML = (route.hub ? renderHubTabsBar(path) : '') + route.render();
  route.init();
  if (route.hub) initHubTabs();
  renderHeaderContent(path);
  updateBottomNavActive(path);
  content.scrollTop = 0;
}

function rerenderCurrentView() {
  renderView(currentRoute);
}

function handleHashChange() {
  let path = window.location.hash.slice(1) || '/home';
  if (!ROUTES[path]) path = '/home';

  if (ROUTES[path].guarded && !ekosistemUnlocked()) {
    showToast('Fitur ini khusus tersedia untuk tier Sapphire & Diamond.');
    path = '/hub/tier';
    history.replaceState(null, '', '#/hub/tier');
  }

  currentRoute = path;
  renderView(path);
}

function showToast(message) {
  const host = document.getElementById('toastHost');
  if (!host) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  host.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  buildShell();
  handleHashChange();
  window.addEventListener('hashchange', handleHashChange);
});
