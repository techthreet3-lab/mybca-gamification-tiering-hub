/**
 * views/tier.js — Tab "Tier" pada Tiering Hub.
 * Berisi ringkasan progress (dipindah dari Home) + roadmap vertikal 5 tier.
 */

let tierExpandedMap = null; // lazy-init supaya default expand = tier aktif
let tierBreakdownOpen = false;

function renderTierDetail() {
  const s = AppState;
  if (!tierExpandedMap) {
    tierExpandedMap = {};
    TIER_ORDER.forEach((t) => (tierExpandedMap[t] = t === s.currentTier));
  }

  const meta = TIER_META[s.currentTier];
  const breakdown = calculateScoreBreakdown(s.currentTier, s.saldoEOD, s.activity);
  const actionText = generateActionSentence(s.currentTier, s.saldoEOD, breakdown.total);
  const progress = getTierProgress(s.currentTier, s.saldoEOD, breakdown.total);
  const isDiamond = s.currentTier === 'Diamond';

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

  const showEkosistemBanner = s.currentTier === 'Sapphire' || s.currentTier === 'Diamond';

  return `
    <div class="view">
      <div class="glass-card">
        <div class="flex-between">
          <div>
            <div class="balance-label">Saldo Rata-rata Harian (EOD)</div>
            <div class="balance-amount">${formatRupiah(s.saldoEOD)}</div>
          </div>
          <span class="tier-badge on-light" style="color:${meta.color}">${icon('crown')}${s.currentTier}</span>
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

        <div class="action-sentence ${actionClass}">${actionText}</div>

        <button class="detail-toggle ${tierBreakdownOpen ? 'open' : ''}" id="btnToggleBreakdown">
          ${icon('chevronDown')} Lihat rincian aktivitas
        </button>
        <div class="breakdown-panel ${tierBreakdownOpen ? 'open' : ''}" id="breakdownPanel">
          ${renderBreakdownRow('Saldo EOD', breakdown.eod, SCORE_MAX.eod)}
          ${renderBreakdownRow('Misi SOLDEX Dinamis', breakdown.misi, SCORE_MAX.misi)}
          ${renderBreakdownRow('Fresh Fund', breakdown.freshFund, SCORE_MAX.freshFund)}
          ${renderBreakdownRow('QRIS / Top-up', breakdown.qris, SCORE_MAX.qris)}
          ${renderBreakdownRow('Referral Nasabah Baru', breakdown.referral, SCORE_MAX.referral)}
        </div>
      </div>

      ${
        showEkosistemBanner
          ? `
      <div class="glass-card interactive gacha-banner" id="bannerEkosistem" style="border-color: rgba(74,95,217,0.3); background: linear-gradient(120deg, rgba(74,95,217,0.12), rgba(60,130,200,0.06));">
        <div class="gacha-banner-icon" style="color:#4A5FD9; background:rgba(74,95,217,0.14);">${icon('users')}</div>
        <div>
          <div class="gacha-banner-title">Ekosistem Keluarga &amp; Bisnis</div>
          <div class="gacha-banner-sub">Lihat benefit khusus untuk keluargamu</div>
        </div>
      </div>`
          : ''
      }

      <div class="section-label">Roadmap 5 Tier CASA</div>
      <div class="roadmap">
        ${TIER_ORDER.map((t) => renderRoadmapItem(t, s.currentTier)).join('')}
      </div>
    </div>
  `;
}

function renderBreakdownRow(label, value, max) {
  const pct = clamp((value / max) * 100, 0, 100);
  return `
    <div class="breakdown-row">
      <span>${label}</span>
      <div class="breakdown-bar"><div class="fill" style="width:${pct}%"></div></div>
      <b>${Math.round(value)}/${max}</b>
    </div>
  `;
}

function renderDiamondBar(saldo) {
  const d = getDiamondStatus(saldo, 12);
  const stateClass = d.state === 'safe' ? 'green' : d.state === 'warning' ? 'amber' : 'locked';
  return `
    <div class="segbar-wrap">
      <div class="segbar-track">
        <div class="segbar-seg ${stateClass}"><div class="fill" style="width:${d.persen}%"></div></div>
      </div>
      <div class="segbar-caption">
        <span>${d.label}</span>
        <span>${d.status}</span>
      </div>
    </div>
  `;
}

function renderRoadmapItem(tier, activeTier) {
  const meta = TIER_META[tier];
  const isActive = tier === activeTier;
  const expanded = !!(tierExpandedMap && tierExpandedMap[tier]);

  return `
    <div class="roadmap-item ${isActive ? 'active' : ''} ${expanded ? 'expanded' : ''}" data-tier="${tier}">
      <div class="roadmap-dot">
        ${icon('crown')}
      </div>
      <div class="glass-card tight roadmap-card tier-toggle" data-tier="${tier}">
        <div class="roadmap-head">
          <div>
            <div class="roadmap-tier-name">
              <span class="roadmap-tier-dotcolor" style="background:${meta.color}"></span>
              ${tier}
            </div>
            <div class="roadmap-syarat">${meta.syarat}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            ${isActive ? `<span class="roadmap-current-tag">TIER KAMU</span>` : ''}
            ${icon('chevronDown', 'roadmap-chevron')}
          </div>
        </div>
        <div class="roadmap-benefits">
          <div class="roadmap-benefits-inner">
            <div class="small muted" style="margin-bottom:8px;">${meta.tagline}</div>
            ${meta.benefits.map((b) => `<div class="benefit-row">${icon('check')}<span>${b}</span></div>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function initTierDetail() {
  const toggleBtn = document.getElementById('btnToggleBreakdown');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      tierBreakdownOpen = !tierBreakdownOpen;
      toggleBtn.classList.toggle('open', tierBreakdownOpen);
      document.getElementById('breakdownPanel').classList.toggle('open', tierBreakdownOpen);
    });
  }

  const bannerEko = document.getElementById('bannerEkosistem');
  if (bannerEko) bannerEko.addEventListener('click', () => navigateTo('/ekosistem'));

  document.querySelectorAll('.tier-toggle').forEach((el) => {
    el.addEventListener('click', () => {
      const tier = el.getAttribute('data-tier');
      tierExpandedMap[tier] = !tierExpandedMap[tier];
      el.closest('.roadmap-item').classList.toggle('expanded', tierExpandedMap[tier]);
    });
  });
}
