/**
 * tiering-logic.js
 * -----------------------------------------------------------------------
 * Fungsi-fungsi murni (pure functions) untuk sistem CASA Tiering &
 * SOLDEX Points. Tidak menyentuh DOM maupun AppState secara langsung —
 * semua input berupa parameter eksplisit, output berupa nilai/objek.
 * Ini disengaja agar mudah diaudit & didemokan ke juri.
 * -----------------------------------------------------------------------
 */

// ============================================================
// UTIL
// ============================================================

function formatRupiah(angka) {
  const bulat = Math.round(angka);
  const sign = bulat < 0 ? '-' : '';
  return sign + 'Rp ' + Math.abs(bulat).toLocaleString('id-ID');
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function getNextTier(tier) {
  const idx = TIER_ORDER.indexOf(tier);
  if (idx === -1 || idx === TIER_ORDER.length - 1) return null;
  return TIER_ORDER[idx + 1];
}

function getTierBounds(tier) {
  const lower = TIER_LOWER_BOUND[tier];
  const next = getNextTier(tier);
  const upper = next ? TIER_LOWER_BOUND[next] - 1 : null; // null = tak terbatas (Diamond)
  return { lower, upper };
}

// ============================================================
// 6.3 — SKOR EOD (relatif terhadap band tier saat ini)
// ============================================================
/**
 * Poin_EOD = 50 x (Saldo - BatasBawahTierSaatIni) / (BatasBawahTierBerikutnya - BatasBawahTierSaatIni)
 *
 * - Diamond tidak punya "tier berikutnya" -> EOD dari sisi progress tier
 *   tidak relevan lagi di sini, status visual Diamond ditangani terpisah
 *   oleh getDiamondStatus().
 * - Hasil selalu di-clamp ke rentang 0-50: saldo yang jauh melampaui
 *   ambang tier berikutnya akan tersaturasi di 50 (bukan dianggap error),
 *   ini mencerminkan bahwa komponen EOD sudah "maksimal" walau tier
 *   belum berpindah (masih tertahan gate aktivitas, lihat getTierProgress).
 */
function calculateEODPoints(tier, saldo) {
  if (tier === 'Diamond') return SCORE_MAX.eod; // tidak ada band berikutnya, anggap penuh
  const lowerCurrent = TIER_LOWER_BOUND[tier];
  const lowerNext = TIER_LOWER_BOUND[getNextTier(tier)];
  const span = lowerNext - lowerCurrent;
  const raw = (SCORE_MAX.eod * (saldo - lowerCurrent)) / span;
  return clamp(raw, 0, SCORE_MAX.eod);
}

// ============================================================
// 6.2 — Misi SOLDEX Dinamis (4 misi x 5 poin, maks 20)
// ============================================================
function calculateMisiSoldexPoints(misiArray) {
  const total = misiArray.reduce((sum, m) => sum + (m.done ? m.poin : 0), 0);
  return clamp(total, 0, SCORE_MAX.misi);
}

// ============================================================
// 6.2 — Fresh Fund & QRIS/Top-up (di-cap, proporsional dari persentase capaian)
// ============================================================
function calculateFreshFundPoints(persenCapaian) {
  return clamp((SCORE_MAX.freshFund * persenCapaian) / 100, 0, SCORE_MAX.freshFund);
}

function calculateQrisPoints(persenCapaian) {
  return clamp((SCORE_MAX.qris * persenCapaian) / 100, 0, SCORE_MAX.qris);
}

// ============================================================
// 6.3.1 — Referral Nasabah Baru (dinamis per tier)
// ============================================================
/**
 * Poin_Referral = min(20, 20 x JumlahReferral / ReferralDibutuhkanTier)
 */
function calculateReferralPoints(tier, jumlahReferral) {
  const dibutuhkan = REFERRAL_REQUIRED[tier] || REFERRAL_REQUIRED.Diamond;
  if (jumlahReferral <= 0) return 0;
  return clamp((SCORE_MAX.referral * jumlahReferral) / dibutuhkan, 0, SCORE_MAX.referral);
}

// ============================================================
// Total skor SOLDEX Points (maks 120)
// ============================================================
function calculateTotalScore({ eod, misi, freshFund, qris, referral }) {
  return clamp(eod + misi + freshFund + qris + referral, 0, 120);
}

/** Helper: hitung seluruh komponen sekaligus dari AppState-like input. */
function calculateScoreBreakdown(tier, saldo, activity) {
  const eod = calculateEODPoints(tier, saldo);
  const misi = calculateMisiSoldexPoints(activity.misiSoldex);
  const freshFund = calculateFreshFundPoints(activity.freshFundPercent);
  const qris = calculateQrisPoints(activity.qrisPercent);
  const referral = calculateReferralPoints(tier, activity.referralCount);
  const total = calculateTotalScore({ eod, misi, freshFund, qris, referral });
  return { eod, misi, freshFund, qris, referral, total };
}

// ============================================================
// 6.4 — Diskon Ambang + Gate Aktivitas
// ============================================================
/**
 * Satu skala tunggal: skor total menentukan % diskon ambang dana SEKALIGUS
 * apakah gate boleh dilewati (khusus transisi Silver->Gold dan Gold->Platinum).
 */
function getDiscountStatus(totalScore) {
  if (totalScore >= 90) {
    return { percent: 50, label: 'Diskon Maksimum', state: 'green' };
  }
  if (totalScore >= 70) {
    return { percent: 30, label: 'Diskon Aktif', state: 'amber' };
  }
  return { percent: 0, label: 'Belum Ada Diskon', state: 'locked' };
}

/**
 * Tier yang transisinya memakai gate keras (0-69 = tertahan total,
 * meski saldo sudah mencukupi). Sesuai 6.4: khusus Silver->Gold dan
 * Gold->Platinum. Platinum->Sapphire dan Sapphire->Diamond HANYA pakai
 * diskon ambang, tanpa gate keras (butuh verifikasi manual RM).
 */
const GATED_TRANSITION_FROM = ['Silver', 'Gold'];

/**
 * Evaluasi progres nasabah menuju tier berikutnya: ambang dana asli,
 * diskon yang berlaku, ambang dana setelah diskon, status gate, dan
 * apakah nasabah sudah memenuhi syarat naik tier.
 * Mengembalikan null jika tier saat ini sudah Diamond (tidak ada tier di atasnya).
 */
function getTierProgress(tier, saldo, totalScore) {
  const nextTier = getNextTier(tier);
  if (!nextTier) return null;

  const originalThreshold = TIER_LOWER_BOUND[nextTier];
  const discount = getDiscountStatus(totalScore);
  const requiredSaldo = originalThreshold * (1 - discount.percent / 100);

  const hasHardGate = GATED_TRANSITION_FROM.indexOf(tier) !== -1;
  const gateOpen = !hasHardGate || totalScore >= 70;
  const saldoSufficient = saldo >= requiredSaldo;
  const canUpgrade = gateOpen && saldoSufficient;

  return {
    nextTier,
    originalThreshold,
    requiredSaldo,
    discountPercent: discount.percent,
    discountState: discount.state,
    hasHardGate,
    gateOpen,
    saldoSufficient,
    canUpgrade,
  };
}

// ============================================================
// 6.6 — Status Visual Khusus Diamond
// ============================================================
/**
 * Diamond tidak punya tier di atasnya, jadi tidak pakai progress bar
 * "menuju tier berikutnya" — melainkan status menjaga posisi.
 *  - Aman   : saldo >= 110% ambang Diamond (>= Rp550jt)
 *  - Waspada: saldo di antara 100%-110% ambang (Rp500jt - Rp550jt)
 *  - Kritis : saldo saat ini di BAWAH ambang Diamond, di tengah siklus berjalan
 */
function getDiamondStatus(saldo, hariTersisaSiklus) {
  const ambang = TIER_LOWER_BOUND.Diamond;
  const batasAman = ambang * 1.1;

  if (saldo >= batasAman) {
    return {
      status: 'Aman',
      label: 'Diamond Status — Terjaga',
      state: 'safe',
      persen: clamp((saldo / batasAman) * 100, 0, 100),
    };
  }
  if (saldo >= ambang) {
    return {
      status: 'Waspada',
      label: 'Diamond Status — Waspada',
      state: 'warning',
      persen: clamp(((saldo - ambang) / (batasAman - ambang)) * 100, 0, 100),
    };
  }
  return {
    status: 'Kritis',
    label: 'Diamond Status — Kritis',
    state: 'critical',
    persen: clamp((saldo / ambang) * 100, 0, 100),
    hariTersisaSiklus: hariTersisaSiklus != null ? hariTersisaSiklus : 0,
    kekuranganSaldo: Math.max(0, ambang - saldo),
  };
}

// ============================================================
// 6.5 — Misi Ekosistem Keluarga & Bisnis (struktural, permanen)
// ============================================================
const EKOSISTEM_CAP = {
  anggotaKK: { poinPer: 10, maks: 3, totalMaks: 30 },
  wealthProduk: { poinPer: 8, maks: 2, totalMaks: 16 },
  bcaLifePolis: { poinPer: 8, maks: 2, totalMaks: 16 },
  payroll: { poin: 20 },
  rekeningUsaha: { poin: 15 },
};

function calculateSapphireEkosistemScore(ekosistem) {
  const anggotaAktif = ekosistem.anggotaKK.filter((a) => a.jadiNasabah).length;
  const wealthAktif = ekosistem.wealthProduk.filter((w) => w.aktif).length;
  const polisAktif = ekosistem.bcaLifePolis.filter((p) => p.aktif).length;

  const poinAnggota = Math.min(anggotaAktif, EKOSISTEM_CAP.anggotaKK.maks) * EKOSISTEM_CAP.anggotaKK.poinPer;
  const poinWealth = Math.min(wealthAktif, EKOSISTEM_CAP.wealthProduk.maks) * EKOSISTEM_CAP.wealthProduk.poinPer;
  const poinPolis = Math.min(polisAktif, EKOSISTEM_CAP.bcaLifePolis.maks) * EKOSISTEM_CAP.bcaLifePolis.poinPer;

  return {
    anggotaAktif,
    wealthAktif,
    polisAktif,
    poinAnggota,
    poinWealth,
    poinPolis,
    total: poinAnggota + poinWealth + poinPolis,
    totalMaks: EKOSISTEM_CAP.anggotaKK.totalMaks + EKOSISTEM_CAP.wealthProduk.totalMaks + EKOSISTEM_CAP.bcaLifePolis.totalMaks,
  };
}

function calculateDiamondEkosistemScore(ekosistem) {
  const sapphireScore = calculateSapphireEkosistemScore(ekosistem);
  const poinPayroll = ekosistem.payrollKaryawan && ekosistem.jumlahKaryawanPayroll >= 5 ? EKOSISTEM_CAP.payroll.poin : 0;
  const poinRekeningUsaha = ekosistem.rekeningUsahaLinked ? EKOSISTEM_CAP.rekeningUsaha.poin : 0;
  return {
    ...sapphireScore,
    poinPayroll,
    poinRekeningUsaha,
    total: sapphireScore.total + poinPayroll + poinRekeningUsaha,
    totalMaks: sapphireScore.totalMaks + EKOSISTEM_CAP.payroll.poin + EKOSISTEM_CAP.rekeningUsaha.poin,
  };
}

// ============================================================
// Bagian 7 — Prinsip UX: satu kalimat aksi tunggal untuk nasabah
// ============================================================
/**
 * Menggabungkan status dana + aktivitas jadi SATU kalimat, sesuai prinsip
 * "jangan tampilkan dua meter terpisah yang memaksa nasabah mikir dua hal
 * sekaligus". Menangani kasus gate tertutup, saldo kurang, atau keduanya.
 */
function generateActionSentence(tier, saldo, totalScore) {
  if (tier === 'Diamond') {
    const dStatus = getDiamondStatus(saldo, 12);
    if (dStatus.state === 'safe') {
      return 'Status Diamond kamu aman dan terjaga. Terima kasih telah menjadi nasabah prioritas BCA.';
    }
    if (dStatus.state === 'warning') {
      return 'Saldo kamu mendekati ambang batas Diamond. Pertahankan agar status Diamond tetap terjaga.';
    }
    return `Saldo saat ini di bawah ambang Diamond. Kamu punya sekitar ${dStatus.hariTersisaSiklus} hari lagi dalam siklus ini untuk menyesuaikan saldo.`;
  }

  const progress = getTierProgress(tier, saldo, totalScore);
  if (!progress) return 'Kamu sudah berada di tier tertinggi.';

  if (progress.canUpgrade) {
    return `Selamat! Kamu sudah memenuhi syarat naik ke tier ${progress.nextTier} pada evaluasi berikutnya.`;
  }

  // Perkiraan jumlah "misi" (5 poin/misi) yang dibutuhkan untuk melewati gate 70
  const skorMenujuGate = Math.max(0, 70 - totalScore);
  const misiDibutuhkan = Math.ceil(skorMenujuGate / 5);
  const saldoKurang = Math.max(0, progress.requiredSaldo - saldo);

  if (!progress.saldoSufficient && (progress.gateOpen || !progress.hasHardGate)) {
    return progress.discountPercent > 0
      ? `Kurang ${formatRupiah(saldoKurang)} lagi untuk mencapai diskon ${progress.discountPercent}% menuju tier ${progress.nextTier}.`
      : `Kurang ${formatRupiah(saldoKurang)} lagi untuk mencapai ambang dana menuju tier ${progress.nextTier}.`;
  }

  if (progress.saldoSufficient && !progress.gateOpen) {
    return `Dana kamu sudah mencukupi untuk tier ${progress.nextTier} — selesaikan sekitar ${misiDibutuhkan} misi lagi untuk membuka statusnya.`;
  }

  // Saldo kurang DAN gate masih tertutup — gabungkan keduanya
  return `Kurang ${formatRupiah(saldoKurang)} atau selesaikan sekitar ${misiDibutuhkan} misi lagi untuk membuka jalur naik ke tier ${progress.nextTier}.`;
}
