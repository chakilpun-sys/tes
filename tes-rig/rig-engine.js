/**
 * rig-engine.js v8.0.0
 * Mesin animasi vektor 30 FPS dengan Texture Atlas, Auto-Anchor Benda,
 * Anti-Tabrakan Tokoh, Lip-Sync, dan Balon Celetukan.
 */
(function () {
  'use strict';

  const EXPECTED_VERSION = '8.0.0';

  const Tween = {
    clamp: function (v, min, max) { return Math.max(min, Math.min(max, v)); },
    lerp: function (a, b, t) { return a + (b - a) * t; },
    easeInOutCubic: function (t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    },
    easeOutBack: function (t) {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
  };

  function checkModuleIntegrity() {
    const mismatched = [];
    if (!window.NICHE_CONFIG || window.NICHE_CONFIG.version !== EXPECTED_VERSION) {
      mismatched.push(`niche-config.js (${window.NICHE_CONFIG ? window.NICHE_CONFIG.version : 'hilang'})`);
    }
    if (!window.LIB_BACKGROUNDS || window.LIB_BACKGROUNDS.version !== EXPECTED_VERSION) {
      mismatched.push(`lib-backgrounds.js (${window.LIB_BACKGROUNDS ? window.LIB_BACKGROUNDS.version : 'hilang'})`);
    }
    if (!window.LIB_ASSETS || window.LIB_ASSETS.version !== EXPECTED_VERSION) {
      mismatched.push(`lib-assets.js (${window.LIB_ASSETS ? window.LIB_ASSETS.version : 'hilang'})`);
    }
    return {
      ok: mismatched.length === 0,
      expected: EXPECTED_VERSION,
      mismatched: mismatched
    };
  }

  function computeLipSyncPhase(active, localT, text) {
    if (!active || !text) return 0;
    const speed = 13.5;
    const wave = Math.abs(Math.sin(localT * speed) * Math.cos(localT * 5.3));
    return Tween.clamp(wave * 1.15, 0, 1);
  }

  function blendPosesInto(target, fromPose, toPose, t) {
    const keys = ['badanTilt', 'kepalaTilt', 'lenganKiri', 'lenganKanan', 'kakiKiri', 'kakiKanan', 'bobOffset'];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      target[k] = Tween.lerp(fromPose[k] || 0, toPose[k] || 0, t);
    }
  }

  /**
   * Menyelesaikan posisi benda secara otomatis berdasarkan anchor latar
   * dan menggeser posisi berdiri tokoh bila ada benda di pinggir kiri/kanan.
   */
  function resolveSceneLayout(bgId, rawProps, actors) {
    const bgLib = window.LIB_BACKGROUNDS;
    const assetLib = window.LIB_ASSETS;
    const sceneMeta = (bgLib && bgLib.SCENES && bgLib.SCENES[bgId]) || {
      anchors: {
        dinding_atas: { x: 360, y: 500 },
        lantai_tengah: { x: 360, y: 955 },
        pinggir_kiri: { x: 112, y: 925 },
        pinggir_kanan: { x: 585, y: 920 },
        meja_depan: { x: 360, y: 945 }
      }
    };

    const resolvedProps = [];
    const slotUsage = {};
    let leftOccupied = false;
    let rightOccupied = false;

    (rawProps || []).forEach((item) => {
      const propId = typeof item === 'string' ? item : item.id;
      const meta = assetLib && assetLib.PROPS ? assetLib.PROPS[propId] : null;
      if (!meta) return;

      const anchorKey = (typeof item === 'object' && item.anchor) ? item.anchor : (meta.anchor || 'lantai_tengah');
      const basePt = sceneMeta.anchors[anchorKey] || sceneMeta.anchors.lantai_tengah;
      const countInSlot = slotUsage[anchorKey] || 0;
      slotUsage[anchorKey] = countInSlot + 1;

      const autoShiftX = countInSlot * (anchorKey === 'pinggir_kanan' ? -45 : 45);
      const x = (typeof item === 'object' && typeof item.x === 'number') ? item.x : (basePt.x + autoShiftX);
      const y = (typeof item === 'object' && typeof item.y === 'number') ? item.y : basePt.y;

      if (meta.blocksFeet) {
        if (x < 250) leftOccupied = true;
        if (x > 470) rightOccupied = true;
      }

      resolvedProps.push({ id: propId, x: x, y: y, anchor: anchorKey });
    });

    // Hitung posisi X aman untuk 4 tokoh agar tidak tertabrak benda pinggir
    const baseXs = [130, 275, 435, 590];
    const minX = leftOccupied ? 215 : 125;
    const maxX = rightOccupied ? 495 : 595;
    const count = actors.length;
    const safeActorXs = actors.map((a, idx) => {
      if (count <= 1) return 360;
      if (!leftOccupied && !rightOccupied) return baseXs[idx] || a.x;
      return Math.round(minX + (idx / (count - 1)) * (maxX - minX));
    });

    return { resolvedProps, safeActorXs };
  }

  function drawPropVector(ctx, prop, nowSec, strokeW) {
    const id = prop.id;
    const x = prop.x;
    const y = prop.y;
    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = strokeW || 4;
    ctx.strokeStyle = '#1b1817';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (id === 'lubang_jalan') {
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.ellipse(0, 0, 88, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(0, 4, 72, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Riak air animasi
      const ripple = (nowSec * 18) % 24;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 4, 24 + ripple, 6 + ripple * 0.25, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (id === 'pita_peresmian') {
      // Tiang kiri & kanan + pita merah
      [-95, 95].forEach((tx) => {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(tx - 7, -85, 14, 85);
        ctx.strokeRect(tx - 7, -85, 14, 85);
      });
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-90, -68);
      ctx.quadraticCurveTo(0, -52 + Math.sin(nowSec * 4) * 4, 90, -68);
      ctx.stroke();
    } else if (id === 'grafik_naik_turun') {
      // Papan gantung di dinding atas (tidak tertutup tokoh)
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(-105, -72, 210, 144);
      ctx.strokeRect(-105, -72, 210, 144);

      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GRAFIK HARGA & DOMPET', 0, -46);

      // Garis naik hijau
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-82, 15);
      ctx.lineTo(-30, -10);
      ctx.lineTo(25, -22);
      ctx.lineTo(80, -34);
      ctx.stroke();

      // Garis turun merah
      ctx.strokeStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-82, 18);
      ctx.lineTo(-25, 32);
      ctx.lineTo(30, 44);
      ctx.lineTo(80, 52);
      ctx.stroke();
    } else if (id === 'papan_proyek_baru') {
      // Tiang penyangga + papan kuning proyek
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-48, -110, 10, 110);
      ctx.fillRect(38, -110, 10, 110);

      ctx.fillStyle = '#facc15';
      ctx.fillRect(-78, -145, 156, 86);
      ctx.strokeRect(-78, -145, 156, 86);

      ctx.fillStyle = '#18181b';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PROYEK TAHAP II', 0, -116);
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('ANGGARAN CAIR', 0, -94);
      ctx.fillStyle = '#dc2626';
      ctx.fillText('MOHON BERSABAR', 0, -73);
    } else if (id === 'gerobak_kopi') {
      // Gerobak kayu + payung kecil
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-68, -92, 136, 72);
      ctx.strokeRect(-68, -92, 136, 72);

      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-56, -80, 112, 26);
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KOPI & GORENGAN', 0, -62);

      // Roda
      [-42, 42].forEach((wx) => {
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.arc(wx, -14, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else if (id === 'spanduk_protes') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-125, -55, 250, 95);
      ctx.strokeRect(-125, -55, 250, 95);
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('JANJI MANIS TERUS!', 0, -12);
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('REALISASI KAPAN?', 0, 18);
    } else if (id === 'tumpukan_berkas') {
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#f8fafc' : '#fef08a';
        ctx.fillRect(-45 + (i % 2) * 4, -22 - i * 18, 90, 18);
        ctx.strokeRect(-45 + (i % 2) * 4, -22 - i * 18, 90, 18);
      }
    } else if (id === 'kerucut_jalan') {
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(-8, -68);
      ctx.lineTo(8, -68);
      ctx.lineTo(26, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Fallback umum untuk meja_rapat / mikrofon_berita / tiang_listrik
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-85, -65, 170, 65);
      ctx.strokeRect(-85, -65, 170, 65);
    }

    ctx.restore();
  }

  function drawActorCharacter(ctx, actor, groundY, nowSec, strokeW) {
    const assetLib = window.LIB_ASSETS;
    const costume = assetLib.COSTUMES[actor.kostum] || assetLib.COSTUMES.warga_santai;
    const expr = assetLib.EXPRESSIONS[actor.ekspresi] || assetLib.EXPRESSIONS.netral;
    const skin = assetLib.SKIN_TONES[actor.kulitIdx % assetLib.SKIN_TONES.length];
    const pose = actor.pose || assetLib.POSES.netral;

    const breathe = Math.sin(nowSec * 3.2 + (actor.seed || 0)) * 2.5;
    const baseY = groundY + (pose.bobOffset || 0);

    ctx.save();
    ctx.translate(actor.x, baseY);
    ctx.lineWidth = strokeW || 4;
    ctx.strokeStyle = '#1b1817';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Bayangan lantai
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kaki kiri & kanan
    [-16, 16].forEach((kx, idx) => {
      ctx.save();
      ctx.translate(kx, -86);
      ctx.rotate(idx === 0 ? (pose.kakiKiri || 0) : (pose.kakiKanan || 0));
      ctx.fillStyle = costume.celana;
      ctx.fillRect(-11, 0, 22, 76);
      ctx.strokeRect(-11, 0, 22, 76);
      // Sepatu
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.roundRect(-13, 70, 28, 16, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Badan + Lengan + Kepala
    ctx.save();
    ctx.translate(0, -86 + breathe);
    ctx.rotate(pose.badanTilt || 0);

    // Lengan belakang
    ctx.save();
    ctx.translate(-30, -88);
    ctx.rotate(pose.lenganKiri || 0.25);
    ctx.fillStyle = costume.baju;
    ctx.beginPath();
    ctx.roundRect(-9, 0, 18, 72, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, 74, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Torso
    ctx.fillStyle = costume.baju;
    ctx.beginPath();
    ctx.roundRect(-34, -102, 68, 104, 16);
    ctx.fill();
    ctx.stroke();

    // Kerah dalam & dasi
    ctx.fillStyle = costume.dalam;
    ctx.beginPath();
    ctx.moveTo(-14, -102);
    ctx.lineTo(0, -76);
    ctx.lineTo(14, -102);
    ctx.closePath();
    ctx.fill();

    if (costume.dasi) {
      ctx.fillStyle = costume.dasi;
      ctx.beginPath();
      ctx.moveTo(-5, -88);
      ctx.lineTo(5, -88);
      ctx.lineTo(7, -42);
      ctx.lineTo(0, -34);
      ctx.lineTo(-7, -42);
      ctx.closePath();
      ctx.fill();
    }

    // Lengan depan
    ctx.save();
    ctx.translate(30, -88);
    ctx.rotate(pose.lenganKanan || -0.25);
    ctx.fillStyle = costume.baju;
    ctx.beginPath();
    ctx.roundRect(-9, 0, 18, 72, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, 74, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Kepala
    ctx.save();
    ctx.translate(0, -142);
    ctx.rotate(pose.kepalaTilt || 0);

    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Atribut Kepala (Peci, Kerudung, Helm Ojol, Ikat Kepala, Rambut)
    if (costume.topi === 'peci') {
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.roundRect(-34, -52, 68, 26, 6);
      ctx.fill();
      ctx.stroke();
    } else if (costume.topi === 'helm_ojol') {
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(0, -8, 46, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.fillRect(-44, -12, 88, 10);
    } else if (costume.topi === 'kerudung') {
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 2, 44, Math.PI * 0.85, Math.PI * 2.15);
      ctx.stroke();
      ctx.strokeStyle = '#1b1817';
      ctx.lineWidth = strokeW || 4;
    } else if (costume.topi === 'ikat_kepala') {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-42, -24, 84, 13);
      ctx.strokeRect(-42, -24, 84, 13);
    } else {
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.arc(0, -12, 41, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
    }

    // Wajah menghadap kiri/kanan
    const dir = actor.facing || 1;
    const eyeCenterX = dir * 10;

    // Alis
    ctx.strokeStyle = '#1b1817';
    ctx.lineWidth = 3.5;
    [-12, 12].forEach((ox, idx) => {
      const tilt = idx === 0 ? expr.alis : -expr.alis;
      ctx.beginPath();
      ctx.moveTo(eyeCenterX + ox - 8, -14 - tilt * 0.4);
      ctx.lineTo(eyeCenterX + ox + 8, -14 + tilt * 0.4);
      ctx.stroke();
    });

    // Mata
    [-12, 12].forEach((ox) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(eyeCenterX + ox, -2, expr.mata === 'lebar' ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(eyeCenterX + ox + dir * 1.5, -2, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Mulut + Lip-Sync
    const open = actor.talkOpen || 0;
    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#1b1817';
    ctx.lineWidth = 3;
    if (open > 0.08) {
      ctx.beginPath();
      ctx.ellipse(eyeCenterX, 18, 9, 3 + open * 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr.mulut === 'senyum') {
      ctx.beginPath();
      ctx.arc(eyeCenterX, 13, 10, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (expr.mulut === 'murung' || expr.mulut === 'geram') {
      ctx.beginPath();
      ctx.arc(eyeCenterX, 24, 10, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(eyeCenterX - 9, 18);
      ctx.lineTo(eyeCenterX + 9, 18);
      ctx.stroke();
    }

    ctx.restore(); // Kepala
    ctx.restore(); // Badan
    ctx.restore(); // Actor
  }

  function drawDialogueBubble(ctx, actor, dialogue) {
    if (!dialogue || !dialogue.text) return;
    const scale = dialogue.popScale || 1;
    const bx = Tween.clamp(actor.x, 185, 535);
    const by = 585;

    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(scale, scale);

    ctx.font = 'bold 21px sans-serif';
    const textW = Math.max(170, ctx.measureText(dialogue.text).width + 44);
    const boxW = Math.min(340, textW);
    const boxH = 74;

    // Kotak balon
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#1b1817';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 16);
    ctx.fill();
    ctx.stroke();

    // Ekor menunjuk ke kepala tokoh
    const tailOffset = Tween.clamp(actor.x - bx, -boxW / 2 + 24, boxW / 2 - 24);
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.moveTo(tailOffset - 12, boxH / 2 - 2);
    ctx.lineTo(tailOffset, boxH / 2 + 18);
    ctx.lineTo(tailOffset + 12, boxH / 2 - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Label pembicara
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(dialogue.speakerName || '').toUpperCase(), 0, -12);

    // Teks celetukan
    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(dialogue.text, 0, 16);

    ctx.restore();
  }

  function createStudioRenderer(canvas, cfg) {
    const ctx = canvas.getContext('2d');
    const w = cfg.gaya.width || 720;
    const h = cfg.gaya.height || 1280;
    const strokeW = cfg.gaya.strokeWidth || 4;

    function renderScene(opts) {
      const nowSec = opts.nowSec || 0;
      const bgId = opts.bgId || 'jalan';
      const cam = opts.camera || { zoom: 1, panX: 0, panY: 0, shake: 0 };
      const actors = opts.actors || [];

      const layout = resolveSceneLayout(bgId, opts.props || [], actors);
      const sceneMeta = (window.LIB_BACKGROUNDS && window.LIB_BACKGROUNDS.SCENES[bgId]) || { groundY: 940 };
      const groundY = sceneMeta.groundY || 940;

      ctx.save();
      ctx.clearRect(0, 0, w, h);

      // Transformasi kamera (Zoom + Pan)
      ctx.translate(w / 2 + (cam.panX || 0), h / 2 + (cam.panY || 0));
      ctx.scale(cam.zoom || 1, cam.zoom || 1);
      ctx.translate(-w / 2, -h / 2);

      // 1. Latar Berlapis
      if (window.LIB_BACKGROUNDS) {
        window.LIB_BACKGROUNDS.drawBackground(ctx, bgId, opts.timeOfDay || 'pagi', opts.weather || 'cerah', nowSec, w, h);
      }

      // 2. Benda lapisan dinding & lantai belakang (dinding_atas, lantai_tengah)
      layout.resolvedProps.forEach((p) => {
        if (p.anchor === 'dinding_atas' || p.anchor === 'lantai_tengah') {
          drawPropVector(ctx, p, nowSec, strokeW);
        }
      });

      // 3. Keempat Tokoh dengan posisi X aman anti-tabrakan
      actors.forEach((actor, idx) => {
        const clone = Object.assign({}, actor, { x: layout.safeActorXs[idx] });
        drawActorCharacter(ctx, clone, groundY, nowSec, strokeW);
      });

      // 4. Benda pinggir kiri/kanan & meja depan
      layout.resolvedProps.forEach((p) => {
        if (p.anchor !== 'dinding_atas' && p.anchor !== 'lantai_tengah') {
          drawPropVector(ctx, p, nowSec, strokeW);
        }
      });

      // 5. Hujan (jika weather === 'hujan')
      if (opts.showRain || opts.weather === 'hujan') {
        ctx.save();
        ctx.strokeStyle = 'rgba(219, 234, 254, 0.55)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 65; i++) {
          const rx = ((i * 73 + nowSec * 240) % (w + 80)) - 40;
          const ry = ((i * 137 + nowSec * 820) % (h + 80)) - 40;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 8, ry + 26);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 6. Balon celetukan tokoh
      if (opts.dialogue) {
        const spIdx = Tween.clamp(opts.dialogue.speakerIdx || 0, 0, Math.max(0, actors.length - 1));
        const speakerClone = Object.assign({}, actors[spIdx], { x: layout.safeActorXs[spIdx] });
        drawDialogueBubble(ctx, speakerClone, opts.dialogue);
      }

      ctx.restore();

      // 7. Watermark & Banner Episode (selalu statis di bingkai atas)
      if (opts.label) {
        ctx.save();
        ctx.fillStyle = 'rgba(20, 18, 17, 0.72)';
        ctx.beginPath();
        ctx.roundRect(24, 56, 360, 42, 10);
        ctx.fill();
        ctx.fillStyle = '#f2c14e';
        ctx.font = 'bold 17px sans-serif';
        ctx.fillText(opts.label, 40, 83);
        ctx.restore();
      }
    }

    return { renderScene: renderScene };
  }

  window.RIG_ENGINE = {
    version: EXPECTED_VERSION,
    Tween: Tween,
    checkModuleIntegrity: checkModuleIntegrity,
    computeLipSyncPhase: computeLipSyncPhase,
    blendPosesInto: blendPosesInto,
    resolveSceneLayout: resolveSceneLayout,
    createStudioRenderer: createStudioRenderer
  };
})();
