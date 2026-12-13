(() => {
  'use strict';

  const EXPECTED_VERSION = '7.1.0';
  window.STUDIO_MODULES = window.STUDIO_MODULES || {};
  window.STUDIO_MODULES['rig-engine'] = EXPECTED_VERSION;

  const REQUIRED_MODULES = ['niche-config', 'rig-engine', 'lib-assets'];

  function checkModuleIntegrity() {
    const mismatched = [];
    for (let i = 0; i < REQUIRED_MODULES.length; i++) {
      const mod = REQUIRED_MODULES[i];
      const ver = window.STUDIO_MODULES[mod];
      if (ver !== EXPECTED_VERSION) {
        mismatched.push(`${mod} (${ver || 'hilang'})`);
      }
    }
    return {
      ok: mismatched.length === 0,
      expected: EXPECTED_VERSION,
      mismatched
    };
  }

  // Matematika & Tween murni (Zero-GC)
  const Tween = {
    clamp(v, min, max) {
      return v < min ? min : (v > max ? max : v);
    },
    lerp(a, b, t) {
      return a + (b - a) * t;
    },
    easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    },
    easeOutBack(t) {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    progress(now, start, end) {
      if (end <= start) return now >= end ? 1 : 0;
      return this.clamp((now - start) / (end - start), 0, 1);
    }
  };

  function drawRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, radius);
    } else {
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }
  }

  function makePartPath(x, y, w, h, r) {
    const p = new Path2D();
    const rad = Math.min(r, w / 2, h / 2);
    p.moveTo(x + rad, y);
    p.lineTo(x + w - rad, y);
    p.quadraticCurveTo(x + w, y, x + w, y + rad);
    p.lineTo(x + w, y + h - rad);
    p.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    p.lineTo(x + rad, y + h);
    p.quadraticCurveTo(x, y + h, x, y + h - rad);
    p.lineTo(x, y + rad);
    p.quadraticCurveTo(x, y, x + rad, y);
    p.closePath();
    return p;
  }

  // Proporsi 4 kepala sesuai Lembar Gaya
  const HEAD_H = 72;
  const RIG = {
    headW: HEAD_H * 1.1,
    headH: HEAD_H * 1.0,
    torsoW: HEAD_H * 0.86,
    torsoH: HEAD_H * 1.3,
    thighLen: HEAD_H * 0.85,
    shinLen: HEAD_H * 0.85,
    legW: 23,
    upperArmLen: HEAD_H * 0.65,
    foreArmLen: HEAD_H * 0.65,
    armW: 19
  };

  const PATHS = (() => {
    const head = makePartPath(-RIG.headW / 2, -RIG.headH, RIG.headW, RIG.headH, 25);
    const headShade = makePartPath(-RIG.headW / 2, -RIG.headH, RIG.headW * 0.34, RIG.headH, 19);

    const torso = makePartPath(-RIG.torsoW / 2, -RIG.torsoH, RIG.torsoW, RIG.torsoH, 17);
    const torsoShade = makePartPath(-RIG.torsoW / 2, -RIG.torsoH, RIG.torsoW * 0.34, RIG.torsoH, 13);

    const thigh = makePartPath(-RIG.legW / 2, -4, RIG.legW, RIG.thighLen + 8, 11);
    const thighShade = makePartPath(-RIG.legW / 2, -4, RIG.legW * 0.38, RIG.thighLen + 8, 8);

    const shin = makePartPath(-RIG.legW * 0.46, -4, RIG.legW * 0.92, RIG.shinLen + 8, 10);
    const shinShade = makePartPath(-RIG.legW * 0.46, -4, RIG.legW * 0.35, RIG.shinLen + 8, 7);

    const shoe = makePartPath(-11, -8, 35, 17, 8);
    const shoeShade = makePartPath(-11, 1, 35, 8, 4);

    const upperArm = makePartPath(-RIG.armW / 2, -4, RIG.armW, RIG.upperArmLen + 8, 9);
    const upperArmShade = makePartPath(-RIG.armW / 2, -4, RIG.armW * 0.38, RIG.upperArmLen + 8, 7);

    const foreArm = new Path2D();
    const faLen = RIG.foreArmLen + 4;
    foreArm.moveTo(-8.5, -2);
    foreArm.quadraticCurveTo(-8.5, -8, 0, -8);
    foreArm.quadraticCurveTo(8.5, -8, 8.5, -2);
    foreArm.lineTo(6.2, faLen);
    foreArm.quadraticCurveTo(0, faLen + 4, -6.2, faLen);
    foreArm.closePath();

    const foreArmShade = new Path2D();
    foreArmShade.moveTo(-8.5, -2);
    foreArmShade.lineTo(-2, -2);
    foreArmShade.lineTo(-1.5, faLen + 1);
    foreArmShade.lineTo(-6.2, faLen);
    foreArmShade.closePath();

    const hand = new Path2D();
    hand.moveTo(-6.2, -2);
    hand.lineTo(6.2, -2);
    hand.quadraticCurveTo(12, 2, 12, 7.5);
    hand.quadraticCurveTo(12, 12, 7.5, 12);
    hand.lineTo(7.5, 20);
    hand.quadraticCurveTo(7.5, 24, 1, 24);
    hand.lineTo(-4, 24);
    hand.quadraticCurveTo(-8.5, 23, -8, 15);
    hand.closePath();

    const handShade = new Path2D();
    handShade.moveTo(-6.2, -2);
    handShade.lineTo(-1, -2);
    handShade.lineTo(-2, 24);
    handShade.lineTo(-4, 24);
    handShade.quadraticCurveTo(-8.5, 23, -8, 15);
    handShade.closePath();

    const phone = makePartPath(-7, -18, 14, 24, 3);

    return {
      head, headShade, torso, torsoShade,
      thigh, thighShade, shin, shinShade, shoe, shoeShade,
      upperArm, upperArmShade, foreArm, foreArmShade, hand, handShade,
      phone
    };
  })();

  const POSE_KEYS = ['torso', 'head', 'lThigh', 'lShin', 'rThigh', 'rShin', 'lUpper', 'lFore', 'rUpper', 'rFore'];

  function fillWalkPose(dst, phase) {
    const s = Math.sin(phase * Math.PI * 2);
    const c = Math.cos(phase * Math.PI * 2);
    dst.torso = 0.08 + Math.abs(c) * 0.03;
    dst.head = -0.04;
    dst.lThigh = s * 0.48;
    dst.lShin = Math.max(0, -s * 0.55) + 0.12;
    dst.rThigh = -s * 0.48;
    dst.rShin = Math.max(0, s * 0.55) + 0.12;
    dst.lUpper = -s * 0.42;
    dst.lFore = -0.28 - Math.max(0, -s) * 0.2;
    dst.rUpper = s * 0.42;
    dst.rFore = -0.28 - Math.max(0, s) * 0.2;
  }

  function fillRunPose(dst, phase) {
    const s = Math.sin(phase * Math.PI * 2);
    const c = Math.cos(phase * Math.PI * 2);
    dst.torso = 0.22 + Math.abs(c) * 0.05;
    dst.head = -0.12;
    dst.lThigh = s * 0.78;
    dst.lShin = Math.max(0.15, -s * 0.95) + 0.22;
    dst.rThigh = -s * 0.78;
    dst.rShin = Math.max(0.15, s * 0.95) + 0.22;
    dst.lUpper = -s * 0.72;
    dst.lFore = -0.85;
    dst.rUpper = s * 0.72;
    dst.rFore = -0.85;
  }

  function blendPosesInto(dst, a, b, t) {
    for (let i = 0; i < POSE_KEYS.length; i++) {
      const k = POSE_KEYS[i];
      dst[k] = a[k] + (b[k] - a[k]) * t;
    }
  }

  function createStudioRenderer(canvas, config) {
    const W = config.gaya.lebar;
    const H = config.gaya.tinggi;
    const FPS = config.gaya.fps;
    const pal = config.gaya.palet;
    const strokeCol = config.gaya.garisWarna;
    const baseLineW = config.gaya.garisTebal;
    const groundY = Math.round(H * 0.70); // 896 px

    const ctx = canvas.getContext('2d', { alpha: false });

    // Offscreen latar statis (siang & hujan)
    const bgDay = document.createElement('canvas');
    bgDay.width = W;
    bgDay.height = H;
    const bgRain = document.createElement('canvas');
    bgRain.width = W;
    bgRain.height = H;

    function buildBg(target, rainy) {
      const c = target.getContext('2d');
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = strokeCol;
      c.lineWidth = baseLineW;

      c.fillStyle = rainy ? pal.langitHujan : pal.langitSiang;
      c.fillRect(0, 0, W, groundY);

      if (!rainy) {
        c.fillStyle = pal.kuning;
        c.beginPath();
        c.arc(570, 215, 42, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }

      // Bukit jauh berlapis
      c.fillStyle = rainy ? pal.bukitHujan : pal.bukit;
      c.beginPath();
      c.moveTo(0, groundY);
      c.lineTo(0, groundY - 170);
      c.quadraticCurveTo(210, groundY - 250, 440, groundY - 160);
      c.quadraticCurveTo(600, groundY - 220, W, groundY - 175);
      c.lineTo(W, groundY);
      c.closePath();
      c.fill();
      c.stroke();

      // Rumput & tanah
      c.fillStyle = pal.rumput;
      c.fillRect(0, groundY, W, 24);
      c.beginPath();
      c.moveTo(0, groundY);
      c.lineTo(W, groundY);
      c.stroke();

      c.fillStyle = pal.tanah;
      c.fillRect(0, groundY + 24, W, 175);
      c.beginPath();
      c.moveTo(0, groundY + 24);
      c.lineTo(W, groundY + 24);
      c.stroke();

      c.fillStyle = pal.tanahDalam;
      c.fillRect(0, groundY + 199, W, H - (groundY + 199));
      c.beginPath();
      c.moveTo(0, groundY + 199);
      c.quadraticCurveTo(360, groundY + 186, W, groundY + 202);
      c.stroke();
    }

    // Offscreen awan untuk gerak sekitar (ambient drift)
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = 220;
    cloudCanvas.height = 90;
    (function buildCloudSprite() {
      const c = cloudCanvas.getContext('2d');
      c.strokeStyle = strokeCol;
      c.lineWidth = baseLineW;
      c.fillStyle = pal.awan;
      c.beginPath();
      c.arc(70, 52, 24, 0, Math.PI * 2);
      c.arc(105, 42, 32, 0, Math.PI * 2);
      c.arc(142, 52, 24, 0, Math.PI * 2);
      c.closePath();
      c.fill();
      c.stroke();
    })();

    // Offscreen siluet keramaian & ubin hujan (tiled)
    const crowdCanvas = document.createElement('canvas');
    crowdCanvas.width = W;
    crowdCanvas.height = 200;
    (function buildCrowd() {
      const c = crowdCanvas.getContext('2d');
      c.fillStyle = pal.siluetMassa;
      for (let i = 0; i < 11; i++) {
        const cx = 50 + i * 62;
        const ch = 115 + (i % 3) * 16;
        drawRoundRect(c, cx - 21, 200 - ch + 35, 42, ch - 35, 15);
        c.fill();
        c.beginPath();
        c.arc(cx, 200 - ch + 17, 18, 0, Math.PI * 2);
        c.fill();
      }
    })();

    const rainTile = document.createElement('canvas');
    rainTile.width = 360;
    rainTile.height = 640;
    (function buildRain() {
      const c = rainTile.getContext('2d');
      c.strokeStyle = pal.hujanGaris;
      c.lineWidth = 2.5;
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i < 26; i++) {
        const rx = (i * 67 + 19) % 350;
        const ry = (i * 113 + 23) % 615;
        c.moveTo(rx, ry);
        c.lineTo(rx - 5, ry + 22);
      }
      c.stroke();
    })();

    buildBg(bgDay, false);
    buildBg(bgRain, true);

    function partFillStroke(path, shadePath, fillCol) {
      ctx.fillStyle = fillCol;
      ctx.fill(path);
      if (shadePath) {
        ctx.fillStyle = pal.bayangan;
        ctx.fill(shadePath);
      }
      ctx.strokeStyle = strokeCol;
      ctx.stroke(path);
    }

    function drawLeg(ox, oy, thighAng, shinAng, pantCol, shoeCol) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(thighAng);
      partFillStroke(PATHS.thigh, PATHS.thighShade, pantCol);

      ctx.translate(0, RIG.thighLen);
      ctx.rotate(shinAng);
      partFillStroke(PATHS.shin, PATHS.shinShade, pantCol);

      ctx.translate(0, RIG.shinLen);
      ctx.rotate(-(thighAng + shinAng));
      partFillStroke(PATHS.shoe, PATHS.shoeShade, shoeCol);
      ctx.restore();
    }

    function drawArm(ox, oy, upperAng, foreAng, sleeveCol, skinCol, handItem) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(upperAng);
      partFillStroke(PATHS.upperArm, PATHS.upperArmShade, sleeveCol);

      ctx.translate(0, RIG.upperArmLen);
      ctx.rotate(foreAng);
      partFillStroke(PATHS.foreArm, PATHS.foreArmShade, skinCol);

      ctx.translate(0, RIG.foreArmLen);
      partFillStroke(PATHS.hand, PATHS.handShade, skinCol);

      if (handItem === 'hp') {
        ctx.save();
        ctx.translate(8, 6);
        ctx.rotate(-0.35);
        partFillStroke(PATHS.phone, null, pal.hitamArang);
        ctx.fillStyle = pal.langitSiang;
        ctx.fillRect(-4, -14, 8, 16);
        ctx.restore();
      }
      ctx.restore();
    }

    function drawTorsoCostume(costume) {
      const topCol = pal[costume.topColor] || pal.putihKain;
      const botCol = pal[costume.bottomColor] || pal.biru;
      const strCol = pal[costume.stripeColor] || pal.kuning;

      partFillStroke(PATHS.torso, PATHS.torsoShade, topCol);

      ctx.save();
      ctx.clip(PATHS.torso);

      if (costume.torsoProp === 'sarung') {
        ctx.fillStyle = botCol;
        ctx.fillRect(-RIG.torsoW / 2, -RIG.torsoH * 0.44, RIG.torsoW, RIG.torsoH * 0.46);
        ctx.fillStyle = strCol;
        ctx.fillRect(-RIG.torsoW / 2, -RIG.torsoH * 0.30, RIG.torsoW, 8);
      } else if (costume.torsoProp === 'jas_dasi') {
        // Kemeja putih segitiga & dasi merah
        ctx.fillStyle = pal.putihKain;
        ctx.beginPath();
        ctx.moveTo(-12, -RIG.torsoH);
        ctx.lineTo(14, -RIG.torsoH);
        ctx.lineTo(4, -RIG.torsoH * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = strCol;
        ctx.fillRect(1, -RIG.torsoH + 6, 6, 36);
      } else if (costume.torsoProp === 'seragam_lencana') {
        // Sabuk polisi & lencana kuning
        ctx.fillStyle = pal.hitamArang;
        ctx.fillRect(-RIG.torsoW / 2, -26, RIG.torsoW, 11);
        ctx.fillStyle = strCol;
        ctx.fillRect(8, -RIG.torsoH + 22, 11, 11);
      } else if (costume.torsoProp === 'jaket_ojol') {
        // Garis hitam & reflektif kuning ojol
        ctx.fillStyle = pal.hitamArang;
        ctx.fillRect(-RIG.torsoW / 2, -RIG.torsoH * 0.36, RIG.torsoW, RIG.torsoH * 0.38);
        ctx.fillStyle = strCol;
        ctx.fillRect(-RIG.torsoW / 2, -RIG.torsoH * 0.42, RIG.torsoW, 7);
      } else if (costume.torsoProp === 'celemek') {
        // Celemek pedagang
        ctx.fillStyle = pal.kremKartu;
        ctx.fillRect(-16, -RIG.torsoH * 0.65, 32, RIG.torsoH * 0.65);
      } else if (costume.torsoProp === 'daster_motif') {
        // Motif bulat sederhana pada daster
        ctx.fillStyle = strCol;
        ctx.beginPath();
        ctx.arc(-10, -60, 6, 0, Math.PI * 2);
        ctx.arc(12, -45, 6, 0, Math.PI * 2);
        ctx.arc(-6, -24, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (costume.torsoProp === 'kaos_garis') {
        ctx.fillStyle = strCol;
        ctx.fillRect(-RIG.torsoW / 2, -55, RIG.torsoW, 10);
      }

      if (costume.torsoProp !== 'sarung') {
        ctx.fillStyle = botCol;
        ctx.fillRect(-RIG.torsoW / 2, -20, RIG.torsoW, 22);
      }

      ctx.fillStyle = pal.bayangan;
      ctx.fillRect(-RIG.torsoW / 2, -RIG.torsoH, RIG.torsoW * 0.34, RIG.torsoH);
      ctx.restore();

      ctx.strokeStyle = strokeCol;
      ctx.stroke(PATHS.torso);
    }

    function drawHeadCostume(costume, skinCol, hairCol, expr, isBlinking) {
      // Kerudung belakang jika ibu-ibu
      if (costume.headgear === 'kerudung') {
        ctx.fillStyle = pal.merah;
        ctx.beginPath();
        ctx.arc(-4, -RIG.headH * 0.52, RIG.headW * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      partFillStroke(PATHS.head, PATHS.headShade, skinCol);

      // Rambut sesuai gaya kostum
      ctx.fillStyle = hairCol;
      if (costume.hairStyle === 'uban_samping') {
        ctx.beginPath();
        ctx.arc(-27, -RIG.headH + 22, 15, 0, Math.PI * 2);
        ctx.arc(-13, -RIG.headH + 10, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (costume.hairStyle === 'klimis' || costume.hairStyle === 'rapi') {
        ctx.beginPath();
        ctx.arc(0, -RIG.headH + 14, RIG.headW * 0.48, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (costume.hairStyle === 'jambul' || costume.hairStyle === 'acak') {
        ctx.beginPath();
        ctx.moveTo(-30, -RIG.headH + 16);
        ctx.lineTo(-12, -RIG.headH - 12);
        ctx.lineTo(6, -RIG.headH - 4);
        ctx.lineTo(22, -RIG.headH - 14);
        ctx.lineTo(32, -RIG.headH + 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Penutup kepala (helm ojol, topi polisi, peci, ikat kepala)
      if (costume.headgear === 'helm_ojol') {
        ctx.fillStyle = pal.hijauOjol;
        ctx.beginPath();
        ctx.arc(-2, -RIG.headH * 0.58, RIG.headW * 0.56, Math.PI * 0.85, Math.PI * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Visor kaca helm
        ctx.fillStyle = pal.kuning;
        drawRoundRect(ctx, 14, -RIG.headH + 14, 24, 14, 5);
        ctx.fill();
        ctx.stroke();
      } else if (costume.headgear === 'topi_polisi') {
        ctx.fillStyle = pal.cokelatTua;
        drawRoundRect(ctx, -34, -RIG.headH - 10, 72, 18, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pal.hitamArang;
        ctx.fillRect(10, -RIG.headH + 4, 34, 6);
      } else if (costume.headgear === 'peci') {
        ctx.fillStyle = pal.hitamArang;
        drawRoundRect(ctx, -28, -RIG.headH - 12, 56, 20, 5);
        ctx.fill();
        ctx.stroke();
      } else if (costume.headgear === 'ikat_kepala') {
        ctx.fillStyle = pal.merah;
        ctx.fillRect(-RIG.headW / 2 + 2, -RIG.headH + 12, RIG.headW - 4, 10);
        ctx.strokeRect(-RIG.headW / 2 + 2, -RIG.headH + 12, RIG.headW - 4, 10);
      }

      // Hidung & kumis opsional
      ctx.fillStyle = skinCol;
      ctx.beginPath();
      ctx.arc(24, -38, 5, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();
      ctx.stroke();

      if (costume.mustache) {
        ctx.fillStyle = hairCol;
        ctx.beginPath();
        ctx.ellipse(15, -28, 12, 3.5, 0.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Alis, Mata & Mulut (6 Ekspresi)
      const eyeX = 14;
      const eyeY = -48;
      ctx.strokeStyle = strokeCol;
      ctx.beginPath();
      if (expr === 'senang') {
        ctx.moveTo(eyeX - 8, eyeY - 12);
        ctx.quadraticCurveTo(eyeX, eyeY - 18, eyeX + 8, eyeY - 12);
      } else if (expr === 'kaget') {
        ctx.moveTo(eyeX - 8, eyeY - 17);
        ctx.quadraticCurveTo(eyeX, eyeY - 23, eyeX + 8, eyeY - 17);
      } else if (expr === 'takut') {
        ctx.moveTo(eyeX - 8, eyeY - 16);
        ctx.lineTo(eyeX + 8, eyeY - 9);
      } else if (expr === 'marah') {
        ctx.moveTo(eyeX - 8, eyeY - 9);
        ctx.lineTo(eyeX + 8, eyeY - 16);
      } else if (expr === 'sedih') {
        ctx.moveTo(eyeX - 8, eyeY - 10);
        ctx.lineTo(eyeX + 8, eyeY - 16);
      } else {
        ctx.moveTo(eyeX - 8, eyeY - 12);
        ctx.lineTo(eyeX + 8, eyeY - 12);
      }
      ctx.stroke();

      if (isBlinking || expr === 'senang') {
        ctx.beginPath();
        if (expr === 'senang' && !isBlinking) {
          ctx.arc(eyeX, eyeY + 1, 5.5, Math.PI, 0);
        } else {
          ctx.moveTo(eyeX - 6, eyeY);
          ctx.lineTo(eyeX + 6, eyeY);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = strokeCol;
        const rEye = expr === 'kaget' ? 5.5 : (expr === 'takut' ? 3.2 : 4.0);
        ctx.beginPath();
        ctx.arc(eyeX, eyeY, rEye, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      if (expr === 'senang') {
        ctx.fillStyle = pal.merah;
        ctx.arc(15, -18, 7.5, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (expr === 'kaget') {
        ctx.fillStyle = strokeCol;
        ctx.ellipse(16, -15, 5, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (expr === 'marah') {
        ctx.fillStyle = pal.merah;
        drawRoundRect(ctx, 8, -18, 14, 6.5, 3);
        ctx.fill();
        ctx.stroke();
      } else if (expr === 'sedih') {
        ctx.arc(15, -10, 7, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else if (expr === 'takut') {
        ctx.moveTo(9, -15);
        ctx.quadraticCurveTo(13, -18, 16, -15);
        ctx.quadraticCurveTo(19, -12, 22, -15);
        ctx.stroke();
      } else {
        ctx.moveTo(10, -15);
        ctx.lineTo(20, -15);
        ctx.stroke();
      }
    }

    function drawActor(actor, timeSec, zoom) {
      const costume = window.LIB_ASSETS.COSTUMES[actor.kostum] || window.LIB_ASSETS.COSTUMES.kakek_nenek;
      const pose = actor.pose;
      const skinCol = config.gaya.kulit[actor.kulitIdx % config.gaya.kulit.length];
      const hairCol = config.gaya.rambut[actor.rambut] || config.gaya.rambut.hitam;
      const pantCol = pal[costume.bottomColor] || pal.biru;
      const shoeCol = pal[costume.shoeColor] || pal.cokelatTua;
      const topCol = pal[costume.topColor] || pal.putihKain;

      const lFootY = RIG.thighLen * Math.cos(pose.lThigh) + RIG.shinLen * Math.cos(pose.lThigh + pose.lShin);
      const rFootY = RIG.thighLen * Math.cos(pose.rThigh) + RIG.shinLen * Math.cos(pose.rThigh + pose.rShin);
      const hipY = groundY - Math.max(lFootY, rFootY) - 8;

      // Gerak sekitar tokoh: napas mikro & kedipan berkala unik per aktor
      const phaseOffset = actor.seed || 0;
      const breathY = Math.sin(timeSec * 3.4 + phaseOffset) * 2.1;
      const blinkCycle = (timeSec + phaseOffset) % 3.1;
      const isBlinking = blinkCycle > 2.95;

      ctx.save();
      ctx.translate(actor.x, hipY);
      ctx.scale(actor.facing || 1, 1);

      drawLeg(-9, 0, pose.lThigh, pose.lShin, pantCol, shoeCol);

      ctx.save();
      ctx.rotate(pose.torso);
      drawArm(-13, -RIG.torsoH + 15 + breathY, pose.lUpper, pose.lFore, topCol, skinCol, null);
      ctx.restore();

      drawLeg(9, 0, pose.rThigh, pose.rShin, pantCol, shoeCol);

      ctx.save();
      ctx.rotate(pose.torso);
      ctx.translate(0, breathY);
      drawTorsoCostume(costume);

      ctx.save();
      ctx.translate(2, -RIG.torsoH + 4);
      ctx.rotate(pose.head);
      drawHeadCostume(costume, skinCol, hairCol, actor.ekspresi || 'netral', isBlinking);
      ctx.restore();

      drawArm(13, -RIG.torsoH + 17, pose.rUpper, pose.rFore, topCol, skinCol, costume.handItem || null);
      ctx.restore();

      ctx.restore();

      // Label nama peran kecil di bawah kaki (khusus mode uji)
      if (actor.showTag) {
        ctx.save();
        ctx.font = `700 18px ${config.gaya.fontUtama}`;
        ctx.fillStyle = pal.kremKartu;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 3 / zoom;
        const tw = ctx.measureText(costume.label).width + 18;
        drawRoundRect(ctx, actor.x - tw / 2, groundY + 12, tw, 28, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = strokeCol;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(costume.label, actor.x, groundY + 26);
        ctx.restore();
      }
    }

    function renderScene(opts) {
      const nowSec = opts.nowSec;
      const heavy = Boolean(opts.heavyLoad);
      const cam = opts.camera || { zoom: 1.0, panX: 0, panY: 0 };

      // Gerak sekitar kamera: micro-drift halus agar tidak ada frame identik
      const driftZoom = cam.zoom + Math.sin(nowSec * 1.6) * 0.004;
      const driftX = cam.panX + Math.cos(nowSec * 1.2) * 1.5;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.translate(W / 2 + driftX, H / 2 + cam.panY);
      ctx.scale(driftZoom, driftZoom);
      ctx.translate(-W / 2, -H / 2);

      // 1. Latar statis
      ctx.drawImage(heavy ? bgRain : bgDay, 0, 0);

      // 2. Gerak sekitar: awan bergeser perlahan
      const cloudX1 = ((nowSec * 14) % (W + 240)) - 220;
      const cloudX2 = (((nowSec * 9) + 380) % (W + 240)) - 220;
      ctx.drawImage(cloudCanvas, cloudX1, 140);
      ctx.drawImage(cloudCanvas, cloudX2, 235);

      // 3. Keramaian siluet jika Beban Berat aktif
      if (heavy) {
        const swayX = Math.sin(nowSec * 4.5) * 6;
        const swayY = Math.abs(Math.cos(nowSec * 4.5)) * 3;
        ctx.drawImage(crowdCanvas, swayX, groundY - 196 + swayY);
      }

      ctx.lineWidth = baseLineW / driftZoom;

      // 4. Gerak sekitar: rumpun rumput bergoyang lembut
      ctx.strokeStyle = strokeCol;
      for (let gx = 45; gx <= W - 45; gx += 68) {
        const sway = Math.sin(nowSec * 3.1 + gx * 0.05) * 4.5;
        ctx.beginPath();
        ctx.moveTo(gx, groundY);
        ctx.lineTo(gx - 5 + sway, groundY - 14);
        ctx.moveTo(gx + 6, groundY);
        ctx.lineTo(gx + 10 + sway, groundY - 11);
        ctx.stroke();
      }

      // 5. Render tokoh (maksimal 4 tokoh beranimasi penuh)
      const actors = opts.actors || [];
      for (let i = 0; i < actors.length; i++) {
        drawActor(actors[i], nowSec, driftZoom);
      }

      ctx.restore();

      // 6. Hujan berulang (tiled scroll)
      if (heavy) {
        ctx.fillStyle = pal.hujanTint;
        ctx.fillRect(0, 0, W, H);
        const ox = -((nowSec * 145) % 360);
        const oy = (nowSec * 820) % 640;
        for (let tx = ox; tx < W; tx += 360) {
          for (let ty = oy - 640; ty < H; ty += 640) {
            ctx.drawImage(rainTile, tx, ty);
          }
        }
      }

      // 7. Kapsul label waktu/babak
      if (opts.label) {
        ctx.save();
        ctx.font = `800 26px ${config.gaya.fontUtama}`;
        const tw = ctx.measureText(opts.label).width + 44;
        const bx = 40;
        const by = 122;
        ctx.fillStyle = pal.kremKartu;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = baseLineW;
        drawRoundRect(ctx, bx, by, tw, 50, 25);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = strokeCol;
        ctx.textBaseline = 'middle';
        ctx.fillText(opts.label, bx + 22, by + 26);
        ctx.restore();
      }
    }

    // Detektor frame identik berturut-turut (sampling 32 titik piksel)
    function sampleFrameSignature() {
      const img = ctx.getImageData(60, 180, 600, 760).data;
      let hash = 0;
      const step = Math.floor(img.length / 64);
      for (let i = 0; i < img.length; i += step) {
        hash = ((hash << 5) - hash + img[i]) | 0;
      }
      return hash;
    }

    return {
      renderScene,
      sampleFrameSignature,
      FPS
    };
  }

  window.RIG_ENGINE = {
    checkModuleIntegrity,
    Tween,
    fillWalkPose,
    fillRunPose,
    blendPosesInto,
    createStudioRenderer
  };
})();
