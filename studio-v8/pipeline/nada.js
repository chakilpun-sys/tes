'use strict';
/**
 * Arahan narator untuk Gemini TTS 3.8 (riset 19 Des, lihat RISET.md): tag bersudut di dalam teks dan penekanan HURUF BESAR.
 * Hanya untuk gaya pendongeng. Teks untuk penyelaras dan subtitle tetap teks asli (tanpa tag).
 * nada naskah -> tag: bisik <whispers>, napas <breath>, desah <sigh>, terkesiap <gasp>.
 * Naskah lama tanpa "nada": cadangan aturan sederhana (kalimat sebelum puncak dibisikkan, satu napas sebelum kejadian penting).
 */
const TAG = { bisik: '<whispers>', napas: '<breath>', desah: '<sigh>', terkesiap: '<gasp>' };
const MAKS_TAG = 0; // 19 Des: tag bisik/napas terbukti tidak membisik (hanya bunyi napas kasar) -> dimatikan; kontras lewat redaman per kalimat (audio.js)
const REDAM = { bisik: -3.5, desah: -2, napas: 0, terkesiap: 0 }; // dB per nada
const REDAM_JEDA = { sangat_panjang: -2.5, panjang: -1.2 };

function besarkan(teks, kata) {
  let t = teks; let n = 0;
  for (const k of (kata || []).slice(0, 2)) {
    const w = String(k).trim(); if (!w || w.length < 3) continue;
    const re = new RegExp('(^|[^\\p{L}])(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=[^\\p{L}]|$)', 'iu');
    if (re.test(t)) { t = t.replace(re, (m, a, b) => a + b.toUpperCase()); n++; }
  }
  return { t, n };
}

function teksBernada(kalimat) {
  const ks = kalimat || []; let nada = ks.map((k) => (TAG[k.nada] ? k.nada : ''));
  if (!nada.some(Boolean)) { // cadangan untuk naskah tanpa nada
    nada = ks.map((k) => (k.jeda === 'sangat_panjang' ? 'bisik' : ''));
    const p = ks.findIndex((k) => k.jeda === 'panjang'); if (p > 0 && !nada[p]) nada[p] = 'napas';
  }
  let jumlahTag = 0, jumlahTekan = 0;
  const baris = ks.map((k, i) => {
    const b = besarkan(k.teks, k.tekan); jumlahTekan += b.n;
    if (nada[i] && jumlahTag < MAKS_TAG) { jumlahTag++; return TAG[nada[i]] + ' ' + b.t; }
    return b.t;
  });
  // redaman per kalimat (dB): nada naskah, atau jeda panjang bila naskah tak punya nada; kalimat biasa 0
  const ada = ks.some((k) => REDAM[k.nada] !== undefined && k.nada);
  const redam = ks.map((k) => (ada ? (REDAM[k.nada] || 0) : (REDAM_JEDA[k.jeda] || 0)));
  return { baris, jumlahTag, jumlahTekan, redam };
}
// arahan gaya satu giliran (dikirim terpisah dari teks lewat speech_metadata.style; bukan bagian yang dibacakan)
const GAYA_META = 'A calm, low-pitched storyteller narrating a creepy true-story. Speak slowly and quietly with clear contrast: ordinary sentences are flat and matter-of-fact, tense sentences slow down and drop in volume, sentences marked with whisper are truly whispered, short dramatic pauses before frightening reveals. Never shout.';
module.exports = { teksBernada, TAG, GAYA_META };
