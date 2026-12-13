/**
 * lib-backgrounds.js v8.0.0
 * Perpustakaan 8 latar berlapis (indoor & outdoor) dengan zona aman benda otomatis.
 */
(function () {
  'use strict';

  const SCENES = {
    jalan: {
      id: 'jalan',
      nama: 'Jalan Raya & Trotoar',
      tipe: 'outdoor',
      groundY: 940,
      anchors: {
        dinding_atas: { x: 360, y: 520 },
        lantai_tengah: { x: 355, y: 970 },
        pinggir_kiri: { x: 112, y: 925 },
        pinggir_kanan: { x: 585, y: 920 },
        meja_depan: { x: 360, y: 960 }
      }
    },
    ruang_rapat: {
      id: 'ruang_rapat',
      nama: 'Ruang Rapat Pejabat',
      tipe: 'indoor',
      groundY: 935,
      anchors: {
        dinding_atas: { x: 360, y: 470 },
        lantai_tengah: { x: 360, y: 925 },
        pinggir_kiri: { x: 120, y: 920 },
        pinggir_kanan: { x: 585, y: 920 },
        meja_depan: { x: 360, y: 935 }
      }
    },
    warung_kopi: {
      id: 'warung_kopi',
      nama: 'Warung Kopi Pinggir Jalan',
      tipe: 'semi_indoor',
      groundY: 938,
      anchors: {
        dinding_atas: { x: 360, y: 485 },
        lantai_tengah: { x: 360, y: 945 },
        pinggir_kiri: { x: 112, y: 925 },
        pinggir_kanan: { x: 585, y: 925 },
        meja_depan: { x: 360, y: 935 }
      }
    },
    kantor_kelurahan: {
      id: 'kantor_kelurahan',
      nama: 'Loket Kantor Pelayanan',
      tipe: 'indoor',
      groundY: 935,
      anchors: {
        dinding_atas: { x: 360, y: 470 },
        lantai_tengah: { x: 360, y: 935 },
        pinggir_kiri: { x: 120, y: 925 },
        pinggir_kanan: { x: 585, y: 925 },
        meja_depan: { x: 360, y: 935 }
      }
    },
    pasar_tradisional: {
      id: 'pasar_tradisional',
      nama: 'Lorong Pasar Tradisional',
      tipe: 'outdoor',
      groundY: 940,
      anchors: {
        dinding_atas: { x: 360, y: 495 },
        lantai_tengah: { x: 360, y: 960 },
        pinggir_kiri: { x: 112, y: 925 },
        pinggir_kanan: { x: 585, y: 925 },
        meja_depan: { x: 360, y: 945 }
      }
    },
    studio_berita: {
      id: 'studio_berita',
      nama: 'Studio Siaran Berita',
      tipe: 'indoor',
      groundY: 935,
      anchors: {
        dinding_atas: { x: 360, y: 465 },
        lantai_tengah: { x: 360, y: 935 },
        pinggir_kiri: { x: 120, y: 925 },
        pinggir_kanan: { x: 585, y: 925 },
        meja_depan: { x: 360, y: 935 }
      }
    },
    perumahan: {
      id: 'perumahan',
      nama: 'Gang Perumahan Warga',
      tipe: 'outdoor',
      groundY: 940,
      anchors: {
        dinding_atas: { x: 360, y: 510 },
        lantai_tengah: { x: 360, y: 965 },
        pinggir_kiri: { x: 112, y: 925 },
        pinggir_kanan: { x: 585, y: 920 },
        meja_depan: { x: 360, y: 950 }
      }
    },
    gedung_dpr: {
      id: 'gedung_dpr',
      nama: 'Gerbang Gedung Parlemen',
      tipe: 'outdoor',
      groundY: 940,
      anchors: {
        dinding_atas: { x: 360, y: 500 },
        lantai_tengah: { x: 360, y: 955 },
        pinggir_kiri: { x: 112, y: 925 },
        pinggir_kanan: { x: 585, y: 920 },
        meja_depan: { x: 360, y: 945 }
      }
    }
  };

  function drawSkyAndAtmosphere(ctx, w, h, timeOfDay, weather, palette, nowSec) {
    let cols = palette.langitPagi;
    if (timeOfDay === 'sore') cols = palette.langitSore;
    else if (timeOfDay === 'malam') cols = palette.langitMalam;

    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    grad.addColorStop(0, weather === 'hujan' ? '#4a5568' : cols[0]);
    grad.addColorStop(1, weather === 'hujan' ? '#718096' : cols[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Matahari / Bulan
    if (weather !== 'hujan') {
      ctx.save();
      ctx.fillStyle = timeOfDay === 'malam' ? '#fefcbf' : 'rgba(255, 244, 180, 0.85)';
      ctx.beginPath();
      ctx.arc(timeOfDay === 'sore' ? 560 : 150, timeOfDay === 'sore' ? 260 : 180, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Awan bergerak pelan
    ctx.save();
    ctx.fillStyle = weather === 'hujan' ? 'rgba(45, 55, 72, 0.65)' : 'rgba(255, 255, 255, 0.55)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 220 + nowSec * (8 + i * 2)) % (w + 220)) - 110;
      const cy = 130 + (i % 2) * 65;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 85, 28, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 42, cy - 10, 62, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawIndoorRoom(ctx, w, h, wallColor, trimColor, floorColor, hasFlagBanner, hasChartBoard) {
    ctx.fillStyle = wallColor;
    ctx.fillRect(0, 0, w, 910);

    // Panel dinding
    ctx.fillStyle = trimColor;
    ctx.fillRect(0, 650, w, 260);
    ctx.fillStyle = '#2d2622';
    ctx.fillRect(0, 644, w, 10);

    // Jendela besar / Bingkai tengah
    ctx.fillStyle = '#cbe4f9';
    ctx.fillRect(70, 220, 210, 270);
    ctx.strokeStyle = '#3b2f2f';
    ctx.lineWidth = 6;
    ctx.strokeRect(70, 220, 210, 270);
    ctx.beginPath();
    ctx.moveTo(175, 220);
    ctx.lineTo(175, 490);
    ctx.moveTo(70, 355);
    ctx.lineTo(280, 355);
    ctx.stroke();

    if (hasFlagBanner) {
      // Spanduk / dekorasi resmi di dinding kanan
      ctx.fillStyle = '#c53030';
      ctx.fillRect(465, 210, 175, 115);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(465, 325, 175, 115);
      ctx.strokeStyle = '#2d3748';
      ctx.lineWidth = 5;
      ctx.strokeRect(465, 210, 175, 230);
    }

    if (hasChartBoard) {
      // Papan menu / papan informasi latar
      ctx.fillStyle = '#27272a';
      ctx.fillRect(450, 225, 200, 170);
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 6;
      ctx.strokeRect(450, 225, 200, 170);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('KOPI HITAM   5K', 472, 268);
      ctx.fillText('GORENGAN     2K', 472, 305);
      ctx.fillText('CURHAT      0K', 472, 342);
    }

    // Lantai
    ctx.fillStyle = floorColor;
    ctx.fillRect(0, 910, w, h - 910);
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(0, 910, w, 12);
  }

  function drawBackground(ctx, bgId, timeOfDay, weather, nowSec, w, h) {
    const cfg = window.NICHE_CONFIG || { channel: { palette: {
      langitPagi: ['#78b7e8', '#d7ecfa'],
      langitSore: ['#e57e51', '#f7c873'],
      langitMalam: ['#141b2d', '#283655']
    }}};
    const palette = cfg.channel.palette;
    const id = SCENES[bgId] ? bgId : 'jalan';

    if (id === 'ruang_rapat') {
      drawIndoorRoom(ctx, w, h, '#e8dfd1', '#cbbba0', '#7c583a', true, false);
      return;
    }
    if (id === 'kantor_kelurahan') {
      drawIndoorRoom(ctx, w, h, '#dbeafe', '#93c5fd', '#64748b', true, false);
      return;
    }
    if (id === 'studio_berita') {
      drawIndoorRoom(ctx, w, h, '#1e293b', '#0f172a', '#334155', false, false);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(190, 240, 340, 68);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KABAR BREAKING', 360, 284);
      ctx.textAlign = 'left';
      return;
    }

    // Outdoor / Semi-indoor dengan langit dinamis
    drawSkyAndAtmosphere(ctx, w, h, timeOfDay, weather, palette, nowSec);

    if (id === 'warung_kopi') {
      // Dinding papan kayu warung + terpal atas
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, 320, w, 590);
      ctx.fillStyle = '#92400e';
      for (let y = 340; y < 900; y += 44) {
        ctx.fillRect(0, y, w, 4);
      }
      // Atap terpal belang
      for (let x = 0; x < w; x += 90) {
        ctx.fillStyle = (x / 90) % 2 === 0 ? '#d97706' : '#fef3c7';
        ctx.fillRect(x, 250, 90, 85);
      }
      // Papan menu warung di sudut kanan atas
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(475, 365, 195, 130);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.strokeRect(475, 365, 195, 130);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('KOPI SACHET  4K', 492, 402);
      ctx.fillText('GORENGAN     2K', 492, 434);
      ctx.fillText('WIFI GRATIS  -- ', 492, 466);
    } else if (id === 'gedung_dpr') {
      // Siluet gedung kubah + pilar
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(110, 440, 500, 470);
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.arc(360, 440, 145, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      for (let px = 150; px <= 540; px += 78) {
        ctx.fillRect(px, 470, 26, 440);
      }
    } else if (id === 'pasar_tradisional') {
      // Tenda kios pasar kiri kanan
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 420, 230, 490);
      ctx.fillStyle = '#047857';
      ctx.fillRect(490, 420, 230, 490);
    } else {
      // Siluet bangunan kota / perumahan di kejauhan
      const bColors = timeOfDay === 'malam' ? ['#1e293b', '#334155'] : ['#94a3b8', '#cbd5e1'];
      const buildings = [
        [20, 470, 130, 440],
        [165, 390, 145, 520],
        [330, 440, 135, 470],
        [485, 370, 120, 540],
        [615, 455, 105, 455]
      ];
      buildings.forEach((b, idx) => {
        ctx.fillStyle = bColors[idx % 2];
        ctx.fillRect(b[0], b[1], b[2], b[3]);
      });
    }

    // Trotoar & Aspal Jalan
    ctx.fillStyle = '#9ca3af';
    ctx.fillRect(0, 885, w, 45);
    ctx.fillStyle = '#374151';
    ctx.fillRect(0, 930, w, h - 930);

    // Marka jalan putus-putus
    ctx.fillStyle = '#f3f4f6';
    for (let mx = 30; mx < w; mx += 130) {
      ctx.fillRect(mx, 1065, 75, 14);
    }
  }

  window.LIB_BACKGROUNDS = {
    version: '8.0.0',
    SCENES: SCENES,
    drawBackground: drawBackground
  };
})();
