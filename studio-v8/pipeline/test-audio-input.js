'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const audio = require('./audio');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-v8-audio-'));
try {
  const wavAsli = path.join(dir, 'asli.wav');
  const wavSalinan = path.join(dir, 'salinan.wav');
  const pcmMentah = path.join(dir, 'pcm.wav');

  audio.tulisWav(wavAsli, [new Float32Array([0, 0.2, -0.2, 0.1])], 24000);
  const bytesWav = fs.readFileSync(wavAsli);
  audio.simpanTtsMentah(bytesWav, 24000, wavSalinan);
  assert.deepStrictEqual(fs.readFileSync(wavSalinan), bytesWav, 'WAV lengkap harus disalin tanpa dibungkus ulang');

  const pcm = Buffer.alloc(8);
  pcm.writeInt16LE(0, 0);
  pcm.writeInt16LE(6000, 2);
  pcm.writeInt16LE(-6000, 4);
  pcm.writeInt16LE(2000, 6);
  audio.simpanTtsMentah(pcm, 24000, pcmMentah);
  const hasil = fs.readFileSync(pcmMentah);
  assert.strictEqual(hasil.toString('ascii', 0, 4), 'RIFF');
  assert.strictEqual(hasil.toString('ascii', 8, 12), 'WAVE');
  assert.strictEqual(audio.bacaWav(pcmMentah).sr, 24000);
  assert.strictEqual(audio.bacaWav(pcmMentah).kanal[0].length, 4);

  console.log('AUDIO_INPUT_OK', JSON.stringify({ wav: bytesWav.length, pcm: hasil.length }));
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
