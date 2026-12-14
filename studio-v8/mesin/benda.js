/**
 * Studio v8 — mesin/benda.js
 * Benda/ikon vektor. Tanda tangan: (ctx, x, y, skala, env, opsi). Titik asal = tengah bawah benda.
 */
(function (root) {
  'use strict';
  const M = root.MESIN; const G = M.g; const W = M.warna;
  const B = M.BENDA;
  const mulai = (ctx, x, y, s, rot) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, s); };

  B.uang = (ctx, x, y, s = 1, env, o = {}) => { // tumpukan uang merah
    mulai(ctx, x, y, s);
    for (let i = 0; i < (o.tumpuk || 5); i++) { G.isiRR(ctx, -120 + (i % 2) * 6, -30 - i * 26, 240, 34, 6, i % 2 ? '#E85D75' : '#F07C8E'); ctx.save(); ctx.globalAlpha = 0.45; G.lingkaran(ctx, 0 + (i % 2) * 6, -13 - i * 26, 10, '#fff'); G.isiRR(ctx, -100, -24 - i * 26, 50, 20, 4, '#fff'); ctx.restore(); }
    G.isiRR(ctx, -20, -30 - (o.tumpuk || 5) * 26 + 20, 40, (o.tumpuk || 5) * 26, 4, '#F2E8CF');
    ctx.restore();
  };
  B.lembar_uang = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s, o.rot); G.isiRR(ctx, -90, -44, 180, 88, 8, o.warna || '#F07C8E'); ctx.save(); ctx.globalAlpha = 0.5; G.lingkaran(ctx, 40, 0, 24, '#fff'); G.isiRR(ctx, -74, -30, 70, 20, 4, '#fff'); G.isiRR(ctx, -74, 10, 50, 14, 4, '#fff'); ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = W.gelap(o.warna || '#F07C8E', 0.2); G.rr(ctx, -82, -36, 164, 72, 6); ctx.stroke(); ctx.restore();
  };
  B.koin = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s, o.rot);
    G.lingkaran(ctx, 0, 0, 80, '#C98B12'); G.lingkaran(ctx, 0, -6, 80, '#F5B82E'); G.lingkaran(ctx, 0, -6, 62, '#FFD25A');
    M.teks.tulis(ctx, o.simbol || '₿', 0, -4, { ukuran: 84, warna: '#C98B12', font: '700 84px "Poppins"' });
    ctx.save(); ctx.globalAlpha = 0.4; ctx.beginPath(); ctx.arc(0, -6, 70, Math.PI * 1.1, Math.PI * 1.45); ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
    ctx.restore();
  };
  B.hp = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s, o.rot); G.isiRR(ctx, -70, -260, 140, 260, 22, '#1E1E24'); G.isiRR(ctx, -60, -246, 120, 232, 14, o.layar || '#7FB8FF'); G.isiRR(ctx, -18, -254, 36, 6, 3, '#444'); ctx.restore();
  };
  B.mikrofon = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s, o.rot); G.garis(ctx, [0, 0, 0, -160], 14, '#2B2B33'); G.isiRR(ctx, -16, -230, 32, 80, 12, '#3B3B45'); G.lingkaran(ctx, 0, -240, 34, '#55555F');
    ctx.save(); ctx.globalAlpha = 0.25; for (let i = -2; i <= 2; i++) G.garis(ctx, [-26, -240 + i * 10, 26, -240 + i * 10], 3, '#000'); ctx.restore();
    if (o.logo) { G.isiRR(ctx, -38, -206, 76, 40, 6, o.logo); }
    ctx.restore();
  };
  B.dokumen = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s, o.rot); G.isiRR(ctx, -100, -270, 200, 270, 8, '#FFFFFF');
    ctx.save(); ctx.globalAlpha = 0.5; for (let i = 0; i < 7; i++) G.isiRR(ctx, -76, -238 + i * 30, i === 0 ? 100 : 150, 12, 5, '#8A94A6'); ctx.restore();
    if (o.stempel) { ctx.save(); ctx.translate(40, -60); ctx.rotate(-0.25); ctx.lineWidth = 6; ctx.strokeStyle = '#E63946'; G.rr(ctx, -70, -26, 140, 52, 6); ctx.stroke(); M.teks.tulis(ctx, o.stempel, 0, 2, { ukuran: 30, warna: '#E63946' }); ctx.restore(); }
    ctx.restore();
  };
  B.tabung_gas = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    G.isiRR(ctx, -70, -40, 140, 40, 10, '#1E7B3C');
    ctx.beginPath(); ctx.ellipse(0, -130, 96, 110, 0, 0, 7); ctx.fillStyle = '#3BB54A'; ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.ellipse(-40, -160, 20, 50, -0.3, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
    G.isiRR(ctx, -40, -262, 80, 40, 8, '#2E8B3F'); G.isiRR(ctx, -16, -290, 32, 30, 6, '#9AA0A6');
    G.isiRR(ctx, -60, -150, 120, 40, 6, '#FFF'); M.teks.tulis(ctx, '3 KG', 0, -129, { ukuran: 30, warna: '#1E7B3C' });
    ctx.restore();
  };
  B.galon = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s); ctx.globalAlpha = 0.9;
    G.isiRR(ctx, -80, -260, 160, 260, 40, 'rgba(120,190,255,.75)'); G.isiRR(ctx, -24, -300, 48, 46, 10, '#2F6FED');
    ctx.globalAlpha = 0.5; G.isiRR(ctx, -60, -220, 24, 180, 12, '#fff'); ctx.globalAlpha = 1;
    G.isiRR(ctx, -80, -170, 160, 50, 4, '#2F6FED'); ctx.restore();
  };
  B.karung_beras = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    ctx.beginPath(); ctx.moveTo(-110, 0); ctx.quadraticCurveTo(-130, -160, -90, -280); ctx.lineTo(90, -280); ctx.quadraticCurveTo(130, -160, 110, 0); ctx.closePath(); ctx.fillStyle = '#F2E8CF'; ctx.fill();
    G.isiRR(ctx, -80, -190, 160, 90, 8, '#E63946'); M.teks.tulis(ctx, 'BERAS', 0, -144, { ukuran: 38, warna: '#fff' });
    G.garis(ctx, [-90, -280, -70, -300, 70, -300, 90, -280], 8, '#C9B99B'); ctx.restore();
  };
  B.cabai = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s, o.rot ?? -0.4); ctx.beginPath(); ctx.moveTo(-100, 0); ctx.quadraticCurveTo(0, 60, 110, -10); ctx.quadraticCurveTo(10, 20, -100, -24); ctx.closePath(); ctx.fillStyle = '#E63946'; ctx.fill();
    G.garis(ctx, [-100, -12, -130, -40], 12, '#2E8B57'); ctx.restore();
  };
  B.tv_berita = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s); G.isiRR(ctx, -220, -330, 440, 300, 20, '#1E1E24'); G.isiRR(ctx, -200, -310, 400, 260, 10, '#2F6FED');
    G.isiRR(ctx, -200, -110, 400, 46, 0, '#E63946'); M.teks.tulis(ctx, o.teks || 'BREAKING', 0, -86, { ukuran: 30, warna: '#fff' });
    G.garis(ctx, [-60, -30, -100, 0], 10, '#333'); G.garis(ctx, [60, -30, 100, 0], 10, '#333'); ctx.restore();
  };
  B.palu = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s, o.rot ?? -0.5); G.isiRR(ctx, -14, -40, 28, 220, 10, '#8C5E3C'); G.isiRR(ctx, -90, -110, 180, 80, 18, '#6E4428'); G.isiRR(ctx, -100, -110, 22, 80, 8, '#C9A227'); G.isiRR(ctx, 78, -110, 22, 80, 8, '#C9A227'); ctx.restore();
  };
  B.koper = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s); G.isiRR(ctx, -150, -200, 300, 200, 18, '#3D2B1F'); G.isiRR(ctx, -50, -236, 100, 44, 12, '#3D2B1F'); G.isiRR(ctx, -36, -226, 72, 26, 8, '#5A4130');
    G.isiRR(ctx, -150, -120, 300, 16, 0, '#C9A227');
    if (o.buka) { for (let i = 0; i < 6; i++) B.lembar_uang(ctx, -100 + i * 40, -210 - (i % 2) * 20, 0.5, env, { rot: -0.3 + i * 0.12 }); }
    ctx.restore();
  };
  B.kalkulator = (ctx, x, y, s = 1) => { mulai(ctx, x, y, s); G.isiRR(ctx, -90, -260, 180, 260, 18, '#3D405B'); G.isiRR(ctx, -70, -236, 140, 56, 6, '#A8DADC'); for (let k = 0; k < 12; k++) G.isiRR(ctx, -70 + (k % 3) * 50, -162 + Math.floor(k / 3) * 38, 40, 30, 6, k === 11 ? '#E63946' : '#F1FAEE'); ctx.restore(); };
  B.jam_dinding = (ctx, x, y, s = 1, env) => { const t = env ? env.t : 0; mulai(ctx, x, y, s); G.lingkaran(ctx, 0, -100, 100, '#fff'); ctx.lineWidth = 12; ctx.strokeStyle = '#3D405B'; ctx.beginPath(); ctx.arc(0, -100, 100, 0, 7); ctx.stroke(); G.garis(ctx, [0, -100, Math.sin(t) * 50, -100 - Math.cos(t) * 50], 10, '#3D405B'); G.garis(ctx, [0, -100, Math.sin(t * 12) * 76, -100 - Math.cos(t * 12) * 76], 6, '#E63946'); ctx.restore(); };
  B.megafon = (ctx, x, y, s = 1, env, o = {}) => { mulai(ctx, x, y, s, o.rot ?? -0.2); ctx.beginPath(); ctx.moveTo(-60, -30); ctx.lineTo(80, -90); ctx.lineTo(80, 50); ctx.lineTo(-60, 10); ctx.closePath(); ctx.fillStyle = '#F4F4F4'; ctx.fill(); G.isiRR(ctx, -100, -34, 50, 48, 8, '#E63946'); G.isiRR(ctx, -84, 10, 24, 60, 8, '#333'); ctx.restore(); };
  B.label_harga = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s, o.rot ?? -0.08);
    ctx.beginPath(); ctx.moveTo(-160, -60); ctx.lineTo(120, -60); ctx.lineTo(170, 0); ctx.lineTo(120, 60); ctx.lineTo(-160, 60); ctx.closePath(); ctx.fillStyle = o.warna || '#FFC93C'; ctx.fill();
    G.lingkaran(ctx, 120, 0, 12, '#fff'); M.teks.tulis(ctx, o.teks || 'Rp 99RB', -20, 2, { ukuran: 52, warna: '#141414' }); ctx.restore();
  };
  B.layar_harga_merah = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s); G.isiRR(ctx, -230, -260, 460, 260, 18, '#0F172A'); G.isiRR(ctx, -214, -244, 428, 228, 10, '#1E293B');
    M.teks.tulis(ctx, o.teks || '▼ 15%', 0, -130, { ukuran: 92, warna: '#FF4D4D', font: '400 92px Anton' }); ctx.restore();
  };
  B.kardus = (ctx, x, y, s = 1, env, o = {}) => { mulai(ctx, x, y, s); G.isiRR(ctx, -130, -200, 260, 200, 6, '#C69C6D'); G.isiRR(ctx, -130, -200, 260, 30, 4, '#B0855A'); G.isiRR(ctx, -24, -200, 48, 200, 0, 'rgba(255,255,255,.35)'); if (o.teks) M.teks.tulis(ctx, o.teks, 0, -90, { ukuran: 34, warna: '#5A3E22' }); ctx.restore(); };
  B.mobil = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s); const w = o.warna || '#E63946';
    ctx.beginPath(); ctx.moveTo(-260, -60); ctx.lineTo(-240, -140); ctx.lineTo(-120, -150); ctx.lineTo(-60, -230); ctx.lineTo(120, -230); ctx.lineTo(200, -150); ctx.lineTo(260, -130); ctx.lineTo(270, -60); ctx.closePath(); ctx.fillStyle = w; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-40, -150); ctx.lineTo(-10, -210); ctx.lineTo(60, -210); ctx.lineTo(60, -150); ctx.closePath(); ctx.fillStyle = '#BDE0FE'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(80, -150); ctx.lineTo(80, -210); ctx.lineTo(115, -210); ctx.lineTo(165, -150); ctx.closePath(); ctx.fill();
    for (const wx of [-160, 170]) { G.lingkaran(ctx, wx, -50, 52, '#1E1E24'); G.lingkaran(ctx, wx, -50, 24, '#ADB5BD'); }
    ctx.restore();
  };
  B.motor = (ctx, x, y, s = 1, env, o = {}) => {
    mulai(ctx, x, y, s); for (const wx of [-150, 150]) { G.lingkaran(ctx, wx, -60, 60, '#1E1E24'); G.lingkaran(ctx, wx, -60, 26, '#ADB5BD'); }
    ctx.beginPath(); ctx.moveTo(-170, -100); ctx.quadraticCurveTo(-60, -190, 60, -150); ctx.lineTo(160, -120); ctx.lineTo(120, -70); ctx.lineTo(-120, -70); ctx.closePath(); ctx.fillStyle = o.warna || '#1FAA59'; ctx.fill();
    G.isiRR(ctx, -130, -200, 150, 30, 12, '#222'); G.garis(ctx, [110, -150, 140, -250], 12, '#333'); G.garis(ctx, [120, -250, 170, -250], 12, '#333'); ctx.restore();
  };
  B.bendera = (ctx, x, y, s = 1, env) => { const t = env ? env.t : 0; mulai(ctx, x, y, s); G.garis(ctx, [0, 0, 0, -420], 10, '#C9A227'); const k = Math.sin(t * 3) * 10; ctx.beginPath(); ctx.moveTo(6, -410); ctx.quadraticCurveTo(80, -410 + k, 170, -400); ctx.lineTo(170, -340); ctx.quadraticCurveTo(80, -350 + k, 6, -350); ctx.closePath(); ctx.fillStyle = '#E63946'; ctx.fill(); ctx.beginPath(); ctx.moveTo(6, -350); ctx.quadraticCurveTo(80, -350 + k, 170, -340); ctx.lineTo(170, -280); ctx.quadraticCurveTo(80, -290 + k, 6, -290); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); };
  B.piala = (ctx, x, y, s = 1) => { mulai(ctx, x, y, s); G.isiRR(ctx, -80, -50, 160, 50, 8, '#6E4428'); G.isiRR(ctx, -20, -120, 40, 74, 6, '#E0A800'); ctx.beginPath(); ctx.moveTo(-100, -300); ctx.lineTo(100, -300); ctx.quadraticCurveTo(100, -130, 0, -120); ctx.quadraticCurveTo(-100, -130, -100, -300); ctx.closePath(); ctx.fillStyle = '#FFC93C'; ctx.fill(); ctx.lineWidth = 18; ctx.strokeStyle = '#E0A800'; ctx.beginPath(); ctx.arc(-110, -240, 40, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(110, -240, 40, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke(); ctx.restore(); };
  B.kursi_empuk = (ctx, x, y, s = 1) => { mulai(ctx, x, y, s); G.isiRR(ctx, -150, -420, 300, 320, 40, '#7B2D26'); G.isiRR(ctx, -170, -140, 340, 90, 30, '#912F26'); G.isiRR(ctx, -190, -260, 60, 170, 24, '#6A2620'); G.isiRR(ctx, 130, -260, 60, 170, 24, '#6A2620'); G.isiRR(ctx, -140, -50, 20, 50, 4, '#3D2B1F'); G.isiRR(ctx, 120, -50, 20, 50, 4, '#3D2B1F'); ctx.restore(); };
  B.gelas_kopi = (ctx, x, y, s = 1) => { mulai(ctx, x, y, s); G.isiRR(ctx, -40, -100, 80, 100, 10, 'rgba(255,255,255,.6)'); G.isiRR(ctx, -34, -76, 68, 70, 8, '#3B1F0E'); ctx.restore(); };
  B.ember = (ctx, x, y, s = 1, env, o = {}) => { mulai(ctx, x, y, s); ctx.beginPath(); ctx.moveTo(-110, -200); ctx.lineTo(110, -200); ctx.lineTo(84, 0); ctx.lineTo(-84, 0); ctx.closePath(); ctx.fillStyle = o.warna || '#2F6FED'; ctx.fill(); G.isiRR(ctx, -116, -210, 232, 22, 8, W.gelap(o.warna || '#2F6FED', 0.2)); ctx.beginPath(); ctx.arc(0, -200, 110, Math.PI, 0); ctx.lineWidth = 6; ctx.strokeStyle = '#555'; ctx.stroke(); ctx.restore(); };
  B.papan_tanda = (ctx, x, y, s = 1, env, o = {}) => { mulai(ctx, x, y, s, o.rot); G.isiRR(ctx, -12, -300, 24, 300, 6, '#8C5E3C'); G.isiRR(ctx, -170, -420, 340, 160, 12, o.warna || '#FFF4E0'); const fit = M.teks.pas(ctx, o.teks || 'TOLAK!', 300, 130, 56, 26, 'tebal'); ctx.font = M.teks.font(fit.u, 'tebal'); ctx.fillStyle = '#C62E3A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; fit.baris.forEach((b, i) => ctx.fillText(b, 0, -340 + (i - (fit.baris.length - 1) / 2) * fit.u * 1.05)); ctx.restore(); };
  B.grafik_turun = (ctx, x, y, s = 1, env, o = {}) => { mulai(ctx, x, y, s); G.isiRR(ctx, -160, -260, 320, 260, 16, '#fff'); G.garis(ctx, [-120, -200, -50, -170, 0, -190, 60, -100, 120, -50], 14, o.naik ? '#2BC48A' : '#FF4D4D'); ctx.restore(); };
  B.toga = (ctx, x, y, s = 1) => { mulai(ctx, x, y, s); ctx.beginPath(); ctx.moveTo(-150, -60); ctx.lineTo(0, -120); ctx.lineTo(150, -60); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = '#1D1A2B'; ctx.fill(); G.isiRR(ctx, -70, -50, 140, 70, 10, '#1D1A2B'); G.garis(ctx, [0, -60, 110, 0, 110, 70], 6, '#FFC93C'); ctx.restore(); };
  B.rumah = (ctx, x, y, s = 1, env, o = {}) => { mulai(ctx, x, y, s); ctx.fillStyle = o.warna || '#F4A261'; ctx.fillRect(-150, -220, 300, 220); ctx.beginPath(); ctx.moveTo(-180, -210); ctx.lineTo(0, -350); ctx.lineTo(180, -210); ctx.closePath(); ctx.fillStyle = '#9B2226'; ctx.fill(); G.isiRR(ctx, -36, -120, 72, 120, 6, '#6E4428'); G.isiRR(ctx, 60, -170, 60, 60, 6, '#BDE0FE'); ctx.restore(); };
  B.dompet = (ctx, x, y, s = 1, env, o = {}) => { mulai(ctx, x, y, s); G.isiRR(ctx, -130, -170, 260, 170, 20, '#5A3E2B'); G.isiRR(ctx, 40, -120, 110, 70, 16, '#6E4C35'); G.lingkaran(ctx, 110, -85, 10, '#C9A227'); if (o.kosong) { ctx.save(); ctx.globalAlpha = 0.8; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-40 + i * 30, -210 - i * 26, 10 + i * 4, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = '#9AA0A6'; ctx.stroke(); } ctx.restore(); } ctx.restore(); };
  B.laptop = (ctx, x, y, s = 1, env, o = {}) => { mulai(ctx, x, y, s); G.isiRR(ctx, -170, -250, 340, 220, 14, '#2B2D42'); G.isiRR(ctx, -156, -236, 312, 192, 8, o.layar || '#8ECAE6'); ctx.beginPath(); ctx.moveTo(-210, -30); ctx.lineTo(210, -30); ctx.lineTo(230, 0); ctx.lineTo(-230, 0); ctx.closePath(); ctx.fillStyle = '#ADB5BD'; ctx.fill(); ctx.restore(); };
  B.roket = (ctx, x, y, s = 1, env, o = {}) => { const t = env ? env.t : 0; mulai(ctx, x, y, s, o.rot); ctx.beginPath(); ctx.moveTo(0, -300); ctx.quadraticCurveTo(80, -200, 60, -40); ctx.lineTo(-60, -40); ctx.quadraticCurveTo(-80, -200, 0, -300); ctx.fillStyle = '#F1FAEE'; ctx.fill(); G.lingkaran(ctx, 0, -180, 30, '#48CAE4'); ctx.beginPath(); ctx.moveTo(-60, -100); ctx.lineTo(-110, -20); ctx.lineTo(-60, -40); ctx.fillStyle = '#E63946'; ctx.fill(); ctx.beginPath(); ctx.moveTo(60, -100); ctx.lineTo(110, -20); ctx.lineTo(60, -40); ctx.fill(); const f = 60 + Math.sin(t * 40) * 16; ctx.beginPath(); ctx.moveTo(-40, -40); ctx.quadraticCurveTo(0, f + 40, 40, -40); ctx.fillStyle = '#FFB703'; ctx.fill(); ctx.restore(); };
  B.api = (ctx, x, y, s = 1, env) => { const t = env ? env.t : 0; mulai(ctx, x, y, s); for (let i = 0; i < 3; i++) { const k = 1 - i * 0.28; const g = Math.sin(t * 14 + i) * 10; ctx.beginPath(); ctx.moveTo(-90 * k, 0); ctx.quadraticCurveTo(-110 * k, -140 * k, -10 + g, -260 * k); ctx.quadraticCurveTo(40, -150 * k, 50 * k, -190 * k); ctx.quadraticCurveTo(120 * k, -90 * k, 90 * k, 0); ctx.closePath(); ctx.fillStyle = ['#E63946', '#F77F00', '#FFD166'][i]; ctx.fill(); } ctx.restore(); };

  M.DAFTAR_BENDA = Object.keys(B);
  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
