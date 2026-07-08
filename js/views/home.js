/**
 * views/home.js — Halaman Home (meniru tampilan Home myBCA asli)
 * Detail tiering (progress, roadmap, misi, gacha, simulator) dipindah ke
 * Tiering Hub — diakses lewat badge tier / link pada kartu saldo di sini.
 */

let balanceHidden = false;

const MENU_ITEMS = [
  { icon: 'send', label: 'Transfer' },
  { icon: 'creditCard', label: 'Payment & Top Up', badge: 'NEW' },
  { icon: 'trendingUp', label: 'Investment' },
  { icon: 'shoppingBag', label: 'Lifestyle', badge: 'NEW' },
  { icon: 'wallet', label: 'Flazz' },
  { icon: 'smartphone', label: 'Cardless' },
  { icon: 'building', label: 'Bank Products' },
  { icon: 'shield', label: 'Protection' },
  { icon: 'fileText', label: 'e-Statement' },
  { icon: 'grid', label: 'Lainnya' },
];

function renderHome() {
  const s = AppState;
  const meta = TIER_META[s.currentTier];
  const isDiamond = s.currentTier === 'Diamond';
  const breakdown = calculateScoreBreakdown(s.currentTier, s.saldoEOD, s.activity);
  const actionText = generateActionSentence(s.currentTier, s.saldoEOD, breakdown.total);
  const progress = getTierProgress(s.currentTier, s.saldoEOD, breakdown.total);

  let actionClass = '';
  if (progress && progress.canUpgrade) actionClass = 'congrats';
  if (isDiamond) {
    const dStatus = getDiamondStatus(s.saldoEOD, 12);
    if (dStatus.state === 'critical') actionClass = 'warning';
    if (dStatus.state === 'safe') actionClass = 'congrats';
  }

  const seg1 = clamp((breakdown.total / 70) * 100, 0, 100);
  const seg2 = clamp(((breakdown.total - 70) / 20) * 100, 0, 100);
  const seg3 = clamp(((breakdown.total - 90) / 30) * 100, 0, 100);

  return `
    <div class="view">
      <div class="glass-card status-card">
        <div class="status-card-top" style="background: linear-gradient(120deg, ${meta.gradientFrom} 0%, ${meta.gradientTo} 100%);">
          <button class="tier-badge tier-badge-btn" id="btnTierBadge">
            ${icon('crown')}${s.currentTier}${icon('chevronRight', 'chev')}
          </button>
          <div class="account-number-row">
            <span>No. Rek. ${s.nasabah.rekening}</span>
            <button id="btnCopyRekening" title="Salin nomor rekening">${icon('copy')}</button>
          </div>
        </div>

        <div class="status-card-bottom">
          <div class="balance-row-flex">
            <div class="balance-block">
              <div class="balance-label">Saldo Aktif</div>
              <div class="balance-amount">${balanceHidden ? '•• •••• •••' : formatRupiah(s.saldoEOD)}</div>
            </div>
            <button class="balance-eye-btn" id="btnToggleBalance">${icon(balanceHidden ? 'eyeOff' : 'eye')}</button>
          </div>

          ${
            !isDiamond
              ? `
          <div class="segbar-wrap">
            <div class="segbar-track">
              <div class="segbar-seg locked"><div class="fill" style="width:${seg1}%"></div></div>
              <div class="segbar-seg amber"><div class="fill" style="width:${seg2}%"></div></div>
              <div class="segbar-seg green"><div class="fill" style="width:${seg3}%"></div></div>
            </div>
            <div class="segbar-caption">
              <span>Menuju ${progress ? progress.nextTier : '-'}</span>
              <span>${getDiscountStatus(breakdown.total).label}</span>
            </div>
          </div>`
              : renderDiamondBar(s.saldoEOD)
          }
          <div class="action-sentence compact ${actionClass}">${actionText}</div>

          <div class="balance-divider"></div>
          <button class="account-link-row" id="btnLihatTiering">
            <span>Lihat Tier, Misi &amp; Gacha</span>
            ${icon('chevronRight')}
          </button>
        </div>
      </div>

      <div class="gacha-promo-banner" id="bannerGachaPromo">
        <div class="gacha-promo-orb" style="width:52px;height:52px;top:-14px;left:-10px;">${icon('sparkles')}</div>
        <div class="gacha-promo-orb" style="width:34px;height:34px;bottom:-8px;right:18px;">${icon('gift')}</div>
        <div class="gacha-promo-orb" style="width:22px;height:22px;top:14px;right:38px;">${icon('trophy')}</div>
        <div class="gacha-promo-title">THE NEW GACHA BERHADIAH</div>
        <div class="gacha-promo-sub">${s.gacha.tiket} tiket tersisa untukmu</div>
        <div class="gacha-promo-cta">${icon('sparkles')} Play &amp; Win Prizes ${icon('chevronRight')}</div>
      </div>

      <div class="main-menu-head">
        <h3>Main Menu</h3>
        <span class="main-menu-edit">${icon('sliders')} Edit</span>
      </div>
      <div class="menu-grid">
        ${MENU_ITEMS.map((m, i) => renderMenuItem(m, i)).join('')}
      </div>

      <div class="nfc-pay-bar" id="nfcPayBar">
        <div class="nfc-pay-left">${icon('smartphone')} NFC Pay</div>
        <div class="nfc-pay-right">${icon('qrcode')} QRIS Tap ${icon('chevronRight')}</div>
      </div>
    </div>
  `;
}

function renderMenuItem(item, index) {
  return `
    <button class="menu-item menu-toggle" data-index="${index}">
      <div class="menu-icon-badge">
        ${icon(item.icon)}
        ${item.badge ? `<span class="menu-new-badge">${item.badge}</span>` : ''}
      </div>
      <span class="menu-item-label">${item.label}</span>
    </button>
  `;
}

function initHome() {
  const btnTierBadge = document.getElementById('btnTierBadge');
  if (btnTierBadge) btnTierBadge.addEventListener('click', () => navigateTo('/hub/tier'));

  const btnLihatTiering = document.getElementById('btnLihatTiering');
  if (btnLihatTiering) btnLihatTiering.addEventListener('click', () => navigateTo('/hub/tier'));

  const btnToggleBalance = document.getElementById('btnToggleBalance');
  if (btnToggleBalance) {
    btnToggleBalance.addEventListener('click', () => {
      balanceHidden = !balanceHidden;
      rerenderCurrentView();
    });
  }

  const btnCopyRekening = document.getElementById('btnCopyRekening');
  if (btnCopyRekening) {
    btnCopyRekening.addEventListener('click', () => {
      try {
        navigator.clipboard.writeText(AppState.nasabah.rekening);
      } catch (e) {}
      showToast('Nomor rekening disalin.');
    });
  }

  const bannerGachaPromo = document.getElementById('bannerGachaPromo');
  if (bannerGachaPromo) bannerGachaPromo.addEventListener('click', () => navigateTo('/hub/gacha'));

  const nfcPayBar = document.getElementById('nfcPayBar');
  if (nfcPayBar) nfcPayBar.addEventListener('click', () => showToast('QRIS Tap belum tersedia pada mockup ini.'));

  document.querySelectorAll('.menu-toggle').forEach((el) => {
    el.addEventListener('click', () => {
      const item = MENU_ITEMS[parseInt(el.getAttribute('data-index'), 10)];
      showToast(`${item.label} belum tersedia pada mockup ini.`);
    });
  });
}
