/**
 * Interactive 3D Stadium-Stepped Book Rack with Futuristic Holographic Book Projectors
 * - Preserves the warm walnut & matte-iron stadium-stepped architecture & fixed Side Depth view
 * - Adds 12 futuristic emitter pads, volumetric cyan hologram beams, orbiting holo-rings,
 *   rising light particles, and gently levitating project books.
 */

(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA || typeof THREE === 'undefined') return;

  // ---------------------------------------------------------------------------
  // Procedural Texture Generators
  // ---------------------------------------------------------------------------

  function createWoodTexture(baseHex, grainHex, vertical) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    const grad = vertical
      ? ctx.createLinearGradient(0, 0, 512, 0)
      : ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, 'rgba(0,0,0,0.07)');
    grad.addColorStop(0.35, 'rgba(255,220,175,0.05)');
    grad.addColorStop(0.7, 'rgba(0,0,0,0.05)');
    grad.addColorStop(1, 'rgba(255,215,170,0.04)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = grainHex;
    for (let i = 0; i < 160; i++) {
      ctx.globalAlpha = 0.06 + (i % 5) * 0.028;
      ctx.lineWidth = 0.8 + (i % 4) * 0.7;
      ctx.beginPath();
      if (vertical) {
        const x = (i / 160) * 512 + Math.sin(i * 1.9) * 4;
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(
          x + Math.sin(i) * 8,
          170,
          x - Math.cos(i) * 8,
          340,
          x + Math.sin(i * 0.7) * 5,
          512
        );
      } else {
        const y = (i / 160) * 512 + Math.sin(i * 1.9) * 4;
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(
          170,
          y + Math.sin(i) * 8,
          340,
          y - Math.cos(i) * 8,
          512,
          y + Math.sin(i * 0.7) * 5
        );
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  function createPageBlockTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f2ede2';
    ctx.fillRect(0, 0, 128, 256);
    for (let x = 0; x < 128; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? 'rgba(90,75,55,0.12)' : 'rgba(255,255,255,0.22)';
      ctx.fillRect(x, 0, 1, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Holographic volumetric light cone texture (bright cyan core at bottom -> soft fade upward + subtle vertical scan streaks)
  function createHoloBeamTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const vGrad = ctx.createLinearGradient(0, 256, 0, 0);
    vGrad.addColorStop(0.0, 'rgba(130, 245, 255, 0.92)');
    vGrad.addColorStop(0.22, 'rgba(40, 210, 255, 0.56)');
    vGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.18)');
    vGrad.addColorStop(1.0, 'rgba(125, 211, 252, 0.0)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle vertical energy rays
    for (let i = 0; i < 24; i++) {
      const x = (i / 24) * 256;
      const g = ctx.createLinearGradient(x, 256, x, 0);
      g.addColorStop(0, 'rgba(220, 252, 255, 0.35)');
      g.addColorStop(0.7, 'rgba(56, 189, 248, 0.08)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 3, 256);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  // Emitter pad top concentric glowing HUD ring texture
  function createEmitterTopTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0e1624';
    ctx.fillRect(0, 0, 256, 256);

    const glow = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    glow.addColorStop(0, 'rgba(205, 252, 255, 1)');
    glow.addColorStop(0.24, 'rgba(34, 211, 238, 0.92)');
    glow.addColorStop(0.55, 'rgba(14, 116, 144, 0.35)');
    glow.addColorStop(1, 'rgba(14, 22, 36, 1)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 256, 256);

    // Segmented sci-fi rings
    ctx.strokeStyle = 'rgba(186, 248, 255, 0.9)';
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 10]);
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 12]);
    ctx.beginPath();
    ctx.arc(128, 128, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createParticleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.35, 'rgba(103, 232, 249, 0.85)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawBookEmblem(ctx, book, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const a1 = book.coverAccent;
    const a2 = book.coverAccent2;

    switch (book.emblem) {
      case 'python': {
        ctx.fillStyle = a2;
        roundRect(ctx, -46, -48, 56, 44, 18);
        ctx.fill();
        ctx.fillRect(-16, -22, 26, 22);
        ctx.fillStyle = a1;
        roundRect(ctx, -10, 4, 56, 44, 18);
        ctx.fill();
        ctx.fillRect(-10, 0, 26, 22);
        ctx.fillStyle = book.coverBg;
        ctx.beginPath();
        ctx.arc(-26, -32, 4.5, 0, Math.PI * 2);
        ctx.arc(26, 32, 4.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'graph': {
        const nodes = [[-46, -24], [0, -44], [48, -16], [-32, 24], [16, 12], [46, 38]];
        const edges = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 4], [4, 5], [2, 5]];
        ctx.strokeStyle = 'rgba(245, 185, 113, 0.55)';
        ctx.lineWidth = 2.6;
        edges.forEach(([i, j]) => {
          ctx.beginPath();
          ctx.moveTo(nodes[i][0], nodes[i][1]);
          ctx.lineTo(nodes[j][0], nodes[j][1]);
          ctx.stroke();
        });
        nodes.forEach(([x, y], idx) => {
          ctx.fillStyle = idx % 2 === 0 ? a1 : '#ffffff';
          ctx.beginPath();
          ctx.arc(x, y, 7, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case 'neural-sphere': {
        ctx.strokeStyle = 'rgba(122, 215, 255, 0.45)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.stroke();
        const pts = [];
        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2;
          const r = i % 2 === 0 ? 44 : 24;
          pts.push([Math.cos(ang) * r, Math.sin(ang) * r]);
        }
        pts.forEach((p, i) => {
          const next = pts[(i + 3) % pts.length];
          ctx.beginPath();
          ctx.moveTo(p[0], p[1]);
          ctx.lineTo(next[0], next[1]);
          ctx.stroke();
        });
        pts.forEach(([x, y]) => {
          ctx.fillStyle = a1;
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case 'network-globe': {
        ctx.strokeStyle = a1;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 44, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-44, 0);
        ctx.lineTo(44, 0);
        ctx.moveTo(-36, -22);
        ctx.lineTo(36, -22);
        ctx.moveTo(-36, 22);
        ctx.lineTo(36, 22);
        ctx.stroke();
        [[-32, -22], [32, -22], [0, 0], [-20, 22], [24, 22]].forEach(([x, y]) => {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      }
      case 'os-windows': {
        ctx.strokeStyle = a1;
        ctx.fillStyle = 'rgba(216, 180, 254, 0.14)';
        ctx.lineWidth = 2.5;
        roundRect(ctx, -50, -40, 74, 54, 8);
        ctx.fill();
        ctx.stroke();
        roundRect(ctx, -24, -14, 74, 54, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = a1;
        ctx.fillRect(-14, 2, 22, 16);
        ctx.fillRect(14, 2, 26, 6);
        ctx.fillRect(14, 12, 26, 6);
        break;
      }
      case 'database': {
        ctx.strokeStyle = a1;
        ctx.lineWidth = 2.5;
        for (let i = -1; i <= 1; i++) {
          const y = i * 24;
          ctx.fillStyle = 'rgba(253, 230, 138, 0.2)';
          ctx.beginPath();
          ctx.ellipse(0, y, 42, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(-42, -24);
        ctx.lineTo(-42, 24);
        ctx.moveTo(42, -24);
        ctx.lineTo(42, 24);
        ctx.stroke();
        break;
      }
      case 'ai-chip': {
        ctx.strokeStyle = a1;
        ctx.lineWidth = 2.5;
        roundRect(ctx, -34, -34, 68, 68, 12);
        ctx.fillStyle = 'rgba(112, 181, 255, 0.16)';
        ctx.fill();
        ctx.stroke();
        for (let p = -20; p <= 20; p += 13) {
          ctx.beginPath();
          ctx.moveTo(p, -34);
          ctx.lineTo(p, -48);
          ctx.moveTo(p, 34);
          ctx.lineTo(p, 48);
          ctx.moveTo(-34, p);
          ctx.lineTo(-48, p);
          ctx.moveTo(34, p);
          ctx.lineTo(48, p);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('AI', 0, 2);
        break;
      }
      case 'deep-net': {
        const layers = [[-46, [-28, 0, 28]], [0, [-38, -12, 12, 38]], [46, [-22, 22]]];
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.42)';
        ctx.lineWidth = 1.8;
        for (let l = 0; l < layers.length - 1; l++) {
          const [x1, ys1] = layers[l];
          const [x2, ys2] = layers[l + 1];
          ys1.forEach((y1) => {
            ys2.forEach((y2) => {
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();
            });
          });
        }
        layers.forEach(([x, ys]) => {
          ys.forEach((y) => {
            ctx.fillStyle = a1;
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          });
        });
        break;
      }
      case 'bar-chart': {
        const bars = [[-44, 18], [-22, 32], [0, 48], [22, 64], [44, 80]];
        bars.forEach(([x, h], i) => {
          ctx.fillStyle = i % 2 === 0 ? a1 : a2;
          roundRect(ctx, x - 8, 42 - h, 16, h, 4);
          ctx.fill();
        });
        break;
      }
      case 'c-hex': {
        ctx.fillStyle = a1;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI) / 3 - Math.PI / 6;
          const x = Math.cos(ang) * 46;
          const y = Math.sin(ang) * 46;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('M', 0, 2);
        break;
      }
      case 'java-cup': {
        ctx.strokeStyle = a1;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-26, -4);
        ctx.lineTo(26, -4);
        ctx.quadraticCurveTo(24, 34, 0, 34);
        ctx.quadraticCurveTo(-24, 34, -26, -4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(27, 12, 11, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 42, 34, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 3;
        [-12, 0, 12].forEach((sx, idx) => {
          ctx.beginPath();
          ctx.moveTo(sx, -14);
          ctx.quadraticCurveTo(sx + (idx % 2 === 0 ? 7 : -7), -26, sx, -38);
          ctx.stroke();
        });
        break;
      }
      case 'code-tags': {
        ctx.fillStyle = a1;
        ctx.font = '700 46px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('</>', 0, 0);
        ctx.strokeStyle = a2;
        ctx.lineWidth = 2.2;
        roundRect(ctx, -56, -34, 112, 68, 12);
        ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }

  function createBookCoverTexture(book) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');

    const bgGrad = ctx.createLinearGradient(0, 0, 512, 640);
    bgGrad.addColorStop(0, book.coverBg);
    bgGrad.addColorStop(1, book.spineColor);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 640);

    const sheen = ctx.createRadialGradient(360, 140, 20, 320, 220, 380);
    sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 512, 640);

    const spineShadow = ctx.createLinearGradient(0, 0, 34, 0);
    spineShadow.addColorStop(0, 'rgba(0,0,0,0.34)');
    spineShadow.addColorStop(0.55, 'rgba(0,0,0,0.06)');
    spineShadow.addColorStop(0.75, 'rgba(255,255,255,0.12)');
    spineShadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spineShadow;
    ctx.fillRect(0, 0, 34, 640);

    ctx.fillStyle = book.textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const lines = (book.shortTitle || book.title).split('\n');
    const line1 = lines[0] || book.title;
    const line2 = lines[1] || '';

    ctx.font = '700 46px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(line1, 266, line2 ? 124 : 150);
    if (line2) {
      ctx.font = '600 42px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(line2, 266, 182);
    }

    ctx.fillStyle =
      book.textColor === '#ffffff' ? 'rgba(255,255,255,0.52)' : 'rgba(19,26,41,0.52)';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText(book.category.toUpperCase(), 266, 242);

    drawBookEmblem(ctx, book, 266, 430, 1.45);

    // Subtle holographic cyan rim border on book covers
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.36)';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 480, 608);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function createDockTileTexture(item, isActive) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    if (isActive) {
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, '#fcf7ee');
      g.addColorStop(1, '#ede1ce');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    } else {
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, '#ce8e52');
      g.addColorStop(1, '#ab6b35');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);

      ctx.strokeStyle = 'rgba(70, 35, 10, 0.14)';
      for (let i = 0; i < 36; i++) {
        ctx.lineWidth = 1.2;
        const y = (i / 36) * 256;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y + Math.sin(i) * 4);
        ctx.stroke();
      }
    }

    ctx.strokeStyle = isActive ? 'rgba(130, 96, 56, 0.28)' : 'rgba(60, 28, 8, 0.26)';
    ctx.lineWidth = 6;
    roundRect(ctx, 10, 10, 236, 236, 26);
    ctx.stroke();

    const fg = isActive ? '#1b1815' : '#261409';
    ctx.strokeStyle = fg;
    ctx.fillStyle = fg;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.save();
    ctx.translate(128, 92);
    if (item.icon === 'home') {
      ctx.beginPath();
      ctx.moveTo(-40, 2);
      ctx.lineTo(0, -34);
      ctx.lineTo(40, 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-28, -6);
      ctx.lineTo(-28, 34);
      ctx.lineTo(28, 34);
      ctx.lineTo(28, -6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, 34);
      ctx.lineTo(-10, 10);
      ctx.lineTo(10, 10);
      ctx.lineTo(10, 34);
      ctx.stroke();
    } else if (item.icon === 'books') {
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(0, 30);
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(-24, -34, -44, -22);
      ctx.lineTo(-44, 24);
      ctx.quadraticCurveTo(-24, 14, 0, 30);
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(24, -34, 44, -22);
      ctx.lineTo(44, 24);
      ctx.quadraticCurveTo(24, 14, 0, 30);
      ctx.stroke();
    } else if (item.icon === 'certs') {
      ctx.beginPath();
      ctx.arc(0, -10, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-14, 12);
      ctx.lineTo(-18, 42);
      ctx.lineTo(0, 32);
      ctx.lineTo(18, 42);
      ctx.lineTo(14, 12);
      ctx.stroke();
    } else if (item.icon === 'notes') {
      roundRect(ctx, -32, -34, 64, 72, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-16, -12);
      ctx.lineTo(16, -12);
      ctx.moveTo(-16, 4);
      ctx.lineTo(16, 4);
      ctx.moveTo(-16, 20);
      ctx.lineTo(6, 20);
      ctx.stroke();
    } else if (item.icon === 'about') {
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(0, 20);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -18, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = fg;
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.label, 128, 192);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // ---------------------------------------------------------------------------
  // Geometry Helpers
  // ---------------------------------------------------------------------------

  function normalizePlanarUVs(geo) {
    geo.computeBoundingBox();
    const min = geo.boundingBox.min;
    const max = geo.boundingBox.max;
    const spanX = Math.max(max.x - min.x, 0.0001);
    const spanY = Math.max(max.y - min.y, 0.0001);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) - min.x) / spanX, (pos.getY(i) - min.y) / spanY);
    }
    uv.needsUpdate = true;
  }

  function createCurvedLipGeometry(width, edgeHeight, dipDepth, thickness) {
    const hw = width / 2;
    const midY = edgeHeight - dipDepth;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, edgeHeight);
    shape.quadraticCurveTo(0, midY - dipDepth * 0.45, -hw, edgeHeight);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 24
    });
    geo.translate(0, 0, -thickness / 2);
    normalizePlanarUVs(geo);
    return geo;
  }

  function createRoundedTileGeometry(width, height, depth, radius) {
    const hw = width / 2;
    const hh = height / 2;
    const r = radius;
    const s = new THREE.Shape();
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: depth,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 3
    });
    geo.translate(0, 0, -depth / 2);
    normalizePlanarUVs(geo);
    return geo;
  }

  function createSteppedSideGeometry(zBack, shelfYs, shelfFrontZs, yTop, thicknessX) {
    // Exact staircase silhouette (|_ |_ |_ |_) matching user's side-profile sketch
    const s = new THREE.Shape();
    const yFloor = shelfYs[shelfYs.length - 1] - 0.08;
    s.moveTo(zBack, yFloor);
    s.lineTo(shelfFrontZs[shelfFrontZs.length - 1], yFloor);
    // Climb up the 4 stepped terraces from bottom (idx 3) to top (idx 0)
    for (let i = shelfYs.length - 1; i >= 0; i--) {
      const fz = shelfFrontZs[i];
      const topOfStep = i === 0 ? yTop : shelfYs[i - 1];
      s.lineTo(fz, shelfYs[i] + 0.16);
      if (i > 0) {
        s.lineTo(shelfFrontZs[i - 1] - 0.04, shelfYs[i] + 0.16);
        s.lineTo(shelfFrontZs[i - 1] - 0.04, topOfStep);
      } else {
        s.lineTo(fz, yTop);
      }
    }
    s.lineTo(zBack, yTop);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: thicknessX,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2
    });
    geo.translate(0, 0, -thicknessX / 2);
    normalizePlanarUVs(geo);
    geo.rotateY(-Math.PI / 2);
    return geo;
  }

  // ---------------------------------------------------------------------------
  // Scene Initialization
  // ---------------------------------------------------------------------------

  const canvas = document.getElementById('rackCanvas');
  const canvasWrap = document.getElementById('rackCanvasWrap');
  const tooltipEl = document.getElementById('rackTooltip');
  if (!canvas || !canvasWrap) return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  const DEFAULT_CAM_POS = new THREE.Vector3(-8.5, 5.95, 14.9);
  const DEFAULT_TARGET = new THREE.Vector3(-0.1, 3.58, 0.55);
  camera.position.copy(DEFAULT_CAM_POS);
  camera.lookAt(DEFAULT_TARGET);

  const controls = new THREE.OrbitControls(camera, canvas);
  controls.target.copy(DEFAULT_TARGET);
  controls.enabled = false;
  controls.enableRotate = false;
  controls.enableZoom = false;
  controls.enablePan = false;

  // Lighting
  const hemiLight = new THREE.HemisphereLight('#fffdf8', '#d7cbbd', 0.86);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fff8ec', 0.9);
  keyLight.position.set(5.5, 11.0, 9.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 28;
  keyLight.shadow.camera.left = -7;
  keyLight.shadow.camera.right = 7;
  keyLight.shadow.camera.top = 9;
  keyLight.shadow.camera.bottom = -2;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight('#dbeafe', 0.42);
  fillLight.position.set(-7, 5, 6);
  scene.add(fillLight);

  const floorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 20),
    new THREE.ShadowMaterial({ opacity: 0.18 })
  );
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0.001;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // Materials
  const walnutTex = createWoodTexture('#8a4f23', '#49240b', true);
  const walnutHorizTex = createWoodTexture('#965829', '#4d270c', false);
  const pageTex = createPageBlockTexture();
  const holoBeamTex = createHoloBeamTexture();
  const emitterTopTex = createEmitterTopTexture();
  const particleTex = createParticleTexture();

  const woodBackMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    roughness: 0.6,
    metalness: 0.04
  });

  const woodShelfMat = new THREE.MeshStandardMaterial({
    map: walnutHorizTex,
    roughness: 0.54,
    metalness: 0.04
  });

  const metalFrameMat = new THREE.MeshStandardMaterial({
    color: '#23262b',
    roughness: 0.48,
    metalness: 0.38
  });

  const gadgetMetalMat = new THREE.MeshStandardMaterial({
    color: '#1b2230',
    roughness: 0.28,
    metalness: 0.78
  });

  const gadgetTopMat = new THREE.MeshStandardMaterial({
    map: emitterTopTex,
    emissive: '#06b6d4',
    emissiveMap: emitterTopTex,
    emissiveIntensity: 1.35,
    roughness: 0.22,
    metalness: 0.4
  });

  const pageMat = new THREE.MeshStandardMaterial({
    map: pageTex,
    roughness: 0.85,
    metalness: 0.0
  });

  // ---------------------------------------------------------------------------
  // Open Staircase 3D Rack (Wide step forward + wide hologram levitation gap)
  // ---------------------------------------------------------------------------

  const rackRoot = new THREE.Group();
  scene.add(rackRoot);

  const Z_BACK = -1.65;
  const shelfYs = [5.10, 3.45, 1.80, 0.18];
  const shelfFrontZs = [-0.35, 0.60, 1.55, 2.50];
  const Z_FRONT_TOP = shelfFrontZs[0];
  const Z_FRONT_BOT = shelfFrontZs[3];
  const Y_BOT = shelfYs[3];
  const Y_TOP = 7.32;
  const FRONT_SLOPE_ANGLE = Math.atan2(Z_FRONT_BOT - Z_FRONT_TOP, Y_TOP - Y_BOT);

  const BOOK_SECTION_W = 5.64;
  const BOOK_CENTER_X = -0.78;
  const DOCK_CENTER_X = 2.86;
  const DOCK_W = 1.42;

  const colCenters = [-2.62, -0.78, 1.06];
  const dividerXs = [-1.7, 0.14];

  // Grounded Matte-Iron Legs
  const legPositions = [
    [-3.66, 0.10, Z_FRONT_BOT - 0.12],
    [3.56, 0.10, Z_FRONT_BOT - 0.12],
    [-3.66, 0.10, Z_BACK + 0.12],
    [3.56, 0.10, Z_BACK + 0.12]
  ];
  const legGeo = new THREE.BoxGeometry(0.16, 0.20, 0.16);
  legPositions.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, metalFrameMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    leg.receiveShadow = true;
    rackRoot.add(leg);
  });

  // Stepped Staircase Side Cheeks (so the side-depth view reveals the full staircase & floating books!)
  const woodSideGeo = createSteppedSideGeometry(Z_BACK, shelfYs, shelfFrontZs, Y_TOP, 0.11);
  [-3.55, 1.98, 3.55].forEach((sx) => {
    const wall = new THREE.Mesh(woodSideGeo, woodBackMat);
    wall.position.x = sx;
    wall.castShadow = true;
    wall.receiveShadow = true;
    rackRoot.add(wall);
  });

  // Rear Back Panel
  const rearPanel = new THREE.Mesh(
    new THREE.BoxGeometry(BOOK_SECTION_W + DOCK_W + 0.18, Y_TOP - Y_BOT, 0.1),
    woodBackMat
  );
  rearPanel.position.set(-0.02, (Y_TOP + Y_BOT) / 2, Z_BACK + 0.04);
  rearPanel.castShadow = true;
  rearPanel.receiveShadow = true;
  rackRoot.add(rearPanel);

  // Matte-Iron Rear Posts, Bottom Runners, and Right-Wing Frame
  const frontSlopeLen = Math.hypot(Z_FRONT_BOT - Z_FRONT_TOP, Y_TOP - Y_BOT) + 0.24;
  const frontMidY = (Y_TOP + Y_BOT) / 2;
  const frontMidZ = (Z_FRONT_BOT + Z_FRONT_TOP) / 2;

  [-3.66, 2.06, 3.64].forEach((rx) => {
    const rearPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, Y_TOP - Y_BOT + 0.24, 0.15),
      metalFrameMat
    );
    rearPost.position.set(rx, frontMidY + 0.04, Z_BACK + 0.04);
    rearPost.castShadow = true;
    rackRoot.add(rearPost);

    const botSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, Z_FRONT_BOT - Z_BACK + 0.12),
      metalFrameMat
    );
    botSide.position.set(rx, Y_BOT - 0.05, (Z_FRONT_BOT + Z_BACK) / 2);
    botSide.castShadow = true;
    rackRoot.add(botSide);

    const topSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.14, Z_FRONT_TOP - Z_BACK + 0.22),
      metalFrameMat
    );
    topSide.position.set(rx, Y_TOP + 0.06, (Z_FRONT_TOP + Z_BACK) / 2 + 0.06);
    topSide.castShadow = true;
    rackRoot.add(topSide);
  });

  // Sloped matte-iron side rails ONLY framing the right-hand dock wing (keeping the staircase steps open on left!)
  [2.06, 3.64].forEach((rx) => {
    const dockRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, frontSlopeLen, 0.15),
      metalFrameMat
    );
    dockRail.position.set(rx, frontMidY, frontMidZ + 0.04);
    dockRail.rotation.x = -FRONT_SLOPE_ANGLE;
    dockRail.castShadow = true;
    rackRoot.add(dockRail);
  });

  // Top Canopy Beam & Soffit (stays over top tier, never blocking floating books below)
  const canopyDepth = Z_FRONT_TOP - Z_BACK + 0.28;
  const topMetalCap = new THREE.Mesh(
    new THREE.BoxGeometry(BOOK_SECTION_W + DOCK_W + 0.4, 0.16, canopyDepth),
    metalFrameMat
  );
  topMetalCap.position.set(-0.02, Y_TOP + 0.08, (Z_FRONT_TOP + Z_BACK) / 2 + 0.08);
  topMetalCap.castShadow = true;
  rackRoot.add(topMetalCap);

  const topWoodSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(BOOK_SECTION_W, 0.09, canopyDepth - 0.08),
    woodShelfMat
  );
  topWoodSoffit.position.set(BOOK_CENTER_X, Y_TOP - 0.03, (Z_FRONT_TOP + Z_BACK) / 2 + 0.08);
  topWoodSoffit.castShadow = true;
  topWoodSoffit.receiveShadow = true;
  rackRoot.add(topWoodSoffit);

  const bottomCross = new THREE.Mesh(
    new THREE.BoxGeometry(BOOK_SECTION_W + DOCK_W + 0.4, 0.14, 0.16),
    metalFrameMat
  );
  bottomCross.position.set(-0.02, Y_BOT - 0.05, Z_FRONT_BOT + 0.03);
  bottomCross.castShadow = true;
  rackRoot.add(bottomCross);

  // 2 Recessed Warm Top Spotlights
  const spotLights = [];
  const spotBulbs = [];
  [-1.72, 0.16].forEach((sx) => {
    const bezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.04, 24),
      metalFrameMat
    );
    bezel.position.set(sx, Y_TOP - 0.08, -0.75);
    rackRoot.add(bezel);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#fff4d6',
      emissive: '#ffbf59',
      emissiveIntensity: 1.85,
      roughness: 0.2
    });
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 24), bulbMat);
    bulb.position.set(sx, Y_TOP - 0.095, -0.75);
    rackRoot.add(bulb);
    spotBulbs.push(bulbMat);

    const spot = new THREE.SpotLight('#ffd699', 1.65, 15, Math.PI * 0.44, 0.65, 1.1);
    spot.position.set(sx, Y_TOP - 0.13, -0.72);
    const targetObj = new THREE.Object3D();
    targetObj.position.set(sx, 1.2, 1.35);
    rackRoot.add(targetObj);
    spot.target = targetObj;
    rackRoot.add(spot);
    spotLights.push(spot);
  });

  // 4 Open Stadium Staircase Treads + Stepped Risers
  const TIER_TRAY_DEPTH = 0.98;
  const TIER_RISER_H = 1.62;

  const lipGeo = createCurvedLipGeometry(1.74, 0.13, 0.04, 0.055);

  shelfYs.forEach((sy, r) => {
    const fz = shelfFrontZs[r];
    const bz = fz - TIER_TRAY_DEPTH;

    const fullDepth = Math.max(fz - Z_BACK, TIER_TRAY_DEPTH);
    const shelfFloor = new THREE.Mesh(
      new THREE.BoxGeometry(BOOK_SECTION_W - 0.04, 0.09, fullDepth),
      woodShelfMat
    );
    shelfFloor.position.set(BOOK_CENTER_X, sy, fz - fullDepth / 2);
    shelfFloor.castShadow = true;
    shelfFloor.receiveShadow = true;
    rackRoot.add(shelfFloor);

    const tierBack = new THREE.Mesh(
      new THREE.BoxGeometry(BOOK_SECTION_W - 0.04, TIER_RISER_H, 0.09),
      woodBackMat
    );
    tierBack.position.set(BOOK_CENTER_X, sy + TIER_RISER_H / 2 + 0.02, bz);
    tierBack.castShadow = true;
    tierBack.receiveShadow = true;
    rackRoot.add(tierBack);

    // Subtle low wooden dividers separating the 3 bays on each tread
    dividerXs.forEach((dx) => {
      const div = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.24, TIER_TRAY_DEPTH - 0.06),
        woodBackMat
      );
      div.position.set(dx, sy + 0.14, bz + TIER_TRAY_DEPTH / 2);
      div.castShadow = true;
      div.receiveShadow = true;
      rackRoot.add(div);
    });

    colCenters.forEach((cx) => {
      const lip = new THREE.Mesh(lipGeo, woodShelfMat);
      lip.position.set(cx, sy + 0.03, fz - 0.03);
      lip.castShadow = true;
      lip.receiveShadow = true;
      rackRoot.add(lip);
    });
  });

  // ---------------------------------------------------------------------------
  // 12 Futuristic Hologram Emitter Gadgets + Wide Gap + Floating Project Books
  // ---------------------------------------------------------------------------

  const bookMeshes = [];
  const holoGadgets = [];
  const interactiveObjects = [];

  const BOOK_W = 1.06;
  const BOOK_H = 1.08;
  const BOOK_D = 0.17;

  const bookBodyGeo = new THREE.BoxGeometry(BOOK_W, BOOK_H, BOOK_D);
  const pagesBlockGeo = new THREE.BoxGeometry(BOOK_W - 0.05, BOOK_H - 0.05, BOOK_D - 0.04);

  // Shared Hologram Emitter Geometries — tall, unmistakable upward hologram beam gap!
  const padOuterGeo = new THREE.CylinderGeometry(0.32, 0.39, 0.075, 28);
  const padRingGeo = new THREE.TorusGeometry(0.34, 0.016, 10, 32);
  const padLensGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.02, 24);
  const holoConeGeo = new THREE.CylinderGeometry(0.56, 0.16, 0.84, 30, 1, true);
  const holoOrbitGeo = new THREE.TorusGeometry(0.60, 0.012, 8, 44);
  const holoDomeRingGeo = new THREE.TorusGeometry(0.70, 0.008, 8, 48);

  const PARTICLES_PER_BOOK = 12;
  const totalParticles = DATA.books.length * PARTICLES_PER_BOOK;
  const particlePositions = new Float32Array(totalParticles * 3);
  const particleSeeds = [];

  DATA.books.forEach((book, idx) => {
    const cx = colCenters[book.col];
    const sy = shelfYs[book.row];
    const fz = shelfFrontZs[book.row];
    const padX = cx;
    const padY = sy + 0.08;
    const padZ = fz - 0.48;

    const gadgetGrp = new THREE.Group();
    gadgetGrp.position.set(padX, padY, padZ);

    const padBase = new THREE.Mesh(padOuterGeo, gadgetMetalMat);
    padBase.castShadow = true;
    padBase.receiveShadow = true;
    gadgetGrp.add(padBase);

    const ledCollarMat = new THREE.MeshStandardMaterial({
      color: '#67e8f9',
      emissive: '#06b6d4',
      emissiveIntensity: 2.0,
      roughness: 0.2
    });
    const ledCollar = new THREE.Mesh(padRingGeo, ledCollarMat);
    ledCollar.rotation.x = Math.PI / 2;
    ledCollar.position.y = -0.005;
    gadgetGrp.add(ledCollar);

    const padLens = new THREE.Mesh(padLensGeo, gadgetTopMat);
    padLens.position.y = 0.036;
    gadgetGrp.add(padLens);

    // Tall Volumetric Hologram Cone bridging the visible gap from emitter pad up to floating book
    const beamMat = new THREE.MeshBasicMaterial({
      map: holoBeamTex,
      color: '#38bdf8',
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const beamCone = new THREE.Mesh(holoConeGeo, beamMat);
    beamCone.position.y = 0.46;
    gadgetGrp.add(beamCone);

    const orbitMat = new THREE.MeshBasicMaterial({
      color: '#67e8f9',
      transparent: true,
      opacity: 0.74,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const orbitRing = new THREE.Mesh(holoOrbitGeo, orbitMat);
    orbitRing.position.set(0, 1.12, 0.02);
    orbitRing.rotation.x = Math.PI * 0.42;
    orbitRing.rotation.y = (idx % 2 === 0 ? 1 : -1) * 0.14;
    gadgetGrp.add(orbitRing);

    const domeRingMat = new THREE.MeshBasicMaterial({
      color: '#a78bfa',
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const domeRing = new THREE.Mesh(holoDomeRingGeo, domeRingMat);
    domeRing.position.set(0, 1.16, 0.02);
    domeRing.rotation.y = 0.25;
    gadgetGrp.add(domeRing);

    rackRoot.add(gadgetGrp);
    holoGadgets.push({
      id: book.id,
      gadgetGrp,
      beamMat,
      orbitRing,
      orbitMat,
      domeRing,
      domeRingMat,
      ledCollarMat,
      phase: idx * 0.72
    });

    for (let p = 0; p < PARTICLES_PER_BOOK; p++) {
      const pIdx = idx * PARTICLES_PER_BOOK + p;
      const angle = (p / PARTICLES_PER_BOOK) * Math.PI * 2;
      const rad = 0.14 + (p % 4) * 0.11;
      const hOff = (p / PARTICLES_PER_BOOK) * 1.45;
      particleSeeds.push({
        baseX: padX,
        baseY: padY + 0.08,
        baseZ: padZ,
        angle,
        rad,
        hOff,
        speed: 0.36 + (p % 3) * 0.12
      });
      particlePositions[pIdx * 3] = padX + Math.cos(angle) * rad;
      particlePositions[pIdx * 3 + 1] = padY + 0.08 + hOff;
      particlePositions[pIdx * 3 + 2] = padZ + Math.sin(angle) * rad;
    }

    // Book floats high above the emitter pad with a clear ~0.62-unit hologram cone gap underneath!
    const group = new THREE.Group();
    const baseRotX = -0.26;
    const basePos = new THREE.Vector3(padX, sy + 1.28, padZ + 0.04);

    group.position.copy(basePos);
    group.rotation.x = baseRotX;

    const coverTex = createBookCoverTexture(book);

    const spineMat = new THREE.MeshStandardMaterial({
      color: book.spineColor,
      roughness: 0.42,
      metalness: 0.08
    });
    const coverFrontMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      roughness: 0.32,
      metalness: 0.06,
      emissive: '#0ea5e9',
      emissiveIntensity: 0.06
    });
    const backCoverMat = new THREE.MeshStandardMaterial({
      color: book.coverBg,
      roughness: 0.48,
      metalness: 0.06
    });

    const materials = [pageMat, spineMat, pageMat, pageMat, coverFrontMat, backCoverMat];

    const bookMesh = new THREE.Mesh(bookBodyGeo, materials);
    bookMesh.castShadow = true;
    bookMesh.receiveShadow = true;
    bookMesh.userData = {
      kind: 'book',
      id: book.id,
      book,
      parentGroup: group
    };
    group.add(bookMesh);

    const innerPages = new THREE.Mesh(pagesBlockGeo, pageMat);
    innerPages.position.set(0.015, 0, -0.004);
    group.add(innerPages);

    group.userData = {
      kind: 'bookGroup',
      id: book.id,
      book,
      basePos: basePos.clone(),
      baseRotX,
      currentPull: 0,
      targetPull: 0,
      phase: idx * 0.72,
      coverFrontMat
    };

    rackRoot.add(group);
    bookMeshes.push(group);
    interactiveObjects.push(bookMesh);
  });

  // Hologram Rising Light Particles
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({
    map: particleTex,
    color: '#a5f3fc',
    size: 0.085,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const holoParticles = new THREE.Points(particleGeo, particleMat);
  rackRoot.add(holoParticles);

  // ---------------------------------------------------------------------------
  // Integrated Sloped Right-Side Dashboard Wing (Spaced 5 Dock Tiles)
  // ---------------------------------------------------------------------------

  const dockSlopeGroup = new THREE.Group();
  dockSlopeGroup.position.set(DOCK_CENTER_X, frontMidY, frontMidZ - 0.05);
  dockSlopeGroup.rotation.x = -FRONT_SLOPE_ANGLE;
  rackRoot.add(dockSlopeGroup);

  const dockBacking = new THREE.Mesh(
    new THREE.BoxGeometry(DOCK_W, frontSlopeLen - 0.14, 0.18),
    woodBackMat
  );
  dockBacking.position.set(0, 0, -0.05);
  dockBacking.castShadow = true;
  dockBacking.receiveShadow = true;
  dockSlopeGroup.add(dockBacking);

  const dockTiles = [];
  const tileGeo = createRoundedTileGeometry(0.86, 0.78, 0.13, 0.13);
  const tileSideMatInactive = new THREE.MeshStandardMaterial({
    color: '#8f5226',
    roughness: 0.55
  });
  const tileSideMatActive = new THREE.MeshStandardMaterial({
    color: '#dfd3be',
    roughness: 0.35
  });

  const tileLocalYs = [2.66, 1.33, 0.0, -1.33, -2.66];

  DATA.dockItems.forEach((item, idx) => {
    const texActive = createDockTileTexture(item, true);
    const texInactive = createDockTileTexture(item, false);

    const frontMatActive = new THREE.MeshStandardMaterial({
      map: texActive,
      roughness: 0.36,
      metalness: 0.04,
      emissive: '#fff4de',
      emissiveIntensity: 0.04
    });
    const frontMatInactive = new THREE.MeshStandardMaterial({
      map: texInactive,
      roughness: 0.55,
      metalness: 0.04
    });

    const mesh = new THREE.Mesh(tileGeo, [frontMatInactive, tileSideMatInactive]);
    const baseZ = 0.07;
    mesh.position.set(0, tileLocalYs[idx], baseZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    mesh.userData = {
      kind: 'dock',
      id: item.id,
      item,
      baseZ,
      currentPush: 0,
      targetPush: 0,
      frontMatActive,
      frontMatInactive,
      isActive: false
    };

    dockSlopeGroup.add(mesh);
    dockTiles.push(mesh);
    interactiveObjects.push(mesh);
  });

  // ---------------------------------------------------------------------------
  // State & Raycasting Interaction
  // ---------------------------------------------------------------------------

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-99, -99);

  let hoveredObj = null;
  let selectedBookId = null;
  let holoEnabled = true;

  function applyDockActiveState(dockId) {
    dockTiles.forEach((tile) => {
      const active = tile.userData.id === dockId;
      tile.userData.isActive = active;
      tile.material = active
        ? [tile.userData.frontMatActive, tileSideMatActive]
        : [tile.userData.frontMatInactive, tileSideMatInactive];
      tile.userData.targetPush = active ? 0.08 : 0;
    });
  }

  function applyBookSelectionState(bookId) {
    selectedBookId = bookId;
    bookMeshes.forEach((grp) => {
      const isSel = grp.userData.id === bookId;
      grp.userData.targetPull = isSel ? 0.5 : 0;
    });
  }

  function setSpotlightsEnabled(enabled) {
    spotLights.forEach((l) => {
      l.intensity = enabled ? 1.65 : 0.15;
    });
    spotBulbs.forEach((m) => {
      m.emissiveIntensity = enabled ? 1.85 : 0.15;
    });
  }

  function setHologramsEnabled(enabled) {
    holoEnabled = enabled;
    holoParticles.visible = enabled;
    holoGadgets.forEach((g) => {
      g.beamMat.visible = enabled;
      g.orbitRing.visible = enabled;
      g.domeRing.visible = enabled;
      g.ledCollarMat.emissiveIntensity = enabled ? 1.9 : 0.2;
    });
  }

  window.Rack3D = {
    selectDock: applyDockActiveState,
    selectBook: applyBookSelectionState,
    setCameraPreset: function () {},
    setSpotlightsEnabled,
    setHologramsEnabled
  };

  applyDockActiveState('books');

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    pointer.set(x, y);

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveObjects, false);

    if (hits.length > 0) {
      const hit = hits[0].object;
      hoveredObj = hit;
      canvasWrap.classList.add('is-hovering');

      if (tooltipEl) {
        const localX = e.clientX - rect.left;
        const localY = e.clientY - rect.top;
        tooltipEl.style.left = `${localX}px`;
        tooltipEl.style.top = `${localY}px`;
        const ey = tooltipEl.querySelector('.rack-tooltip-eyebrow');
        const ti = tooltipEl.querySelector('.rack-tooltip-title');
        if (hit.userData.kind === 'book') {
          ey.textContent = `${hit.userData.book.category} · ${hit.userData.book.shelfLabel}`;
          ti.textContent = hit.userData.book.title;
        } else {
          ey.textContent = 'PORTFOLIO DOCK';
          ti.textContent = hit.userData.item.label;
        }
        tooltipEl.classList.add('visible');
      }
    } else {
      hoveredObj = null;
      canvasWrap.classList.remove('is-hovering');
      if (tooltipEl) tooltipEl.classList.remove('visible');
    }
  });

  canvas.addEventListener('pointerleave', () => {
    hoveredObj = null;
    canvasWrap.classList.remove('is-hovering');
    if (tooltipEl) tooltipEl.classList.remove('visible');
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveObjects, false);
    if (!hits.length) return;

    const hit = hits[0].object;
    if (hit.userData.kind === 'book') {
      window.dispatchEvent(new CustomEvent('rack:bookSelect', { detail: { bookId: hit.userData.id } }));
    } else if (hit.userData.kind === 'dock') {
      window.dispatchEvent(new CustomEvent('rack:dockSelect', { detail: { dockId: hit.userData.id } }));
    }
  });

  // ---------------------------------------------------------------------------
  // Resize & Render Loop
  // ---------------------------------------------------------------------------

  function handleResize() {
    const w = canvasWrap.clientWidth;
    const h = canvasWrap.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.fov = w < 640 ? 44 : 36;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  const ro = new ResizeObserver(handleResize);
  ro.observe(canvasWrap);
  handleResize();

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const smooth = 1 - Math.exp(-10 * dt);

    camera.position.copy(DEFAULT_CAM_POS);
    camera.lookAt(DEFAULT_TARGET);

    // Animate levitating books inside holographic light cones
    bookMeshes.forEach((grp) => {
      const isHovered = hoveredObj && hoveredObj.userData.id === grp.userData.id;
      const isSel = selectedBookId === grp.userData.id;
      const goal = isSel ? 0.52 : isHovered ? 0.18 : 0;
      grp.userData.currentPull += (goal - grp.userData.currentPull) * smooth;

      const floatAmp = holoEnabled ? (isHovered || isSel ? 0.055 : 0.036) : 0;
      const floatBob = Math.sin(elapsed * 2.1 + grp.userData.phase) * floatAmp;
      const microRoll = holoEnabled ? Math.sin(elapsed * 1.4 + grp.userData.phase) * 0.022 : 0;

      const p = grp.userData.currentPull;
      grp.position.z = grp.userData.basePos.z + p;
      grp.position.y = grp.userData.basePos.y + p * 0.14 + floatBob;
      grp.rotation.x = grp.userData.baseRotX + p * 0.16;
      grp.rotation.z = microRoll;
      grp.userData.coverFrontMat.emissiveIntensity = isHovered || isSel ? 0.22 : 0.06;
    });

    // Animate hologram beams, orbiting rings, and glowing emitter collars
    holoGadgets.forEach((g) => {
      const isHovered = hoveredObj && hoveredObj.userData.id === g.id;
      const isSel = selectedBookId === g.id;
      const activeGlow = isHovered || isSel;

      g.orbitRing.rotation.z += dt * (activeGlow ? 2.2 : 0.85);
      g.domeRing.rotation.y += dt * (activeGlow ? 1.4 : 0.5);
      g.beamMat.opacity = activeGlow
        ? 0.72 + Math.sin(elapsed * 5) * 0.08
        : 0.38 + Math.sin(elapsed * 2.5 + g.phase) * 0.05;
      g.orbitMat.opacity = activeGlow ? 0.95 : 0.62;
      g.domeRingMat.opacity = activeGlow ? 0.62 : 0.24;
      g.ledCollarMat.emissiveIntensity = holoEnabled ? (activeGlow ? 2.8 : 1.85) : 0.2;
    });

    // Animate rising holographic particles inside beams
    if (holoEnabled) {
      const posArr = particleGeo.attributes.position.array;
      for (let i = 0; i < particleSeeds.length; i++) {
        const s = particleSeeds[i];
        const cycle = (s.hOff + elapsed * s.speed) % 1.15;
        const ang = s.angle + elapsed * 0.9;
        const spread = s.rad * (0.55 + cycle * 0.75);
        posArr[i * 3] = s.baseX + Math.cos(ang) * spread;
        posArr[i * 3 + 1] = s.baseY + cycle;
        posArr[i * 3 + 2] = s.baseZ + Math.sin(ang) * spread;
      }
      particleGeo.attributes.position.needsUpdate = true;
    }

    // Animate 5 spaced right-side dock tiles
    dockTiles.forEach((tile) => {
      const isHovered = hoveredObj && hoveredObj.userData.id === tile.userData.id;
      const goal = tile.userData.isActive ? 0.08 : isHovered ? 0.05 : 0;
      tile.userData.currentPush += (goal - tile.userData.currentPush) * smooth;
      tile.position.z = tile.userData.baseZ + tile.userData.currentPush;
    });

    renderer.render(scene, camera);
  }

  animate();
})();
