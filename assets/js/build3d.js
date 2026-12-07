/* ============================================================
   „Plot sa postaví pred vašimi očami“ – 3D scéna ovládaná scrollovaním.
   Načíta sa až keď sa návštevník k sekcii priblíži (viď main.js).
   Rozmery plota zodpovedajú konfigurátoru: dosky 200 × 50 cm, stĺpiky 13 cm.
   ============================================================ */
import * as THREE from './vendor/three.module.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const phase = (p, a, b) => clamp((p - a) / (b - a));
const easeOut = t => 1 - Math.pow(1 - t, 3);
const smooth = t => t * t * (3 - 2 * t);

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Textúry (kreslené do canvasu) ---------- */
function canvasTexture(w, h, paint, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  return t;
}

function speckle(g, w, h, count, light, dark, seed, size = 2) {
  const r = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    g.fillStyle = r() > .5 ? `rgba(${light},${r() * .25})` : `rgba(${dark},${r() * .25})`;
    const s = 1 + r() * size; g.fillRect(r() * w, r() * h, s, s);
  }
}

// štiepaný kameň
const stoneTexture = () => canvasTexture(1024, 256, (g, W, H) => {
  const r = mulberry32(11);
  g.fillStyle = '#a3a29d'; g.fillRect(0, 0, W, H);
  const stone = (x, y, w, h, l) => {
    const j = () => 3 + r() * 5;
    const p = [[x + j(), y + j()], [x + w * .5, y + 3 + r() * 3], [x + w - j(), y + j()], [x + w - j(), y + h - j()], [x + w * .5, y + h - 3 - r() * 3], [x + j(), y + h - j()]];
    const gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, `rgb(${l + 20},${l + 19},${l + 15})`); gr.addColorStop(1, `rgb(${l - 24},${l - 25},${l - 29})`);
    g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath();
    g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(40,40,36,.35)'; g.stroke();
  };
  for (let y = 0; y < H - 4;) {
    let h = 32 + r() * 30; if (H - (y + h) < 28) h = H - y;
    for (let x = -r() * 120; x < W;) {
      const w = 80 + r() * 150, l = 188 + Math.floor(r() * 46);
      stone(x, y, w, h, l);
      x += w;
    }
    y += h;
  }
  speckle(g, W, H, 9000, '255,255,255', '0,0,0', 12);
});

const concreteTexture = () => canvasTexture(256, 256, (g, w, h) => { g.fillStyle = '#c6c6c2'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, '255,255,255', '60,60,55', 5); });

const pavingTexture = () => canvasTexture(256, 256, (g, w, h) => {
  g.fillStyle = '#aeb0ac'; g.fillRect(0, 0, w, h); speckle(g, w, h, 3500, '255,255,255', '50,50,48', 8);
  g.strokeStyle = 'rgba(60,60,56,.35)'; g.lineWidth = 2;
  for (let y = 0; y <= h; y += 64) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    for (let x = (y / 64) % 2 ? 0 : 64; x <= w; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); }
  }
}, [24, 1.5]);

const grassTexture = () => canvasTexture(512, 512, (g, S) => {
  const r = mulberry32(21);
  g.fillStyle = '#6f9650'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${70 + r() * 50},${115 + r() * 50},${45 + r() * 30},${.08 + r() * .1})`;
    g.beginPath(); g.ellipse(r() * S, r() * S, 14 + r() * 40, 10 + r() * 24, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 18000; i++) {
    const x = r() * S, y = r() * S;
    g.strokeStyle = `rgba(${40 + r() * 80},${90 + r() * 90},${25 + r() * 40},${.3 + r() * .3})`;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 4, y - 2 - r() * 5); g.stroke();
  }
}, [40, 40]);

let blobTex;
const blob = () => blobTex || (blobTex = canvasTexture(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 8, 64, 64, 62);
  gr.addColorStop(0, 'rgba(20,35,10,.45)'); gr.addColorStop(1, 'rgba(20,35,10,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}));

/* ---------- Pomocníci ---------- */
const mat = o => new THREE.MeshStandardMaterial({ roughness: .9, ...o });
function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z); b.castShadow = b.receiveShadow = true;
  return b;
}

// koruna z množstva drobných lístkov (na telefóne ich je menej)
const PHONE = matchMedia('(max-width: 899px), (pointer: coarse)').matches;
function foliage(count, rx, ry, rz, size, hue, seed) {
  const r = mulberry32(seed);
  const keep = PHONE ? .26 : .45; // plochu dobehneme väčšími lístkami
  count = Math.round(count * keep); size *= Math.pow(keep, -.42);
  const m = new THREE.InstancedMesh(new THREE.CircleGeometry(size, 5), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#16240d' }), count);
  const o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2, u = r() * 2 - 1, s = Math.sqrt(1 - u * u), d = .35 + .65 * Math.sqrt(r());
    o.position.set(Math.cos(a) * s * rx * d, u * ry * d, Math.sin(a) * s * rz * d);
    o.rotation.set(r() * 3, r() * 3, r() * 3); o.scale.setScalar(.6 + r() * .8); o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, c.setHSL(hue + (r() - .5) * .04, .38 + r() * .15, .24 + r() * .14 + (u + 1) * .06));
  }
  return m;
}

function tree(x, z, s, seed) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.09, .16, 2.2, 8), mat({ color: '#6a5444' }));
  trunk.position.y = 1.1; trunk.castShadow = true;
  const crown = foliage(4200, 1.45, 1.6, 1.45, .085, .25, seed); crown.position.y = 3.1;
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false }));
  shade.rotation.x = -Math.PI / 2; shade.position.set(-.6, .015, -.5);
  g.add(trunk, crown, shade); g.position.set(x, 0, z); g.scale.setScalar(s);
  return g;
}

function house() {
  const g = new THREE.Group();
  const white = mat({ color: '#fbf8f1' }), dark = mat({ color: '#565d64', roughness: .75 }), wood = mat({ color: '#9b7350' });
  const glass = mat({ color: '#9dbccd', roughness: .15, metalness: .25 });
  g.add(box(6.4, 3.1, 4.4, white, 0, 1.55, 0));
  // sedlová strecha
  const shape = new THREE.Shape([new THREE.Vector2(-2.55, 0), new THREE.Vector2(2.55, 0), new THREE.Vector2(0, 1.75)]);
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 6.8, bevelEnabled: false }), dark);
  roof.rotation.y = Math.PI / 2; roof.position.set(-3.4, 3.08, 0); roof.castShadow = true;
  g.add(roof);
  g.add(box(3, 2.6, 3.2, wood, 4.6, 1.3, .2), box(3.2, .18, 3.4, dark, 4.6, 2.69, .2));
  [-2, 0, 2].forEach(x => g.add(box(1.25, 1.35, .08, dark, x, 1.75, 2.2), box(1.1, 1.2, .1, glass, x, 1.75, 2.22)));
  g.add(box(2.1, 2, .1, glass, 4.6, 1.05, 1.82));
  return g;
}

/* ---------- Scéna ---------- */
export function initBuild(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = canvasTexture(4, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#86b6e0'); gr.addColorStop(.45, '#cfe2ef'); gr.addColorStop(.7, '#f3ede0'); gr.addColorStop(1, '#e3e6d6');
    g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  });
  scene.fog = new THREE.Fog('#dfe6da', 28, 80);

  const camera = new THREE.PerspectiveCamera(34, 1, .1, 300);
  scene.add(new THREE.HemisphereLight('#e4f0ff', '#9a9c82', 1.9));
  const sun = new THREE.DirectionalLight('#ffe9c4', 2.6);
  sun.position.set(9, 11, 10); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(PHONE ? 1024 : 1536);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 14, bottom: -10, near: 1, far: 50 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshLambertMaterial({ map: grassTexture() }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  const path = new THREE.Mesh(new THREE.PlaneGeometry(80, 2.4), new THREE.MeshLambertMaterial({ map: pavingTexture() }));
  path.rotation.x = -Math.PI / 2; path.position.set(0, .006, 2.3); path.receiveShadow = true;
  scene.add(ground, path);

  const home = house(); home.position.set(-1.2, 0, -10);
  scene.add(home, tree(-8.4, -5, 1.15, 4), tree(8.6, -7, 1, 9), tree(12, -3, .75, 15), tree(-14, -11, 1.3, 23), tree(15, -13, 1.4, 31));
  [-6.8, -5.9, 6.3, 7.1, 7.9].forEach((x, i) => { const b = foliage(1100, .45, .75, .45, .055, .29, 40 + i); b.position.set(x, .7, -2.6); scene.add(b); });

  /* ----- plot ----- */
  const concrete = concreteTexture(), stone = stoneTexture();
  const face = mat({ map: stone, bumpMap: stone, bumpScale: 2 }), side = mat({ map: concrete });
  const boardMats = [side, side, side, side, face, face];
  const postMat = mat({ map: concrete }), soil = mat({ color: '#4b3727', roughness: 1 });
  const orange = mat({ color: '#e8672c', roughness: .6 });
  const posts = [-5.5, -3.5, -1.5, .5, 2.5, 5.7]; // posledný úsek je brána

  const items = []; // { obj, a, b, from: [x,y,z], grow }
  const add = (obj, a, b, from = [0, 0, 0], grow = false) => {
    scene.add(obj);
    items.push({ obj, a, b, from, grow, base: obj.position.clone() });
    return obj;
  };

  // 1. vytýčenie: kolíky, šnúra, jamy
  const layout = [];
  posts.forEach((x, i) => {
    const a = .03 + i * .022;
    const stake = box(.05, .45, .05, orange, x, .22, .24);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(.24, 24), soil);
    hole.rotation.x = -Math.PI / 2; hole.position.set(x, .012, 0); hole.receiveShadow = true;
    layout.push(add(stake, a, a + .045, [0, .7, 0]));
    add(hole, a + .02, a + .07, [0, 0, 0], true);
  });
  const stringGeo = new THREE.BoxGeometry(11.2, .016, .016); stringGeo.translate(5.6, 0, 0);
  const string = new THREE.Mesh(stringGeo, orange); string.position.set(-5.5, .38, .24); scene.add(string);

  // 2. stĺpiky
  posts.forEach((x, i) => {
    const g = new THREE.Group(); g.position.x = x;
    g.add(box(.13, 2.12, .13, postMat, 0, 1.06, 0), box(.17, .04, .17, postMat, 0, 2.14, 0));
    const pyramid = new THREE.Mesh(new THREE.CylinderGeometry(0, .118, .06, 4), postMat);
    pyramid.position.y = 2.19; pyramid.rotation.y = Math.PI / 4; pyramid.castShadow = true; g.add(pyramid);
    const a = .22 + i * .033;
    add(g, a, a + .085, [0, 2.6, 0]);
    add(box(.34, .07, .34, side, x, .035, 0), a + .07, a + .1, [0, 0, 0], true);
  });

  // 3. dosky – zasúvajú sa zhora do drážok
  for (let bay = 0; bay < 4; bay++) {
    const w = posts[bay + 1] - posts[bay] - .09;
    for (let row = 0; row < 4; row++) {
      const geo = new THREE.BoxGeometry(w, .495, .05);
      const uv = geo.attributes.uv; // iný výsek kameňa na každej doske
      for (let i = 16; i < 24; i++) uv.setX(i, uv.getX(i) + ((bay * 3 + row) % 7) / 7);
      const board = new THREE.Mesh(geo, boardMats);
      board.position.set((posts[bay] + posts[bay + 1]) / 2, .25 + row * .5, 0);
      board.castShadow = board.receiveShadow = true;
      const a = .47 + (bay * 4 + row) * .017;
      add(board, a, a + .055, [0, 1.25, 0]);
    }
  }

  // 4. brána
  const metal = mat({ color: '#555e66', roughness: .45, metalness: .3 });
  const gate = new THREE.Group(); gate.position.set(4.1, 0, 0);
  gate.add(box(3.02, .09, .07, metal, 0, .14, 0), box(3.02, .09, .07, metal, 0, 1.9, 0), box(.09, 1.85, .07, metal, -1.47, 1.02, 0), box(.09, 1.85, .07, metal, 1.47, 1.02, 0));
  for (let i = 0; i < 11; i++) gate.add(box(2.86, .105, .035, metal, 0, .29 + i * .15, 0));
  gate.add(box(.05, .2, .1, mat({ color: '#cfd3d6', metalness: .8, roughness: .3 }), -1.25, 1.05, .03));
  add(gate, .8, .91, [3.6, 0, 0]);

  /* ----- kamera: pohľady jednotlivých krokov ----- */
  const shots = [
    { p: 0,   pos: [-11, 8.2, 12.5], at: [0, 0, 0] },
    { p: .3,  pos: [-9, 4.2, 11],    at: [-.8, .8, 0] },
    { p: .62, pos: [-5.5, 2.4, 10],  at: [-.9, 1.05, 0] },
    { p: .86, pos: [6.5, 2.6, 11],   at: [.8, 1.05, 0] },
    { p: 1,   pos: [3, 3.1, 13.4],   at: [0, 1.15, 0] },
  ];
  const posV = new THREE.Vector3(), atV = new THREE.Vector3(), tmp = new THREE.Vector3();
  const corners = [[-5.6, 0, 0], [-5.6, 2.2, 0], [5.8, 0, 0], [5.8, 2.2, 0]].map(c => new THREE.Vector3(...c));
  function moveCamera(p) {
    let i = 0; while (i < shots.length - 2 && p > shots[i + 1].p) i++;
    const A = shots[i], B = shots[i + 1], t = smooth(phase(p, A.p, B.p));
    posV.fromArray(A.pos).lerp(tmp.fromArray(B.pos), t);
    atV.fromArray(A.at).lerp(tmp.fromArray(B.at), t);
    const offset = posV.sub(atV);
    const tall = clamp((1.5 - camera.aspect) / .8); // 0 = na šírku, 1 = telefón na výšku
    if (tall > 0) {
      const len = offset.length();
      const side = offset.x > 0 ? 1 : -1;
      const yaw = Math.atan2(offset.x, offset.z), pitch = Math.asin(offset.y / len);
      const yaw2 = yaw + (side * .82 - yaw) * tall * .8, pitch2 = pitch + tall * .08;
      offset.set(Math.sin(yaw2) * Math.cos(pitch2), Math.sin(pitch2), Math.cos(yaw2) * Math.cos(pitch2)).multiplyScalar(len);
    }
    camera.position.copy(atV).add(offset);
    camera.lookAt(atV);
    if (camera.aspect >= 1.65) return;
    for (let pass = 0; pass < 5; pass++) {
      camera.updateMatrixWorld();
      let widest = 0;
      corners.forEach(c => { widest = Math.max(widest, Math.abs(tmp.copy(c).project(camera).x)); });
      let k = widest / .96;
      if (camera.aspect >= 1) k = Math.max(1, k); // na šírku sa len odďaľujeme
      if (Math.abs(k - 1) < .01) break;
      offset.multiplyScalar(k);
      camera.position.copy(atV).add(offset);
    }
  }

  function apply(p) {
    items.forEach(({ obj, a, b, from, grow, base }) => {
      const t = phase(p, a, b);
      obj.visible = t > 0;
      const rest = 1 - easeOut(t);
      obj.position.set(base.x + from[0] * rest, base.y + from[1] * rest, base.z + from[2] * rest);
      if (grow) obj.scale.setScalar(Math.max(.001, easeOut(t)));
    });
    // vytýčovacie pomôcky po osadení dosiek zmiznú
    const gone = phase(p, .44, .5);
    layout.forEach(s => { if (gone >= 1) s.visible = false; else s.position.y -= gone * .5; });
    const len = easeOut(phase(p, .07, .19));
    string.visible = len > 0 && gone < 1;
    string.scale.x = Math.max(.001, len);
    moveCamera(p);
  }

  /* ----- plynulé prekresľovanie ----- */
  let target = 0, current = 0, visible = true, raf = 0, last = 0, slow = 0, frames = 0;
  const render = () => { apply(current); renderer.render(scene, camera); };
  function tick(now) {
    const real = (now - last) / 1000;
    const dt = Math.min(.05, real > 0 ? real : .016); last = now;
    if (real > 0 && real < .25) {
      frames++; if (real > .024) slow++;
      if (frames === 40) {
        if (slow > 16 && ratio > .8) { ratio = Math.max(.8, ratio - .25); renderer.setPixelRatio(ratio); resize(); }
        frames = slow = 0;
      }
    }
    current += (target - current) * (1 - Math.exp(-dt * 6));
    if (Math.abs(target - current) < .0004) current = target;
    render();
    raf = current !== target && visible ? requestAnimationFrame(tick) : 0;
  }
  const wake = () => { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // obsah posunieme nahor, spodok prekrýva panel s krokmi
    const panel = parseFloat(getComputedStyle(canvas).getPropertyValue('--panel')) || 0;
    camera.setViewOffset(w, h, 0, panel / 2, w, h);
    camera.updateProjectionMatrix();
    render();
  };
  new ResizeObserver(resize).observe(canvas);
  apply(.7); renderer.compile(scene, camera);
  apply(1); renderer.render(scene, camera);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(canvas);
  resize();

  return {
    set(p, instant) {
      target = clamp(p);
      if (instant) { current = target; render(); } else wake();
    },
  };
}
