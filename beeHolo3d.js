/**
 * 3D Blender-Style Bumblebee Hologram Projectors
 * - Shared sculpted 3D Bumblebee factory (amber/charcoal fuzzy stripes, glossy eyes,
 *   curved antennae, articulated legs, fluttering veined wings, dorsal emitter lens)
 * - 1) window.MainBeeHoloDeck: Embedded right inside the main-page Projects folder,
 *      hovering below and projecting the active row's 3 projects rotating around on top.
 * - 2) window.BeeHoloStage: Flies out from the right-side drawer when a book opens,
 *      projecting 3 rotating detail/screenshot hologram views of that book.
 */

(function () {
  'use strict';

  if (typeof THREE === 'undefined') return;

  // ---------------------------------------------------------------------------
  // Shared Procedural PBR Textures (Created Once & Reused Across Stages)
  // ---------------------------------------------------------------------------

  function createBeeStripeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const base = ctx.createLinearGradient(0, 0, 0, 512);
    base.addColorStop(0, '#fbbf24');
    base.addColorStop(0.5, '#f59e0b');
    base.addColorStop(1, '#d97706');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#18181b';
    [
      [85, 68],
      [215, 76],
      [355, 78]
    ].forEach(([y, h]) => {
      ctx.fillRect(0, y, 512, h);
    });

    for (let i = 0; i < 4200; i++) {
      const x = (i * 73) % 512;
      const y = (i * 137) % 512;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(x, y, 2, 4);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWingTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const g = ctx.createRadialGradient(50, 128, 10, 130, 128, 140);
    g.addColorStop(0, 'rgba(224, 247, 255, 0.85)');
    g.addColorStop(0.55, 'rgba(186, 230, 253, 0.45)');
    g.addColorStop(1, 'rgba(165, 243, 252, 0.16)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2.2;
    [
      [10, 128, 140, 75, 240, 95],
      [10, 128, 130, 128, 245, 132],
      [10, 128, 120, 175, 215, 185],
      [85, 100, 155, 58, 210, 62]
    ].forEach(([x0, y0, cx, cy, x1, y1]) => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cx, cy, x1, y1);
      ctx.stroke();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createBeeBeamTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const g = ctx.createLinearGradient(0, 256, 0, 0);
    g.addColorStop(0.0, 'rgba(165, 243, 252, 0.95)');
    g.addColorStop(0.25, 'rgba(56, 189, 248, 0.55)');
    g.addColorStop(0.75, 'rgba(129, 140, 248, 0.18)');
    g.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 28; i++) {
      const x = (i / 28) * 256;
      const rg = ctx.createLinearGradient(x, 256, x, 0);
      rg.addColorStop(0, 'rgba(224, 247, 255, 0.34)');
      rg.addColorStop(0.8, 'rgba(56, 189, 248, 0.05)');
      rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(x, 0, 3, 256);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  const sharedStripeTex = createBeeStripeTexture();
  const sharedWingTex = createWingTexture();
  const sharedBeamTex = createBeeBeamTexture();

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

  function wrapLines(ctx, text, maxWidth) {
    const words = String(text || '').split(' ');
    const lines = [];
    let curr = '';
    words.forEach((w) => {
      const next = curr ? `${curr} ${w}` : w;
      if (ctx.measureText(next).width > maxWidth && curr) {
        lines.push(curr);
        curr = w;
      } else {
        curr = next;
      }
    });
    if (curr) lines.push(curr);
    return lines;
  }

  function normalizeWingUVs(geo) {
    geo.computeBoundingBox();
    const min = geo.boundingBox.min;
    const max = geo.boundingBox.max;
    const sx = Math.max(max.x - min.x, 0.001);
    const sy = Math.max(max.y - min.y, 0.001);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) - min.x) / sx, (pos.getY(i) - min.y) / sy);
    }
    uv.needsUpdate = true;
  }

  function createWingMesh(w, l) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(w * 0.55, l * 0.25, w, l * 0.72, w * 0.48, l);
    s.bezierCurveTo(w * 0.12, l * 0.95, -w * 0.1, l * 0.45, 0, 0);
    const geo = new THREE.ShapeGeometry(s, 20);
    normalizeWingUVs(geo);
    return geo;
  }

  /**
   * Builds a studio-lit 3D Bumblebee + upward cyan hologram beam + orbiting slides rig.
   */
  function buildBumblebeeHoloActor(scene, opts) {
    const cfg = Object.assign(
      {
        coneTopRadius: 2.55,
        coneBottomRadius: 0.16,
        coneHeight: 2.35,
        ringRadius: 1.95,
        ringY: 2.05,
        carouselY: 2.25,
        slideWidth: 1.76,
        slideHeight: 1.1,
        slideRadius: 1.56,
        slideCount: 3,
        beeHeroYaw: 0.34
      },
      opts || {}
    );

    scene.add(new THREE.HemisphereLight('#fffbeb', '#334155', 0.98));

    const keyLight = new THREE.DirectionalLight('#fff7ed', 1.28);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#38bdf8', 0.95);
    rimLight.position.set(-5, 3, -3);
    scene.add(rimLight);

    const holoBounce = new THREE.PointLight('#22d3ee', 1.45, 9);
    holoBounce.position.set(0, 0.5, 0.6);
    scene.add(holoBounce);

    const beeFlyGroup = new THREE.Group();
    scene.add(beeFlyGroup);

    const beeBody = new THREE.Group();
    beeBody.rotation.y = cfg.beeHeroYaw;
    beeFlyGroup.add(beeBody);

    const abdomenMat = new THREE.MeshStandardMaterial({
      map: sharedStripeTex,
      roughness: 0.48,
      metalness: 0.08
    });

    const charcoalFuzzyMat = new THREE.MeshStandardMaterial({
      color: '#1f2026',
      roughness: 0.62,
      metalness: 0.08
    });

    const honeyGoldMat = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      roughness: 0.45,
      metalness: 0.12
    });

    const glossyEyeMat = new THREE.MeshStandardMaterial({
      color: '#09090b',
      roughness: 0.08,
      metalness: 0.35
    });

    const whiteCatchMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

    const abdomenGeo = new THREE.SphereGeometry(0.68, 32, 24);
    abdomenGeo.scale(0.95, 0.88, 1.32);
    const abdomen = new THREE.Mesh(abdomenGeo, abdomenMat);
    abdomen.position.set(0, -0.04, -0.62);
    abdomen.rotation.x = 0.18;
    beeBody.add(abdomen);

    const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 16), charcoalFuzzyMat);
    stinger.rotation.x = -Math.PI / 2 - 0.18;
    stinger.position.set(0, -0.2, -1.5);
    beeBody.add(stinger);

    const thoraxGeo = new THREE.SphereGeometry(0.56, 32, 24);
    thoraxGeo.scale(0.98, 0.94, 1.02);
    const thorax = new THREE.Mesh(thoraxGeo, honeyGoldMat);
    thorax.position.set(0, 0.08, 0.24);
    beeBody.add(thorax);

    const dorsalPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.3, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.22 })
    );
    dorsalPad.position.set(0, 0.6, 0.2);
    beeBody.add(dorsalPad);

    const dorsalLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.17, 0.03, 24),
      new THREE.MeshStandardMaterial({
        color: '#cffafe',
        emissive: '#06b6d4',
        emissiveIntensity: 2.3,
        roughness: 0.15
      })
    );
    dorsalLens.position.set(0, 0.645, 0.2);
    beeBody.add(dorsalLens);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 22), charcoalFuzzyMat);
    head.position.set(0, 0.16, 0.92);
    beeBody.add(head);

    [-0.22, 0.22].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 16), glossyEyeMat);
      eye.scale.set(0.85, 1.12, 0.72);
      eye.position.set(ex, 0.22, 1.28);
      beeBody.add(eye);

      const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), whiteCatchMat);
      catchlight.position.set(ex + (ex < 0 ? 0.04 : -0.04), 0.28, 1.37);
      beeBody.add(catchlight);
    });

    [-1, 1].forEach((side) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.14, 0.52, 1.02),
        new THREE.Vector3(side * 0.26, 0.88, 1.18),
        new THREE.Vector3(side * 0.42, 0.98, 1.32)
      ]);
      const ant = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.024, 8, false), charcoalFuzzyMat);
      beeBody.add(ant);

      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), honeyGoldMat);
      tip.position.set(side * 0.42, 0.98, 1.32);
      beeBody.add(tip);
    });

    [-1, 1].forEach((side) => {
      [0.45, 0.1, -0.25].forEach((lz, i) => {
        const legCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.34, -0.26, lz),
          new THREE.Vector3(side * 0.52, -0.58 - i * 0.02, lz - 0.06),
          new THREE.Vector3(side * 0.36, -0.82 - i * 0.02, lz - 0.16)
        ]);
        const leg = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 12, 0.026, 8, false), charcoalFuzzyMat);
        beeBody.add(leg);
      });
    });

    const wingMat = new THREE.MeshStandardMaterial({
      map: sharedWingTex,
      color: '#e0f7ff',
      transparent: true,
      opacity: 0.72,
      roughness: 0.15,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const leftWingPivot = new THREE.Group();
    leftWingPivot.position.set(-0.34, 0.52, 0.24);
    const leftForeWing = new THREE.Mesh(createWingMesh(0.85, 1.38), wingMat);
    leftForeWing.rotation.z = 0.65;
    leftForeWing.rotation.y = -0.35;
    leftWingPivot.add(leftForeWing);
    const leftHindWing = new THREE.Mesh(createWingMesh(0.58, 0.92), wingMat);
    leftHindWing.rotation.z = 0.95;
    leftHindWing.rotation.y = -0.5;
    leftHindWing.position.z = -0.18;
    leftWingPivot.add(leftHindWing);
    beeBody.add(leftWingPivot);

    const rightWingPivot = new THREE.Group();
    rightWingPivot.position.set(0.34, 0.52, 0.24);
    const rightForeWing = new THREE.Mesh(createWingMesh(0.85, 1.38), wingMat);
    rightForeWing.scale.x = -1;
    rightForeWing.rotation.z = -0.65;
    rightForeWing.rotation.y = 0.35;
    rightWingPivot.add(rightForeWing);
    const rightHindWing = new THREE.Mesh(createWingMesh(0.58, 0.92), wingMat);
    rightHindWing.scale.x = -1;
    rightHindWing.rotation.z = -0.95;
    rightHindWing.rotation.y = 0.5;
    rightHindWing.position.z = -0.18;
    rightWingPivot.add(rightHindWing);
    beeBody.add(rightWingPivot);

    // Hologram Cone + Orbiting Ring + Rotating Slide Meshes
    const holoProjectionGroup = new THREE.Group();
    holoProjectionGroup.position.set(0, 0.65, 0.12);
    beeFlyGroup.add(holoProjectionGroup);

    const holoConeMat = new THREE.MeshBasicMaterial({
      map: sharedBeamTex,
      color: '#38bdf8',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const holoCone = new THREE.Mesh(
      new THREE.CylinderGeometry(cfg.coneTopRadius, cfg.coneBottomRadius, cfg.coneHeight, 40, 1, true),
      holoConeMat
    );
    holoCone.position.y = cfg.coneHeight * 0.5;
    holoProjectionGroup.add(holoCone);

    const holoRingMat = new THREE.MeshBasicMaterial({
      color: '#67e8f9',
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const holoOrbitRing = new THREE.Mesh(new THREE.TorusGeometry(cfg.ringRadius, 0.016, 8, 72), holoRingMat);
    holoOrbitRing.rotation.x = Math.PI / 2;
    holoOrbitRing.position.y = cfg.ringY;
    holoProjectionGroup.add(holoOrbitRing);

    const carouselGroup = new THREE.Group();
    carouselGroup.position.set(0, cfg.carouselY, 0);
    holoProjectionGroup.add(carouselGroup);

    const slideMeshes = [];
    const slideGeo = new THREE.PlaneGeometry(cfg.slideWidth, cfg.slideHeight);

    for (let i = 0; i < cfg.slideCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.96,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(slideGeo, mat);
      mesh.userData = { index: i, bookId: null, bookTitle: '' };
      carouselGroup.add(mesh);
      slideMeshes.push(mesh);
    }

    return {
      beeFlyGroup,
      beeBody,
      leftWingPivot,
      rightWingPivot,
      holoProjectionGroup,
      holoConeMat,
      holoOrbitRing,
      carouselGroup,
      slideMeshes,
      slideRadius: cfg.slideRadius
    };
  }

  // ---------------------------------------------------------------------------
  // Holographic Slide Texture Generators
  // ---------------------------------------------------------------------------

  function createHoloSlideTextureFromImage(imgUrl, caption, badge) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');

    const drawFrame = (loadedImg) => {
      ctx.fillStyle = '#0c1628';
      ctx.fillRect(0, 0, 640, 400);

      if (loadedImg) {
        const pad = 18;
        const boxW = 640 - pad * 2;
        const boxH = 310;
        const scale = Math.max(boxW / loadedImg.width, boxH / loadedImg.height);
        const dw = loadedImg.width * scale;
        const dh = loadedImg.height * scale;
        const dx = pad + (boxW - dw) / 2;
        const dy = pad + (boxH - dh) / 2;

        ctx.save();
        roundRect(ctx, pad, pad, boxW, boxH, 14);
        ctx.clip();
        ctx.drawImage(loadedImg, dx, dy, dw, dh);
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
      for (let y = 0; y < 400; y += 6) {
        ctx.fillRect(0, y, 640, 2);
      }

      ctx.fillStyle = 'rgba(10, 18, 34, 0.92)';
      ctx.fillRect(18, 336, 604, 46);

      ctx.fillStyle = '#67e8f9';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(badge || 'PROJECT CAPTURE', 30, 359);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText((caption || '').slice(0, 44), 610, 359);

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      roundRect(ctx, 4, 4, 632, 392, 20);
      ctx.stroke();
    };

    drawFrame(null);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      drawFrame(img);
      tex.needsUpdate = true;
    };
    img.src = imgUrl;

    return tex;
  }

  function createHoloBlueprintSlideTexture(book, mode) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 640, 400);
    bg.addColorStop(0, '#091326');
    bg.addColorStop(1, book.coverBg || '#182442');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 400);

    ctx.strokeStyle = 'rgba(103, 232, 249, 0.1)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 640; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 400);
      ctx.stroke();
    }
    for (let y = 0; y <= 400; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(640, y);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
    roundRect(ctx, 28, 26, 220, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#67e8f9';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(mode === 'arch' ? 'ARCHITECTURE & FLOW' : mode === 'stack' ? 'TECH STACK & MODULE' : 'PROJECT OVERVIEW', 44, 42);

    ctx.fillStyle = '#c5ee37';
    ctx.textAlign = 'right';
    ctx.fillText(book.shelfLabel || 'BUILD', 610, 42);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(book.title, 28, 96);

    if (mode === 'overview') {
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      const lines = wrapLines(ctx, book.summary, 580).slice(0, 5);
      lines.forEach((ln, i) => ctx.fillText(ln, 28, 152 + i * 30));
    } else if (mode === 'arch') {
      const nodes = (book.topics || []).slice(0, 4);
      nodes.forEach((t, i) => {
        const y = 148 + i * 56;
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        roundRect(ctx, 28, y, 584, 42, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#c5ee37';
        ctx.font = '700 14px "JetBrains Mono", monospace';
        ctx.fillText(`0${i + 1}`, 44, y + 21);

        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(t, 86, y + 21);
      });
    } else {
      let cx = 28;
      let cy = 148;
      (book.stack || []).forEach((s) => {
        ctx.font = '600 16px "JetBrains Mono", monospace';
        const w = ctx.measureText(s).width + 32;
        if (cx + w > 610) {
          cx = 28;
          cy += 50;
        }
        ctx.fillStyle = 'rgba(164, 120, 212, 0.28)';
        roundRect(ctx, cx, cy, w, 38, 19);
        ctx.fill();
        ctx.strokeStyle = '#c4b5fd';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(s, cx + 16, cy + 19);
        cx += w + 12;
      });

      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      roundRect(ctx, 28, 300, 584, 64, 12);
      ctx.fill();
      ctx.fillStyle = '#67e8f9';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(`TARGET: ${book.repoFolder}`, 46, 332);
    }

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    roundRect(ctx, 4, 4, 632, 392, 20);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Builds & caches a rich project card hologram texture for the main-page Bee Carousel
  const mainCardTextureCache = new Map();

  function getMainProjectHoloTexture(book) {
    if (mainCardTextureCache.has(book.id)) {
      return mainCardTextureCache.get(book.id);
    }

    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 410;
    const ctx = canvas.getContext('2d');

    const drawCard = (loadedImg) => {
      const bg = ctx.createLinearGradient(0, 0, 640, 410);
      bg.addColorStop(0, '#091122');
      bg.addColorStop(1, book.coverBg || '#191834');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 640, 410);

      // Visual area (screenshot if real build, otherwise stylized holographic blueprint)
      const imgPad = 18;
      const imgW = 640 - imgPad * 2;
      const imgH = 224;

      ctx.save();
      roundRect(ctx, imgPad, imgPad, imgW, imgH, 16);
      ctx.clip();

      if (loadedImg) {
        const scale = Math.max(imgW / loadedImg.width, imgH / loadedImg.height);
        const dw = loadedImg.width * scale;
        const dh = loadedImg.height * scale;
        const dx = imgPad + (imgW - dw) / 2;
        const dy = imgPad + (imgH - dh) / 2;
        ctx.drawImage(loadedImg, dx, dy, dw, dh);

        const scrim = ctx.createLinearGradient(0, imgPad, 0, imgPad + imgH);
        scrim.addColorStop(0, 'rgba(9, 13, 28, 0.55)');
        scrim.addColorStop(0.5, 'rgba(9, 13, 28, 0.14)');
        scrim.addColorStop(1, 'rgba(9, 13, 28, 0.85)');
        ctx.fillStyle = scrim;
        ctx.fillRect(imgPad, imgPad, imgW, imgH);
      } else {
        const cardGrad = ctx.createLinearGradient(imgPad, imgPad, imgPad + imgW, imgPad + imgH);
        cardGrad.addColorStop(0, book.coverBg || '#1e1b4b');
        cardGrad.addColorStop(1, book.spineColor || '#0f172a');
        ctx.fillStyle = cardGrad;
        ctx.fillRect(imgPad, imgPad, imgW, imgH);

        // Subtle cyan wireframe + orbit motif inside artwork window
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.16)';
        ctx.lineWidth = 1.2;
        for (let gx = imgPad; gx <= imgPad + imgW; gx += 36) {
          ctx.beginPath();
          ctx.moveTo(gx, imgPad);
          ctx.lineTo(gx, imgPad + imgH);
          ctx.stroke();
        }
        for (let gy = imgPad; gy <= imgPad + imgH; gy += 36) {
          ctx.beginPath();
          ctx.moveTo(imgPad, gy);
          ctx.lineTo(imgPad + imgW, gy);
          ctx.stroke();
        }

        ctx.strokeStyle = book.coverAccent || '#c5ee37';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(320, 146, 52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(320, 146, 86, 26, -0.22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 20px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(book.year || '2026', 320, 146);
      }
      ctx.restore();

      // Top overlay badges inside frame
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      roundRect(ctx, 32, 32, 168, 30, 15);
      ctx.fill();
      ctx.fillStyle = '#18122c';
      ctx.font = '700 12.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((book.category || 'PROJECT').toUpperCase(), 116, 47);

      ctx.fillStyle = '#c5ee37';
      roundRect(ctx, 470, 32, 138, 30, 15);
      ctx.fill();
      ctx.fillStyle = '#18122c';
      ctx.fillText((book.shelfLabel || 'SLOT').toUpperCase(), 539, 47);

      // Scanlines
      ctx.fillStyle = 'rgba(56, 189, 248, 0.05)';
      for (let y = 0; y < 410; y += 6) {
        ctx.fillRect(0, y, 640, 2);
      }

      // Lower Project Metadata Panel
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText((book.title || '').slice(0, 26), 24, 282);

      ctx.fillStyle = '#bae6fd';
      ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText((book.subtitle || '').slice(0, 48), 24, 312);

      // Stack pills + Open Book HUD pill
      let px = 24;
      (book.stack || []).slice(0, 3).forEach((s) => {
        ctx.font = '600 12.5px "JetBrains Mono", monospace';
        const tw = Math.min(138, ctx.measureText(s).width + 20);
        if (px + tw > 455) return;
        ctx.fillStyle = 'rgba(164, 120, 212, 0.28)';
        roundRect(ctx, px, 336, tw, 32, 16);
        ctx.fill();
        ctx.strokeStyle = 'rgba(196, 181, 253, 0.72)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.slice(0, 14), px + tw / 2, 352);
        px += tw + 8;
      });

      ctx.fillStyle = '#c5ee37';
      roundRect(ctx, 470, 334, 146, 36, 18);
      ctx.fill();
      ctx.fillStyle = '#18122c';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('OPEN BOOK ↗', 543, 352);

      // Glowing cyan holographic border + corner ticks
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      roundRect(ctx, 4, 4, 632, 402, 22);
      ctx.stroke();
    };

    drawCard(null);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    mainCardTextureCache.set(book.id, tex);

    if (book.images && book.images[0] && book.images[0].src) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        drawCard(img);
        tex.needsUpdate = true;
      };
      img.src = book.images[0].src;
    }

    return tex;
  }

  // ---------------------------------------------------------------------------
  // 1) MAIN-PAGE 3D BEE HOLOGRAM CAROUSEL (Projects Section Active Row)
  // ---------------------------------------------------------------------------

  let mainDeckState = null;

  function initMainBeeHoloDeck(canvasEl, onSelectBook, onHoverBook) {
    destroyMainBeeHoloDeck();
    if (!canvasEl) return;

    const wrapEl = canvasEl.parentElement;
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
    camera.position.set(0, 0.55, 8.1);
    camera.lookAt(0, 0.48, 0);

    const rig = buildBumblebeeHoloActor(scene, {
      coneTopRadius: 2.85,
      coneBottomRadius: 0.18,
      coneHeight: 1.95,
      ringRadius: 2.25,
      ringY: 1.75,
      carouselY: 1.92,
      slideWidth: 2.06,
      slideHeight: 1.32,
      slideRadius: 2.05,
      slideCount: 3,
      beeHeroYaw: 0.24
    });

    rig.beeFlyGroup.position.set(0, -1.02, 0);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    const clock = new THREE.Clock();

    let activeBooks = [];
    let carouselAngle = 0;
    let hoveredSlideIdx = -1;
    let beeBoostTimer = 0;
    let isPausedForDrawer = false;
    let isDestroyed = false;
    let rafId = null;

    function handleResize() {
      if (isDestroyed || !wrapEl) return;
      const w = wrapEl.clientWidth;
      const h = wrapEl.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }

    const ro = new ResizeObserver(handleResize);
    if (wrapEl) ro.observe(wrapEl);
    handleResize();

    function onPointerMove(e) {
      const rect = canvasEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);
      const visibleMeshes = rig.slideMeshes.filter((m) => m.visible);
      const hits = raycaster.intersectObjects(visibleMeshes, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        hoveredSlideIdx = hitMesh.userData.index;
        canvasEl.style.cursor = 'pointer';
        if (onHoverBook && hitMesh.userData.book) {
          onHoverBook(hitMesh.userData.book);
        }
      } else {
        if (hoveredSlideIdx !== -1 && onHoverBook) onHoverBook(null);
        hoveredSlideIdx = -1;
        canvasEl.style.cursor = 'default';
      }
    }

    function onPointerLeave() {
      if (hoveredSlideIdx !== -1 && onHoverBook) onHoverBook(null);
      hoveredSlideIdx = -1;
      canvasEl.style.cursor = 'default';
    }

    function onClick(e) {
      const rect = canvasEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(pointer, camera);
      const visibleMeshes = rig.slideMeshes.filter((m) => m.visible);
      const slideHits = raycaster.intersectObjects(visibleMeshes, false);
      if (slideHits.length > 0) {
        const book = slideHits[0].object.userData.book;
        if (book && onSelectBook) onSelectBook(book.id);
        return;
      }
      // Playful bee pulse if user clicks the bee itself
      const beeHits = raycaster.intersectObject(rig.beeBody, true);
      if (beeHits.length > 0) {
        beeBoostTimer = 0.65;
      }
    }

    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerleave', onPointerLeave);
    canvasEl.addEventListener('click', onClick);

    function setProjects(books) {
      activeBooks = Array.isArray(books) ? books.slice(0, 3) : [];
      beeBoostTimer = 0.45;
      rig.slideMeshes.forEach((mesh, idx) => {
        const b = activeBooks[idx];
        if (!b) {
          mesh.visible = false;
          mesh.userData.book = null;
          return;
        }
        mesh.visible = true;
        mesh.userData.book = b;
        mesh.material.map = getMainProjectHoloTexture(b);
        mesh.material.needsUpdate = true;
      });
    }

    function animate() {
      if (isDestroyed) return;
      rafId = requestAnimationFrame(animate);
      if (isPausedForDrawer) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      if (beeBoostTimer > 0) beeBoostTimer = Math.max(0, beeBoostTimer - dt);

      const wingSpeed = beeBoostTimer > 0 ? 44 : 28;
      const flap = Math.sin(elapsed * wingSpeed) * 0.55;
      rig.leftWingPivot.rotation.z = 0.25 + flap;
      rig.rightWingPivot.rotation.z = -0.25 - flap;

      // Smooth gentle figure-8 hover centered at bottom of stage
      rig.beeFlyGroup.position.set(
        Math.sin(elapsed * 1.3) * 0.14,
        -1.02 + Math.sin(elapsed * 2.2) * 0.08 + (beeBoostTimer > 0 ? Math.sin(beeBoostTimer * Math.PI * 3) * 0.08 : 0),
        0
      );
      rig.beeBody.rotation.z = Math.cos(elapsed * 1.3) * 0.05;
      rig.beeBody.rotation.x = Math.sin(elapsed * 2.2) * 0.04;

      const spinSpeed = hoveredSlideIdx >= 0 ? 0.08 : 0.44;
      carouselAngle += dt * spinSpeed;
      rig.holoOrbitRing.rotation.z += dt * 0.85;
      rig.holoConeMat.opacity = 0.42 + Math.sin(elapsed * 3.8) * 0.05;

      const count = Math.max(1, activeBooks.length);
      rig.slideMeshes.forEach((mesh, i) => {
        if (!mesh.visible) return;
        const a = (i / count) * Math.PI * 2 + carouselAngle;
        const bob = Math.sin(elapsed * 2.0 + i * 2.1) * 0.07;
        mesh.position.set(
          Math.sin(a) * rig.slideRadius,
          bob,
          Math.cos(a) * rig.slideRadius * 0.56
        );
        mesh.rotation.y = Math.sin(a) * 0.22;
        const isHovered = i === hoveredSlideIdx;
        const depthScale = (0.76 + (Math.cos(a) + 1) * 0.18) * (isHovered ? 1.08 : 1);
        mesh.scale.set(depthScale, depthScale, 1);
        mesh.material.opacity = isHovered ? 1 : 0.68 + (Math.cos(a) + 1) * 0.16;
      });

      renderer.render(scene, camera);
    }

    animate();

    mainDeckState = {
      setProjects,
      pause: () => {
        isPausedForDrawer = true;
      },
      resume: () => {
        isPausedForDrawer = false;
      },
      destroy: () => {
        isDestroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        ro.disconnect();
        canvasEl.removeEventListener('pointermove', onPointerMove);
        canvasEl.removeEventListener('pointerleave', onPointerLeave);
        canvasEl.removeEventListener('click', onClick);
        renderer.dispose();
      }
    };
  }

  function destroyMainBeeHoloDeck() {
    if (mainDeckState) {
      mainDeckState.destroy();
      mainDeckState = null;
    }
  }

  window.MainBeeHoloDeck = {
    mount: initMainBeeHoloDeck,
    setProjects: (books) => {
      if (mainDeckState) mainDeckState.setProjects(books);
    },
    destroy: destroyMainBeeHoloDeck
  };

  // ---------------------------------------------------------------------------
  // 2) DRAWER 3D BUMBLEBEE HOLOGRAM STAGE (Per-Book Inspection)
  // ---------------------------------------------------------------------------

  const stageEl = document.getElementById('beeHoloStage');
  const canvas = document.getElementById('beeHoloCanvas');
  if (!stageEl || !canvas) return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.set(0, 0.55, 7.2);
  camera.lookAt(0, 0.45, 0);

  const drawerRig = buildBumblebeeHoloActor(scene, {
    coneTopRadius: 2.55,
    coneBottomRadius: 0.16,
    coneHeight: 2.35,
    ringRadius: 1.95,
    ringY: 2.05,
    carouselY: 2.25,
    slideWidth: 1.76,
    slideHeight: 1.1,
    slideRadius: 1.56,
    slideCount: 3,
    beeHeroYaw: 0.34
  });

  let isOpen = false;
  let animState = 'idle';
  let stateTime = 0;
  let carouselAngle = 0;
  let targetSlideOverride = null;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function populateBookSlides(book) {
    const textures = [];
    const imgs = book.images || [];
    if (imgs.length >= 3) {
      textures.push(createHoloSlideTextureFromImage(imgs[0].src, imgs[0].caption, 'VIEW 01'));
      textures.push(createHoloSlideTextureFromImage(imgs[1].src, imgs[1].caption, 'VIEW 02'));
      textures.push(createHoloSlideTextureFromImage(imgs[2].src, imgs[2].caption, 'VIEW 03'));
    } else if (imgs.length === 2) {
      textures.push(createHoloSlideTextureFromImage(imgs[0].src, imgs[0].caption, 'VIEW 01'));
      textures.push(createHoloSlideTextureFromImage(imgs[1].src, imgs[1].caption, 'VIEW 02'));
      textures.push(createHoloBlueprintSlideTexture(book, 'arch'));
    } else if (imgs.length === 1) {
      textures.push(createHoloSlideTextureFromImage(imgs[0].src, imgs[0].caption, 'REAL BUILD'));
      textures.push(createHoloBlueprintSlideTexture(book, 'arch'));
      textures.push(createHoloBlueprintSlideTexture(book, 'stack'));
    } else {
      textures.push(createHoloBlueprintSlideTexture(book, 'overview'));
      textures.push(createHoloBlueprintSlideTexture(book, 'arch'));
      textures.push(createHoloBlueprintSlideTexture(book, 'stack'));
    }

    drawerRig.slideMeshes.forEach((m, idx) => {
      if (m.material.map) m.material.map.dispose();
      m.material.map = textures[idx];
      m.material.needsUpdate = true;
    });
  }

  function openBeeStage(book) {
    if (mainDeckState) mainDeckState.pause();
    populateBookSlides(book);
    isOpen = true;
    animState = 'flyIn';
    stateTime = 0;
    carouselAngle = 0;
    targetSlideOverride = null;
    drawerRig.holoProjectionGroup.scale.set(0.01, 0.01, 0.01);
    drawerRig.beeFlyGroup.position.set(5.4, 1.35, -1.2);
    stageEl.classList.add('open');
    handleResize();
  }

  function closeBeeStage() {
    if (mainDeckState) mainDeckState.resume();
    if (!isOpen) return;
    isOpen = false;
    animState = 'flyOut';
    stateTime = 0;
  }

  function focusSlide(idx) {
    targetSlideOverride = -((idx / 3) * Math.PI * 2);
  }

  window.BeeHoloStage = {
    open: openBeeStage,
    close: closeBeeStage,
    focusSlide
  };

  canvas.addEventListener('click', (e) => {
    if (!isOpen) return;
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(drawerRig.slideMeshes, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.index;
      focusSlide(idx);
    }
  });

  function handleResize() {
    const w = stageEl.clientWidth;
    const h = stageEl.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  const ro = new ResizeObserver(handleResize);
  ro.observe(stageEl);

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  const clock = new THREE.Clock();

  function animateDrawer() {
    requestAnimationFrame(animateDrawer);
    if (!isOpen && animState === 'idle') return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    stateTime += dt;

    const wingSpeed = animState === 'flyIn' || animState === 'flyOut' ? 42 : 28;
    const flap = Math.sin(elapsed * wingSpeed) * 0.55;
    drawerRig.leftWingPivot.rotation.z = 0.25 + flap;
    drawerRig.rightWingPivot.rotation.z = -0.25 - flap;

    if (animState === 'flyIn') {
      const dur = 0.95;
      const t = Math.min(1, stateTime / dur);
      const ease = 1 - Math.pow(1 - t, 3);

      const targetX = -0.85;
      const x = 5.4 * (1 - ease) + targetX * ease - Math.sin(t * Math.PI) * 0.65;
      const y = -1.25 + Math.sin((1 - ease) * Math.PI * 0.85) * 1.45;
      const z = -1.1 * (1 - ease) + Math.sin(t * Math.PI) * 0.9;

      drawerRig.beeFlyGroup.position.set(x, y, z);
      drawerRig.beeBody.rotation.z = (1 - ease) * 0.42;
      drawerRig.beeBody.rotation.x = Math.sin(t * Math.PI) * 0.16;

      if (t > 0.55) {
        const hp = easeOutBack((t - 0.55) / 0.45);
        drawerRig.holoProjectionGroup.scale.set(hp, hp, hp);
      }

      if (t >= 1) {
        animState = 'hover';
        stateTime = 0;
        drawerRig.holoProjectionGroup.scale.set(1, 1, 1);
      }
    } else if (animState === 'hover') {
      const hoverX = -0.85 + Math.sin(elapsed * 1.4) * 0.12;
      const hoverY = -1.25 + Math.sin(elapsed * 2.3) * 0.11;
      drawerRig.beeFlyGroup.position.set(hoverX, hoverY, 0);
      drawerRig.beeBody.rotation.z = Math.cos(elapsed * 1.4) * 0.06;
      drawerRig.beeBody.rotation.x = Math.sin(elapsed * 2.3) * 0.05;
    } else if (animState === 'flyOut') {
      const dur = 0.55;
      const t = Math.min(1, stateTime / dur);
      const ease = t * t;
      const hs = Math.max(0.01, 1 - t * 2.2);
      drawerRig.holoProjectionGroup.scale.set(hs, hs, hs);

      drawerRig.beeFlyGroup.position.set(-0.85 + 6.25 * ease, -1.25 + ease * 1.9, -1.2 * ease);
      drawerRig.beeBody.rotation.z = -ease * 0.45;

      if (t >= 1) {
        animState = 'idle';
        stageEl.classList.remove('open');
      }
    }

    if (targetSlideOverride !== null) {
      carouselAngle += (targetSlideOverride - carouselAngle) * Math.min(1, dt * 6);
      if (Math.abs(targetSlideOverride - carouselAngle) < 0.01) {
        targetSlideOverride = null;
      }
    } else {
      carouselAngle += dt * 0.42;
    }

    drawerRig.holoOrbitRing.rotation.z += dt * 0.9;
    drawerRig.holoConeMat.opacity = 0.44 + Math.sin(elapsed * 4) * 0.05;

    drawerRig.slideMeshes.forEach((mesh, i) => {
      const a = (i / 3) * Math.PI * 2 + carouselAngle;
      mesh.position.set(
        Math.sin(a) * drawerRig.slideRadius,
        Math.sin(elapsed * 2.0 + i * 2.1) * 0.08,
        Math.cos(a) * drawerRig.slideRadius * 0.65
      );
      mesh.rotation.y = Math.sin(a) * 0.25;
      const depthScale = 0.78 + (Math.cos(a) + 1) * 0.17;
      mesh.scale.set(depthScale, depthScale, 1);
      mesh.material.opacity = 0.65 + (Math.cos(a) + 1) * 0.17;
    });

    renderer.render(scene, camera);
  }

  animateDrawer();
})();
