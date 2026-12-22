'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const worker = fs.readFileSync(path.join(__dirname, 'worker.js'), 'utf8');
const produksi = fs.readFileSync(path.join(__dirname, '..', 'pipeline', 'produksi.js'), 'utf8');

// Video profil non-Satir hanya berstatus uji jika metadata memang menandainya sebagai uji.
assert(worker.includes("status: d.video.profil && d.video.profil !== 'satir' && d.video.ujiGaya !== false ? 'uji_gaya' : 'menunggu'"),
  'Produksi reguler profil non-Satir harus masuk status menunggu, bukan uji_gaya');
// Gerbang penerimaan gaya tidak boleh mengizinkan video produksi reguler.
assert(worker.includes("if (!v.profil || v.profil === 'satir' || v.ujiGaya === false) throw new Error('Penerimaan hanya berlaku untuk video uji gaya');"),
  'Tombol penerimaan harus menolak video Satir dan video produksi reguler');
// Metadata produksi harus mempertahankan mode uji/produksi.
assert(produksi.includes("ujiGaya: prof.nama !== 'satir' && setelan.ujiGaya !== false"),
  'Pipeline harus menyimpan mode ujiGaya pada metadata video');
// Revisi harus mempertahankan mode asal.
assert(worker.includes("v.ujiGaya === false ? 'produksi' : 'uji'"),
  'Revisi harus mempertahankan mode produksi atau uji asal');
console.log('OK: kontrak status uji/produksi dan penerimaan gaya 3D');
