/**
 * views/gacha.js — Gacha Draw Screen
 */

let gachaRotation = 0;
let gachaSpinning = false;

function wedgeClipPath(index, total) {
  const angleStep = 360 / total;
  const steps = 4;
  const points = ['50% 50%'];
  for (let i = 0; i <= steps; i++) {
    const a = ((angleStep * i) / steps) * (Math.PI / 180);
    const x = 50 + 50 * Math.sin(a);
    const y = 50 - 50 * Math.cos(a);
    points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  return `polygon(${points.join(',')})`;
}

function renderGacha() {
  const s = AppState;
  const total = GACHA_PRIZES.length;
  const angleStep = 360 / total;

  const segmentsHtml = GACHA_PRIZES.map((p, i) => {
    const bg = RARITY_COLOR[p.rarity];
    const shade = i % 2 === 0 ? 1 : 0.72;
    return `<div class="wheel-seg" style="clip-path:${wedgeClipPath(i, total)}; transform: rotate(${i * angleStep}deg); background:${bg}; opacity:${shade};"></div>`;
  }).join('');

  return `
    <div class="view">
      <div class="glass-card tight text-center">
        <div class="small muted">Gacha Challenge</div>
        <div style="font-weight:700;font-size:15px;margin-top:2px;">Tarik undian, menangkan hadiah eksklusif!</div>
      </div>

      <div class="glass-card">
        <div class="wheel-stage">
          <div class="wheel-pointer"></div>
          <div class="wheel-outer">
            <div class="wheel" id="gachaWheel" style="transform: rotate(${gachaRotation}deg);">
              ${segmentsHtml}
              <div class="wheel-center">${icon('gift')}</div>
            </div>
          </div>
          <div class="ticket-row">${icon('ticket')} ${s.gacha.tiket} Tiket Tersisa</div>
          <button class="btn btn-gold btn-block" id="btnTarikGacha" style="margin-top:16px;" ${s.gacha.tiket <= 0 ? 'disabled' : ''}>
            ${icon('sparkles')} Tarik Undian
          </button>
        </div>
      </div>

      <div class="section-label">Hadiah Top-Tier</div>
      <div class="glass-card tight">
        <div class="rarity-grid">
          ${renderRarityCard('Legendary')}
          ${renderRarityCard('Rare')}
          ${renderRarityCard('Common')}
        </div>
      </div>

      <div class="section-label">Riwayat Undian</div>
      <div class="glass-card tight">
        ${
          s.gacha.history.length === 0
            ? `<div class="empty-hint">Belum ada riwayat undian.</div>`
            : s.gacha.history
                .slice(0, 6)
                .map(
                  (h) => `
          <div class="history-row">
            <div>
              <div>${h.hadiah}</div>
              <div class="history-date">${h.tanggal}</div>
            </div>
            <span class="tier-badge" style="color:${RARITY_COLOR[h.rarity]};font-size:11px;padding:3px 9px;">${h.rarity}</span>
          </div>`
                )
                .join('')
        }
      </div>

      <div id="gachaModalHost"></div>
    </div>
  `;
}

function renderRarityCard(rarity) {
  const examples = {
    Legendary: 'iPhone 15 Pro, Emas 10gr, Staycation',
    Rare: 'Voucher 500rb, Cashback 100rb',
    Common: '+100 Poin, Cashback 10rb',
  };
  return `
    <div class="rarity-card">
      <div class="rarity-icon" style="color:${RARITY_COLOR[rarity]}">${icon(rarity === 'Legendary' ? 'sparkles' : rarity === 'Rare' ? 'gift' : 'check')}</div>
      <div class="rarity-name" style="color:${RARITY_COLOR[rarity]}">${rarity}</div>
      <div class="rarity-example">${examples[rarity]}</div>
    </div>
  `;
}

function initGacha() {
  const btn = document.getElementById('btnTarikGacha');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (gachaSpinning || AppState.gacha.tiket <= 0) return;
    gachaSpinning = true;
    btn.disabled = true;

    const { prize, index } = pickGachaPrize();
    const degrees = computeSpinDegrees(index, GACHA_PRIZES.length, 6);
    gachaRotation += degrees;

    const wheel = document.getElementById('gachaWheel');
    wheel.style.transform = `rotate(${gachaRotation}deg)`;

    setTimeout(() => {
      AppState.gacha.tiket -= 1;
      AppState.gacha.history.unshift({
        tanggal: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        hadiah: prize.label,
        rarity: prize.rarity,
      });
      saveState();
      gachaSpinning = false;
      showGachaResultModal(prize);
    }, 4300);
  });
}

function showGachaResultModal(prize) {
  const host = document.getElementById('gachaModalHost');
  if (!host) return;
  host.innerHTML = `
    <div class="modal-overlay" id="gachaModalOverlay">
      <div class="glass-card modal-card">
        <div class="modal-rarity-icon" style="background:${RARITY_COLOR[prize.rarity]}22;color:${RARITY_COLOR[prize.rarity]};">
          ${icon(prize.icon)}
        </div>
        <div class="modal-title">Selamat, kamu mendapatkan</div>
        <div class="modal-prize-name">${prize.label}</div>
        <span class="modal-rarity-tag" style="background:${RARITY_COLOR[prize.rarity]}22;color:${RARITY_COLOR[prize.rarity]};">${prize.rarity}</span>
        <button class="btn btn-primary btn-block" id="btnCloseGachaModal" style="margin-top:20px;">Oke, Mengerti</button>
      </div>
    </div>
  `;
  document.getElementById('btnCloseGachaModal').addEventListener('click', () => {
    rerenderCurrentView();
  });
}
