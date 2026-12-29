/**
 * 3D Blender-Style Bumblebee Hologram Projector
 * - Sculpted 3D Bumblebee (amber/charcoal fuzzy stripes, glossy eyes, curved antennae,
 *   articulated legs, rapid fluttering veined wings, and dorsal holo-projector lens)
 * - Keyframe flight path: flies out from the right-side project drawer into the wide left
 *   showcase stage, pops open a V-shaped cyan hologram cone, and orbits 3 project picture frames.
 */

(function () {
  'use strict';

  if (typeof THREE === 'undefined') return;

  // ---------------------------------------------------------------------------
  // Procedural PBR Textures for Bumblebee & Hologram Frames
  // ---------------------------------------------------------------------------

  function createBeeStripeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Warm golden honey-amber base
    const base = ctx.createLinearGradient(0, 0, 0, 512);
    base.addColorStop(0, '#fbbf24');
    base.addColorStop(0.5, '#f59e0b');
    base.addColorStop(1, '#d97706');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);

    // Velvety dark charcoal-black stripes around abdomen
    ctx.fillStyle = '#18181b';
    const bands = [
      [85, 68],
      [215, 76],
      [355, 78]
    ];
    bands.forEach(([y, h]) => {
      ctx.fillRect(0, y, 512, h);
    });

    // Subtle fur fiber micro-noise for Blender-like soft fuzz feel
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

    // Delicate wing veins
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
    const words = text.split(' ');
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

  // Builds a crisp 640x400 holographic slide texture from an actual image or project blueprint data
  function createHoloSlideTextureFromImage(imgUrl, caption, badge) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');

    const drawFrame = (loadedImg) => {
      ctx.fillStyle = '#0c1628';
      ctx.fillRect(0, 0, 640, 400);

      if (loadedImg) {
        // Cover-fit image nicely inside frame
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

      // Holographic scanline overlay
      ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
      for (let y = 0; y < 400; y += 6) {
        ctx.fillRect(0, y, 640, 2);
      }

      // Bottom HUD bar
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

      // Glowing cyan frame border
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

    // Subtle holographic grid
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

    // Header pill
    ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
    roundRect(ctx, 28, 26, 220, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#67e8f9';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(mode === 'arch' ? 'ARCHITECTURE & FLOW' : mode === 'stack' ? 'TECH STACK & REPO' : 'PROJECT OVERVIEW', 44, 42);

    ctx.fillStyle = '#c5ee37';
    ctx.textAlign = 'right';
    ctx.fillText(book.shelfLabel || 'BUILD', 610, 42);

    // Title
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
      // Stack chips + Workspace path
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

  // ---------------------------------------------------------------------------
  // Stage & 3D Bumblebee Construction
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

  // Studio PBR Lighting for Blender-like Bumblebee Look
  scene.add(new THREE.HemisphereLight('#fffbeb', '#334155', 0.95));

  const keyLight = new THREE.DirectionalLight('#fff7ed', 1.25);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#38bdf8', 0.9);
  rimLight.position.set(-5, 3, -3);
  scene.add(rimLight);

  const holoBounce = new THREE.PointLight('#22d3ee', 1.4, 8);
  holoBounce.position.set(0, 0.5, 0.6);
  scene.add(holoBounce);

  // Master Bumblebee Group (moves along flight keyframe curve)
  const beeFlyGroup = new THREE.Group();
  scene.add(beeFlyGroup);

  const beeBody = new THREE.Group();
  // Slight expressive 3/4 hero angle facing slightly right/front
  beeBody.rotation.y = 0.34;
  beeFlyGroup.add(beeBody);

  const stripeTex = createBeeStripeTexture();
  const wingTex = createWingTexture();
  const beamTex = createBeeBeamTexture();

  const abdomenMat = new THREE.MeshStandardMaterial({
    map: stripeTex,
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

  // 1. Plump Striped Abdomen
  const abdomenGeo = new THREE.SphereGeometry(0.68, 32, 24);
  abdomenGeo.scale(0.95, 0.88, 1.32);
  const abdomen = new THREE.Mesh(abdomenGeo, abdomenMat);
  abdomen.position.set(0, -0.04, -0.62);
  abdomen.rotation.x = 0.18;
  beeBody.add(abdomen);

  // Tiny metallic stinger tail
  const stinger = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.24, 16),
    charcoalFuzzyMat
  );
  stinger.rotation.x = -Math.PI / 2 - 0.18;
  stinger.position.set(0, -0.2, -1.5);
  beeBody.add(stinger);

  // 2. Sculpted Thorax + Dorsal Cyan Holo-Projector Emitter Collar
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

  // 3. Expressive Head, Glossy Eyes & Curved Antennae
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 22), charcoalFuzzyMat);
  head.position.set(0, 0.16, 0.92);
  beeBody.add(head);

  // Glossy left & right eyes with specular catchlights
  [-0.22, 0.22].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 16), glossyEyeMat);
    eye.scale.set(0.85, 1.12, 0.72);
    eye.position.set(ex, 0.22, 1.28);
    beeBody.add(eye);

    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), whiteCatchMat);
    catchlight.position.set(ex + (ex < 0 ? 0.04 : -0.04), 0.28, 1.37);
    beeBody.add(catchlight);
  });

  // Curved Antennae with golden tips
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

  // 4. 6 Articulated Curved Legs (matching user's sketch underneath)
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

  // 5. 4 Translucent Iridescent Wings (Rapid Flutter Hinges)
  function createWingMesh(w, l) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(w * 0.55, l * 0.25, w, l * 0.72, w * 0.48, l);
    s.bezierCurveTo(w * 0.12, l * 0.95, -w * 0.1, l * 0.45, 0, 0);
    const geo = new THREE.ShapeGeometry(s, 20);
    normalizeWingUVs(geo);
    return geo;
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

  const wingMat = new THREE.MeshStandardMaterial({
    map: wingTex,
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

  // ---------------------------------------------------------------------------
  // Hologram Projection Cone + 3 Rotating Picture Panels (Pops from Bee!)
  // ---------------------------------------------------------------------------

  const holoProjectionGroup = new THREE.Group();
  holoProjectionGroup.position.set(0, 0.65, 0.12);
  beeFlyGroup.add(holoProjectionGroup);

  const holoConeMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    color: '#38bdf8',
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const holoCone = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 0.16, 2.35, 36, 1, true),
    holoConeMat
  );
  holoCone.position.y = 1.18;
  holoProjectionGroup.add(holoCone);

  const holoRingMat = new THREE.MeshBasicMaterial({
    color: '#67e8f9',
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const holoOrbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.015, 8, 64), holoRingMat);
  holoOrbitRing.rotation.x = Math.PI / 2;
  holoOrbitRing.position.y = 2.05;
  holoProjectionGroup.add(holoOrbitRing);

  // 3 Rotating Hologram Picture Panels orbiting smoothly in a 3D ring above the bee
  const carouselGroup = new THREE.Group();
  carouselGroup.position.set(0, 2.25, 0);
  holoProjectionGroup.add(carouselGroup);

  const slideMeshes = [];
  const slideGeo = new THREE.PlaneGeometry(1.76, 1.10);
  const SLIDE_RADIUS = 1.56;

  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(slideGeo, mat);
    const angle = (i / 3) * Math.PI * 2;
    mesh.userData = { angle, index: i };
    carouselGroup.add(mesh);
    slideMeshes.push(mesh);
  }

  // ---------------------------------------------------------------------------
  // Keyframe Flight & Pop-Out State Machine
  // ---------------------------------------------------------------------------

  let isOpen = false;
  let animState = 'idle'; // 'idle' | 'flyIn' | 'hover' | 'flyOut'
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

    slideMeshes.forEach((m, idx) => {
      if (m.material.map) m.material.map.dispose();
      m.material.map = textures[idx];
      m.material.needsUpdate = true;
    });
  }

  function openBeeStage(book) {
    populateBookSlides(book);
    isOpen = true;
    animState = 'flyIn';
    stateTime = 0;
    carouselAngle = 0;
    targetSlideOverride = null;
    holoProjectionGroup.scale.set(0.01, 0.01, 0.01);
    beeFlyGroup.position.set(5.4, 1.35, -1.2);
    stageEl.classList.add('open');
    handleResize();
  }

  function closeBeeStage() {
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
    const hits = raycaster.intersectObjects(slideMeshes, false);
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

  // Smooth cubic ease
  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!isOpen && animState === 'idle') return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    stateTime += dt;

    // Rapid bee wingbeat flutter (faster during fly-in/out!)
    const wingSpeed = animState === 'flyIn' || animState === 'flyOut' ? 42 : 28;
    const flap = Math.sin(elapsed * wingSpeed) * 0.55;
    leftWingPivot.rotation.z = 0.25 + flap;
    rightWingPivot.rotation.z = -0.25 - flap;

    if (animState === 'flyIn') {
      const dur = 0.95;
      const t = Math.min(1, stateTime / dur);
      const ease = 1 - Math.pow(1 - t, 3);

      // Curved flying keyframe arc from right drawer panel to slightly left showcase spot (clear of thought cloud)
      const targetX = -0.85;
      const x = 5.4 * (1 - ease) + targetX * ease - Math.sin(t * Math.PI) * 0.65;
      const y = -1.25 + Math.sin((1 - ease) * Math.PI * 0.85) * 1.45;
      const z = -1.1 * (1 - ease) + Math.sin(t * Math.PI) * 0.9;

      beeFlyGroup.position.set(x, y, z);
      beeBody.rotation.z = (1 - ease) * 0.42; // bank while turning
      beeBody.rotation.x = Math.sin(t * Math.PI) * 0.16;

      // Pop hologram open smoothly in the last 45% of flight
      if (t > 0.55) {
        const hp = easeOutBack((t - 0.55) / 0.45);
        holoProjectionGroup.scale.set(hp, hp, hp);
      }

      if (t >= 1) {
        animState = 'hover';
        stateTime = 0;
        holoProjectionGroup.scale.set(1, 1, 1);
      }
    } else if (animState === 'hover') {
      // Gentle figure-8 hover flight motion centered at x = -0.85
      const hoverX = -0.85 + Math.sin(elapsed * 1.4) * 0.12;
      const hoverY = -1.25 + Math.sin(elapsed * 2.3) * 0.11;
      beeFlyGroup.position.set(hoverX, hoverY, 0);
      beeBody.rotation.z = Math.cos(elapsed * 1.4) * 0.06;
      beeBody.rotation.x = Math.sin(elapsed * 2.3) * 0.05;
    } else if (animState === 'flyOut') {
      const dur = 0.55;
      const t = Math.min(1, stateTime / dur);
      const ease = t * t;
      const hs = Math.max(0.01, 1 - t * 2.2);
      holoProjectionGroup.scale.set(hs, hs, hs);

      beeFlyGroup.position.set(-0.85 + 6.25 * ease, -1.25 + ease * 1.9, -1.2 * ease);
      beeBody.rotation.z = -ease * 0.45;

      if (t >= 1) {
        animState = 'idle';
        stageEl.classList.remove('open');
      }
    }

    // Rotate 3 hologram picture panels smoothly around the bee's hologram beam
    if (targetSlideOverride !== null) {
      carouselAngle += (targetSlideOverride - carouselAngle) * Math.min(1, dt * 6);
      if (Math.abs(targetSlideOverride - carouselAngle) < 0.01) {
        targetSlideOverride = null;
      }
    } else {
      carouselAngle += dt * 0.42;
    }

    holoOrbitRing.rotation.z += dt * 0.9;
    holoConeMat.opacity = 0.44 + Math.sin(elapsed * 4) * 0.05;

    slideMeshes.forEach((mesh, i) => {
      const a = (i / 3) * Math.PI * 2 + carouselAngle;
      mesh.position.set(
        Math.sin(a) * SLIDE_RADIUS,
        Math.sin(elapsed * 2.0 + i * 2.1) * 0.08,
        Math.cos(a) * SLIDE_RADIUS * 0.65
      );
      // Keep each rotating hologram image facing cleanly toward the viewer
      mesh.rotation.y = Math.sin(a) * 0.25;
      const depthScale = 0.78 + (Math.cos(a) + 1) * 0.17;
      mesh.scale.set(depthScale, depthScale, 1);
      mesh.material.opacity = 0.65 + (Math.cos(a) + 1) * 0.17;
    });

    renderer.render(scene, camera);
  }

  animate();
})();
