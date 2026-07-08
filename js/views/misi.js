/**
 * views/misi.js — Misi & Aktivitas Page
 * Berisi Misi SOLDEX Dinamis (reset tiap siklus) & Misi Ekosistem
 * (struktural, permanen, khusus Sapphire/Diamond).
 */

function renderMisi() {
  const s = AppState;
  const misiPoin = calculateMisiSoldexPoints(s.activity.misiSoldex);
  const isEkosistemTier = s.currentTier === 'Sapphire' || s.currentTier === 'Diamond';

  return `
    <div class="view">
      <div class="section-label">Misi SOLDEX Dinamis</div>
      <div class="glass-card tight">
        <div class="flex-between" style="margin-bottom:6px;">
          <span class="small muted">Reset otomatis tiap siklus/bulan</span>
          <span class="small" style="color:var(--blue);font-weight:700;">${misiPoin}/${SCORE_MAX.misi} poin</span>
        </div>
        ${s.activity.misiSoldex.map((m, i) => renderMisiItem(m, i)).join('')}
      </div>

      ${
        !isEkosistemTier
          ? `
      <div class="section-label">Misi Ekosistem Keluarga &amp; Bisnis</div>
      <div class="glass-card ekosistem-lock-card">
        <div class="ekosistem-lock-icon">${icon('lock')}</div>
        <div style="font-weight:700;font-size:14px;margin-bottom:4px;">Khusus Tier Sapphire &amp; Diamond</div>
        <div class="small muted">Naikkan tier kamu untuk membuka misi ekosistem keluarga &amp; bisnis — achievement permanen yang tidak pernah reset.</div>
      </div>`
          : renderMisiEkosistemSummary(s)
      }
    </div>
  `;
}

function renderMisiItem(misi, index) {
  return `
    <div class="misi-item ${misi.done ? 'done' : ''} misi-toggle" data-index="${index}">
      <div class="misi-check">${icon('check')}</div>
      <div>
        <div class="misi-label">${misi.label}</div>
        <div class="misi-poin">+${misi.poin} poin</div>
      </div>
    </div>
  `;
}

function renderMisiEkosistemSummary(s) {
  const isDiamond = s.currentTier === 'Diamond';
  const score = isDiamond ? calculateDiamondEkosistemScore(s.ekosistem) : calculateSapphireEkosistemScore(s.ekosistem);

  return `
    <div class="section-label">Misi Ekosistem Keluarga &amp; Bisnis</div>
    <div class="glass-card">
      <div class="small muted" style="margin-bottom:10px;">Achievement struktural — tidak pernah reset, hanya diverifikasi ulang tahunan oleh Relationship Manager.</div>

      <div class="breakdown-row"><span>Anggota Kartu Keluarga aktif nasabah</span><b>${score.anggotaAktif}/3 &middot; ${score.poinAnggota} poin</b></div>
      <div class="breakdown-row"><span>Produk wealth atas nama keluarga</span><b>${score.wealthAktif}/2 &middot; ${score.poinWealth} poin</b></div>
      <div class="breakdown-row"><span>Polis BCA Life keluarga</span><b>${score.polisAktif}/2 &middot; ${score.poinPolis} poin</b></div>
      ${
        isDiamond
          ? `
      <div class="breakdown-row"><span>Payroll karyawan (min. 5 orang)</span><b>${score.poinPayroll} poin</b></div>
      <div class="breakdown-row"><span>Rekening usaha linked</span><b>${score.poinRekeningUsaha} poin</b></div>`
          : ''
      }

      <div class="cap-meter-row">
        <span>Total achievement ekosistem</span>
        <span style="color:var(--gold);font-weight:700;">${score.total}/${score.totalMaks} poin</span>
      </div>

      <button class="btn btn-ghost btn-block" id="btnKelolaEkosistem" style="margin-top:14px;">
        ${icon('users')} Kelola Ekosistem Keluarga &amp; Bisnis
      </button>
    </div>
  `;
}

function initMisi() {
  document.querySelectorAll('.misi-toggle').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = parseInt(el.getAttribute('data-index'), 10);
      AppState.activity.misiSoldex[idx].done = !AppState.activity.misiSoldex[idx].done;
      saveState();
      rerenderCurrentView();
    });
  });
  const btnKelola = document.getElementById('btnKelolaEkosistem');
  if (btnKelola) btnKelola.addEventListener('click', () => navigateTo('/ekosistem'));
}
