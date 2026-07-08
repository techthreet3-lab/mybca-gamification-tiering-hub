# myBCA CASA Tiering & Gamification Hub

Mockup interaktif (static site, tanpa backend) untuk fitur **CASA Tiering & Gamification Hub** myBCA — dibuat untuk BCA Innovation Convention. Menggabungkan sistem tiering nasabah berbasis saldo + poin aktivitas (SOLDEX Points) dengan gamifikasi (Gacha Draw).

Semua data nasabah bersifat **dummy/statis**, tersimpan di JS in-memory (`AppState`), dengan `localStorage` sebagai bonus persistence (tidak wajib — bisa direset kapan saja dari halaman Simulator).

## Struktur Project

```
index.html                 # shell HTML, memuat semua script
css/
  style.css                # seluruh styling (glassmorphism, tier roadmap, gacha wheel, dst)
js/
  data.js                  # data referensi tier statis + AppState (state nasabah dummy)
  tiering-logic.js          # fungsi murni logika tiering & SOLDEX Points (Bagian 6 spesifikasi)
  gacha-logic.js            # logika pemilihan hadiah gacha (weighted random) + animasi putar
  icons.js                  # ikon inline SVG (tanpa dependency CDN, aman dipakai offline)
  app.js                    # router hash (#/home, dst), header, bottom nav, toast
  views/
    home.js                 # Dashboard: status tier, progress bar, ringkasan, banner gacha
    tier.js                 # Roadmap vertikal 5 tier + benefit
    misi.js                 # Misi SOLDEX Dinamis + Misi Ekosistem (Sapphire/Diamond)
    ekosistem.js             # Ekosistem Keluarga & Bisnis (khusus Sapphire/Diamond)
    gacha.js                 # Gacha Draw: roda undian, rarity, riwayat
    simulator.js             # Simulator Poin (Mode Nasabah vs Mode Internal/Staff)
```

Logika tiering sengaja dipisah di `js/tiering-logic.js` sebagai fungsi-fungsi murni (`calculateEODPoints`, `calculateReferralPoints`, `getDiscountStatus`, `getDiamondStatus`, `getTierProgress`, dll.) — tidak menyentuh DOM/state secara langsung, supaya mudah diaudit atau didemokan baris per baris ke juri.

## Menjalankan Secara Lokal

Tidak perlu build step atau instalasi dependency. Pilih salah satu:

1. **Paling simpel:** buka `index.html` langsung di browser (double-click, atau File → Open).
2. **Dengan local server** (disarankan agar seluruh fitur browser konsisten):
   ```bash
   npx serve .
   # atau
   python -m http.server 8080
   ```
   lalu buka `http://localhost:8080` (atau port yang ditampilkan).

## Deploy Cepat

Karena murni static site (HTML/CSS/JS, tanpa build step):

- **Vercel / Netlify:** drag & drop folder project ini ke dashboard, atau `vercel deploy` / `netlify deploy` dari terminal di dalam folder ini.
- **GitHub Pages:** push folder ini ke sebuah repo, aktifkan GitHub Pages dari branch tersebut (root directory), tidak perlu langkah build tambahan.

## Skenario Demo yang Disarankan

1. Buka **Home** — nasabah dummy (Daniel Oloan Sitompul, tier Gold) memiliki saldo yang sudah melampaui ambang atas Gold, tapi progress bar belum penuh karena skor aktivitas masih rendah — ini mendemonstrasikan mekanisme **gate aktivitas** (Bagian 6.4): dana saja tidak cukup untuk naik tier.
2. Selesaikan beberapa misi di halaman **Misi** untuk melihat skor bertambah dan pesan aksi di Home berubah secara real-time.
3. Buka **Simulator**, pindahkan dropdown tier ke **Sapphire** atau **Diamond** untuk membuka banner & halaman **Ekosistem Keluarga & Bisnis**, lalu toggle ke **Mode Internal/Staff** untuk menunjukkan breakdown skor mentah ke juri.
4. Buka **Gacha** dan tarik undian untuk menunjukkan animasi roda + modal hadiah.
5. Gunakan tombol **"Reset semua data demo"** di halaman Simulator kapan saja untuk mengembalikan seluruh state ke kondisi awal sebelum sesi demo berikutnya.
