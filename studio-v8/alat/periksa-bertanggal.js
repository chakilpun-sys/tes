#!/usr/bin/env node
'use strict';
/**
 * Pemeriksa daftar seri bertanggal (stok/bertanggal.json di repo privat). Tanpa kuota dan tanpa jaringan.
 *   STUDIO_PRIVAT=/jalur/repo-privat node alat/periksa-bertanggal.js [akun]     bawaan akun: 3d
 * BERAT = episode itu tidak akan jadi, ringan = jadi tetapi tidak persis seperti idenya. Yang dicetak hanya id dan tanggal, bukan isi cerita. Kode keluar 1 bila ada yang berat.
 */
const T = require('../pipeline/seri-tanggal'), akun = process.argv[2] || '3d', d = T.daftar()[akun], h = T.periksa(akun);
if (d) for (const e of d.episode || []) { const t = new Date(Date.parse(d.acuan) + e.hari * 86400e3); console.log(`${Number.isFinite(+t) ? t.toISOString().slice(0, 10) : '(tanggal?)'}  H${e.hari ? (e.hari > 0 ? '+' : '') + e.hari : ''}`.padEnd(18), String(e.id).padEnd(12), e.naskah ? 'berkas ' + e.naskah : e.butuhNaskah ? 'menunggu naskah' : 'ditulis penulis dari idenya', e.manual ? '(tekan Post sendiri)' : ''); }
console.log(`\n${h.episode} episode, ${h.berkas} sudah punya berkas naskah`); for (const x of h.berat) console.log('BERAT   ' + x); for (const x of h.ringan) console.log('ringan  ' + x); console.log(`${h.berat.length} berat, ${h.ringan.length} ringan`); process.exit(h.berat.length ? 1 : 0);
