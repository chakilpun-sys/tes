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
    const SPRITE_SCALE = 1.35;

    const ctx = canvas.getContext('2d', { alpha: false });
    const partCache = new Map();

    function getSprite(key, minX, minY, w, h, drawFn) {
      let spr = partCache.get(key);
      if (spr) return spr;

      const c = document.createElement('canvas');
      c.width = Math.ceil(w * SPRITE_SCALE);
      c.height = Math.ceil(h * SPRITE_SCALE);
      const sc = c.getContext('2d');
      sc.scale(SPRITE_SCALE, SPRITE_SCALE);
      sc.translate(-minX, -minY);
      sc.lineCap = 'round';
      sc.lineJoin = 'round';
      sc.lineWidth = baseLineW;
      sc.strokeStyle = strokeCol;

      drawFn(sc);

      spr = { canvas: c, ox: minX, oy: minY, w, h };
      partCache.set(key, spr);
      return spr;
    }

    function blitSprite(spr) {
      ctx.drawImage(spr.canvas, spr.ox, spr.oy, spr.w, spr.h);
    }

    function paintPart(sc, path, shadePath, fillCol) {
      sc.fillStyle = fillCol;
      sc.fill(path);
      if (shadePath) {
        sc.fillStyle = pal.bayangan;
        sc.fill(shadePath);
      }
      sc.strokeStyle = strokeCol;
      sc.stroke(path);
    }

    // Latar statis (siang & hujan)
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

    // Sprite awan satu siluet luar tunggal (tanpa garis lingkaran dalam sama sekali)
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = 220;
    cloudCanvas.height = 95;
    (function buildCloudSprite() {
      const c = cloudCanvas.getContext('2d');
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = strokeCol;
      c.lineWidth = baseLineW;
      c.fillStyle = pal.awan;

      c.beginPath();
      c.moveTo(56, 74);
      c.arc(68, 52, 22, Math.PI * 0.65, Math.PI * 1.62);
      c.arc(106, 40, 29, Math.PI * 1.12, Math.PI * 1.90);
      c.arc(146, 52, 22, Math.PI * 1.42, Math.PI * 0.38);
      c.lineTo(56, 74);
      c.closePath();
      c.fill();
      c.stroke();
    })();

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

    // Lembaran hujan penuh (720 x 1920) -> cukup 1x drawImage per frame
    const rainSheet = document.createElement('canvas');
    rainSheet.width = W;
    rainSheet.height = H + 640;
    (function buildRainSheet() {
      const c = rainSheet.getContext('2d');
      c.fillStyle = pal.hujanTint;
      c.fillRect(0, 0, W, H + 640);

      c.strokeStyle = pal.hujanGaris;
      c.lineWidth = 2.5;
      c.lineCap = 'round';
      c.beginPath();
      for (let tx = 0; tx < W; tx += 360) {
        for (let ty = 0; ty < H + 640; ty += 640) {
          for (let i = 0; i < 24; i++) {
            const rx = tx + ((i * 67 + 19) % 350);
            const ry = ty + ((i * 113 + 23) % 615);
            c.moveTo(rx, ry);
            c.lineTo(rx - 5, ry + 22);
          }
        }
      }
      c.stroke();
    })();

    buildBg(bgDay, false);
    buildBg(bgRain, true);

    function getThighSprite(pantCol) {
      return getSprite('thigh:' + pantCol, -18, -10, 36, RIG.thighLen + 20, (sc) => {
        paintPart(sc, PATHS.thigh, PATHS.thighShade, pantCol);
      });
    }

    function getShinSprite(pantCol) {
      return getSprite('shin:' + pantCol, -18, -10, 36, RIG.shinLen + 20, (sc) => {
        paintPart(sc, PATHS.shin, PATHS.shinShade, pantCol);
      });
    }

    function getShoeSprite(shoeCol) {
      return getSprite('shoe:' + shoeCol, -16, -14, 46, 28, (sc) => {
        paintPart(sc, PATHS.shoe, PATHS.shoeShade, shoeCol);
      });
    }

    function getUpperArmSprite(sleeveCol) {
      return getSprite('uarm:' + sleeveCol, -16, -10, 32, RIG.upperArmLen + 20, (sc) => {
        paintPart(sc, PATHS.upperArm, PATHS.upperArmShade, sleeveCol);
      });
    }

    function getForeArmSprite(skinCol) {
      return getSprite('farm:' + skinCol, -15, -14, 30, RIG.foreArmLen + 24, (sc) => {
        paintPart(sc, PATHS.foreArm, PATHS.foreArmShade, skinCol);
      });
    }

    function getHandSprite(skinCol, handItem) {
      const itemKey = handItem || 'none';
      return getSprite('hand:' + skinCol + ':' + itemKey, -16, -26, 40, 56, (sc) => {
        paintPart(sc, PATHS.hand, PATHS.handShade, skinCol);
        if (handItem === 'hp') {
          sc.save();
          sc.translate(8, 6);
          sc.rotate(-0.35);
          paintPart(sc, PATHS.phone, null, pal.hitamArang);
          sc.fillStyle = pal.langitSiang;
          sc.fillRect(-4, -14, 8, 16);
          sc.restore();
        }
      });
    }

    function getTorsoSprite(costumeId, costume) {
      const topCol = costumeId === 'pejabat_berjas' ? '#3A3D45' : (pal[costume.topColor] || pal.putihKain);
      const botCol = costumeId === 'pejabat_berjas' ? '#3A3D45' : (pal[costume.bottomColor] || pal.biru);
      const strCol = pal[costume.stripeColor] || pal.kuning;

      return getSprite('torso:' + costumeId, -RIG.torsoW / 2 - 8, -RIG.torsoH - 8, RIG.torsoW + 16, RIG.torsoH + 16, (sc) => {
        paintPart(sc, PATHS.torso, PATHS.torsoShade, topCol);

        sc.save();
        sc.clip(PATHS.torso);

        if (costume.torsoProp === 'sarung') {
          sc.fillStyle = botCol;
          sc.fillRect(-RIG.torsoW / 2, -RIG.torsoH * 0.44, RIG.torsoW, RIG.torsoH * 0.46);
          sc.fillStyle = strCol;
          sc.fillRect(-RIG.torsoW / 2, -RIG.torsoH * 0.30, RIG.torsoW, 8);
        } else if (costume.torsoProp === 'jas_dasi') {
          sc.fillStyle = pal.putihKain;
          sc.beginPath();
          sc.moveTo(-12, -RIG.torsoH);
          sc.lineTo(14, -RIG.torsoH);
          sc.lineTo(4, -RIG.torsoH * 0.45);
          sc.closePath();
          sc.fill();
          sc.fillStyle = strCol;
          sc.fillRect(1, -RIG.torsoH + 6, 6, 36);
        } else if (costume.torsoProp === 'seragam_lencana') {
          sc.fillStyle = pal.hitamArang;
          sc.fillRect(-RIG.torsoW / 2, -26, RIG.torsoW, 11);
          sc.fillStyle = strCol;
          sc.fillRect(8, -RIG.torsoH + 22, 11, 11);
        } else if (costume.torsoProp === 'jaket_ojol') {
          sc.fillStyle = pal.hitamArang;
          sc.fillRect(-RIG.torsoW / 2, -RIG.torsoH * 0.36, RIG.torsoW, RIG.torsoH * 0.38);
          sc.fillStyle = strCol;
          sc.fillRect(-RIG.torsoW / 2, -RIG.torsoH * 0.42, RIG.torsoW, 7);
        } else if (costume.torsoProp === 'celemek') {
          sc.fillStyle = pal.kremKartu;
          sc.fillRect(-16, -RIG.torsoH * 0.65, 32, RIG.torsoH * 0.65);
        } else if (costume.torsoProp === 'daster_motif') {
          sc.fillStyle = strCol;
          sc.beginPath();
          sc.arc(-10, -60, 6, 0, Math.PI * 2);
          sc.arc(12, -45, 6, 0, Math.PI * 2);
          sc.arc(-6, -24, 6, 0, Math.PI * 2);
          sc.fill();
        } else if (costume.torsoProp === 'kaos_garis') {
          sc.fillStyle = strCol;
          sc.fillRect(-RIG.torsoW / 2, -55, RIG.torsoW, 10);
        }

        if (costume.torsoProp !== 'sarung') {
          sc.fillStyle = botCol;
          sc.fillRect(-RIG.torsoW / 2, -20, RIG.torsoW, 22);
        }

        sc.fillStyle = pal.bayangan;
        sc.fillRect(-RIG.torsoW / 2, -RIG.torsoH, RIG.torsoW * 0.34, RIG.torsoH);
        sc.restore();

        sc.strokeStyle = strokeCol;
        sc.stroke(PATHS.torso);
      });
    }

    function getHeadSprite(costumeId, costume, skinCol, hairCol, expr, isBlinking) {
      const key = `head:${costumeId}:${skinCol}:${hairCol}:${expr}:${isBlinking ? 1 : 0}`;
      return getSprite(key, -56, -104, 112, 126, (sc) => {
        if (costume.headgear === 'kerudung') {
          // Kerudung penuh membingkai kepala dari puncak hingga dagu & bahu
          sc.fillStyle = pal.merah;
          sc.beginPath();
          sc.moveTo(-46, -34);
          sc.quadraticCurveTo(-48, -86, 2, -84);
          sc.quadraticCurveTo(38, -82, 34, -56);
          sc.lineTo(10, -62);
          sc.quadraticCurveTo(-8, -58, -8, -34);
          sc.quadraticCurveTo(-8, -10, 12, -8);
          sc.lineTo(28, 6);
          sc.lineTo(-34, 10);
          sc.quadraticCurveTo(-48, -6, -46, -34);
          sc.closePath();
          sc.fill();
          sc.stroke();

          // Bagian wajah terbuka oval
          sc.fillStyle = skinCol;
          sc.beginPath();
          sc.ellipse(14, -36, 24, 27, 0, 0, Math.PI * 2);
          sc.fill();
          sc.stroke();
        } else {
          paintPart(sc, PATHS.head, PATHS.headShade, skinCol);
        }

        // Rambut (lewati jika memakai kerudung atau helm ojol)
        if (costume.headgear !== 'kerudung' && costume.headgear !== 'helm_ojol') {
          sc.fillStyle = hairCol;
          if (costume.hairStyle === 'uban_samping') {
            sc.beginPath();
            sc.arc(-27, -RIG.headH + 22, 15, 0, Math.PI * 2);
            sc.arc(-13, -RIG.headH + 10, 14, 0, Math.PI * 2);
            sc.fill();
            sc.stroke();
          } else if (costume.hairStyle === 'klimis' || costume.hairStyle === 'rapi') {
            sc.beginPath();
            sc.arc(0, -RIG.headH + 14, RIG.headW * 0.48, Math.PI, 0);
            sc.closePath();
            sc.fill();
            sc.stroke();
          } else if (costume.hairStyle === 'jambul' || costume.hairStyle === 'acak') {
            sc.beginPath();
            sc.moveTo(-30, -RIG.headH + 16);
            sc.lineTo(-12, -RIG.headH - 12);
            sc.lineTo(6, -RIG.headH - 4);
            sc.lineTo(22, -RIG.headH - 14);
            sc.lineTo(32, -RIG.headH + 16);
            sc.closePath();
            sc.fill();
            sc.stroke();
          }
        }

        if (costume.headgear === 'helm_ojol') {
          sc.strokeStyle = strokeCol;
          sc.lineWidth = 3.5;
          sc.beginPath();
          sc.moveTo(-8, -32);
          sc.lineTo(6, -2);
          sc.stroke();
          sc.lineWidth = baseLineW;

          sc.fillStyle = pal.hijauOjol;
          sc.beginPath();
          sc.moveTo(-RIG.headW * 0.56, -24);
          sc.quadraticCurveTo(-RIG.headW * 0.58, -RIG.headH - 18, 2, -RIG.headH - 16);
          sc.quadraticCurveTo(RIG.headW * 0.52, -RIG.headH - 12, RIG.headW * 0.48, -RIG.headH + 12);
          sc.lineTo(-6, -RIG.headH + 14);
          sc.lineTo(-10, -24);
          sc.closePath();
          sc.fill();
          sc.stroke();

          sc.fillStyle = pal.kuning;
          sc.fillRect(-16, -RIG.headH - 14, 24, 6);

          sc.fillStyle = 'rgba(244, 241, 234, 0.55)';
          drawRoundRect(sc, 10, -RIG.headH + 4, 30, 12, 5);
          sc.fill();
          sc.stroke();
        } else if (costume.headgear === 'topi_polisi') {
          sc.fillStyle = pal.cokelatTua;
          drawRoundRect(sc, -34, -RIG.headH - 12, 72, 20, 6);
          sc.fill();
          sc.stroke();
          sc.fillStyle = pal.hitamArang;
          sc.fillRect(10, -RIG.headH + 4, 34, 6);
        } else if (costume.headgear === 'peci') {
          sc.fillStyle = '#1B1918';
          drawRoundRect(sc, -31, -RIG.headH - 17, 62, 24, 4);
          sc.fill();
          sc.stroke();
          sc.strokeStyle = '#524B47';
          sc.lineWidth = 2;
          sc.beginPath();
          sc.moveTo(-25, -RIG.headH - 13);
          sc.lineTo(25, -RIG.headH - 13);
          sc.stroke();
          sc.strokeStyle = strokeCol;
          sc.lineWidth = baseLineW;
        } else if (costume.headgear === 'ikat_kepala') {
          sc.fillStyle = pal.merah;
          sc.fillRect(-RIG.headW / 2 + 2, -RIG.headH + 12, RIG.headW - 4, 10);
          sc.strokeRect(-RIG.headW / 2 + 2, -RIG.headH + 12, RIG.headW - 4, 10);
        }

        // Hidung & kumis
        sc.fillStyle = skinCol;
        sc.beginPath();
        sc.arc(24, -38, 5, -Math.PI * 0.5, Math.PI * 0.5);
        sc.fill();
        sc.stroke();

        if (costume.mustache) {
          sc.fillStyle = hairCol;
          sc.beginPath();
          sc.ellipse(15, -28, 12, 3.5, 0.05, 0, Math.PI * 2);
          sc.fill();
          sc.stroke();
        }

        // Alis, Mata & Mulut (6 Ekspresi)
        const eyeX = 14;
        const eyeY = -48;
        sc.strokeStyle = strokeCol;
        sc.beginPath();
        if (expr === 'senang') {
          sc.moveTo(eyeX - 8, eyeY - 12);
          sc.quadraticCurveTo(eyeX, eyeY - 18, eyeX + 8, eyeY - 12);
        } else if (expr === 'kaget') {
          sc.moveTo(eyeX - 8, eyeY - 17);
          sc.quadraticCurveTo(eyeX, eyeY - 23, eyeX + 8, eyeY - 17);
        } else if (expr === 'takut') {
          sc.moveTo(eyeX - 8, eyeY - 16);
          sc.lineTo(eyeX + 8, eyeY - 9);
        } else if (expr === 'marah') {
          sc.moveTo(eyeX - 8, eyeY - 9);
          sc.lineTo(eyeX + 8, eyeY - 16);
        } else if (expr === 'sedih') {
          sc.moveTo(eyeX - 8, eyeY - 10);
          sc.lineTo(eyeX + 8, eyeY - 16);
        } else {
          sc.moveTo(eyeX - 8, eyeY - 12);
          sc.lineTo(eyeX + 8, eyeY - 12);
        }
        sc.stroke();

        if (isBlinking || expr === 'senang') {
          sc.beginPath();
          if (expr === 'senang' && !isBlinking) {
            sc.arc(eyeX, eyeY + 1, 5.5, Math.PI, 0);
          } else {
            sc.moveTo(eyeX - 6, eyeY);
            sc.lineTo(eyeX + 6, eyeY);
          }
          sc.stroke();
        } else {
          sc.fillStyle = strokeCol;
          const rEye = expr === 'kaget' ? 5.5 : (expr === 'takut' ? 3.2 : 4.0);
          sc.beginPath();
          sc.arc(eyeX, eyeY, rEye, 0, Math.PI * 2);
          sc.fill();
        }

        sc.beginPath();
        if (expr === 'senang') {
          sc.fillStyle = pal.merah;
          sc.arc(15, -18, 7.5, 0, Math.PI);
          sc.closePath();
          sc.fill();
          sc.stroke();
        } else if (expr === 'kaget') {
          sc.fillStyle = strokeCol;
          sc.ellipse(16, -15, 5, 7, 0, 0, Math.PI * 2);
          sc.fill();
        } else if (expr === 'marah') {
          sc.fillStyle = pal.merah;
          drawRoundRect(sc, 8, -18, 14, 6.5, 3);
          sc.fill();
          sc.stroke();
        } else if (expr === 'sedih') {
          sc.arc(15, -10, 7, Math.PI * 1.15, Math.PI * 1.85);
          sc.stroke();
        } else if (expr === 'takut') {
          sc.moveTo(9, -15);
          sc.quadraticCurveTo(13, -18, 16, -15);
          sc.quadraticCurveTo(19, -12, 22, -15);
          sc.stroke();
        } else {
          sc.moveTo(10, -15);
          sc.lineTo(20, -15);
          sc.stroke();
        }
      });
    }

    function getTagSprite(labelText) {
      return getSprite('tag:' + labelText, -95, -4, 190, 34, (sc) => {
        sc.font = `700 15px ${config.gaya.fontUtama}`;
        const tw = Math.min(180, sc.measureText(labelText).width + 16);
        sc.fillStyle = pal.kremKartu;
        sc.strokeStyle = strokeCol;
        sc.lineWidth = 3;
        drawRoundRect(sc, -tw / 2, 0, tw, 25, 12);
        sc.fill();
        sc.stroke();
        sc.fillStyle = strokeCol;
        sc.textAlign = 'center';
        sc.textBaseline = 'middle';
        sc.fillText(labelText, 0, 13);
      });
    }

    function getBannerSprite(text) {
      return getSprite('banner:' + text, -4, -4, 460, 58, (sc) => {
        sc.font = `800 26px ${config.gaya.fontUtama}`;
        const tw = sc.measureText(text).width + 44;
        sc.fillStyle = pal.kremKartu;
        sc.strokeStyle = strokeCol;
        sc.lineWidth = baseLineW;
        drawRoundRect(sc, 0, 0, tw, 50, 25);
        sc.fill();
        sc.stroke();
        sc.fillStyle = strokeCol;
        sc.textBaseline = 'middle';
        sc.fillText(text, 22, 26);
      });
    }

    // Pre-warm seluruh sprite kostum & label saat inisialisasi (nol alokasi saat rekam)
    (function prewarmCache() {
      const costumes = window.LIB_ASSETS.COSTUMES;
      const exprs = window.LIB_ASSETS.EXPRESSIONS;
      const skins = config.gaya.kulit;
      const hairs = Object.values(config.gaya.rambut);

      Object.keys(costumes).forEach((cid) => {
        const c = costumes[cid];
        const topCol = cid === 'pejabat_berjas' ? '#3A3D45' : (pal[c.topColor] || pal.putihKain);
        const botCol = cid === 'pejabat_berjas' ? '#3A3D45' : (pal[c.bottomColor] || pal.biru);
        const shoeCol = pal[c.shoeColor] || pal.cokelatTua;

        getTorsoSprite(cid, c);
        getTagSprite(c.label);
        getThighSprite(botCol);
        getShinSprite(botCol);
        getShoeSprite(shoeCol);
        getUpperArmSprite(topCol);
        getHandSprite(skins[0], c.handItem || null);

        for (let s = 0; s < skins.length; s++) {
          getForeArmSprite(skins[s]);
          getHandSprite(skins[s], c.handItem || null);
          const hCol = cid === 'kakek_nenek' ? config.gaya.rambut.uban : config.gaya.rambut.hitam;
          for (let e = 0; e < exprs.length; e++) {
            getHeadSprite(cid, c, skins[s], hCol, exprs[e], false);
            getHeadSprite(cid, c, skins[s], hCol, exprs[e], true);
          }
        }
      });
      getBannerSprite('Checkpoint 1 • Peran 1–4');
      getBannerSprite('Checkpoint 1 • Peran 5–8');
    })();

    function drawLeg(ox, oy, thighAng, shinAng, pantCol, shoeCol) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(thighAng);
      blitSprite(getThighSprite(pantCol));

      ctx.translate(0, RIG.thighLen);
      ctx.rotate(shinAng);
      blitSprite(getShinSprite(pantCol));

      ctx.translate(0, RIG.shinLen);
      ctx.rotate(-(thighAng + shinAng));
      blitSprite(getShoeSprite(shoeCol));
      ctx.restore();
    }

    function drawArm(ox, oy, upperAng, foreAng, sleeveCol, skinCol, handItem) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(upperAng);
      blitSprite(getUpperArmSprite(sleeveCol));

      ctx.translate(0, RIG.upperArmLen);
      ctx.rotate(foreAng);
      blitSprite(getForeArmSprite(skinCol));

      ctx.translate(0, RIG.foreArmLen);
      blitSprite(getHandSprite(skinCol, handItem));
      ctx.restore();
    }

    function drawActor(actor, timeSec) {
      const costumeId = actor.kostum || 'kakek_nenek';
      const costume = window.LIB_ASSETS.COSTUMES[costumeId] || window.LIB_ASSETS.COSTUMES.kakek_nenek;
      const pose = actor.pose;
      const skinCol = config.gaya.kulit[actor.kulitIdx % config.gaya.kulit.length];
      const hairCol = config.gaya.rambut[actor.rambut] || config.gaya.rambut.hitam;
      const pantCol = costumeId === 'pejabat_berjas' ? '#3A3D45' : (pal[costume.bottomColor] || pal.biru);
      const shoeCol = pal[costume.shoeColor] || pal.cokelatTua;
      const topCol = costumeId === 'pejabat_berjas' ? '#3A3D45' : (pal[costume.topColor] || pal.putihKain);

      const lFootY = RIG.thighLen * Math.cos(pose.lThigh) + RIG.shinLen * Math.cos(pose.lThigh + pose.lShin);
      const rFootY = RIG.thighLen * Math.cos(pose.rThigh) + RIG.shinLen * Math.cos(pose.rThigh + pose.rShin);
      const hipY = groundY - Math.max(lFootY, rFootY) - 8;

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
      blitSprite(getTorsoSprite(costumeId, costume));

      ctx.save();
      ctx.translate(2, -RIG.torsoH + 4);
      ctx.rotate(pose.head);
      blitSprite(getHeadSprite(costumeId, costume, skinCol, hairCol, actor.ekspresi || 'netral', isBlinking));
      ctx.restore();

      drawArm(13, -RIG.torsoH + 17, pose.rUpper, pose.rFore, topCol, skinCol, costume.handItem || null);
      ctx.restore();

      ctx.restore();

      if (actor.showTag) {
        const tagSpr = getTagSprite(costume.label);
        ctx.drawImage(tagSpr.canvas, actor.x + tagSpr.ox, groundY + 12 + tagSpr.oy, tagSpr.w, tagSpr.h);
      }
    }

    let lastMotionHash = 0;

    function renderScene(opts) {
      const nowSec = opts.nowSec;
      const heavy = Boolean(opts.heavyLoad);
      const cam = opts.camera || { zoom: 1.0, panX: 0, panY: 0 };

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

      // 2. Gerak sekitar: awan terpisah jauh
      const cloudX1 = ((nowSec * 16) % (W + 260)) - 230;
      const cloudX2 = (((nowSec * 11) + 460) % (W + 260)) - 230;
      ctx.drawImage(cloudCanvas, cloudX1, 115);
      ctx.drawImage(cloudCanvas, cloudX2, 248);

      // 3. Keramaian siluet jika Beban Berat aktif
      let swayX = 0;
      if (heavy) {
        swayX = Math.sin(nowSec * 4.5) * 6;
        const swayY = Math.abs(Math.cos(nowSec * 4.5)) * 3;
        ctx.drawImage(crowdCanvas, swayX, groundY - 196 + swayY);
      }

      // 4. Gerak sekitar: rumpun rumput
      ctx.lineWidth = baseLineW / driftZoom;
      ctx.strokeStyle = strokeCol;
      ctx.beginPath();
      for (let gx = 45; gx <= W - 45; gx += 68) {
        const sway = Math.sin(nowSec * 3.1 + gx * 0.05) * 4.5;
        ctx.moveTo(gx, groundY);
        ctx.lineTo(gx - 5 + sway, groundY - 14);
        ctx.moveTo(gx + 6, groundY);
        ctx.lineTo(gx + 10 + sway, groundY - 11);
      }
      ctx.stroke();

      // 5. Render tokoh (maksimal 4 tokoh)
      const actors = opts.actors || [];
      let actorSig = 0;
      for (let i = 0; i < actors.length; i++) {
        const a = actors[i];
        drawActor(a, nowSec);
        const breath = Math.round(Math.sin(nowSec * 3.4 + (a.seed || 0)) * 20);
        const blink = ((nowSec + (a.seed || 0)) % 3.1) > 2.95 ? 1 : 0;
        actorSig = (actorSig * 31 + Math.round(a.x * 10) + breath + blink * 97 + Math.round(a.pose.torso * 100)) | 0;
      }

      ctx.restore();

      // 6. Hujan penuh 1x blit (menggantikan fillRect + 6x tiled drawImage)
      let rainOffset = 0;
      if (heavy) {
        const oy = (nowSec * 820) % 640;
        rainOffset = Math.round(oy);
        ctx.drawImage(rainSheet, 0, oy - 640);
      }

      // 7. Kapsul label waktu/babak dari cache
      if (opts.label) {
        const bSpr = getBannerSprite(opts.label);
        ctx.drawImage(bSpr.canvas, 40 + bSpr.ox, 122 + bSpr.oy, bSpr.w, bSpr.h);
      }

      lastMotionHash = (
        Math.round(cloudX1 * 10) * 17 +
        Math.round(driftZoom * 10000) * 13 +
        Math.round(swayX * 10) * 7 +
        rainOffset * 3 +
        actorSig
      ) | 0;
    }

    function sampleFrameSignature() {
      return lastMotionHash;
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
