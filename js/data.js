/**
 * data.js
 * -----------------------------------------------------------------------
 * Data statis (referensi tier, gacha, dsb) + state nasabah dummy untuk
 * mockup "myBCA CASA Tiering & Gamification Hub".
 *
 * Semua data di file ini bersifat dummy/statis — tidak ada koneksi
 * backend/API sungguhan. State disimpan in-memory di `AppState`, dengan
 * localStorage sebagai bonus persistence (opsional, tidak wajib).
 * -----------------------------------------------------------------------
 */

// ============================================================
// REFERENSI STATIS TIER
// ============================================================

const TIER_ORDER = ['Silver', 'Gold', 'Platinum', 'Sapphire', 'Diamond'];

// Batas bawah (Rupiah) untuk masing-masing tier. Tidak ada batas atas untuk
// Diamond. Batas atas tier lain = batas bawah tier berikutnya - 1.
const TIER_LOWER_BOUND = {
  Silver: 500000,
  Gold: 5000000,
  Platinum: 50000000,
  Sapphire: 250000000,
  Diamond: 500000000,
};

// Jumlah referral nasabah baru yang dibutuhkan untuk skor referral penuh
// (20 poin) di masing-masing tier — makin tinggi tier, makin banyak.
const REFERRAL_REQUIRED = {
  Silver: 1,
  Gold: 2,
  Platinum: 3,
  Sapphire: 4,
  Diamond: 5,
};

const TIER_META = {
  Silver: {
    color: '#7C8798',
    glow: 'rgba(124, 135, 152, 0.35)',
    gradientFrom: '#8A97AA',
    gradientTo: '#57626F',
    tagline: 'Awal perjalanan finansialmu bersama BCA',
    syarat: 'Saldo rata-rata harian Rp500.000 – Rp4.999.999',
    benefits: [
      'Bebas biaya administrasi bulanan dasar',
      'Akses penuh fitur myBCA & BCA mobile',
      '1x bebas biaya tarik tunai ATM non-BCA / bulan',
      'Poin BCA Rewards standar (1x multiplier)',
    ],
  },
  Gold: {
    color: '#C9971C',
    glow: 'rgba(201, 151, 28, 0.35)',
    gradientFrom: '#DDA426',
    gradientTo: '#9C7315',
    tagline: 'Nikmati lebih banyak keuntungan transaksi harian',
    syarat: 'Saldo rata-rata harian Rp5.000.000 – Rp49.999.999',
    benefits: [
      'Semua benefit Silver',
      'Cashback QRIS 1% (maks. Rp50.000/bulan)',
      '3x bebas biaya transfer antar bank / bulan',
      'Akses lounge bandara domestik 2x / tahun',
      'Multiplier poin BCA Rewards 1,2x',
    ],
  },
  Platinum: {
    color: '#0A7EA4',
    glow: 'rgba(10, 126, 164, 0.35)',
    gradientFrom: '#2E9FC7',
    gradientTo: '#075A78',
    tagline: 'Layanan prioritas untuk nasabah terpercaya',
    syarat: 'Saldo rata-rata harian Rp50.000.000 – Rp249.999.999',
    benefits: [
      'Semua benefit Gold',
      'Relationship Manager on-call',
      'Bebas biaya transfer antar bank unlimited',
      'Akses lounge domestik unlimited + internasional 2x / tahun',
      'Prioritas approval kartu kredit & KPR',
      'Multiplier poin BCA Rewards 1,5x',
    ],
  },
  Sapphire: {
    color: '#4A5FD9',
    glow: 'rgba(74, 95, 217, 0.35)',
    gradientFrom: '#5B6FE0',
    gradientTo: '#313F9E',
    tagline: 'Keuntungan meluas untuk kamu dan keluarga',
    syarat: 'Saldo rata-rata harian Rp250.000.000 – Rp499.999.999',
    benefits: [
      'Semua benefit Platinum',
      'Dedicated Relationship Manager pribadi',
      'Akses Wealth Management advisory',
      'Ekosistem benefit untuk anggota Kartu Keluarga',
      'Diskon premi proteksi BCA Life',
      'Multiplier poin BCA Rewards 2x',
    ],
  },
  Diamond: {
    color: '#2E9BD6',
    glow: 'rgba(46, 155, 214, 0.4)',
    gradientFrom: '#3FBEE8',
    gradientTo: '#1B6FA8',
    tagline: 'Status tertinggi — private banking privileges',
    syarat: 'Saldo rata-rata harian ≥ Rp500.000.000',
    benefits: [
      'Semua benefit Sapphire',
      'Private banking privileges',
      'Payroll karyawan & rekening usaha terintegrasi',
      'Undangan eksklusif BCA Prioritas Event',
      'Personal financial consultant',
      'Multiplier poin BCA Rewards 3x',
    ],
  },
};

// ============================================================
// KOMPOSISI SOLDEX POINTS (total maksimum 120)
// ============================================================

const SCORE_MAX = {
  eod: 50,
  misi: 20,
  freshFund: 15,
  qris: 15,
  referral: 20,
};

// ============================================================
// GACHA — daftar hadiah & rarity
// ============================================================

const GACHA_PRIZES = [
  { id: 'iphone', label: 'iPhone 15 Pro', rarity: 'Legendary', weight: 1, icon: 'sparkles' },
  { id: 'emas10', label: 'Emas 10 Gram', rarity: 'Legendary', weight: 1, icon: 'sparkles' },
  { id: 'staycation', label: 'Staycation Hotel Bintang 5', rarity: 'Legendary', weight: 2, icon: 'sparkles' },
  { id: 'voucher500', label: 'Voucher Belanja Rp500.000', rarity: 'Rare', weight: 6, icon: 'gift' },
  { id: 'cashback100', label: 'Cashback Rp100.000', rarity: 'Rare', weight: 8, icon: 'gift' },
  { id: 'saldo200', label: 'Saldo E-Wallet Rp200.000', rarity: 'Rare', weight: 8, icon: 'gift' },
  { id: 'poin100', label: '+100 Poin BCA Rewards', rarity: 'Common', weight: 20, icon: 'check' },
  { id: 'cashback10', label: 'Cashback Rp10.000', rarity: 'Common', weight: 24, icon: 'check' },
];

const RARITY_COLOR = {
  Legendary: '#D89B1C',
  Rare: '#0A66B0',
  Common: '#8A97AA',
};

// ============================================================
// STATE NASABAH DUMMY (in-memory, mutable)
// ============================================================

function createDefaultState() {
  return {
    nasabah: {
      nama: 'Daniel Oloan Sitompul',
      rekening: '646-537-5641',
    },
    // Saldo sengaja diset jauh melewati "target" tier Gold (Rp50jt) agar
    // komponen EOD tersaturasi penuh (50/50) — mendemonstrasikan skenario
    // "dana sudah lebih dari cukup, tapi tertahan gate aktivitas".
    saldoEOD: 75500000,
    currentTier: 'Gold',
    simulatorMode: 'nasabah', // 'nasabah' | 'internal'
    activity: {
      misiSoldex: [
        { id: 'aktivasi', label: 'Aktivasi & login myBCA minimal 15 hari bulan ini', done: true, poin: 5 },
        { id: 'fitur', label: 'Gunakan minimal 3 fitur digital berbeda (Sakuku, KlikBCA, Halo BCA, dll.)', done: false, poin: 5 },
        { id: 'autodebet', label: 'Setoran rutin / autodebet aktif bulan ini', done: false, poin: 5 },
        { id: 'edukasi', label: 'Ikuti 1 program edukasi keuangan BCA (webinar/artikel in-app)', done: false, poin: 5 },
      ],
      freshFundPercent: 20, // 0-100, dikonversi linear ke 0-15 poin
      qrisPercent: 20, // 0-100, dikonversi linear ke 0-15 poin
      referralCount: 0,
    },
    ekosistem: {
      anggotaKK: [
        { nama: 'Ratna Sitompul', hubungan: 'Istri', jadiNasabah: true },
        { nama: 'Bintang Sitompul', hubungan: 'Anak', jadiNasabah: false },
        { nama: 'Clara Sitompul', hubungan: 'Anak', jadiNasabah: false },
      ],
      wealthProduk: [
        { nama: 'Deposito Berjangka — a.n. Ratna Sitompul', aktif: false },
        { nama: 'Reksadana Pendapatan Tetap — a.n. Bintang Sitompul', aktif: false },
      ],
      bcaLifePolis: [
        { nama: 'Proteksi Jiwa — a.n. Ratna Sitompul', aktif: false },
        { nama: 'Proteksi Jiwa — a.n. Bintang Sitompul', aktif: false },
      ],
      payrollKaryawan: false,
      jumlahKaryawanPayroll: 0,
      rekeningUsahaLinked: false,
    },
    gacha: {
      tiket: 5,
      history: [
        { tanggal: '02 Jul 2026', hadiah: 'Cashback Rp10.000', rarity: 'Common' },
        { tanggal: '28 Jun 2026', hadiah: 'Saldo E-Wallet Rp200.000', rarity: 'Rare' },
      ],
    },
    bcaRewards: {
      poin: 4500,
      maks: 10000,
    },
  };
}

const STORAGE_KEY = 'mybca_casa_gamification_state_v1';

let AppState = createDefaultState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(AppState));
  } catch (e) {
    // localStorage tidak wajib — abaikan bila gagal (mis. private browsing)
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      AppState = Object.assign(createDefaultState(), JSON.parse(raw));
    }
  } catch (e) {
    AppState = createDefaultState();
  }
}

function resetState() {
  AppState = createDefaultState();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
}
