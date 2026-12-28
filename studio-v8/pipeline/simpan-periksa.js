'use strict';
/** Dijalankan workflow sesudah produksi (juga saat gagal): berkas pemeriksaan -> repo privat, pengganti Artifacts yang bisa diunduh siapa saja. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const d = path.join(__dirname, '..', 'keluaran'); if (!fs.existsSync(d)) return console.log('[periksa] tidak ada keluaran');
  const nama = `${String(process.env.JOB_ID || 'manual').replace(/[^\w-]/g, '_')}-${process.env.GITHUB_RUN_ID || Date.now()}${Number(process.env.GITHUB_RUN_ATTEMPT) > 1 ? '-u' + process.env.GITHUB_RUN_ATTEMPT : ''}.tar.gz`, f = path.join(require('os').tmpdir(), nama);
  execFileSync('tar', ['-czf', f, '--exclude=*.mp4', '-C', path.dirname(d), 'keluaran']); console.log('[periksa]', (await require('./gudang').simpanPeriksa(f, nama)) ? 'tersimpan di repo privat: ' + nama : 'dilewati');
})().catch((e) => console.warn('[periksa] gagal (tidak menggagalkan produksi):', e.message));
