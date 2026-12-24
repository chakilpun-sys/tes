/**
 * Studio v8 — mesin3d/film/bahan.js (modul browser)
 * Bahan dan bentuk dasar gaya "Pojok Bersuara": permukaan lembut seperti boneka kain, cahaya tepi hangat, tanpa garis tepi.
 */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ha = (u) => { u = kl(u); return u * u * (3 - 2 * u); }, cm = (a, b, u) => a + (b - a) * u;
export const pegas = (u) => { u = kl(u); return u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 11); };
export const acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const V = (x, y, z) => new T.Vector3(x, y, z);

/** kain: Lambert + cahaya tepi. tepi = kekuatan cahaya tepi */
const simpan = new Map();
export function kain(warna, o = {}) {
  const kunci = typeof warna === 'string' && !o.map && !o.sendiri ? warna + JSON.stringify([o.tepi, o.nyala, o.sisi, o.tembus]) : null; if (kunci && simpan.has(kunci)) return simpan.get(kunci);
  const m = new T.MeshLambertMaterial({ color: o.map ? '#FFFFFF' : warna, map: o.map || null, side: o.sisi || T.FrontSide }); const k = o.tepi ?? 0.55;
  if (o.nyala) { m.emissive = new T.Color(o.warnaNyala || warna); m.emissiveIntensity = o.nyala; } if (o.tembus) { m.transparent = true; m.opacity = o.tembus; m.depthWrite = false; }
  if (k) { m.onBeforeCompile = (s) => { s.uniforms.uTepi = { value: k }; s.fragmentShader = 'uniform float uTepi;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float fr = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 2.8); outgoingLight += (reflectedLight.indirectDiffuse * 1.5 + vec3(0.03)) * fr * uTepi;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'tepi'; }
  m.userData.bersama = !!kunci; if (kunci) simpan.set(kunci, m); return m;
}
/** kilap: hanya untuk mata, kaca, keramik (Phong murah) */
export function kilap(warna, o = {}) { return new T.MeshPhongMaterial({ color: warna, shininess: o.halus ?? 70, specular: o.pantul || '#666666', transparent: !!o.tembus, opacity: o.tembus || 1, depthWrite: !o.tembus, side: o.sisi || T.FrontSide, map: o.map || null, emissive: o.nyala ? new T.Color(warna) : new T.Color(0), emissiveIntensity: o.nyala || 0 }); }
export const rata = (warna, o = {}) => new T.MeshBasicMaterial({ color: warna, side: o.sisi || T.DoubleSide, transparent: !!o.tembus, opacity: o.tembus || 1, depthWrite: !o.tembus, map: o.map || null, fog: false });
export function tekstur(w, h, f, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (o.ulang) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.ulang); } return t; }

/** pembuat bentuk: semua menempel ke grup g */
export function alat(g) {
  const pasang = (geo, mat, x = 0, y = 0, z = 0, o = {}) => { const m = new T.Mesh(geo, typeof mat === 'string' ? kain(mat) : mat); m.position.set(x, y, z); m.castShadow = o.bayang !== false; m.receiveShadow = o.terima !== false; (o.di || g).add(m); return m; };
  const K = {
    g, pasang,
    kotak: (w, h, d, r, mat, x, y, z, o) => pasang(r > 0.001 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d), mat, x, y, z, o),
    bola: (r, mat, x, y, z, s, o = {}) => { const m = pasang(new T.SphereGeometry(r, o.seg || 28, o.seg2 || 20), mat, x, y, z, o); if (s) m.scale.set(...s); return m; },
    kapsul: (r, p, mat, x, y, z, o = {}) => pasang(new T.CapsuleGeometry(r, p, 6, o.seg || 14), mat, x, y, z, o),
    /** tabung bersisi membulat; titik = [[jari, y], ...] */
    putar: (titik, mat, x, y, z, o = {}) => pasang(new T.LatheGeometry(titik.map((p) => new T.Vector2(Math.max(0.0001, p[0]), p[1])), o.seg || 40, o.awal ?? Math.PI, o.busur ?? Math.PI * 2), mat, x, y, z, o),
    tabung: (r1, r2, h, mat, x, y, z, o = {}) => { const b = Math.min(0.012, h * 0.3, r1 * 0.3); return K.putar([[0, 0], [r2 - b, 0], [r2, b], [r1, h - b], [r1 - b, h], [0, h]], mat, x, y, z, o); },
    cincin: (r, t, mat, x, y, z, o = {}) => pasang(new T.TorusGeometry(r, t, 10, o.seg || 36, o.busur || Math.PI * 2), mat, x, y, z, o),
    bidang: (w, h, mat, x, y, z, o = {}) => pasang(new T.PlaneGeometry(w, h), mat, x, y, z, { bayang: false, ...o }),
    selang: (titik, r, mat, o = {}) => pasang(new T.TubeGeometry(new T.CatmullRomCurve3(titik.map((p) => V(...p))), o.seg || 20, r, 10, false), mat, 0, 0, 0, o),
    grup: (x = 0, y = 0, z = 0, di) => { const q = new T.Group(); q.position.set(x, y, z); (di || g).add(q); return q; }
  };
  return K;
}
/** bayangan lembut di kaki benda, supaya terasa menapak */
let texBayang; export function tapak(g, w, d, x, z, kuat = 0.34, y = 0.004) { texBayang = texBayang || tekstur(128, 128, (q) => { const r = q.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.55, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); }); const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: texBayang, color: '#2A1408', transparent: true, opacity: kuat, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 1; g.add(m); return m; }

/** garis telapak kaki (bidang x-z sebagai x-y), titik nol = titik kaki; k = -1 kanan, 1 kiri; s = ukuran */
export function garisTelapak(k, s) { const p = new T.Shape(); p.setFromPoints(new T.CatmullRomCurve3([[0.036, -0.045], [0.043, 0.0], [0.047, 0.05], [0.056, 0.105], [0.046, 0.142], [0.0, 0.152], [-0.044, 0.142], [-0.053, 0.108], [-0.04, 0.05], [-0.035, 0.0], [-0.034, -0.045], [0, -0.068]].map(([x, z]) => new T.Vector3(x * -k * s, z * s, 0)), true).getPoints(48).map((q) => new T.Vector2(q.x, q.y))); return p; }
