/**
 * views/ekosistem.js — Ekosistem Keluarga & Bisnis
 * Hanya ditampilkan untuk tier Sapphire/Diamond (di-guard oleh router).
 */

function renderEkosistem() {
  const s = AppState;
  const isDiamond = s.currentTier === 'Diamond';
  const eko = s.ekosistem;
  const score = isDiamond ? calculateDiamondEkosistemScore(eko) : calculateSapphireEkosistemScore(eko);

  return `
    <div class="view">
      <div class="glass-card tight" style="background: linear-gradient(120deg, rgba(74,95,217,0.12), rgba(10,102,176,0.06)); border-color: rgba(74,95,217,0.3);">
        <div class="small" style="color:var(--text-secondary);line-height:1.5;">
          Sebagai nasabah <b style="color:#4A5FD9">${s.currentTier}</b>, kamu membuka akses ekosistem benefit untuk anggota Kartu Keluarga${isDiamond ? ' dan bisnismu' : ''}. Achievement di halaman ini bersifat <b>permanen</b> — tidak reset saat tier berubah.
        </div>
        <div class="eko-verified-badge">${icon('shield')} Terverifikasi RM &middot; review berikutnya Jan 2027</div>
      </div>

      <div class="section-label">Anggota Kartu Keluarga</div>
      <div class="glass-card tight">
        ${eko.anggotaKK.map((a, i) => renderPersonRow(a.nama, a.hubungan, a.jadiNasabah, 'anggota', i)).join('')}
        <div class="cap-meter-row">
          <span>Maks. 3 orang &middot; 10 poin/orang</span>
          <span style="color:var(--gold);font-weight:700;">${score.poinAnggota}/30 poin</span>
        </div>
      </div>

      <div class="section-label">Produk Wealth Keluarga</div>
      <div class="glass-card tight">
        ${eko.wealthProduk.map((w, i) => renderPersonRow(w.nama, 'Produk wealth', w.aktif, 'wealth', i)).join('')}
        <div class="cap-meter-row">
          <span>Maks. 2 produk &middot; 8 poin/produk</span>
          <span style="color:var(--gold);font-weight:700;">${score.poinWealth}/16 poin</span>
        </div>
      </div>

      <div class="section-label">Proteksi BCA Life</div>
      <div class="glass-card tight">
        ${eko.bcaLifePolis.map((p, i) => renderPersonRow(p.nama, 'Polis BCA Life', p.aktif, 'polis', i)).join('')}
        <div class="cap-meter-row">
          <span>Maks. 2 polis &middot; 8 poin/polis</span>
          <span style="color:var(--gold);font-weight:700;">${score.poinPolis}/16 poin</span>
        </div>
      </div>

      ${isDiamond ? renderDiamondBusinessSection(eko, score) : ''}

      <div class="glass-card tight text-center" style="background:rgba(255,213,74,0.08);border-color:rgba(255,213,74,0.3);">
        <div class="small muted">Total Achievement Ekosistem</div>
        <div style="font-size:24px;font-weight:800;color:var(--gold);margin-top:2px;">${score.total} / ${score.totalMaks} poin</div>
      </div>
    </div>
  `;
}

function renderPersonRow(nama, sub, active, group, index) {
  const initials = nama
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return `
    <div class="eko-person-row">
      <div class="eko-avatar">${initials}</div>
      <div>
        <div class="eko-person-name">${nama}</div>
        <div class="eko-person-sub">${sub}</div>
      </div>
      <div class="status-chip ${active ? 'on' : 'off'} eko-toggle" data-group="${group}" data-index="${index}">
        ${active ? 'Aktif' : 'Belum'}
      </div>
    </div>
  `;
}

function renderDiamondBusinessSection(eko, score) {
  return `
    <div class="section-label">Payroll &amp; Rekening Usaha</div>
    <div class="glass-card tight">
      <div class="eko-person-row">
        <div class="eko-avatar" style="background:rgba(255,213,74,0.18);color:var(--gold);">${icon('briefcase')}</div>
        <div>
          <div class="eko-person-name">Payroll Karyawan via BCA</div>
          <div class="eko-person-sub">${eko.jumlahKaryawanPayroll} karyawan terdaftar (min. 5)</div>
        </div>
        <div class="status-chip ${eko.payrollKaryawan ? 'on' : 'off'}" id="togglePayroll">
          ${eko.payrollKaryawan ? 'Aktif' : 'Belum'}
        </div>
      </div>
      <div class="eko-person-row">
        <div class="eko-avatar" style="background:rgba(255,213,74,0.18);color:var(--gold);">${icon('wallet')}</div>
        <div>
          <div class="eko-person-name">Rekening Usaha Linked</div>
          <div class="eko-person-sub">Terverifikasi Relationship Manager</div>
        </div>
        <div class="status-chip ${eko.rekeningUsahaLinked ? 'on' : 'off'}" id="toggleRekeningUsaha">
          ${eko.rekeningUsahaLinked ? 'Aktif' : 'Belum'}
        </div>
      </div>
      <div class="cap-meter-row">
        <span>Payroll 20 poin flat + Rekening usaha 15 poin flat</span>
        <span style="color:var(--gold);font-weight:700;">${score.poinPayroll + score.poinRekeningUsaha}/35 poin</span>
      </div>
    </div>
  `;
}

function initEkosistem() {
  document.querySelectorAll('.eko-toggle').forEach((el) => {
    el.addEventListener('click', () => {
      const group = el.getAttribute('data-group');
      const idx = parseInt(el.getAttribute('data-index'), 10);
      const eko = AppState.ekosistem;
      if (group === 'anggota') eko.anggotaKK[idx].jadiNasabah = !eko.anggotaKK[idx].jadiNasabah;
      if (group === 'wealth') eko.wealthProduk[idx].aktif = !eko.wealthProduk[idx].aktif;
      if (group === 'polis') eko.bcaLifePolis[idx].aktif = !eko.bcaLifePolis[idx].aktif;
      saveState();
      rerenderCurrentView();
    });
  });

  const togglePayroll = document.getElementById('togglePayroll');
  if (togglePayroll) {
    togglePayroll.addEventListener('click', () => {
      const eko = AppState.ekosistem;
      eko.payrollKaryawan = !eko.payrollKaryawan;
      eko.jumlahKaryawanPayroll = eko.payrollKaryawan ? 5 : 0;
      saveState();
      rerenderCurrentView();
    });
  }

  const toggleRU = document.getElementById('toggleRekeningUsaha');
  if (toggleRU) {
    toggleRU.addEventListener('click', () => {
      AppState.ekosistem.rekeningUsahaLinked = !AppState.ekosistem.rekeningUsahaLinked;
      saveState();
      rerenderCurrentView();
    });
  }
}
