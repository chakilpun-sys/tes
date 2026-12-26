// Mesin produksi GitHub tiruan di atas tiruan.mjs: satu run berjalan, sisanya antre (queue: max), melapor seperti produksi.js. Yang antre TIDAK pernah melapor, seperti aslinya.
import { maju } from './tiruan.mjs';
/** lama: menit per gaya. nasib(run) -> { menit, mati: true (berhenti tanpa laporan), bisu: true (berjalan tapi laporannya tidak sampai), gagal: 'pesan', video: {...} } */
export function mesin(d, { lama = { satir: 6, senter: 20, '3d': 32 }, queueMax = true, nasib = () => ({}), video = () => ({}) } = {}) {
  const runs = []; let dibaca = d.picu('produksi').length, nomor = 0; const lapor = (r, x) => d.minta('/api/lapor', { job: r.job, ...x });
  const tambah = (job, profil = 'satir', x = {}) => { const pegang = runs.find((r) => r.status === 'in_progress') || runs.find((r) => r.status === 'pending'); /* pemegang giliran tidak ikut dibatalkan */ if (!queueMax) for (const r of runs) if (r.status === 'pending' && r !== pegang) Object.assign(r, { status: 'completed', hasil: 'cancelled', akhir: Date.now() }); const r = { job, profil, topik: {}, dibuat: Date.now(), status: 'pending', kabar: 0, anonim: !queueMax, ...x }; /* anonim: workflow sebelum v8.23 tidak menulis nomor job di nama run-nya */ runs.push(r); return r; };
  const rampung = async (r, hasil) => { Object.assign(r, { status: 'completed', hasil, akhir: Date.now() }); };
  const proses = async () => {
    const p = d.picu('produksi'); for (; dibaca < p.length; dibaca++) { const s = JSON.parse(p[dibaca].setelan || '{}'); tambah(p[dibaca].job_id, s.profil, { topik: JSON.parse(p[dibaca].topik || '{}'), setelan: s }); }
    const r = runs.find((x) => x.status === 'in_progress'); if (r) {
      const m = (Date.now() - r.mulai) / 60e3, n = r.nasib;
      if (n.mati && m >= (n.menit || 1)) await rampung(r, 'failure');
      else if (m >= r.menit) { if (n.gagal) { await lapor(r, { tahap: 'gagal', persen: 100, pesan: n.gagal }); await rampung(r, 'failure'); } else { const id = 'v' + (++nomor); r.video = id; if (!n.bisu) r.balas = await (await lapor(r, { id, tahap: 'selesai', persen: 100, pesan: 'Video terkirim ke Telegram', bot: true, video: { id, job: r.job, profil: r.profil, judul: `Video ${id} ${r.profil}`, durasi: { satir: 30, senter: 75 }[r.profil] || 78, dibuat: new Date().toISOString(), sumber: r.profil === '3d' ? 'pengetahuan' : r.topik.keseharian ? 'keseharian' : 'berita', topik: r.topik, catatan: [], mutu: { jumlahKalimat: 10, simpang: 0.1, sinkron: { ok: true, diperiksa: true } }, aset: { mp4: { id: 1 } }, ...video(r), ...(n.video || {}) } })).json().catch(() => ({})); await rampung(r, 'success'); } }
      else { const k = Math.floor((m / r.menit) * 5); if (!n.bisu && !n.mati && k > r.kabar) { r.kabar = k; await lapor(r, { tahap: 'render', persen: 50 + k * 8, pesan: `Render ${k * 20}%` }); } }
    }
    if (!runs.some((x) => x.status === 'in_progress')) { const b = runs.find((x) => x.status === 'pending'); if (b) { b.nasib = (await nasib(b)) || {}; Object.assign(b, { status: 'in_progress', mulai: Date.now(), menit: b.nasib.menit || b.menit || lama[b.profil] || 10 }); if (!b.nasib.bisu && !b.nasib.mati) await lapor(b, { tahap: 'naskah', persen: 5, pesan: 'Menulis naskah' }); } }
  };
  d.rusak.runs = () => [...runs].reverse().map((r) => ({ name: 'Studio v8 - Produksi video', display_title: r.anonim ? 'Studio v8 - Produksi video' : 'Produksi ' + r.job, status: r.status, conclusion: r.hasil || null, updated_at: new Date(r.akhir || r.mulai || r.dibuat).toISOString() }));
  return { runs, tambah, proses, /** workflow yang dipakai run berikutnya: true = queue: max dan bernama, false = sebelum v8.23 */ workflow: (baru) => { queueMax = baru; }, antre: () => runs.filter((r) => r.status !== 'completed').length, /** majukan waktu n menit, mesin bekerja tiap `tiap` menit */ geser: async (n, tiap = 5) => { await proses(); for (let i = 0; i < n; i += tiap) { maju(Math.min(tiap, n - i)); await proses(); } } };
}
