// Umpire's Call — the ground: pitch, stumps, field, boards, stands, crowd, sky.
'use strict';

const World = (() => {
  const W = (x, y, d) => new THREE.Vector3(x, y, -d);
  const MID = 10.06;   // pitch centre (d)

  function canvasTex(w, h, draw, repeat) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  // the ground shares the players' cel ramp, so sun and shadow fall in the same painted steps
  // (textured surfaces use the standard material: textured toon/lambert surfaces failed to draw on some graphics cards)
  const toon = (o) => o.map ? new THREE.MeshStandardMaterial(Object.assign({ roughness: 1, metalness: 0 }, o)) : new THREE.MeshToonMaterial(Object.assign({ gradientMap: Figure.RAMP }, o));
  const noise = (ctx, w, h, n, cols, size) => {
    for (let i = 0; i < n; i++) { ctx.fillStyle = cols[(Math.random() * cols.length) | 0]; ctx.fillRect(Math.random() * w, Math.random() * h, size, size); }
  };

  function build(scene) {
    // ---- sky ----
    const skyTex = canvasTex(64, 512, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#4f78b8'); gr.addColorStop(0.3, '#8fb0d8'); gr.addColorStop(0.44, '#e8cfb0'); gr.addColorStop(0.5, '#f3d9b8'); gr.addColorStop(1, '#f3d9b8');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
    scene.add(sky);
    // clouds
    const cloudTex = canvasTex(256, 128, (g, w, h) => {
      for (let i = 0; i < 26; i++) {
        const x = 40 + Math.random() * 176, y = 50 + Math.random() * 40, r = 18 + Math.random() * 30;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(255,238,220,0.85)'); gr.addColorStop(1, 'rgba(255,230,210,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }
    });
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, r = 380 + Math.random() * 120;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, fog: false, depthWrite: false, opacity: 0.9 }));
      s.position.set(Math.cos(a) * r, 90 + Math.random() * 110, Math.sin(a) * r - MID);
      s.scale.set(220 + Math.random() * 120, 90, 1);
      scene.add(s);
    }

    // ---- lights ----
    scene.add(new THREE.HemisphereLight(0xbcd2f0, 0x4f5f32, 0.3));
    const sun = new THREE.DirectionalLight(0xffd9a8, 2.6);
    sun.position.set(-38, 30, -62);
    sun.target.position.set(0, 0, -MID);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 30; sc.bottom = -30; sc.near = 10; sc.far = 160;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.025;
    scene.add(sun, sun.target);

    // ---- outfield grass ----
    const grassTex = canvasTex(1024, 1024, (g, w, h) => {
      // broadcast-style mowing: bold stripes along the pitch with a faint cross-cut
      const bands = 22;
      for (let i = 0; i < bands; i++) { g.fillStyle = i % 2 ? '#3d7230' : '#4a823a'; g.fillRect((i * w) / bands, 0, w / bands + 1, h); }
      noise(g, w, h, 30000, ['rgba(40,70,20,0.07)', 'rgba(170,200,110,0.06)'], 3);
    });
    const field = new THREE.Mesh(new THREE.CircleGeometry(72, 96), toon({ map: grassTex }));
    field.rotation.x = -Math.PI / 2; field.position.set(0, 0, -MID); field.receiveShadow = true;
    scene.add(field);
    const apron = new THREE.Mesh(new THREE.RingGeometry(71.9, 82, 96), toon({ color: 0x3d6e2e }));
    apron.rotation.x = -Math.PI / 2; apron.position.set(0, -0.01, -MID);
    scene.add(apron);
    // boundary rope
    const rope = new THREE.Mesh(new THREE.TorusGeometry(67, 0.08, 6, 160), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }));
    rope.rotation.x = Math.PI / 2; rope.position.set(0, 0.08, -MID);
    scene.add(rope);
    // 30-yard circle dots
    const dotM = new THREE.MeshBasicMaterial({ color: 0xf4f4f0 });
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const dd = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), dotM);
      dd.rotation.x = -Math.PI / 2; dd.position.set(Math.cos(a) * 30, 0.006, Math.sin(a) * 30 * 1.12 - MID); scene.add(dd);
    }

    // ---- the square & pitch ----
    const sqTex = grassTex.clone(); sqTex.needsUpdate = true; sqTex.wrapS = sqTex.wrapT = THREE.RepeatWrapping; sqTex.repeat.set(0.3, 0.4);
    const sq = new THREE.Mesh(new THREE.PlaneGeometry(22, 30), toon({ map: sqTex, color: 0xf0f4e0 }));
    sq.rotation.x = -Math.PI / 2; sq.position.set(0, 0.002, -MID); sq.receiveShadow = true;
    scene.add(sq);
    const pitchTex = canvasTex(256, 2048, (g, w, h) => {
      g.fillStyle = '#d8bf8e'; g.fillRect(0, 0, w, h);
      noise(g, w, h, 14000, ['rgba(150,115,70,0.12)', 'rgba(240,225,190,0.16)'], 3);
      // worn ends / footmarks
      for (const y0 of [0.12, 0.88]) {
        for (let i = 0; i < 260; i++) {
          g.fillStyle = 'rgba(140,100,60,0.08)';
          g.beginPath(); g.ellipse(w * (0.3 + Math.random() * 0.4), h * (y0 + (Math.random() - 0.5) * 0.08), 6 + Math.random() * 10, 10 + Math.random() * 14, 0, 0, 7); g.fill();
        }
      }
      // faint green tinge in the middle
      const gr = g.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, 'rgba(90,130,60,0.25)'); gr.addColorStop(0.2, 'rgba(90,130,60,0)'); gr.addColorStop(0.8, 'rgba(90,130,60,0)'); gr.addColorStop(1, 'rgba(90,130,60,0.25)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 26), toon({ map: pitchTex }));
    pitch.rotation.x = -Math.PI / 2; pitch.position.set(0, 0.004, -MID); pitch.receiveShadow = true;
    scene.add(pitch);

    // creases
    const white = new THREE.MeshBasicMaterial({ color: 0xf4f4f0 });
    const line = (x0, d0, x1, d1, wdt = 0.05) => {
      const len = Math.hypot(x1 - x0, d1 - d0);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1 - x0) > 0.01 ? len : wdt, Math.abs(x1 - x0) > 0.01 ? wdt : len), white);
      m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.007, -(d0 + d1) / 2);
      scene.add(m);
    };
    for (const end of [0, 20.12]) {
      const s = end === 0 ? -1 : 1;
      const pop = end - s * 1.22;
      line(-1.83 - 0.5, pop, 1.83 + 0.5, pop);            // popping crease
      line(-1.32, end, 1.32, end);                           // bowling crease
      line(-1.32, pop, -1.32, end + s * 1.0);                // return creases
      line(1.32, pop, 1.32, end + s * 1.0);
    }

    // stumps
    const stumpMat = toon({ color: 0xf3e9d2 });
    const stumps = [];
    for (const end of [0, 20.12]) {
      const g = new THREE.Group();
      for (const x of [-0.0952, 0, 0.0952]) {
        const s = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.711, 10), stumpMat);
        s.position.set(x, 0.711 / 2, 0); s.castShadow = true; Figure.addInk(s); g.add(s);
      }
      for (const x of [-0.0476, 0.0476]) {
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 6), stumpMat);
        b.rotation.z = Math.PI / 2; b.position.set(x, 0.718, 0); b.castShadow = true; g.add(b);
      }
      g.position.copy(W(0, 0, end));
      scene.add(g); stumps.push(g);
    }

    // ---- advertising boards ----
    const ads = ['MONDAY JEFFREY', 'HOWZAT', 'UMPIRE’S CALL', 'DRS', 'PLUMB', 'SIX & OUT', 'TEA AT 3:40'];
    const adCols = [['#23406e', '#f4d27a'], ['#9c3a32', '#fbefe0'], ['#2f3a4a', '#9fd8e0'], ['#356b4a', '#fbefe0'], ['#e9c46a', '#23406e']];
    const adTex = canvasTex(4096, 64, (g, w, h) => {
      const seg = w / 14;
      for (let i = 0; i < 14; i++) {
        const [bg, fg] = adCols[i % adCols.length];
        g.fillStyle = bg; g.fillRect(i * seg, 0, seg, h);
        g.fillStyle = fg; g.font = 'bold 34px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(ads[i % ads.length], i * seg + seg / 2, h / 2 + 2);
      }
    }, [-3, 1]);
    const boards = new THREE.Mesh(new THREE.CylinderGeometry(70.5, 70.5, 1.1, 128, 1, true), new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0,  map: adTex, side: THREE.BackSide }));
    boards.position.set(0, 0.55, -MID);
    scene.add(boards);

    // ---- sightscreens ----
    const ssMat = new THREE.MeshBasicMaterial({ color: 0xe6dfcd });
    for (const d of [MID + 68.5, MID - 68.5]) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(18, 7, 0.4), ssMat);
      s.position.copy(W(0, 3.5, d)); scene.add(s);
    }

    // ---- stands + crowd ----
    const crowdTex = canvasTex(2048, 1024, (g, w, h) => {
      g.filter = 'blur(2px)';
      g.fillStyle = '#3b3f52'; g.fillRect(0, 0, w, h);
      const rows = 30, rh = h / rows;
      const shirts = ['#a7a3a6', '#a7a3a6', '#b39a5e', '#3f5373', '#8a5248', '#5d7393', '#587a62', '#a8744f', '#77778a', '#35364a', '#a88c8c', '#7f98a8', '#5f4b6b'];
      const skins = ['#a88670', '#6b4a36', '#93705a', '#b39480', '#86624a'];
      for (let r = 0; r < rows; r++) {
        const y0 = r * rh;
        g.fillStyle = '#41465b'; g.fillRect(0, y0, w, rh);              // seat backs
        g.fillStyle = '#5b6072'; g.fillRect(0, y0 + rh * 0.86, w, rh * 0.14); // step edge
        for (let x = 4; x < w; x += 11 + Math.random() * 3) {
          if (x % 256 < 26) continue;                                       // aisles
          if (Math.random() < 0.12) { g.fillStyle = '#4c5874'; g.fillRect(x - 4, y0 + rh * 0.3, 9, rh * 0.5); continue; } // empty seat
          const y = y0 + rh * 0.28 + Math.random() * 2;
          g.fillStyle = shirts[(Math.random() * shirts.length) | 0];
          g.beginPath(); g.ellipse(x, y + rh * 0.42, 5.2, rh * 0.32, 0, 0, 7); g.fill();
          g.fillStyle = skins[(Math.random() * skins.length) | 0];
          g.beginPath(); g.arc(x, y + 1, 3.4, 0, 7); g.fill();
          const hat = Math.random();
          if (hat < 0.25) { g.fillStyle = ['#bdb7ae', '#b39a5e', '#3f5373', '#8a5248'][(Math.random() * 4) | 0]; g.fillRect(x - 4, y - 3, 8, 3); }
          else { g.fillStyle = ['#1b1410', '#3a2616', '#8a6a3a', '#555'][(Math.random() * 4) | 0]; g.beginPath(); g.arc(x, y - 0.5, 3.4, Math.PI, 0); g.fill(); }
          if (Math.random() < 0.04) { g.fillStyle = '#c9c2b6'; g.fillRect(x - 6, y - 12, 12, 8); }  // a sign
        }
        for (let ax = 0; ax < w; ax += 256) { g.fillStyle = '#6a6e7b'; g.fillRect(ax, y0, 24, rh); g.fillStyle = '#5f6670'; g.fillRect(ax, y0 + rh * 0.5, 24, 2); }
      }
    }, [10, 1]);
    // lower tier
    const tier = (r0, r1, y0, y1, rep) => {
      const pts = [new THREE.Vector2(r0, y0), new THREE.Vector2(r1, y1)];
      const t = crowdTex.clone(); t.needsUpdate = true; t.repeat.set(rep, 1);
      const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0,  map: t, side: THREE.DoubleSide }));
      m.position.set(0, 0, -MID); scene.add(m); return m;
    };
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(74, 74, 2.6, 96, 1, true), new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0,  color: 0x34466e, side: THREE.BackSide }));
    wall.position.set(0, 1.3, -MID); scene.add(wall);
    const ledge = new THREE.Mesh(new THREE.RingGeometry(72, 74, 96), new THREE.MeshStandardMaterial({ color: 0x8a8f98 }));
    ledge.rotation.x = -Math.PI / 2; ledge.position.set(0, 0.02, -MID); scene.add(ledge);
    tier(74, 96, 2.6, 15, 14);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(96.5, 96.5, 2.2, 96, 1, true), new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0,  color: 0xe0b85a, side: THREE.BackSide }));
    band.position.set(0, 16, -MID); scene.add(band);
    const conc = new THREE.Mesh(new THREE.RingGeometry(96, 99, 96), new THREE.MeshStandardMaterial({ color: 0x555b66, side: THREE.DoubleSide }));
    conc.rotation.x = -Math.PI / 2; conc.position.set(0, 17.1, -MID); scene.add(conc);
    tier(99, 122, 17.1, 33, 16);
    // roof
    const roof = new THREE.Mesh(new THREE.RingGeometry(104, 128, 96), new THREE.MeshStandardMaterial({ color: 0xdfe3ea, side: THREE.DoubleSide, roughness: 0.6 }));
    roof.rotation.x = -Math.PI / 2; roof.position.set(0, 40, -MID); scene.add(roof);
    const back = new THREE.Mesh(new THREE.CylinderGeometry(124, 124, 9, 96, 1, true), new THREE.MeshStandardMaterial({ color: 0x9aa3b2, side: THREE.BackSide }));
    back.position.set(0, 36, -MID); scene.add(back);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 40, 0.8), new THREE.MeshStandardMaterial({ color: 0xcfd4dc }));
      p.position.set(Math.cos(a) * 123, 20, Math.sin(a) * 123 - MID); scene.add(p);
    }
    // light towers
    for (const a of [0.6, 2.55, 3.75, 5.7]) {
      const x = Math.cos(a) * 118, z = Math.sin(a) * 118 - MID;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.4, 70, 8), new THREE.MeshStandardMaterial({ color: 0xbfc5cf }));
      pole.position.set(x, 35, z); scene.add(pole);
      const head = new THREE.Mesh(new THREE.BoxGeometry(12, 7, 1.5), new THREE.MeshStandardMaterial({ color: 0xeeeeee, emissive: 0x333333 }));
      head.position.set(x, 72, z); head.lookAt(0, 0, -MID); scene.add(head);
    }
    // big screen
    const scr = new THREE.Mesh(new THREE.BoxGeometry(22, 11, 1), new THREE.MeshStandardMaterial({ color: 0x111111 }));
    const sa = 1.0; scr.position.set(Math.cos(sa) * 112, 30, Math.sin(sa) * 112 - MID); scr.lookAt(0, 20, -MID); scene.add(scr);

    scene.fog = new THREE.Fog(0xdcc9ad, 40, 230);
    return { stumps, W, MID };
  }

  return { build, W, MID };
})();
