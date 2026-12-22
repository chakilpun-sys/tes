'use strict';
const assert = require('assert');

process.env.GEMINI_API_KEY = 'unit-test-key';
process.env.GEMINI_MODEL_TTS = 'gemini-3.8-flash-tts';
const requests = [];
global.fetch = async (url, options) => {
  requests.push({ url: String(url), body: JSON.parse(options.body) });
  const audio = Buffer.from('uji-audio').toString('base64');
  return {
    ok: true,
    text: async () => JSON.stringify({
      candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: audio } }] } }]
    })
  };
};

const { suara } = require('./gemini');

(async () => {
  const hasil = await suara('Narator: Ini pembuka.\nObjek: Saya menyela.', {
    gaya: 'Petunjuk ini tidak boleh masuk ke dialog dua penutur.',
    penutur: [
      { nama: 'Narator', suara: 'Kore', gaya: 'calm and clear, conversational Indonesian' },
      { nama: 'Objek', suara: 'Puck', gaya: 'playful, expressive, child-friendly' }
    ]
  });

  assert.strictEqual(requests.length, 1);
  const req = requests[0].body;
  assert.deepStrictEqual(req.contents[0].parts.map(p => p.text), ['Ini pembuka.', 'Saya menyela.']);
  assert.deepStrictEqual(req.contents[0].parts.map(p => p.speechMetadata), [
    { speaker: 'Narator', style: 'calm and clear, conversational Indonesian' },
    { speaker: 'Objek', style: 'playful, expressive, child-friendly' }
  ]);
  assert.deepStrictEqual(req.generationConfig.speechConfig.multiSpeakerVoiceConfig.speakerVoiceConfigs, [
    { speaker: 'Narator', voiceConfig: { voice: 'Kore' } },
    { speaker: 'Objek', voiceConfig: { voice: 'Puck' } }
  ]);
  assert.strictEqual(hasil.rate, 24000);
  assert(hasil.pcm.length > 0);

  await assert.rejects(
    () => suara('Narator: Halo.\nAsing: Hai.', { penutur: [
      { nama: 'Narator', suara: 'Kore' }, { nama: 'Objek', suara: 'Puck' }
    ] }),
    /Nama penutur tidak terdaftar/
  );
  await assert.rejects(
    () => suara('Narator: Halo.', { penutur: [{ nama: 'Narator', suara: 'Kore' }] }),
    /tepat dua/
  );

  requests.length = 0;
  await suara('Halo.', { suara: 'Puck' });
  assert.deepStrictEqual(requests[0].body.generationConfig.speechConfig.voiceConfig, { voice: 'Puck' });
  console.log('TTS_MULTI_OK');
})().catch((e) => { console.error(e); process.exit(1); });
