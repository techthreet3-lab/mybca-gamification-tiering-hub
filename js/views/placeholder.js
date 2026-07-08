/**
 * views/placeholder.js — Halaman generik untuk item bottom-nav myBCA asli
 * yang di luar cakupan demo (Activity, For You, My Account). Dibuat agar
 * navigasi tetap terasa lengkap/nyata tanpa mengklaim fitur yang tidak ada.
 */

function makePlaceholderView(iconName, title, desc) {
  return {
    render: () => `
      <div class="view">
        <div class="glass-card placeholder-card">
          <div class="placeholder-icon">${icon(iconName)}</div>
          <div class="placeholder-title">${title}</div>
          <div class="placeholder-desc">${desc}</div>
        </div>
      </div>
    `,
    init: () => {},
  };
}
