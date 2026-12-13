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

  function computeLipSyncPhase(isSpeaking, localSec, text) {
    if (!isSpeaking || !text) return 0;
    const syllables = Math.max(3, Math.round(text.length * 0.38));
    const speed = Tween.clamp(syllables / 2.2, 4.5, 7.5);
    const wave = Math.sin(localSec * speed * Math.PI * 2);
    const pauseGate = Math.sin(localSec * 2.3);
    if (pauseGate < -0.78) return 0;
    if (wave > 0.25) return 1;
    if (wave > -0.35) return 2;
    return 0;
  }

  function isDarkHex(hex) {
    if (!hex || hex[0] !== '#' || hex.length < 7) return false;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (r * 0.299 + g * 0.587 + b * 0.114) < 115;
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

    const ATLAS_W = 1024;
    const ATLAS_H = 2048;
    const atlasCanvas = document.createElement('canvas');
    atlasCanvas.width = ATLAS_W;
    atlasCanvas.height = ATLAS_H;
    const atlasCtx = atlasCanvas.getContext('2d');

    let packX = 2;
    let packY = 2;
    let packRowH = 0;
    const partCache = new Map();

    function getSprite(key, minX, minY, w, h, drawFn) {
      let spr = partCache.get(key);
      if (spr) return spr;

      const cw = Math.ceil(w);
      const ch = Math.ceil(h);

      if (packX + cw + 2 > ATLAS_W) {
        packX = 2;
        packY += packRowH + 2;
        packRowH = 0;
      }

      if (packY + ch + 2 <= ATLAS_H) {
        const ax = packX;
        const ay = packY;
        packX += cw + 2;
        if (ch > packRowH) packRowH = ch;

        atlasCtx.save();
        atlasCtx.beginPath();
        atlasCtx.rect(ax, ay, cw, ch);
        atlasCtx.clip();
        atlasCtx.translate(ax - minX, ay - minY);
        atlasCtx.lineCap = 'round';
        atlasCtx.lineJoin = 'round';
        atlasCtx.lineWidth = baseLineW;
        atlasCtx.strokeStyle = strokeCol;

        drawFn(atlasCtx);
        atlasCtx.restore();

        spr = { tex: atlasCanvas, ax, ay, aw: cw, ah: ch, ox: minX, oy: minY, w: cw, h: ch };
      } else {
        const c = document.createElement('canvas');
        c.width = cw;
        c.height = ch;
        const sc = c.getContext('2d');
        sc.translate(-minX, -minY);
        sc.lineCap = 'round';
        sc.lineJoin = 'round';
        sc.lineWidth = baseLineW;
        sc.strokeStyle = strokeCol;
        drawFn(sc);
        spr = { tex: c, ax: 0, ay: 0, aw: cw, ah: ch, ox: minX, oy: minY, w: cw, h: ch };
      }

      partCache.set(key, spr);
      return spr;
    }

    function blitSprite(spr) {
      ctx.drawImage(spr.tex, spr.ax, spr.ay, spr.aw, spr.ah, spr.ox, spr.oy, spr.w, spr.h);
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

    const bgDay = document.createElement('canvas');
    bgDay.width = W;
    bgDay.height = H;
    const bgRain = document.createElement('canvas');
    bgRain.width = W;
    bgRain.height = H;
    const bgNight = document.createElement('canvas');
    bgNight.width = W;
    bgNight.height = H;

    function buildBg(target, mode) {
      const c = target.getContext('2d');
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = strokeCol;
      c.lineWidth = baseLineW;

      const isNight = mode === 'night';
      const isRain = mode === 'rain';

      c.fillStyle = isNight ? '#243147' : (isRain ? pal.langitHujan : pal.langitSiang);
      c.fillRect(0, 0, W, groundY);

      if (isNight) {
        // Bulan sabit & bintang malam satir
        c.fillStyle = pal.kremKartu;
        c.beginPath();
        c.arc(565, 225, 36, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        c.fillStyle = pal.kuning;
        const stars = [[110, 195], [240, 155], [390, 210], [470, 145], [645, 295]];
        for (let i = 0; i < stars.length; i++) {
          c.beginPath();
          c.arc(stars[i][0], stars[i][1], 4, 0, Math.PI * 2);
          c.fill();
        }
      } else if (!isRain) {
        c.fillStyle = pal.kuning;
        c.beginPath();
        c.arc(570, 215, 42, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }

      c.fillStyle = isNight ? '#35493E' : (isRain ? pal.bukitHujan : pal.bukit);
      c.beginPath();
      c.moveTo(0, groundY);
      c.lineTo(0, groundY - 170);
      c.quadraticCurveTo(210, groundY - 250, 440, groundY - 160);
      c.quadraticCurveTo(600, groundY - 220, W, groundY - 175);
      c.lineTo(W, groundY);
      c.closePath();
      c.fill();
      c.stroke();

      c.fillStyle = isNight ? '#4C7A34' : pal.rumput;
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

      if (isRain) {
        c.fillStyle = 'rgba(34, 48, 66, 0.14)';
        c.fillRect(0, 0, W, H);
      } else if (isNight) {
        c.fillStyle = 'rgba(18, 24, 38, 0.18)';
        c.fillRect(0, 0, W, H);
      }
    }

    buildBg(bgDay, 'day');
    buildBg(bgRain, 'rain');
    buildBg(bgNight, 'night');

    const cloudSpr = getSprite('env:cloud', 0, 0, 220, 95, (c) => {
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
    });

    const crowdSpr = getSprite('env:crowd', 0, 0, W, 200, (c) => {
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
    });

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

          sc.fillStyle = skinCol;
          sc.beginPath();
          sc.ellipse(14, -36, 24, 27, 0, 0, Math.PI * 2);
          sc.fill();
          sc.stroke();
        } else {
          paintPart(sc, PATHS.head, PATHS.headShade, skinCol);
        }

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
      return getSprite('banner:' + text, -4, -4, 480, 58, (sc) => {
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

    function getBubbleSprite(speakerLabel, text, accentTag) {
      const key = `bubble:${speakerLabel}:${text}`;
      const maxBoxW = 470;
      const padX = 22;
      const padY = 16;

      atlasCtx.save();
      atlasCtx.font = `700 23px ${config.gaya.fontUtama}`;
      const words = String(text).split(/\s+/);
      const lines = [];
      let cur = '';
      for (let i = 0; i < words.length; i++) {
        const test = cur ? (cur + ' ' + words[i]) : words[i];
        if (atlasCtx.measureText(test).width > maxBoxW - padX * 2 && cur) {
          lines.push(cur);
          cur = words[i];
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);

      let maxLineW = 140;
      for (let i = 0; i < lines.length; i++) {
        maxLineW = Math.max(maxLineW, atlasCtx.measureText(lines[i]).width);
      }
      atlasCtx.restore();

      const boxW = Math.min(maxBoxW, Math.ceil(maxLineW + padX * 2));
      const lineH = 30;
      const headerH = 26;
      const boxH = Math.ceil(padY * 2 + headerH + lines.length * lineH);

      return getSprite(key, -6, -6, boxW + 14, boxH + 14, (sc) => {
        sc.fillStyle = 'rgba(43, 33, 24, 0.24)';
        drawRoundRect(sc, 5, 6, boxW, boxH, 20);
        sc.fill();

        sc.fillStyle = pal.kremKartu;
        sc.strokeStyle = strokeCol;
        sc.lineWidth = baseLineW;
        drawRoundRect(sc, 0, 0, boxW, boxH, 20);
        sc.fill();
        sc.stroke();

        sc.font = `800 15px ${config.gaya.fontUtama}`;
        const tagCol = accentTag || pal.kuning;
        const badgeW = Math.min(boxW - 32, sc.measureText(speakerLabel).width + 20);
        sc.fillStyle = tagCol;
        drawRoundRect(sc, padX - 4, 11, badgeW, 22, 8);
        sc.fill();
        sc.strokeStyle = strokeCol;
        sc.lineWidth = 2.5;
        sc.stroke();

        sc.fillStyle = isDarkHex(tagCol) ? pal.kremKartu : strokeCol;
        sc.textAlign = 'left';
        sc.textBaseline = 'middle';
        sc.fillText(speakerLabel, padX + 6, 22);

        sc.font = `700 23px ${config.gaya.fontUtama}`;
        sc.fillStyle = strokeCol;
        for (let i = 0; i < lines.length; i++) {
          sc.fillText(lines[i], padX, padY + headerH + 13 + i * lineH);
        }
      });
    }

    (function prewarmActiveSet() {
      const costumes = window.LIB_ASSETS.COSTUMES;
      const exprs = window.LIB_ASSETS.EXPRESSIONS;
      const skins = config.gaya.kulit;
      const activePairs = [
        ['kakek_nenek', 2],
        ['demonstran', 1],
        ['polisi', 2],
        ['pejabat_berjas', 0],
        ['ibu_ibu', 1],
        ['pedagang', 2],
        ['ojol', 3],
        ['anak_muda_hp', 0]
      ];

      for (let i = 0; i < activePairs.length; i++) {
        const cid = activePairs[i][0];
        const sIdx = activePairs[i][1];
        const c = costumes[cid];
        const topCol = cid === 'pejabat_berjas' ? '#3A3D45' : (pal[c.topColor] || pal.putihKain);
        const botCol = cid === 'pejabat_berjas' ? '#3A3D45' : (pal[c.bottomColor] || pal.biru);
        const shoeCol = pal[c.shoeColor] || pal.cokelatTua;
        const skinCol = skins[sIdx % skins.length];
        const hCol = cid === 'kakek_nenek' ? config.gaya.rambut.uban : config.gaya.rambut.hitam;

        getTorsoSprite(cid, c);
        getTagSprite(c.label);
        getThighSprite(botCol);
        getShinSprite(botCol);
        getShoeSprite(shoeCol);
        getUpperArmSprite(topCol);
        getForeArmSprite(skinCol);
        getHandSprite(skinCol, c.handItem || null);

        for (let e = 0; e < exprs.length; e++) {
          getHeadSprite(cid, c, skinCol, hCol, exprs[e], false);
          getHeadSprite(cid, c, skinCol, hCol, exprs[e], true);
        }
      }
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

      const talkOpen = actor.talkOpen || 0;
      if (talkOpen > 0) {
        ctx.fillStyle = skinCol;
        drawRoundRect(ctx, 7, -23.5, 16, 15, 4);
        ctx.fill();

        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = baseLineW;
        if (talkOpen === 1) {
          ctx.fillStyle = pal.merah;
          ctx.beginPath();
          ctx.ellipse(15, -15.5, 6.2, 6.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = pal.hitamArang;
          drawRoundRect(ctx, 9, -18.5, 12, 6, 3);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();

      drawArm(13, -RIG.torsoH + 17, pose.rUpper, pose.rFore, topCol, skinCol, costume.handItem || null);
      ctx.restore();

      ctx.restore();

      if (actor.showTag) {
        const tagSpr = getTagSprite(costume.label);
        ctx.drawImage(tagSpr.tex, tagSpr.ax, tagSpr.ay, tagSpr.aw, tagSpr.ah, actor.x + tagSpr.ox, groundY + 12 + tagSpr.oy, tagSpr.w, tagSpr.h);
      }

      actor._worldHeadX = actor.x + Math.sin(pose.torso) * (RIG.torsoH + RIG.headH * 0.45);
      actor._worldHeadY = hipY - Math.cos(pose.torso) * (RIG.torsoH + RIG.headH * 0.85);
    }

    function drawSpeechBubble(dialogue, actors, driftZoom, clampedPanX, clampedPanY) {
      if (!dialogue || !dialogue.text) return;
      const speaker = actors[dialogue.speakerIdx] || actors[0];
      if (!speaker) return;

      const costume = window.LIB_ASSETS.COSTUMES[speaker.kostum] || window.LIB_ASSETS.COSTUMES.kakek_nenek;
      const speakerLabel = dialogue.speakerName || costume.label;
      const accentTag = speaker.kostum === 'pejabat_berjas' ? '#3A3D45' : (pal[costume.topColor] || pal.kuning);
      const bSpr = getBubbleSprite(speakerLabel, dialogue.text, accentTag);
      const boxW = bSpr.w - 14;
      const boxH = bSpr.h - 14;

      const headSX = W / 2 + clampedPanX + ((speaker._worldHeadX || speaker.x) - W / 2) * driftZoom;
      const headSY = H / 2 + clampedPanY + ((speaker._worldHeadY || (groundY - 165)) - H / 2) * driftZoom;

      const pop = dialogue.popScale !== undefined ? dialogue.popScale : 1;
      const bx = Tween.clamp(headSX - boxW * 0.46, 22, W - boxW - 22);
      const by = Tween.clamp(headSY - boxH - 42, 192, 540);

      const tipX = Tween.clamp(headSX, bx + 28, bx + boxW - 28);
      const tipY = Tween.clamp(headSY - 12, by + boxH + 16, by + boxH + 42);

      ctx.save();
      if (pop < 0.999) {
        const cx = bx + boxW / 2;
        const cy = by + boxH;
        ctx.translate(cx, cy);
        ctx.scale(pop, pop);
        ctx.translate(-cx, -cy);
      }

      ctx.fillStyle = pal.kremKartu;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = baseLineW;
      ctx.beginPath();
      ctx.moveTo(tipX - 13, by + boxH - 4);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(tipX + 13, by + boxH - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.drawImage(bSpr.tex, bSpr.ax, bSpr.ay, bSpr.aw, bSpr.ah, bx + bSpr.ox, by + bSpr.oy, bSpr.w, bSpr.h);

      ctx.fillStyle = pal.kremKartu;
      ctx.beginPath();
      ctx.moveTo(tipX - 10, by + boxH - 6);
      ctx.lineTo(tipX, tipY - 6);
      ctx.lineTo(tipX + 10, by + boxH - 6);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    let lastMotionHash = 0;

    function renderScene(opts) {
      const nowSec = opts.nowSec;
      const heavy = Boolean(opts.heavyLoad);
      const theme = opts.sceneTheme || (heavy ? 'rain' : 'day');
      const showCrowd = opts.showCrowd !== undefined ? Boolean(opts.showCrowd) : heavy;
      const showRain = opts.showRain !== undefined ? Boolean(opts.showRain) : heavy;
      const cam = opts.camera || { zoom: 1.0, panX: 0, panY: 0, shake: 0 };

      const shakeAmt = cam.shake || 0;
      const shakeX = shakeAmt > 0 ? Math.sin(nowSec * 68) * shakeAmt : 0;
      const shakeY = shakeAmt > 0 ? Math.cos(nowSec * 82) * shakeAmt * 0.7 : 0;

      const driftZoom = Math.max(1.0, cam.zoom + Math.sin(nowSec * 1.6) * 0.004);
      const rawPanX = cam.panX + Math.cos(nowSec * 1.2) * 1.5 + shakeX;
      const rawPanY = cam.panY + shakeY;

      const maxPanX = Math.max(0, (W * (driftZoom - 1)) / 2 - 2);
      const maxPanY = Math.max(0, (H * (driftZoom - 1)) / 2 - 2);
      const clampedPanX = Tween.clamp(rawPanX, -maxPanX, maxPanX);
      const clampedPanY = Tween.clamp(rawPanY, -maxPanY, maxPanY);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.translate(W / 2 + clampedPanX, H / 2 + clampedPanY);
      ctx.scale(driftZoom, driftZoom);
      ctx.translate(-W / 2, -H / 2);

      // 1. Latar adegan (day / rain / night)
      const bgImg = theme === 'night' ? bgNight : (theme === 'rain' ? bgRain : bgDay);
      ctx.drawImage(bgImg, 0, 0);

      // 2. Gerak sekitar: awan dari atlas tunggal
      const cloudX1 = ((nowSec * 16) % (W + 260)) - 230;
      const cloudX2 = (((nowSec * 11) + 460) % (W + 260)) - 230;
      ctx.drawImage(cloudSpr.tex, cloudSpr.ax, cloudSpr.ay, cloudSpr.aw, cloudSpr.ah, cloudX1, 115, cloudSpr.w, cloudSpr.h);
      ctx.drawImage(cloudSpr.tex, cloudSpr.ax, cloudSpr.ay, cloudSpr.aw, cloudSpr.ah, cloudX2, 248, cloudSpr.w, cloudSpr.h);

      // 3. Keramaian siluet
      let swayX = 0;
      if (showCrowd) {
        swayX = Math.sin(nowSec * 4.5) * 6;
        const swayY = Math.abs(Math.cos(nowSec * 4.5)) * 3;
        ctx.drawImage(crowdSpr.tex, crowdSpr.ax, crowdSpr.ay, crowdSpr.aw, crowdSpr.ah, swayX, groundY - 196 + swayY, crowdSpr.w, crowdSpr.h);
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
        actorSig = (actorSig * 31 + Math.round(a.x * 10) + breath + blink * 97 + (a.talkOpen || 0) * 19 + Math.round(a.pose.torso * 100)) | 0;
      }

      ctx.restore();

      // 6. Hujan vektor 1x stroke
      let rainOffset = 0;
      if (showRain) {
        const oy = (nowSec * 820) % H;
        rainOffset = Math.round(oy);
        ctx.strokeStyle = pal.hujanGaris;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < 28; i++) {
          const rx = (i * 137 + 29) % W;
          const ry = ((i * 227 + 41) + oy) % H;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 5, ry + 22);
        }
        ctx.stroke();
      }

      // 7. Balon dialog aktif
      if (opts.dialogue) {
        drawSpeechBubble(opts.dialogue, actors, driftZoom, clampedPanX, clampedPanY);
      }

      // 8. Kapsul label atas
      if (opts.label) {
        const bSpr = getBannerSprite(opts.label);
        ctx.drawImage(bSpr.tex, bSpr.ax, bSpr.ay, bSpr.aw, bSpr.ah, 40 + bSpr.ox, 122 + bSpr.oy, bSpr.w, bSpr.h);
      }

      // 9. Lapisan fade transisi antar-adegan
      const fadeAlpha = opts.fadeAlpha || 0;
      if (fadeAlpha > 0.005) {
        ctx.fillStyle = `rgba(20, 18, 17, ${Tween.clamp(fadeAlpha, 0, 1).toFixed(3)})`;
        ctx.fillRect(0, 0, W, H);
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
    computeLipSyncPhase,
    createStudioRenderer
  };
})();
