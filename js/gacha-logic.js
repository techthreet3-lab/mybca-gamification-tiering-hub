/**
 * gacha-logic.js
 * -----------------------------------------------------------------------
 * Logika undian (gacha) — pemilihan hadiah berbobot (weighted random) dan
 * perhitungan sudut putaran roda untuk animasi CSS.
 * -----------------------------------------------------------------------
 */

/** Pilih 1 hadiah dari GACHA_PRIZES berdasarkan bobot (weight). */
function pickGachaPrize() {
  const totalWeight = GACHA_PRIZES.reduce((sum, p) => sum + p.weight, 0);
  let roll = Math.random() * totalWeight;
  for (let i = 0; i < GACHA_PRIZES.length; i++) {
    roll -= GACHA_PRIZES[i].weight;
    if (roll <= 0) return { prize: GACHA_PRIZES[i], index: i };
  }
  return { prize: GACHA_PRIZES[GACHA_PRIZES.length - 1], index: GACHA_PRIZES.length - 1 };
}

/**
 * Hitung derajat rotasi akhir agar roda "berhenti" tepat di segmen
 * `index` dari total `totalSegments`. Ditambah beberapa putaran penuh
 * supaya animasi terasa berputar dulu sebelum berhenti.
 */
function computeSpinDegrees(index, totalSegments, extraSpins) {
  const segmentAngle = 360 / totalSegments;
  const targetCenter = index * segmentAngle + segmentAngle / 2;
  const spins = (extraSpins != null ? extraSpins : 6) * 360;
  // Roda visual berputar searah jarum jam; pointer ada di atas (0deg),
  // jadi kita putar roda sehingga segmen target berada di posisi 0deg.
  return spins + (360 - targetCenter);
}
