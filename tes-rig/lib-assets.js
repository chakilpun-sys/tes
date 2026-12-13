(() => {
  'use strict';

  const EXPECTED_VERSION = '7.2.0';
  window.STUDIO_MODULES = window.STUDIO_MODULES || {};
  window.STUDIO_MODULES['lib-assets'] = EXPECTED_VERSION;

  const POSES = {
    netral: {
      torsoTilt: 0,
      hipShiftX: 0,
      hipShiftY: 0,
      headTilt: 0,
      lShoulder: 0.14,
      lElbow: -0.25,
      rShoulder: -0.14,
      rElbow: 0.25,
      lHip: 0.04,
      lKnee: 0.05,
      rHip: -0.04,
      rKnee: 0.05
    },
    diam: {
      torsoTilt: 0.02,
      hipShiftX: 0,
      hipShiftY: 2,
      headTilt: -0.03,
      lShoulder: 0.18,
      lElbow: -0.35,
      rShoulder: -0.18,
      rElbow: 0.35,
      lHip: 0.03,
      lKnee: 0.06,
      rHip: -0.03,
      rKnee: 0.06
    },
    bicara: {
      torsoTilt: -0.04,
      hipShiftX: 2,
      hipShiftY: -1,
      headTilt: 0.05,
      lShoulder: 0.45,
      lElbow: -0.85,
      rShoulder: -0.68,
      rElbow: 0.95,
      lHip: 0.06,
      lKnee: 0.08,
      rHip: -0.06,
      rKnee: 0.04
    },
    menunjuk: {
      torsoTilt: -0.06,
      hipShiftX: 4,
      hipShiftY: 0,
      headTilt: 0.04,
      lShoulder: 0.20,
      lElbow: -0.45,
      rShoulder: -1.12,
      rElbow: 0.22,
      lHip: 0.08,
      lKnee: 0.10,
      rHip: -0.10,
      rKnee: 0.05
    },
    bereaksi: {
      torsoTilt: 0.07,
      hipShiftX: -3,
      hipShiftY: 4,
      headTilt: -0.10,
      lShoulder: 0.95,
      lElbow: -0.55,
      rShoulder: -0.95,
      rElbow: 0.55,
      lHip: 0.09,
      lKnee: 0.14,
      rHip: -0.09,
      rKnee: 0.14
    },
    berdiri_sedih: {
      torsoTilt: 0.09,
      hipShiftX: 0,
      hipShiftY: 5,
      headTilt: 0.14,
      lShoulder: 0.10,
      lElbow: -0.18,
      rShoulder: -0.10,
      rElbow: 0.18,
      lHip: 0.02,
      lKnee: 0.07,
      rHip: -0.02,
      rKnee: 0.07
    }
  };

  function drawLimbSegment(ctx, x1, y1, x2, y2, thickness, fillColor, strokeColor, strokeWidth) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(angle);

    const r = thickness * 0.5;
    ctx.beginPath();
    ctx.roundRect(-r * 0.6, -r, len + r * 1.2, thickness, r);
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();

    ctx.restore();
  }

  function drawJointDot(ctx, x, y, radius, fillColor, strokeColor, strokeWidth) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = strokeColor;
    ctx.stroke();
  }

  function drawHeadAndFace(ctx, cfg, actor, t) {
    const palet = cfg.gaya.palet;
    const stroke = cfg.gaya.garisWarna;
    const sw = cfg.gaya.garisTebal;
    const skin = cfg.gaya.kulit[actor.kulitIdx % cfg.gaya.kulit.length];
    const hairColor = cfg.gaya.rambut[actor.rambut] || palet.hitamArang;

    const blinkCycle = (t + (actor.seed || 0)) % 3.6;
    const isBlinking = blinkCycle > 3.44;

    ctx.beginPath();
    ctx.arc(0, -34, 25, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.lineWidth = sw;
    ctx.strokeStyle = stroke;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-25, -34, 6.5, 0, Math.PI * 2);
    ctx.arc(25, -34, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.stroke();

    if (actor.kostum === 'ojol') {
      ctx.beginPath();
      ctx.arc(0, -37, 26.5, Math.PI * 1.02, Math.PI * 1.98);
      ctx.closePath();
      ctx.fillStyle = palet.hijauOjol;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(4, -41, 27, 8, 4);
      ctx.fillStyle = palet.hitamArang;
      ctx.fill();
      ctx.stroke();
    } else if (actor.kostum === 'ibu_ibu') {
      ctx.beginPath();
      ctx.arc(0, -35, 27.5, Math.PI * 0.92, Math.PI * 2.08);
      ctx.lineTo(29, -8);
      ctx.quadraticCurveTo(0, -2, -29, -8);
      ctx.closePath();
      ctx.fillStyle = palet.merah;
      ctx.fill();
      ctx.stroke();
    } else if (actor.kostum === 'demonstran') {
      ctx.beginPath();
      ctx.arc(0, -36, 26, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = hairColor;
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(-25, -47, 50, 9, 4);
      ctx.fillStyle = palet.merah;
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, -37, 26, Math.PI * 1.05, Math.PI * 1.95);
      ctx.closePath();
      ctx.fillStyle = hairColor;
      ctx.fill();
      ctx.stroke();
    }

    const eyeY = -35;
    const eyeOffsets = [-9, 9];
    for (let i = 0; i < eyeOffsets.length; i++) {
      const ex = eyeOffsets[i];
      if (isBlinking) {
        ctx.beginPath();
        ctx.moveTo(ex - 5, eyeY);
        ctx.lineTo(ex + 5, eyeY);
        ctx.lineWidth = 3;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(ex, eyeY, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = stroke;
        ctx.stroke();

        const lookX = actor.ekspresi === 'kaget' ? 0 : 1.5;
        ctx.beginPath();
        ctx.arc(ex + lookX, eyeY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = stroke;
        ctx.fill();
      }

      ctx.beginPath();
      if (actor.ekspresi === 'marah') {
        ctx.moveTo(ex - 6, eyeY - 8 + (i === 0 ? 3 : -2));
        ctx.lineTo(ex + 6, eyeY - 8 + (i === 0 ? -2 : 3));
      } else if (actor.ekspresi === 'sedih') {
        ctx.moveTo(ex - 6, eyeY - 8 + (i === 0 ? -2 : 3));
        ctx.lineTo(ex + 6, eyeY - 8 + (i === 0 ? 3 : -2));
      } else {
        ctx.moveTo(ex - 5.5, eyeY - 9);
        ctx.lineTo(ex + 5.5, eyeY - 9);
      }
      ctx.lineWidth = 3;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }

    const mouthY = -20;
    const openAmt = Math.max(0, Math.min(1, actor.talkOpen || 0));
    if (openAmt > 0.08) {
      const mouthH = 4 + openAmt * 9;
      ctx.beginPath();
      ctx.ellipse(3, mouthY + openAmt * 1.5, 6.5, mouthH * 0.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7A2323';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else if (actor.ekspresi === 'senang') {
      ctx.beginPath();
      ctx.arc(3, mouthY - 2, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 3;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else if (actor.ekspresi === 'sedih' || actor.ekspresi === 'marah') {
      ctx.beginPath();
      ctx.arc(3, mouthY + 5, 6.5, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.lineWidth = 3;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else if (actor.ekspresi === 'kaget') {
      ctx.beginPath();
      ctx.arc(3, mouthY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#7A2323';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-3, mouthY);
      ctx.lineTo(9, mouthY);
      ctx.lineWidth = 3;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function drawPuppetCharacter(ctx, cfg, actor, t, isSilhouette) {
    const palet = cfg.gaya.palet;
    const stroke = cfg.gaya.garisWarna;
    const sw = cfg.gaya.garisTebal;
    const pose = actor.pose || POSES.netral;
    const skin = cfg.gaya.kulit[actor.kulitIdx % cfg.gaya.kulit.length];

    let shirtColor = palet.biru;
    let pantsColor = palet.cokelatTua;
    if (actor.kostum === 'pejabat_berjas') {
      shirtColor = palet.hitamArang;
      pantsColor = palet.hitamArang;
    } else if (actor.kostum === 'demonstran') {
      shirtColor = palet.putihKain;
      pantsColor = palet.biru;
    } else if (actor.kostum === 'ibu_ibu') {
      shirtColor = palet.merah;
      pantsColor = palet.biru;
    } else if (actor.kostum === 'ojol') {
      shirtColor = palet.hijauOjol;
      pantsColor = palet.hitamArang;
    }

    const idleBreath = Math.sin(t * 2.4 + (actor.seed || 0)) * 1.5;

    ctx.save();
    ctx.translate(actor.x + (pose.hipShiftX || 0), (actor.groundY || 896) + (pose.hipShiftY || 0));
    ctx.scale(actor.facing || 1, 1);

    if (isSilhouette) {
      ctx.globalAlpha = 0.42;
      shirtColor = palet.siluetMassa;
      pantsColor = palet.siluetMassa;
    }

    const hipY = -58;
    const thighLen = 28;
    const shinLen = 28;

    const lHipAngle = pose.lHip || 0;
    const lKneeAngle = lHipAngle + (pose.lKnee || 0);
    const lKneeX = Math.sin(lHipAngle) * thighLen;
    const lKneeY = hipY + Math.cos(lHipAngle) * thighLen;
    const lAnkleX = lKneeX + Math.sin(lKneeAngle) * shinLen;
    const lAnkleY = lKneeY + Math.cos(lKneeAngle) * shinLen;

    const rHipAngle = pose.rHip || 0;
    const rKneeAngle = rHipAngle + (pose.rKnee || 0);
    const rKneeX = Math.sin(rHipAngle) * thighLen;
    const rKneeY = hipY + Math.cos(rHipAngle) * thighLen;
    const rAnkleX = rKneeX + Math.sin(rKneeAngle) * shinLen;
    const rAnkleY = rKneeY + Math.cos(rKneeAngle) * shinLen;

    drawLimbSegment(ctx, -7, hipY, lKneeX - 5, lKneeY, 15, pantsColor, stroke, sw);
    drawLimbSegment(ctx, lKneeX - 5, lKneeY, lAnkleX - 5, lAnkleY, 12, pantsColor, stroke, sw);
    drawJointDot(ctx, lKneeX - 5, lKneeY, 5.5, pantsColor, stroke, sw);
    drawLimbSegment(ctx, lAnkleX - 5, lAnkleY, lAnkleX + 9, lAnkleY + 2, 11, palet.hitamArang, stroke, sw);

    drawLimbSegment(ctx, 7, hipY, rKneeX + 5, rKneeY, 15, pantsColor, stroke, sw);
    drawLimbSegment(ctx, rKneeX + 5, rKneeY, rAnkleX + 5, rAnkleY, 12, pantsColor, stroke, sw);
    drawJointDot(ctx, rKneeX + 5, rKneeY, 5.5, pantsColor, stroke, sw);
    drawLimbSegment(ctx, rAnkleX + 5, rAnkleY, rAnkleX + 19, rAnkleY + 2, 11, palet.hitamArang, stroke, sw);

    ctx.save();
    ctx.translate(0, hipY + idleBreath * 0.5);
    ctx.rotate(pose.torsoTilt || 0);

    const torsoTopY = -54;
    const upperArmLen = 24;
    const lowerArmLen = 22;

    const lShX = -16;
    const lShY = torsoTopY + 7;
    const lShAngle = pose.lShoulder || 0.14;
    const lElbAngle = lShAngle + (pose.lElbow || -0.25);
    const lElbX = lShX + Math.sin(lShAngle) * upperArmLen;
    const lElbY = lShY + Math.cos(lShAngle) * upperArmLen;
    const lHandX = lElbX + Math.sin(lElbAngle) * lowerArmLen;
    const lHandY = lElbY + Math.cos(lElbAngle) * lowerArmLen;

    drawLimbSegment(ctx, lShX, lShY, lElbX, lElbY, 12, shirtColor, stroke, sw);
    drawLimbSegment(ctx, lElbX, lElbY, lHandX, lHandY, 10, isSilhouette ? palet.siluetMassa : skin, stroke, sw);
    drawJointDot(ctx, lElbX, lElbY, 4.5, shirtColor, stroke, sw);

    ctx.beginPath();
    ctx.roundRect(-21, torsoTopY, 42, 56, 13);
    ctx.fillStyle = shirtColor;
    ctx.fill();
    ctx.lineWidth = sw;
    ctx.strokeStyle = stroke;
    ctx.stroke();

    if (!isSilhouette && actor.kostum === 'pejabat_berjas') {
      ctx.beginPath();
      ctx.moveTo(-6, torsoTopY + 2);
      ctx.lineTo(0, torsoTopY + 18);
      ctx.lineTo(6, torsoTopY + 2);
      ctx.closePath();
      ctx.fillStyle = palet.putihKain;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, torsoTopY + 14);
      ctx.lineTo(-4, torsoTopY + 34);
      ctx.lineTo(0, torsoTopY + 41);
      ctx.lineTo(4, torsoTopY + 34);
      ctx.closePath();
      ctx.fillStyle = palet.merah;
      ctx.fill();
    } else if (!isSilhouette && actor.kostum === 'ojol') {
      ctx.fillStyle = palet.hijauDaun;
      ctx.fillRect(-19, torsoTopY + 22, 38, 8);
    }

    ctx.save();
    ctx.translate(0, torsoTopY + idleBreath * 0.4);
    ctx.rotate(pose.headTilt || 0);
    if (isSilhouette) {
      ctx.beginPath();
      ctx.arc(0, -34, 25, 0, Math.PI * 2);
      ctx.fillStyle = palet.siluetMassa;
      ctx.fill();
      ctx.lineWidth = sw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else {
      drawHeadAndFace(ctx, cfg, actor, t);
    }
    ctx.restore();

    const rShX = 16;
    const rShY = torsoTopY + 7;
    const rShAngle = pose.rShoulder || -0.14;
    const rElbAngle = rShAngle + (pose.rElbow || 0.25);
    const rElbX = rShX + Math.sin(rShAngle) * upperArmLen;
    const rElbY = rShY + Math.cos(rShAngle) * upperArmLen;
    const rHandX = rElbX + Math.sin(rElbAngle) * lowerArmLen;
    const rHandY = rElbY + Math.cos(rElbAngle) * lowerArmLen;

    drawLimbSegment(ctx, rShX, rShY, rElbX, rElbY, 12, shirtColor, stroke, sw);
    drawLimbSegment(ctx, rElbX, rElbY, rHandX, rHandY, 10, isSilhouette ? palet.siluetMassa : skin, stroke, sw);
    drawJointDot(ctx, rElbX, rElbY, 4.5, shirtColor, stroke, sw);

    ctx.restore();
    ctx.restore();
  }

  function drawProp(ctx, cfg, propId, x, y, t) {
    const palet = cfg.gaya.palet;
    const stroke = cfg.gaya.garisWarna;
    const sw = cfg.gaya.garisTebal;
    const pulse = Math.sin(t * 4);

    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = sw;
    ctx.strokeStyle = stroke;

    switch (propId) {
      case 'lubang_jalan': {
        ctx.beginPath();
        ctx.ellipse(0, 0, 56, 18, 0, 0, Math.PI * 2);
        ctx.fillStyle = palet.hitamArang;
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(2, 3, 40, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = palet.biru;
        ctx.fill();
        break;
      }
      case 'spanduk': {
        ctx.fillStyle = palet.cokelatTua;
        ctx.fillRect(-52, -38, 6, 42);
        ctx.fillRect(46, -38, 6, 42);
        ctx.beginPath();
        ctx.roundRect(-48, -34, 96, 26, 5);
        ctx.fillStyle = palet.merah;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = palet.putihKain;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ASPAL BOLONG', 0, -17);
        break;
      }
      case 'pita_peresmian': {
        ctx.beginPath();
        ctx.moveTo(-65, -4 + pulse * 2);
        ctx.quadraticCurveTo(0, 8 - pulse * 2, 65, -4 + pulse * 2);
        ctx.lineWidth = 7;
        ctx.strokeStyle = palet.merah;
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = stroke;
        ctx.stroke();
        break;
      }
      case 'hp_live': {
        ctx.beginPath();
        ctx.roundRect(-16, -36, 32, 52, 6);
        ctx.fillStyle = palet.hitamArang;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = palet.biru;
        ctx.fillRect(-12, -30, 24, 38);
        ctx.beginPath();
        ctx.arc(10, -34, 5 + Math.max(0, pulse * 1.5), 0, Math.PI * 2);
        ctx.fillStyle = palet.merah;
        ctx.fill();
        break;
      }
      case 'mikrofon': {
        ctx.fillStyle = palet.hitamArang;
        ctx.fillRect(-3, -24, 6, 28);
        ctx.beginPath();
        ctx.ellipse(0, 4, 16, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -30, 10, 0, Math.PI * 2);
        ctx.fillStyle = palet.kuning;
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'megafon': {
        ctx.save();
        ctx.rotate(-0.18 + pulse * 0.04);
        ctx.beginPath();
        ctx.moveTo(-18, -8);
        ctx.lineTo(18, -22);
        ctx.lineTo(18, 12);
        ctx.lineTo(-18, 2);
        ctx.closePath();
        ctx.fillStyle = palet.kuning;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }
      case 'tanaman_tumbuh': {
        const growth = 0.85 + Math.max(0, pulse * 0.15);
        ctx.beginPath();
        ctx.moveTo(-16, 0);
        ctx.lineTo(16, 0);
        ctx.lineTo(12, 22);
        ctx.lineTo(-12, 22);
        ctx.closePath();
        ctx.fillStyle = palet.cokelatMuda;
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.scale(growth, growth);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -28);
        ctx.strokeStyle = palet.hijauDaun;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(-10, -20, 10, 5, -0.4, 0, Math.PI * 2);
        ctx.ellipse(10, -25, 10, 5, 0.4, 0, Math.PI * 2);
        ctx.fillStyle = palet.hijauDaun;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = stroke;
        ctx.stroke();
        ctx.restore();
        break;
      }
      case 'pintu_ayun': {
        const swing = Math.sin(t * 3.2) * 0.25;
        ctx.save();
        ctx.rotate(swing);
        ctx.beginPath();
        ctx.roundRect(-22, -46, 44, 66, 4);
        ctx.fillStyle = palet.cokelatMuda;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(14, -12, 4, 0, Math.PI * 2);
        ctx.fillStyle = palet.kuning;
        ctx.fill();
        ctx.restore();
        break;
      }
      case 'grafik_naik_turun': {
        ctx.beginPath();
        ctx.roundRect(-38, -32, 76, 48, 6);
        ctx.fillStyle = palet.putihKain;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-28, 4 + pulse * 4);
        ctx.lineTo(-10, -14 - pulse * 5);
        ctx.lineTo(8, 2 + pulse * 4);
        ctx.lineTo(28, -18 - pulse * 6);
        ctx.lineWidth = 4;
        ctx.strokeStyle = pulse >= 0 ? palet.hijauDaun : palet.merah;
        ctx.stroke();
        break;
      }
      case 'koin_jatuh': {
        const drop = ((t * 48) % 24);
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.arc(k * 16, -18 + drop + Math.abs(k) * 4, 7, 0, Math.PI * 2);
          ctx.fillStyle = palet.kuning;
          ctx.fill();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = stroke;
          ctx.stroke();
        }
        break;
      }
      case 'amplop': {
        ctx.save();
        ctx.translate(0, pulse * 3);
        ctx.beginPath();
        ctx.roundRect(-24, -16, 48, 32, 4);
        ctx.fillStyle = palet.kremKartu;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-24, -16);
        ctx.lineTo(0, 2);
        ctx.lineTo(24, -16);
        ctx.stroke();
        ctx.restore();
        break;
      }
      case 'papan_proyek_baru': {
        ctx.fillStyle = palet.cokelatTua;
        ctx.fillRect(-46, -42, 6, 48);
        ctx.fillRect(40, -42, 6, 48);
        ctx.beginPath();
        ctx.roundRect(-48, -44, 96, 30, 5);
        ctx.fillStyle = palet.kuning;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = stroke;
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PROYEK BARU', 0, -25);
        break;
      }
      case 'gerobak_kopi': {
        ctx.save();
        ctx.translate(0, pulse * 1.5);
        ctx.beginPath();
        ctx.roundRect(-36, -34, 72, 32, 6);
        ctx.fillStyle = palet.cokelatMuda;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-40, -48, 80, 14, 5);
        ctx.fillStyle = palet.hijauOjol;
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-20, 4, 8, 0, Math.PI * 2);
        ctx.arc(20, 4, 8, 0, Math.PI * 2);
        ctx.fillStyle = palet.hitamArang;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }
      default: {
        ctx.beginPath();
        ctx.roundRect(-34, -24, 68, 28, 6);
        ctx.fillStyle = palet.kremKartu;
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = stroke;
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(propId || 'ASET').slice(0, 14), 0, -6);
        break;
      }
    }

    ctx.restore();
  }

  const PROPS = {
    lubang_jalan: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'lubang_jalan', x, y, t),
    spanduk: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'spanduk', x, y, t),
    pita_peresmian: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'pita_peresmian', x, y, t),
    hp_live: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'hp_live', x, y, t),
    mikrofon: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'mikrofon', x, y, t),
    megafon: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'megafon', x, y, t),
    tanaman_tumbuh: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'tanaman_tumbuh', x, y, t),
    pintu_ayun: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'pintu_ayun', x, y, t),
    grafik_naik_turun: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'grafik_naik_turun', x, y, t),
    koin_jatuh: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'koin_jatuh', x, y, t),
    amplop: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'amplop', x, y, t),
    papan_proyek_baru: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'papan_proyek_baru', x, y, t),
    gerobak_kopi: (ctx, cfg, x, y, t) => drawProp(ctx, cfg, 'gerobak_kopi', x, y, t)
  };

  window.LIB_ASSETS = {
    version: EXPECTED_VERSION,
    POSES,
    PROPS,
    drawPuppetCharacter,
    drawProp
  };
})();
