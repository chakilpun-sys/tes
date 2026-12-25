'use strict';
/**
 * Arahan ucapan tokoh keluarga untuk penulis otomatis. NADA disatukan ke pipeline/suara-rumah.js; NADA_TOKOH = nada yang boleh dipilih tiap tokoh.
 * Nada lama (marah, igau, komando, selidik, kaget, semangat, panik, polos, keceplosan) tetap di suara-rumah.js dan tidak diubah.
 */
const D = 'natural everyday Indonesian', BP = 'an Indonesian father in his forties, warm low voice', IB = 'an Indonesian mother in her thirties', NN = 'a sweet Indonesian grandmother, a little shaky', KK = 'an Indonesian grandfather, slow and gravelly';
const NADA = {
  bapak_biasa: `${BP}, relaxed and matter-of-fact, ${D}`,
  bapak_gengsi: `${BP}, overconfident and a bit too loud, protecting his pride, comic, ${D}`,
  bapak_kesal: `${BP}, annoyed and complaining, comic, never scary, ${D}`,
  bapak_panik: `${BP}, caught red-handed, stammering slightly, talking too fast, ${D}`,
  bapak_pelan: `${BP}, small guilty voice, hoping nobody hears, ${D}`,
  ibu_biasa: `${IB}, calm and practical, ${D}`,
  ibu_manis: `${IB}, suspiciously sweet and slow, the calm before the storm, comic, ${D}`,
  ibu_curiga: `${IB}, stopping mid-task, suddenly suspicious, quiet and slow, ${D}`,
  ibu_panik: `${IB}, hurried and worried, slightly out of breath, comic, ${D}`,
  nenek_biasa: `${NN}, gentle and kind, slow, ${D}`,
  nenek_heran: `${NN}, sincerely puzzled, ${D}`,
  nenek_semangat: `${NN}, delighted, insisting, ${D}`,
  kakek_biasa: `${KK}, telling an old story, dry humour, ${D}`,
  kakek_bangga: `${KK}, proud and exaggerating, ${D}`,
  kakek_kesal: `${KK}, grumbling, comic, ${D}`,
  karin_pelan: `a small girl about five, distracted and quiet, busy with something, high light child voice, ${D}`,
  adik_senang: `a little boy about four, giggling and proud, tiny high voice, ${D}`
};
const NADA_TOKOH = {
  bapak: ['bapak_biasa', 'bapak_gengsi', 'bapak_kesal', 'bapak_panik', 'bapak_pelan', 'gengsi', 'ngeles', 'jumawa'],
  ibu: ['marah', 'ibu_biasa', 'ibu_manis', 'ibu_curiga', 'ibu_panik', 'igau'],
  karin: ['komando', 'selidik', 'kaget', 'semangat', 'karin_pelan'],
  adik: ['panik', 'polos', 'keceplosan', 'adik_senang'],
  nenek: ['nenek_biasa', 'nenek_heran', 'nenek_semangat'],
  kakek: ['kakek_biasa', 'kakek_bangga', 'kakek_kesal']
};
const NADA_PENCERITA = ['cerita', 'usil', 'heran', 'datar', 'bisik', 'tegang', 'pasrah'];
module.exports = { NADA, NADA_TOKOH, NADA_PENCERITA };
