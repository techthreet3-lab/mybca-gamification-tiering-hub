/**
 * views/simulator.js — Simulator Poin (mode internal/demo)
 * Kalkulator interaktif untuk presentasi ke juri. Slider di sini
 * langsung memutasi AppState (sumber kebenaran yang sama dipakai oleh
 * Home/Tier/Misi/Ekosistem), supaya perubahan terasa "live" saat demo.
 */

function simEodRange(tier) {
  const lower = TIER_LOWER_BOUND[tier];
  const next = getNextTier(tier);
  const max = next ? Math.round(TIER_LOWER_BOUND[next] * 1.3) : lower * 2;
  return { min: lower, max, step: 500000 };
}

function renderSimulator() {
  const s = AppState;
  const mode = s.simulatorMode;
  const misiDoneCount = s.activity.misiSoldex.filter((m) => m.done).length;
  const eodRange = simEodRange(s.currentTier);
  const breakdown = calculateScoreBreakdown(s.currentTier, s.saldoEOD, s.activity);

  return `
    <div class="view">
      <div class="mode-toggle">
        <button class="mode-btn ${mode === 'nasabah' ? 'active' : ''}" data-mode="nasabah">Mode Nasabah</button>
        <button class="mode-btn ${mode === 'internal' ? 'active' : ''}" data-mode="internal">Mode Internal/Staff</button>
      </div>

      <div class="glass-card tight">
        <div class="sim-field" style="margin-bottom:0;">
          <div class="sim-field-head">
            <span class="sim-field-label">Tier Saat Ini (simulasi)</span>
          </div>
          <select id="simTierSelect">
            ${TIER_ORDER.map((t) => `<option value="${t}" ${t === s.currentTier ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="section-label">Sumber Poin SOLDEX</div>
      <div class="glass-card">
        <div class="sim-field">
          <div class="sim-field-head">
            <span class="sim-field-label">Saldo EOD</span>
            <span class="sim-field-value" id="valEOD">${formatRupiah(s.saldoEOD)}</span>
          </div>
          <input type="range" id="sliderEOD" min="${eodRange.min}" max="${eodRange.max}" step="${eodRange.step}" value="${s.saldoEOD}" />
        </div>

        <div class="sim-field">
          <div class="sim-field-head">
            <span class="sim-field-label">Misi SOLDEX Dinamis Selesai</span>
            <span class="sim-field-value" id="valMisi">${misiDoneCount}/4 misi</span>
          </div>
          <input type="range" id="sliderMisi" min="0" max="4" step="1" value="${misiDoneCount}" />
        </div>

        <div class="sim-field">
          <div class="sim-field-head">
            <span class="sim-field-label">Fresh Fund (dana baru luar BCA)</span>
            <span class="sim-field-value" id="valFreshFund">${s.activity.freshFundPercent}%</span>
          </div>
          <input type="range" id="sliderFreshFund" min="0" max="100" step="5" value="${s.activity.freshFundPercent}" />
        </div>

        <div class="sim-field">
          <div class="sim-field-head">
            <span class="sim-field-label">Transaksi QRIS / Top-up</span>
            <span class="sim-field-value" id="valQris">${s.activity.qrisPercent}%</span>
          </div>
          <input type="range" id="sliderQris" min="0" max="100" step="5" value="${s.activity.qrisPercent}" />
        </div>

        <div class="sim-field" style="margin-bottom:0;">
          <div class="sim-field-head">
            <span class="sim-field-label">Jumlah Referral Nasabah Baru</span>
            <span class="sim-field-value" id="valReferral">${s.activity.referralCount} referral</span>
          </div>
          <input type="range" id="sliderReferral" min="0" max="${REFERRAL_REQUIRED[s.currentTier] + 2}" step="1" value="${s.activity.referralCount}" />
          <div class="small muted" style="margin-top:6px;">Butuh ${REFERRAL_REQUIRED[s.currentTier]} referral untuk skor referral penuh di tier ${s.currentTier}.</div>
        </div>
      </div>

      <div class="section-label">Hasil Simulasi</div>
      <div id="simResults">${renderSimResults(s, breakdown)}</div>

      <button class="reset-link" id="btnResetSim">${icon('refresh')} Reset semua data demo ke kondisi awal</button>
    </div>
  `;
}

function renderSimResults(s, breakdown) {
  const mode = s.simulatorMode;
  const discount = getDiscountStatus(breakdown.total);
  const progress = getTierProgress(s.currentTier, s.saldoEOD, breakdown.total);
  const isDiamond = s.currentTier === 'Diamond';

  if (mode === 'nasabah') {
    const seg1 = clamp((breakdown.total / 70) * 100, 0, 100);
    const seg2 = clamp(((breakdown.total - 70) / 20) * 100, 0, 100);
    const seg3 = clamp(((breakdown.total - 90) / 30) * 100, 0, 100);
    const actionText = generateActionSentence(s.currentTier, s.saldoEOD, breakdown.total);
    return `
      <div class="glass-card">
        ${
          !isDiamond
            ? `
        <div class="segbar-wrap" style="margin-top:0;">
          <div class="segbar-track">
            <div class="segbar-seg locked"><div class="fill" style="width:${seg1}%"></div></div>
            <div class="segbar-seg amber"><div class="fill" style="width:${seg2}%"></div></div>
            <div class="segbar-seg green"><div class="fill" style="width:${seg3}%"></div></div>
          </div>
          <div class="segbar-caption">
            <span>Menuju ${progress ? progress.nextTier : '-'}</span>
            <span>${discount.label}</span>
          </div>
        </div>`
            : ''
        }
        <div class="action-sentence" style="margin-top:${isDiamond ? '0' : '14px'};">${actionText}</div>
        <div class="small muted text-center" style="margin-top:12px;">Mode Nasabah menyembunyikan skor mentah, sesuai prinsip UX tampilan asli nasabah.</div>
      </div>
    `;
  }

  // Mode internal/staff — transparan penuh
  const statusBadgeClass = discount.state;
  let hasilAkhir;
  if (isDiamond) {
    const d = getDiamondStatus(s.saldoEOD, 12);
    hasilAkhir = `Status Diamond: <b>${d.status}</b>`;
  } else if (progress) {
    hasilAkhir = progress.canUpgrade
      ? `<b style="color:var(--success)">BOLEH NAIK ke ${progress.nextTier}</b>`
      : !progress.gateOpen
      ? `<b style="color:var(--danger)">TERTAHAN — Gate aktivitas belum terbuka (skor &lt; 70)</b>`
      : `<b style="color:var(--danger)">TERTAHAN — Saldo belum mencapai ambang setelah diskon</b>`;
  }

  return `
    <div class="glass-card tight sim-total-card">
      <div class="sim-total-score">${Math.round(breakdown.total)}</div>
      <div class="sim-total-max">dari maksimum 120 poin SOLDEX</div>
      <span class="sim-status-badge ${statusBadgeClass}">${discount.label} (${discount.percent}%)</span>
    </div>

    <div class="glass-card">
      <table class="sim-breakdown-table">
        <tr><td>Saldo EOD</td><td>${breakdown.eod.toFixed(1)} / ${SCORE_MAX.eod}</td></tr>
        <tr><td>Misi SOLDEX Dinamis</td><td>${breakdown.misi} / ${SCORE_MAX.misi}</td></tr>
        <tr><td>Fresh Fund</td><td>${breakdown.freshFund.toFixed(1)} / ${SCORE_MAX.freshFund}</td></tr>
        <tr><td>QRIS / Top-up</td><td>${breakdown.qris.toFixed(1)} / ${SCORE_MAX.qris}</td></tr>
        <tr><td>Referral Nasabah Baru</td><td>${breakdown.referral.toFixed(1)} / ${SCORE_MAX.referral}</td></tr>
        <tr><td><b>Total Skor</b></td><td>${breakdown.total.toFixed(1)} / 120</td></tr>
      </table>
    </div>

    ${
      !isDiamond && progress
        ? `
    <div class="glass-card tight">
      <div class="breakdown-row"><span>Ambang dana asli (${progress.nextTier})</span><b>${formatRupiah(progress.originalThreshold)}</b></div>
      <div class="breakdown-row"><span>Diskon ambang berlaku</span><b>${progress.discountPercent}%</b></div>
      <div class="breakdown-row"><span>Ambang dana setelah diskon</span><b>${formatRupiah(progress.requiredSaldo)}</b></div>
      <div class="breakdown-row"><span>Gate aktivitas (khusus Silver/Gold&rarr;)</span><b>${progress.hasHardGate ? (progress.gateOpen ? 'Terbuka' : 'Tertutup') : 'Tidak berlaku'}</b></div>
      <div class="breakdown-row"><span>Saldo mencukupi?</span><b>${progress.saldoSufficient ? 'Ya' : 'Belum'}</b></div>
      <div class="cap-meter-row" style="margin-top:4px;"><span>Hasil Akhir</span><span>${hasilAkhir}</span></div>
    </div>`
        : isDiamond
        ? `<div class="glass-card tight"><div class="cap-meter-row"><span>Hasil Akhir</span><span>${hasilAkhir}</span></div></div>`
        : ''
    }
  `;
}

function refreshSimResults() {
  const s = AppState;
  const breakdown = calculateScoreBreakdown(s.currentTier, s.saldoEOD, s.activity);
  const host = document.getElementById('simResults');
  if (host) host.innerHTML = renderSimResults(s, breakdown);
}

function initSimulator() {
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      AppState.simulatorMode = btn.getAttribute('data-mode');
      saveState();
      rerenderCurrentView();
    });
  });

  const tierSelect = document.getElementById('simTierSelect');
  if (tierSelect) {
    tierSelect.addEventListener('change', () => {
      const newTier = tierSelect.value;
      AppState.currentTier = newTier;
      const range = simEodRange(newTier);
      AppState.saldoEOD = Math.round((range.min + range.max) / 2 / 500000) * 500000;
      AppState.activity.referralCount = 0; // reset referral sesuai syarat tier baru (6.3.1)
      saveState();
      rerenderCurrentView();
    });
  }

  const sliderEOD = document.getElementById('sliderEOD');
  if (sliderEOD) {
    sliderEOD.addEventListener('input', () => {
      AppState.saldoEOD = parseInt(sliderEOD.value, 10);
      document.getElementById('valEOD').textContent = formatRupiah(AppState.saldoEOD);
      saveState();
      refreshSimResults();
    });
  }

  const sliderMisi = document.getElementById('sliderMisi');
  if (sliderMisi) {
    sliderMisi.addEventListener('input', () => {
      const n = parseInt(sliderMisi.value, 10);
      AppState.activity.misiSoldex.forEach((m, i) => (m.done = i < n));
      document.getElementById('valMisi').textContent = `${n}/4 misi`;
      saveState();
      refreshSimResults();
    });
  }

  const sliderFreshFund = document.getElementById('sliderFreshFund');
  if (sliderFreshFund) {
    sliderFreshFund.addEventListener('input', () => {
      AppState.activity.freshFundPercent = parseInt(sliderFreshFund.value, 10);
      document.getElementById('valFreshFund').textContent = `${AppState.activity.freshFundPercent}%`;
      saveState();
      refreshSimResults();
    });
  }

  const sliderQris = document.getElementById('sliderQris');
  if (sliderQris) {
    sliderQris.addEventListener('input', () => {
      AppState.activity.qrisPercent = parseInt(sliderQris.value, 10);
      document.getElementById('valQris').textContent = `${AppState.activity.qrisPercent}%`;
      saveState();
      refreshSimResults();
    });
  }

  const sliderReferral = document.getElementById('sliderReferral');
  if (sliderReferral) {
    sliderReferral.addEventListener('input', () => {
      AppState.activity.referralCount = parseInt(sliderReferral.value, 10);
      document.getElementById('valReferral').textContent = `${AppState.activity.referralCount} referral`;
      saveState();
      refreshSimResults();
    });
  }

  const btnReset = document.getElementById('btnResetSim');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      resetState();
      tierBreakdownOpen = false;
      tierExpandedMap = null;
      gachaRotation = 0;
      balanceHidden = false;
      showToast('Data demo direset ke kondisi awal.');
      rerenderCurrentView();
    });
  }
}
