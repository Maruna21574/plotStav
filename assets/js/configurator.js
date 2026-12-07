/**
 * PlotStav 3D konfigurátor (Three.js)
 * Betónový plot · 2D/3D pletivo · Betónový záhon
 * Všetky textúry sú generované procedurálne (žiadne ďalšie súbory).
 */
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

/* ============================================================
   Pomocné funkcie
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (n, d = 1) => Number(n).toLocaleString('sk-SK', { minimumFractionDigits: 0, maximumFractionDigits: d });

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ============================================================
   Definície konfigurácií
   ============================================================ */
const CONCRETE_COLORS = [
  { v: 'siva',    l: 'Sivá',     hex: '#b9bbb7', tint: '#f4f4f1', extra: false },
  { v: 'antracit', l: 'Antracit', hex: '#565d65', tint: '#7d858f', extra: true },
  { v: 'hneda',   l: 'Hnedá',    hex: '#9a7650', tint: '#d2a272', extra: true },
  { v: 'tehlova', l: 'Tehlová',  hex: '#b4573f', tint: '#e07a5c', extra: true },
];

const WIRE_COLORS = {
  zelena:   { l: 'Zelená',   hex: '#1d6b3c', metal: 0.25 },
  antracit: { l: 'Antracit', hex: '#34393f', metal: 0.3 },
  zinok:    { l: 'Zinok',    hex: '#c6cbce', metal: 0.7 },
};

const shapeField = () => ({ id: 'shape', type: 'seg', label: 'Tvar plota', options: [{ v: 'rovny', l: 'Rovný' }, { v: 'vlastny', l: 'Vlastný tvar' }] });
const flipField = () => ({ id: 'flip', type: 'toggle', label: 'Otočiť lícnu stranu', sub: 'zelená čiarka v náhľade značí lícnu stranu' });

const SCHEMAS = {
  beton: {
    title: 'Betónový plot',
    defaults: { shape: 'rovny', length: 12, path: [[-6, -3], [-6, 3], [4, 3]], closed: false, flip: false, height: 2.0, color: 'siva', sides: 'jedno' },
    fields: (s) => [
      shapeField(),
      ...(s.shape === 'vlastny'
        ? [{ id: 'path', type: 'editor', mode: 'fence', label: 'Nakreslite trasu plota' }]
        : [{ id: 'length', type: 'range', label: 'Dĺžka plota', min: 2, max: 40, step: 1, unit: ' m' }]),
      { id: 'height', type: 'seg', label: 'Výška plota', options: [
        { v: 1.0, l: '1,0 m' }, { v: 1.5, l: '1,5 m' }, { v: 2.0, l: '2,0 m' }, { v: 2.5, l: '2,5 m' } ],
        hint: 'Betónová doska má výšku 50 cm.' },
      { id: 'color', type: 'swatch', label: 'Farba', options: CONCRETE_COLORS.map(c => ({ v: c.v, l: c.l, hex: c.hex, extra: c.extra })),
        hint: 'Sivá štiepaný kameň je základ. Farebné prevedenia sú za príplatok.' },
      { id: 'sides', type: 'seg', label: 'Prevedenie', options: [
        { v: 'jedno', l: 'Jednostranné' }, { v: 'obojstranne', l: 'Obojstranné', extra: true } ],
        hint: 'Obojstranné prevedenie je za príplatok.' },
      ...(s.shape === 'vlastny' ? [flipField()] : []),
    ],
  },
  pletivo: {
    title: '2D / 3D pletivo',
    defaults: { kind: '3d', shape: 'rovny', path: [[-6, -3], [-6, 3], [4, 3]], closed: false, flip: false, length: 20, height3d: 1.53, height2d: 1.5, wire3d: 4, wire2d: 2, mesh3d: '50x200', mesh2d: '60x60',
                color: 'zelena', plinth: true, gate: false },
    fields: (s) => {
      const is3d = s.kind === '3d';
      const f = [
        { id: 'kind', type: 'seg', label: 'Druh pletiva', options: [
          { v: '3d', l: '3D panely' }, { v: '2d', l: 'Rolované pletivo' } ] },
        shapeField(),
        s.shape === 'vlastny'
          ? { id: 'path', type: 'editor', mode: 'fence', label: 'Nakreslite trasu plota' }
          : { id: 'length', type: 'range', label: 'Dĺžka plota', min: 3, max: 60, step: 1, unit: ' m' },
      ];
      if (is3d) {
        f.push({ id: 'height3d', type: 'seg', label: 'Výška panelu', options: [1.03, 1.23, 1.53, 1.73, 2.03].map(v => ({ v, l: fmt(v, 2) + ' m' })) });
        f.push({ id: 'wire3d', type: 'seg', label: 'Hrúbka drôtu', options: [{ v: 4, l: '4 mm' }, { v: 5, l: '5 mm' }] });
        f.push({ id: 'mesh3d', type: 'seg', label: 'Veľkosť oka', options: [{ v: '50x200', l: '50×200 mm' }, { v: '55x200', l: '55×200 mm' }] });
      } else {
        f.push({ id: 'height2d', type: 'seg', label: 'Výška pletiva', options: [1.0, 1.25, 1.5, 1.6, 1.8, 2.0].map(v => ({ v, l: fmt(v, 2) + ' m' })) });
        f.push({ id: 'wire2d', type: 'seg', label: 'Hrúbka drôtu', options: [{ v: 2, l: '2 mm' }, { v: 2.5, l: '2,5 mm' }] });
        f.push({ id: 'mesh2d', type: 'seg', label: 'Veľkosť oka', options: [{ v: '60x60', l: '60×60 mm' }, { v: '53x53', l: '53×53 mm' }] });
      }
      const colors = is3d ? ['zelena', 'antracit', 'zinok'] : ['zelena', 'antracit'];
      f.push({ id: 'color', type: 'swatch', label: 'Farba', options: colors.map(k => ({ v: k, l: WIRE_COLORS[k].l, hex: WIRE_COLORS[k].hex })) });
      f.push({ id: 'plinth', type: 'toggle', label: 'Podhrabová doska', sub: 'výška 30 cm, dĺžka 250 cm' });
      f.push({ id: 'gate', type: 'toggle', label: 'Vstupná bránka', sub: s.shape === 'vlastny' ? 'pešia, na začiatku trasy (prvý bod)' : 'pešia, šírka cca 1 m (cena po konzultácii)' });
      if (s.shape === 'vlastny') f.push(flipField());
      return f;
    },
  },
  zahony: {
    title: 'Betónový záhon',
    defaults: { shape: 'rect', length: 4, width: 0.8, path: [[-2, -0.4], [2, -0.4], [2, 2.4], [1.2, 2.4], [1.2, 0.4], [-2, 0.4]], closed: true, plants: true },
    fields: (s) => [
      { id: 'shape', type: 'seg', label: 'Tvar', options: [
        { v: 'rect', l: 'Obdĺžnik' }, { v: 'double', l: 'Dva záhony' }, { v: 'lshape', l: 'Tvar L' }, { v: 'fence', l: 'Pri plote' }, { v: 'custom', l: 'Vlastný tvar' } ] },
      ...(s.shape === 'custom'
        ? [{ id: 'path', type: 'editor', mode: 'bed', label: 'Nakreslite obrys záhonu' }]
        : [
          { id: 'length', type: 'range', label: 'Dĺžka záhonu', min: 1, max: 12, step: 0.5, unit: ' m' },
          { id: 'width', type: 'range', label: 'Šírka záhonu', min: 0.4, max: 1.5, step: 0.1, unit: ' m', hint: 'Zvyčajne robíme 80 cm. Výška plátov je 50 cm.' },
        ]),
      { id: 'plants', type: 'toggle', label: 'Zobraziť zeminu a rastliny', sub: 'len vizualizácia' },
    ],
  },
};

/* ============================================================
   Procedurálne textúry
   ============================================================ */
function makeStoneTextures() {
  const W = 1024, H = 256;
  const c = mkCanvas(W, H), g = c.getContext('2d');
  const b = mkCanvas(W, H), bg = b.getContext('2d');
  g.fillStyle = '#9d9d9a'; g.fillRect(0, 0, W, H);
  bg.fillStyle = '#2a2a2a'; bg.fillRect(0, 0, W, H);
  const r = mulberry32(11);
  const stone = (x, y, w, h) => {
    const gap = 3.2, j = 4.5;
    const p = [
      [x + gap + r() * j, y + gap + r() * j], [x + w * 0.5 + (r() - .5) * 8, y + gap * 0.6 + r() * 3], [x + w - gap - r() * j, y + gap + r() * j],
      [x + w - gap - r() * j, y + h - gap - r() * j], [x + w * 0.5 + (r() - .5) * 8, y + h - gap * 0.6 - r() * 3], [x + gap + r() * j, y + h - gap - r() * j],
    ];
    const l = 175 + Math.floor(r() * 62);
    const warm = Math.floor(r() * 7);
    const path = (ctx) => { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); };
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, `rgb(${Math.min(255, l + 22)},${Math.min(255, l + 22 - warm / 2)},${Math.min(255, l + 20 - warm)})`);
    grad.addColorStop(1, `rgb(${l - 26},${l - 26 - warm / 2},${l - 28 - warm})`);
    path(g); g.fillStyle = grad; g.fill();
    const bgrad = bg.createLinearGradient(0, y, 0, y + h);
    bgrad.addColorStop(0, '#f2f2f2'); bgrad.addColorStop(1, '#a8a8a8');
    path(bg); bg.fillStyle = bgrad; bg.fill();
    g.lineWidth = 1.6; g.strokeStyle = 'rgba(40,40,36,.35)'; path(g); g.stroke();
  };
  let y = 0;
  while (y < H - 4) {
    let h = 30 + r() * 30; if (H - (y + h) < 26) h = H - y;
    let x = -r() * 120;
    while (x < W) {
      const w = 80 + r() * 150;
      stone(x, y, w, h);
      if (x + w > W) stone(x - W, y, w, h);
      if (x < 0) stone(x + W, y, w, h);
      x += w;
    }
    y += h;
  }
  // zrnitosť
  for (let i = 0; i < 9000; i++) {
    const x = r() * W, yy = r() * H, a = r() * 0.18;
    g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; g.fillRect(x, yy, 1.6, 1.6);
  }
  const map = new THREE.CanvasTexture(c);
  const bump = new THREE.CanvasTexture(b);
  [map, bump].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; });
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump };
}

function makeSmoothConcrete() {
  const c = mkCanvas(256, 256), g = c.getContext('2d');
  g.fillStyle = '#c9c9c6'; g.fillRect(0, 0, 256, 256);
  const r = mulberry32(5);
  for (let i = 0; i < 5200; i++) {
    const a = r() * 0.22;
    g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(60,60,55,${a})`;
    const s = 1 + r() * 2.4; g.fillRect(r() * 256, r() * 256, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function makeGrass() {
  const S = 512;
  const c = mkCanvas(S, S), g = c.getContext('2d');
  g.fillStyle = '#86b062'; g.fillRect(0, 0, S, S);
  const r = mulberry32(21);
  for (let i = 0; i < 2200; i++) {
    const x = r() * S, y = r() * S, w = 16 + r() * 60;
    g.fillStyle = `rgba(${70 + r() * 40},${120 + r() * 50},${50 + r() * 30},${0.07 + r() * 0.1})`;
    g.beginPath(); g.ellipse(x, y, w, w * (0.4 + r() * 0.6), r() * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 16000; i++) {
    const x = r() * S, y = r() * S;
    g.strokeStyle = `rgba(${40 + r() * 70},${100 + r() * 80},${30 + r() * 40},${0.25 + r() * 0.3})`;
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 4, y - 3 - r() * 5); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.repeat.set(60, 60);
  return t;
}

function makeSoil() {
  const c = mkCanvas(256, 256), g = c.getContext('2d');
  g.fillStyle = '#4a3322'; g.fillRect(0, 0, 256, 256);
  const r = mulberry32(31);
  for (let i = 0; i < 6000; i++) {
    const a = 0.1 + r() * 0.35, s = 1 + r() * 3.5;
    g.fillStyle = r() > 0.5 ? `rgba(95,68,44,${a})` : `rgba(24,15,9,${a})`; g.fillRect(r() * 256, r() * 256, s, s);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function makeSky() {
  const c = mkCanvas(4, 512), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, '#9fc9ea'); gr.addColorStop(0.55, '#d6e8f2'); gr.addColorStop(0.78, '#eef3ee'); gr.addColorStop(1, '#dfe9d8');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** Textúra drôteného pletiva. kind: 3d | 2d. Čiary sú mierne zvýraznené kvôli čitateľnosti. */
const wireCache = new Map();
function makeWireTexture(kind, wire, mesh) {
  const key = `${kind}|${wire}|${mesh}`;
  if (wireCache.has(key)) return wireCache.get(key);
  let c, g;
  const boost = 1.7;
  if (kind === '3d') {
    const cellW = mesh === '55x200' ? 55 : 50; // šírka bunky (mm)
    const W = 64, H = 256;
    c = mkCanvas(W, H); g = c.getContext('2d');
    const vw = Math.max(3, (wire / cellW) * W * boost);
    const hw = Math.max(3, (wire / 200) * H * boost);
    // zvislý drôt
    const gv = g.createLinearGradient(W / 2 - vw / 2, 0, W / 2 + vw / 2, 0);
    gv.addColorStop(0, 'rgba(255,255,255,.55)'); gv.addColorStop(.5, 'rgba(255,255,255,1)'); gv.addColorStop(1, 'rgba(255,255,255,.55)');
    g.fillStyle = gv; g.fillRect(W / 2 - vw / 2, 0, vw, H);
    // vodorovné (dvojitý) drôt
    g.fillStyle = 'rgba(255,255,255,1)';
    g.fillRect(0, H / 2 - hw, W, hw * 0.9);
    g.fillRect(0, H / 2 + hw * 0.15, W, hw * 0.9);
    g.fillStyle = 'rgba(255,255,255,.25)';
    g.fillRect(0, H / 2 - hw - 1, W, 1.5);
  } else {
    const cell = mesh === '53x53' ? 53 : 60;
    const S = 128;
    c = mkCanvas(S, S); g = c.getContext('2d');
    const lw = Math.max(3.2, (wire / cell) * S * boost);
    g.strokeStyle = '#fff'; g.lineWidth = lw; g.lineCap = 'butt';
    // X vzor sa po dlaždiciach opakuje do kosoštvorcovej siete
    const seg = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    seg(-S / 2, -S / 2, S * 1.5, S * 1.5); seg(S * 1.5, -S / 2, -S / 2, S * 1.5);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  wireCache.set(key, t);
  return t;
}

/* ============================================================
   Scéna
   ============================================================ */
class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();
    this.skies = {};
    this.sunDir = new THREE.Vector3(0.9, 1.5, 1.1);
    this.scene.fog = new THREE.Fog('#e4ece3', 60, 190);

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.02;
    this.controls.minDistance = 1.5; this.controls.maxDistance = 90;
    this.controls.enablePan = true; this.controls.screenSpacePanning = false;
    this.controls.autoRotateSpeed = 1.2;

    // Svetlá
    this.hemi = new THREE.HemisphereLight('#e6f0ff', '#8d9482', 1.5);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#fff3dc', 2.2);
    this.sun.castShadow = true;
    const ss = Math.min(window.innerWidth, window.innerHeight) < 700 ? 1024 : 2048;
    this.sun.shadow.mapSize.set(ss, ss);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02;
    this.scene.add(this.sun, this.sun.target);

    // Zem
    this.grassTex = makeGrass();
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ map: this.grassTex, color: '#cdd9b8', roughness: 1, metalness: 0 }));
    this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    // Zdieľané materiály/textúry
    const st = makeStoneTextures();
    this.stone = st;
    this.smooth = makeSmoothConcrete();
    this.soilTex = makeSoil();

    this.content = new THREE.Group();
    this.scene.add(this.content);
    this.person = this.buildPerson();
    this.scene.add(this.person);
    this.dims = new THREE.Group();
    this.scene.add(this.dims);
    this.env = new THREE.Group();
    this.scene.add(this.env);

    this.setMood('day');
    this.dirty = true;
    this.visible = true;
    this.homePos = new THREE.Vector3(8, 4, 10);
    this.homeTarget = new THREE.Vector3(0, 1, 0);
    this.controls.addEventListener('change', () => { this.dirty = true; });

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas.parentElement);
    this.io = new IntersectionObserver((e) => { this.visible = e[0].isIntersecting; if (this.visible) this.dirty = true; }, { threshold: 0.01 });
    this.io.observe(canvas);
    this.resize();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  setMood(m) {
    const P = MOODS[m] || MOODS.day;
    this.mood = m; this.night = P.night;
    if (!this.skies[m]) this.skies[m] = makeSkyDome(m);
    this.scene.background = this.skies[m];
    this.scene.fog.color.set(P.fog);
    this.hemi.color.set(P.hemiSky); this.hemi.groundColor.set(P.hemiGround); this.hemi.intensity = P.hemi;
    this.sun.color.set(P.sun); this.sun.intensity = P.sunI;
    this.sunDir.set(...P.dir);
    this.renderer.toneMappingExposure = P.exp;
    this.ground.material.color.set(P.grass);
    if (this.lastFrame) this.frame(this.lastFrame, false);
    this.dirty = true;
  }

  resize() {
    const p = this.canvas.parentElement;
    const w = p.clientWidth, h = p.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  loop() {
    requestAnimationFrame(this.loop);
    if (!this.visible || document.hidden) return;
    const moved = this.controls.update();
    if (this.dirty || moved || this.controls.autoRotate) {
      this.renderer.render(this.scene, this.camera);
      this.dirty = false;
    }
  }

  frame(bounds, instant = true) {
    // bounds: Box3 obsahu
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const span = Math.max(size.x, size.z * 1.4, size.y * 2.2, 4);
    const dist = span * 1.0 + 4.5;
    this.homeTarget.set(center.x, Math.min(size.y * 0.5, 1.4), center.z);
    this.homePos.set(center.x + dist * 0.3, Math.max(size.y * 0.9, 1.7) + dist * 0.2, center.z + dist * 0.92);
    this.controls.maxDistance = Math.max(60, dist * 3);
    this.controls.minDistance = 1.2;
    if (instant) this.resetView();
    // slnko a tieň
    const R = Math.max(size.x, size.z) * 0.6 + 11;
    const cam = this.sun.shadow.camera;
    cam.left = -R; cam.right = R; cam.top = R; cam.bottom = -R; cam.near = 1; cam.far = R * 6;
    cam.updateProjectionMatrix();
    this.lastFrame = bounds;
    this.sun.position.set(center.x + R * this.sunDir.x, R * this.sunDir.y, center.z + R * this.sunDir.z);
    this.sun.target.position.set(center.x, 0, center.z);
    this.sun.target.updateMatrixWorld();
    this.scene.fog.near = dist * 1.6 + 30; this.scene.fog.far = dist * 5 + 130;
    this.dirty = true;
  }

  resetView() {
    this.camera.position.copy(this.homePos);
    this.controls.target.copy(this.homeTarget);
    this.controls.update();
    this.dirty = true;
  }

  topView() {
    const t = this.homeTarget.clone();
    const d = this.homePos.distanceTo(this.homeTarget);
    this.camera.position.set(t.x, d * 1.0 + 3, t.z + 0.01);
    this.controls.target.copy(t);
    this.controls.update();
    this.dirty = true;
  }

  clearGroup(g) {
    [...g.children].forEach(ch => {
      g.remove(ch);
      ch.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (!m.userData.shared) m.dispose(); });
        }
        if (o.userData.labelTex) o.userData.labelTex.dispose();
        if (o.customDepthMaterial) o.customDepthMaterial.dispose();
      });
    });
  }

  buildPerson() {
    const g = new THREE.Group();
    const cloth = new THREE.MeshStandardMaterial({ color: '#2f3d4a', roughness: .85 });
    const shirt = new THREE.MeshStandardMaterial({ color: '#66bf9b', roughness: .8 });
    const skin = new THREE.MeshStandardMaterial({ color: '#d8b79d', roughness: .8 });
    [cloth, shirt, skin].forEach(m => m.userData.shared = true);
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(.068, .058, .86, 14), cloth); legL.position.set(-.085, .43, 0);
    const legR = legL.clone(); legR.position.x = .085;
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.175, .46, 6, 16), shirt); torso.position.y = 1.14; torso.scale.set(1, 1, .62);
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .5, 4, 10), shirt); armL.position.set(-.23, 1.14, 0);
    const armR = armL.clone(); armR.position.x = .23;
    const head = new THREE.Mesh(new THREE.SphereGeometry(.105, 20, 16), skin); head.position.y = 1.65;
    [legL, legR, torso, armL, armR, head].forEach(m => { m.castShadow = true; g.add(m); });
    g.userData.height = 1.75;
    return g;
  }

  /** Sprite s popiskom pre kótu. */
  label(text, scale = 1) {
    const c = mkCanvas(320, 112), g = c.getContext('2d');
    g.fillStyle = 'rgba(11,20,17,.9)';
    const r = 30, w = 320, h = 112;
    g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill();
    g.strokeStyle = 'rgba(102,191,155,.9)'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#fff'; g.font = '700 54px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 3);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false }));
    spr.scale.set(0.115 * scale, 0.04 * scale, 1);
    spr.renderOrder = 10; spr.userData.labelTex = tex;
    return spr;
  }

  line(a, b, color = '#66bf9b') {
    const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, depthTest: false, transparent: true, opacity: .95 }));
    l.renderOrder = 9; return l;
  }

  setDims(items, k = 1) {
    this.clearGroup(this.dims);
    items.forEach(it => {
      if (it.labelOnly) {
        const sp = this.label(it.text, it.scale || 1);
        sp.position.copy(it.a); this.dims.add(sp); return;
      }
      this.dims.add(this.line(it.a, it.b));
      // koncové zarážky
      const d = new THREE.Vector3().subVectors(it.b, it.a).normalize();
      const n = it.tick || new THREE.Vector3(0, 0.12, 0);
      [it.a, it.b].forEach(p => this.dims.add(this.line(p.clone().addScaledVector(n, -1), p.clone().add(n))));
      const spr = this.label(it.text, (it.scale || 1));
      spr.position.copy(it.a.clone().add(it.b).multiplyScalar(0.5)).add(it.offset || new THREE.Vector3(0, 0.35, 0));
      this.dims.add(spr);
    });
    this.dirty = true;
  }
}

/* ============================================================
   Stavba modelov
   ============================================================ */
function box(w, h, d, mat) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); }

function stdMat(opts) { const m = new THREE.MeshStandardMaterial(opts); return m; }

/** BoxGeometry s posunutými UV na prednej/zadnej strane (odstráni viditeľné opakovanie vzoru). */
function boardGeometry(w, h, d, shiftU, flipU) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  // vrcholy sú zoradené po stranách: +x, -x, +y, -y, +z, -z (po 4 vrcholy)
  for (const face of [4, 5]) {
    for (let i = 0; i < 4; i++) {
      const idx = face * 4 + i;
      let u = uv.getX(idx);
      if (flipU && face === 4) u = 1 - u;
      uv.setX(idx, u * (w / 1.9) + shiftU);
    }
  }
  uv.needsUpdate = true;
  return g;
}

/* ---------- Trasa plota (rovná alebo vlastný tvar) ---------- */
const PATH_LIMIT = 150;

function pathLength(pts, closed) {
  let t = 0;
  for (let i = 0; i < (closed ? pts.length : pts.length - 1); i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    t += Math.hypot(q[0] - p[0], q[1] - p[1]);
  }
  return t;
}

/** Trasa v metroch [x, z]. Rovný plot = úsečka dĺžky L vycentrovaná v počiatku. */
function getPath(s) {
  if (s.shape === 'vlastny') {
    const pts = (s.path || []).map(p => [p[0], p[1]]);
    const closed = !!s.closed && pts.length >= 3;
    if (s.flip) pts.reverse();
    return { pts, closed, custom: true };
  }
  return { pts: [[-s.length / 2, 0], [s.length / 2, 0]], closed: false, custom: false };
}

function pathSegments(pts, closed) {
  const out = [], n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    const dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    out.push({ p, q, len, ux: dx / len, uz: dz / len, ang: Math.atan2(-dz, dx) });
  }
  return out;
}

/** Lokálne súradnice úseku (x pozdĺž, z kolmo na lícnu stranu) → svet [x, z]. */
function segWorld(sg, x, z) { return [sg.p[0] + x * sg.ux - z * sg.uz, sg.p[1] + x * sg.uz + z * sg.ux]; }

function segGroup(sg) {
  const g = new THREE.Group();
  g.position.set(sg.p[0], 0, sg.p[1]);
  g.rotation.y = sg.ang;
  return g;
}

function postRegistry() {
  const seen = new Set();
  return {
    add(x, z) { const k = Math.round(x * 50) + ',' + Math.round(z * 50); if (seen.has(k)) return false; seen.add(k); return true; },
    get size() { return seen.size; },
  };
}

function emptyGroup(rows) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), new THREE.MeshBasicMaterial());
  m.visible = false; g.add(m);
  g.userData.metrics = { length: 0, totalHeight: 1, rows, material: [], dims: [] };
  return g;
}

function fenceDims(path, segs, total, topY, hText) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  if (!path.custom) {
    const L = total;
    return [
      { a: V(-L / 2, 0.02, 0.95), b: V(L / 2, 0.02, 0.95), text: `${fmt(L)} m`, tick: V(0, 0, .18), offset: V(0, 0.25, 0) },
      { a: V(-L / 2 - 0.45, 0.02, 0.25), b: V(-L / 2 - 0.45, topY, 0.25), text: hText, tick: V(.14, 0, 0), offset: V(-0.2, 0, 0), scale: .8 },
    ];
  }
  const dims = segs.map(sg => { const [x, z] = segWorld(sg, sg.len / 2, 0.75); return { labelOnly: true, a: V(x, 0.45, z), text: `${fmt(sg.len)} m`, scale: .6 }; });
  if (segs.length) {
    const [x0, z0] = segWorld(segs[0], -0.45, 0.25);
    dims.push({ a: V(x0, 0.02, z0), b: V(x0, topY, z0), text: hText, tick: V(.14, 0, 0), offset: V(-0.2, 0, 0), scale: .8 });
  }
  return dims;
}

function buildBeton(stage, s) {
  const grp = new THREE.Group();
  const path = getPath(s);
  const segs = pathSegments(path.pts, path.closed);
  if (!segs.length) return emptyGroup([['Tvar', 'Nakreslite trasu plota v náhľade']]);
  const n = Math.round(s.height / 0.5);
  const H = n * 0.5;
  const colorHex = (CONCRETE_COLORS.find(c => c.v === s.color) || CONCRETE_COLORS[0]).tint;
  const tint = new THREE.Color(colorHex);

  const stoneMat = stdMat({ map: stage.stone.map, bumpMap: stage.stone.bump, bumpScale: 2.2, color: tint, roughness: .92 });
  const smoothMat = stdMat({ map: stage.smooth, color: tint, roughness: .95 });
  const sideMat = stdMat({ map: stage.smooth, color: tint.clone().multiplyScalar(.9), roughness: .95 });
  const backMat = s.sides === 'obojstranne' ? stoneMat : smoothMat;
  const mats = [sideMat, sideMat, sideMat, sideMat, stoneMat, backMat];

  const geoCache = {};
  const getGeos = (bayW) => geoCache[bayW.toFixed(3)] || (geoCache[bayW.toFixed(3)] =
    [0, 0.25, 0.5, 0.75].map((u, i) => boardGeometry(bayW - 0.08, 0.5, 0.045, u, i % 2 === 1)));
  const rnd = mulberry32(3);

  const postH = H + 0.04;
  const postGeo = new THREE.BoxGeometry(0.13, postH, 0.13);
  const capGeo = new THREE.BoxGeometry(0.17, 0.035, 0.17);
  const pyrGeo = new THREE.CylinderGeometry(0.0, 0.118, 0.06, 4);
  const footGeo = new THREE.BoxGeometry(0.24, 0.06, 0.24), footMat = stdMat({ color: '#8e8f8b', roughness: 1 });
  const grooveGeo = new THREE.BoxGeometry(0.014, postH - 0.12, 0.05), grooveMat = stdMat({ color: '#4f514f', roughness: 1 });
  const postMat = stdMat({ map: stage.smooth, color: tint.clone().multiplyScalar(1.02), roughness: .9 });
  const posts = postRegistry();
  let total = 0, bayTotal = 0;

  segs.forEach(sg => {
    total += sg.len;
    const bays = Math.max(1, Math.ceil(sg.len / 2));
    const bayW = sg.len / bays;
    bayTotal += bays;
    const geos = getGeos(bayW);
    const g = segGroup(sg);
    for (let i = 0; i < bays; i++) {
      for (let row = 0; row < n; row++) {
        const m = new THREE.Mesh(geos[Math.floor(rnd() * 4)], mats);
        rnd();
        m.position.set((i + 0.5) * bayW, 0.25 + row * 0.5, 0);
        m.castShadow = true; m.receiveShadow = true;
        g.add(m);
      }
    }
    grp.add(g);
    for (let i = 0; i <= bays; i++) {
      const [wx, wz] = segWorld(sg, i * bayW, 0);
      if (!posts.add(wx, wz)) continue;
      const p = new THREE.Mesh(postGeo, postMat); p.position.set(wx, postH / 2, wz); p.rotation.y = sg.ang; p.castShadow = p.receiveShadow = true;
      const cap = new THREE.Mesh(capGeo, postMat); cap.position.set(wx, postH + 0.0175, wz); cap.rotation.y = sg.ang; cap.castShadow = true;
      const pyr = new THREE.Mesh(pyrGeo, postMat); pyr.position.set(wx, postH + 0.035 + 0.03, wz); pyr.rotation.y = sg.ang + Math.PI / 4; pyr.castShadow = true;
      grp.add(p, cap, pyr);
      const foot = new THREE.Mesh(footGeo, footMat); foot.position.set(wx, 0.03, wz); foot.rotation.y = sg.ang; foot.receiveShadow = true; grp.add(foot);
      [-1, 1].forEach(sx => { const gv = new THREE.Mesh(grooveGeo, grooveMat); gv.position.set(wx + sx * 0.0655 * sg.ux, postH / 2, wz + sx * 0.0655 * sg.uz); gv.rotation.y = sg.ang; grp.add(gv); });
    }
  });

  baseTufts(grp, segs, 11);
  const rows = [];
  if (path.custom) rows.push(['Tvar', `Vlastný tvar (${segs.length} ${segs.length === 1 ? 'úsek' : segs.length < 5 ? 'úseky' : 'úsekov'}${path.closed ? ', uzavretý' : ''})`]);
  rows.push(['Dĺžka', `${fmt(total)} m`], ['Výška', `${fmt(H)} m`],
    ['Prevedenie', s.sides === 'obojstranne' ? 'Obojstranné' : 'Jednostranné'],
    ['Farba', (CONCRETE_COLORS.find(c => c.v === s.color) || {}).l + (s.color !== 'siva' ? ' (príplatok)' : '')]);
  grp.userData.metrics = {
    length: total, totalHeight: postH + 0.035, rows,
    material: [
      ['Betónové dosky 200×50×4,5 cm', `${bayTotal * n} ks`],
      ['Betónové stĺpiky 270×13×12 cm', `${posts.size} ks`],
    ],
    dims: fenceDims(path, segs, total, H, `${fmt(H, 1)} m`),
  };
  return grp;
}

function wireMaterials(colorKey, kind, wire, mesh) {
  const col = WIRE_COLORS[colorKey] || WIRE_COLORS.zelena;
  const tex = makeWireTexture(kind, wire, mesh);
  const mat = new THREE.MeshStandardMaterial({
    map: tex, color: col.hex, roughness: 0.45, metalness: col.metal, side: THREE.DoubleSide,
    transparent: false, alphaTest: 0.04, alphaToCoverage: true,
  });
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.45 });
  const solid = new THREE.MeshStandardMaterial({ color: col.hex, roughness: 0.4, metalness: col.metal });
  return { mat, depth, solid, col };
}

/** Rovina s pletivom (UV podľa skutočných rozmerov). */
function meshPlane(w, h, kind, mesh, wm) {
  const geo = new THREE.PlaneGeometry(w, h);
  const uv = geo.attributes.uv;
  let cw, ch;
  if (kind === '3d') { cw = (mesh === '55x200' ? 55 : 50) / 1000; ch = 0.2; }
  else { cw = (mesh === '53x53' ? 53 : 60) / 1000; ch = cw; }
  for (let i = 0; i < uv.count; i++) { uv.setXY(i, uv.getX(i) * (w / cw), uv.getY(i) * (h / ch)); }
  uv.needsUpdate = true;
  const m = new THREE.Mesh(geo, wm.mat);
  m.customDepthMaterial = wm.depth;
  m.castShadow = true;
  return m;
}

function buildPletivo(stage, s) {
  const grp = new THREE.Group();
  const path = getPath(s);
  const segs = pathSegments(path.pts, path.closed);
  if (!segs.length) return emptyGroup([['Tvar', 'Nakreslite trasu plota v náhľade']]);
  const kind = s.kind;
  const h = kind === '3d' ? s.height3d : s.height2d;
  const wire = kind === '3d' ? s.wire3d : s.wire2d;
  const meshSize = kind === '3d' ? s.mesh3d : s.mesh2d;
  const wm = wireMaterials(s.color, kind, wire, meshSize);
  const plinth = !!s.plinth;
  const H0 = plinth ? 0.30 : 0.06;
  const topY = H0 + h;
  const postH = topY + 0.05;
  const gateW = (s.gate && segs[0].len >= 1.6) ? 1.15 : 0;
  const segMax = kind === '3d' ? 2.5 : 3.0;

  const postGeo = new THREE.CylinderGeometry(0.024, 0.024, postH, 14);
  const capGeo = new THREE.CylinderGeometry(0.027, 0.027, 0.022, 14);
  const capMat = stdMat({ color: '#1b1f22', roughness: .6 });
  const frameR = kind === '3d' ? Math.max(0.0035, wire / 2000) : 0.0025;
  const frameGeo = (len) => new THREE.CylinderGeometry(frameR, frameR, len, 8);
  const plinthMat = stdMat({ map: stage.smooth, color: '#bfc1be', roughness: .95 });
  const collarGeo = new THREE.CylinderGeometry(0.065, 0.09, 0.1, 12), collarMat = stdMat({ color: '#a4a5a1', roughness: 1 });
  const posts = postRegistry();
  const clipList = [];
  let total = 0, runTotal = 0, panels = 0;

  segs.forEach((sg, si) => {
    total += sg.len;
    const off = si === 0 ? gateW : 0;
    const run = sg.len - off;
    runTotal += run;
    const sn = Math.max(1, Math.ceil(run / segMax));
    const segW = run / sn;
    panels += sn;
    const g = segGroup(sg);

    // stĺpiky (svetové súradnice, spoločné v rohoch)
    const xs = [];
    if (off) xs.push(0);
    for (let i = 0; i <= sn; i++) xs.push(off + i * segW);
    xs.forEach(x => {
      const [kx, kz] = segWorld(sg, x, 0);
      if (!posts.add(kx, kz)) return;
      const [wx, wz] = segWorld(sg, x, -0.04);
      const p = new THREE.Mesh(postGeo, wm.solid); p.position.set(wx, postH / 2, wz); p.castShadow = true; grp.add(p);
      const col = new THREE.Mesh(collarGeo, collarMat); col.position.set(wx, 0.05, wz); col.receiveShadow = true; grp.add(col);
      const c = new THREE.Mesh(capGeo, capMat); c.position.set(wx, postH + 0.011, wz); grp.add(c);
      const [cx2, cz2] = segWorld(sg, x, -0.012);
      clipList.push([cx2, cz2, sg.ang]);
    });

    // panely / pletivo
    for (let i = 0; i < sn; i++) {
      const cx = off + (i + 0.5) * segW;
      const w = segW - 0.06;
      const pl = meshPlane(w, h, kind, meshSize, wm);
      pl.position.set(cx, H0 + h / 2, 0);
      g.add(pl);
      const tops = kind === '3d' ? [H0 + 0.004, topY - 0.004] : [H0 + 0.02, H0 + h * 0.5, topY - 0.02];
      tops.forEach(yy => {
        const r = new THREE.Mesh(frameGeo(w), wm.solid); r.rotation.z = Math.PI / 2; r.position.set(cx, yy, 0.002); r.castShadow = false; g.add(r);
      });
      if (plinth) {
        const pb = new THREE.Mesh(new THREE.BoxGeometry(segW - 0.03, 0.3, 0.04), plinthMat);
        pb.position.set(cx, 0.15, -0.01); pb.castShadow = pb.receiveShadow = true; g.add(pb);
      }
    }

    // vzpery na koncových a rohových stĺpikoch
    const strut = (xe, dir) => {
      const sl = 0.95, yTop = Math.min(topY - 0.15, 1.2), yBot = 0.08;
      const len = Math.hypot(sl, yTop - yBot), m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, len, 8), wm.solid);
      m.position.set(xe - dir * sl / 2, (yTop + yBot) / 2, -0.04);
      m.rotation.z = Math.atan2(dir * sl, yTop - yBot) * -1; m.castShadow = true; g.add(m);
    };
    strut(sg.len, 1);
    if (si === 0 && !path.closed) strut(off ? 0 : 0, -1);

    // bránka na začiatku trasy
    if (si === 0 && gateW) {
      const gx0 = 0.04, gx1 = gateW - 0.04, gw = gx1 - gx0, gcx = (gx0 + gx1) / 2;
      const gb = 0.1, gt = topY - 0.02;
      const bar = 0.04;
      const gh = gt - gb;
      const gg = new THREE.Group();
      const mk = (w, hh, x, y) => { const b = box(w, hh, 0.04, wm.solid); b.position.set(x, y, 0.02); b.castShadow = true; return b; };
      gg.add(mk(bar, gh, gx0 + bar / 2, gb + gh / 2), mk(bar, gh, gx1 - bar / 2, gb + gh / 2), mk(gw, bar, gcx, gb + bar / 2), mk(gw, bar, gcx, gt - bar / 2));
      const inner = meshPlane(gw - bar * 2, gh - bar * 2, kind, meshSize, wm);
      inner.position.set(gcx, gb + gh / 2, 0.02);
      gg.add(inner);
      const handle = box(0.03, 0.14, 0.05, capMat); handle.position.set(gx1 - 0.08, H0 + h * 0.5, 0.045); gg.add(handle);
      g.add(gg);
    }
    grp.add(g);
  });

  baseTufts(grp, segs, 23, 0.25);
  // úchytky (instancované)
  const clipGeo = new THREE.BoxGeometry(0.05, 0.028, 0.026);
  const clipsPerPost = Math.max(2, Math.round(h / 0.5) + 1);
  const clips = new THREE.InstancedMesh(clipGeo, capMat, clipList.length * clipsPerPost);
  const tmp = new THREE.Object3D();
  let ci = 0;
  clipList.forEach(([x, z, ang]) => {
    for (let k = 0; k < clipsPerPost; k++) {
      const y = H0 + 0.06 + (h - 0.12) * (k / (clipsPerPost - 1));
      tmp.position.set(x, y, z); tmp.rotation.y = ang; tmp.updateMatrix(); clips.setMatrixAt(ci++, tmp.matrix);
    }
  });
  clips.castShadow = false; grp.add(clips);

  const totalH = topY + 0.05;
  const kindLabel = kind === '3d' ? '3D panely' : 'Rolované pletivo';
  const rows = [['Druh', kindLabel]];
  if (path.custom) rows.push(['Tvar', `Vlastný tvar (${segs.length} ${segs.length === 1 ? 'úsek' : segs.length < 5 ? 'úseky' : 'úsekov'}${path.closed ? ', uzavretý' : ''})`]);
  rows.push(
    ['Dĺžka', `${fmt(total)} m`],
    ['Výška pletiva', `${fmt(h, 2)} m`],
    ['Celková výška', `${fmt(totalH, 2)} m`],
    ['Hrúbka drôtu', `${fmt(wire)} mm`],
    ['Veľkosť oka', meshSize.replace('x', '×') + ' mm'],
    ['Farba', wm.col.l],
    ['Podhrabová doska', plinth ? 'áno (30 cm)' : 'nie'],
    ['Vstupná bránka', gateW ? 'áno' : (s.gate ? 'nie (prvý úsek je príliš krátky)' : 'nie')],
  );
  const material = kind === '3d'
    ? [['3D panely', `${panels} ks`], ['Stĺpiky (orient.)', `${posts.size} ks`]]
    : [['Rolované pletivo', `${fmt(runTotal)} m`], ['Stĺpiky (orient.)', `${posts.size} ks`]];
  if (plinth) material.push(['Podhrabové dosky 250×30', `${panels} ks`]);
  if (gateW) material.push(['Pešia bránka', '1 ks']);
  grp.userData.metrics = {
    length: total, totalHeight: totalH, rows, material,
    dims: fenceDims(path, segs, total, topY, `${fmt(topY, 2)} m`),
  };
  return grp;
}


/* ============================================================
   Detaily: zelenina, tráva pri plote, rekvizity
   ============================================================ */
/** Spojí geometrie do jednej (s farbami vrcholov) – pre instancované rastliny. */
function mergeColored(parts) {
  const pos = [], nor = [], col = [];
  const c = new THREE.Color(), o = new THREE.Object3D();
  parts.forEach(({ geo, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], order = 'XYZ' }) => {
    o.position.set(...p); o.rotation.set(...r); o.rotation.order = order; o.scale.set(...s); o.updateMatrix();
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.applyMatrix4(o.matrix);
    c.set(color);
    const pa = g.attributes.position, na = g.attributes.normal;
    for (let i = 0; i < pa.count; i++) {
      pos.push(pa.getX(i), pa.getY(i), pa.getZ(i)); nor.push(na.getX(i), na.getY(i), na.getZ(i)); col.push(c.r, c.g, c.b);
    }
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}

const _sph = (r, w = 8, h = 6) => new THREE.SphereGeometry(r, w, h);
const _cone = (r, h, seg = 5) => { const g = new THREE.ConeGeometry(r, h, seg); g.translate(0, h / 2, 0); return g; };

function vegGeometries() {
  const R = mulberry32(77), V = {};
  const lettuce = (outer, inner, heart) => {
    const parts = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; parts.push({ geo: _sph(0.06), color: outer, p: [Math.cos(a) * 0.055, 0.05, -Math.sin(a) * 0.055], r: [0, a, 0.55], s: [1.5, 0.32, 1], order: 'YZX' }); }
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; parts.push({ geo: _sph(0.05), color: inner, p: [Math.cos(a) * 0.03, 0.085, -Math.sin(a) * 0.03], r: [0, a, 0.9], s: [1.3, 0.34, 1], order: 'YZX' }); }
    parts.push({ geo: _sph(0.045), color: heart, p: [0, 0.075, 0], s: [1, 0.9, 1] });
    return mergeColored(parts);
  };
  V.lettuceG = lettuce('#5da23f', '#8cc760', '#c9e08f');
  V.lettuceR = lettuce('#8a3550', '#b4536f', '#d98a9a');
  {
    const parts = [{ geo: new THREE.CylinderGeometry(0.008, 0.008, 0.9, 5), color: '#a8825a', p: [0.0, 0.45, 0.0] }];
    for (let l = 0; l < 4; l++) for (let k = 0; k < 3; k++) {
      const a = R() * 6.28, rr = 0.045 + R() * 0.04;
      parts.push({ geo: _sph(0.075 - l * 0.007), color: ['#2f7a36', '#3f8f3d', '#276b30'][k], p: [Math.cos(a) * rr, 0.16 + l * 0.17 + R() * 0.04, Math.sin(a) * rr], s: [1.15, 0.8, 1.15] });
    }
    for (let i = 0; i < 9; i++) { const a = R() * 6.28, rr = 0.08 + R() * 0.05, y = 0.15 + R() * 0.5; parts.push({ geo: _sph(0.03 + R() * 0.008), color: R() > 0.2 ? '#d8342c' : '#e8b630', p: [Math.cos(a) * rr, y, Math.sin(a) * rr] }); }
    V.tomato = mergeColored(parts);
  }
  {
    const parts = [{ geo: new THREE.CylinderGeometry(0.022, 0.026, 0.03, 8), color: '#e8872a', p: [0, 0.015, 0] }];
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + R(); parts.push({ geo: _cone(0.007, 0.26, 4), color: ['#5fae3f', '#4c9a35', '#79bf4f'][i % 3], p: [Math.cos(a) * 0.012, 0.02, Math.sin(a) * 0.012], r: [Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55] }); }
    V.carrot = mergeColored(parts);
  }
  {
    const parts = [];
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28; parts.push({ geo: _sph(0.09), color: i % 2 ? '#3a8a3a' : '#2f7a36', p: [Math.cos(a) * 0.05, 0.14 + (i % 2) * 0.05, Math.sin(a) * 0.05], s: [1, 0.85, 1] }); }
    for (let i = 0; i < 6; i++) { const a = R() * 6.28, rr = 0.07 + R() * 0.04; parts.push({ geo: _sph(0.028), color: ['#d8342c', '#f0b928', '#4f9a3c'][i % 3], p: [Math.cos(a) * rr, 0.09 + R() * 0.12, Math.sin(a) * rr], s: [1, 1.7, 1] }); }
    V.pepper = mergeColored(parts);
  }
  {
    const parts = [];
    for (let i = 0; i < 11; i++) { const a = R() * 6.28, rr = R() * 0.06; parts.push({ geo: _sph(0.04 + R() * 0.015), color: ['#4a9a45', '#6bbf55', '#3d8a3f'][i % 3], p: [Math.cos(a) * rr, 0.04 + R() * 0.08, Math.sin(a) * rr], s: [1, 0.85, 1] }); }
    V.herb = mergeColored(parts);
  }
  return V;
}

/** Rozmiestni zeleninu po radoch (rady idú pozdĺž osi x). plants: [x, z, náhoda] */
function addVegetables(grp, plants) {
  if (!plants.length) return;
  const V = vegGeometries();
  const order = ['lettuceG', 'carrot', 'tomato', 'pepper', 'lettuceR', 'herb', 'carrot'];
  const lists = {}; order.forEach(k => { lists[k] = []; });
  plants.forEach(([x, z, r]) => {
    const row = Math.round(z / 0.27) + Math.floor((x + 100) / 1.1), sp = order[((row % order.length) + order.length) % order.length];
    if (sp === 'tomato' && Math.round(x / 0.27) % 2 !== 0) return;
    lists[sp].push([x, z, r]);
  });
  const mat = stdMat({ vertexColors: true, roughness: .85 });
  const tmp = new THREE.Object3D();
  Object.entries(lists).forEach(([k, arr]) => {
    if (!arr.length) return;
    const im = new THREE.InstancedMesh(V[k], mat, arr.length);
    arr.forEach(([x, z, r], i) => {
      const sc = 0.85 + r * 0.4;
      tmp.position.set(x, 0.44, z); tmp.scale.set(sc, sc * (0.9 + r * 0.25), sc); tmp.rotation.set(0, r * 40, 0); tmp.updateMatrix();
      im.setMatrixAt(i, tmp.matrix);
    });
    im.castShadow = true; grp.add(im);
  });
  // kamienky a mulč na pôde
  const rnd = mulberry32(5), pb = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.03, 0), stdMat({ color: '#9b9a94', roughness: .95, flatShading: true }), Math.min(40, plants.length));
  for (let i = 0; i < pb.count; i++) {
    const p = plants[Math.floor(rnd() * plants.length)];
    tmp.position.set(p[0] + (rnd() - .5) * 0.12, 0.445, p[1] + (rnd() - .5) * 0.12); tmp.scale.set(1 + rnd(), 0.6, 1 + rnd()); tmp.rotation.set(0, rnd() * 6, 0); tmp.updateMatrix(); pb.setMatrixAt(i, tmp.matrix);
  }
  grp.add(pb);
}

function buildWateringCan() {
  const g = new THREE.Group(), zinc = stdMat({ color: '#aeb6bb', metalness: .8, roughness: .35 });
  const put = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.3, 16), zinc), 0, 0.15, 0);
  const sp = put(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.42, 8), zinc), 0.27, 0.27, 0); sp.rotation.z = -0.95;
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.05, 12), zinc), 0.44, 0.45, 0).rotation.z = -0.95;
  put(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 6, 16, Math.PI), zinc), -0.02, 0.3, 0).rotation.z = 0.2;
  return g;
}

/** Trs trávy pozdĺž trasy (pri úpätí plota). */
function baseTufts(grp, segs, seed, spread = 0.2) {
  const r = mulberry32(seed), list = [];
  segs.forEach(sg => {
    const n = Math.ceil(sg.len * 5);
    for (let i = 0; i < n && list.length < 700; i++) {
      const side = r() < .5 ? -1 : 1, [wx, wz] = segWorld(sg, r() * sg.len, side * (0.08 + r() * spread));
      list.push([wx, wz, r()]);
    }
  });
  if (!list.length) return;
  const geo = new THREE.ConeGeometry(0.03, 0.2, 4); geo.translate(0, 0.1, 0);
  const im = new THREE.InstancedMesh(geo, stdMat({ roughness: 1 }), list.length * 3);
  const tmp = new THREE.Object3D(), col = new THREE.Color(); let i = 0;
  list.forEach(([x, z, q]) => {
    for (let k = 0; k < 3; k++) {
      tmp.position.set(x + (k - 1) * 0.025, 0, z + (r() - .5) * 0.03);
      tmp.rotation.set((r() - .5) * 0.7, r() * 6, (r() - .5) * 0.7); tmp.scale.set(1, 0.6 + q * 0.9, 1); tmp.updateMatrix();
      im.setMatrixAt(i, tmp.matrix); col.set(['#5e9a3a', '#6fae43', '#4d8a34', '#7fb84c'][(k + Math.floor(q * 4)) % 4]); im.setColorAt(i, col); i++;
    }
  });
  grp.add(im);
}

function polyArea(pts) { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }

/** Zmenší mnohouholník o d (smerom dovnútra). */
function insetPoly(pts, d) {
  const n = pts.length, sgn = polyArea(pts) > 0 ? 1 : -1;
  const inN = (p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1; return [-dz / l * sgn, dx / l * sgn]; };
  return pts.map((v, i) => {
    const n1 = inN(pts[(i + n - 1) % n], v), n2 = inN(v, pts[(i + 1) % n]);
    const k = Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [v[0] + (n1[0] + n2[0]) * d / k, v[1] + (n1[1] + n2[1]) * d / k];
  });
}

function inPoly(x, z, pts) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}

function buildZahony(stage, s) {
  const grp = new THREE.Group();
  if (s.shape === 'custom' && (!s.path || s.path.length < 3)) return emptyGroup([['Tvar', 'Nakreslite obrys záhonu v náhľade (aspoň 3 rohy)']]);
  const Lx = s.length, W = s.width, t = 0.06, wallH = 0.5;
  let polys = [], soils = [];
  const rect = (cx, cz, w, d) => ({ pts: [[cx - w / 2, cz - d / 2], [cx + w / 2, cz - d / 2], [cx + w / 2, cz + d / 2], [cx - w / 2, cz + d / 2]], soil: [cx, cz, w, d] });
  let area = 0, perimeter = 0, bedCount = 1;
  let fenceZ = null;
  let polySoil = null, customEdges = null;
  switch (s.shape) {
    case 'custom': {
      const pts = s.path.map(p => [p[0], p[1]]);
      polys = [pts];
      polySoil = insetPoly(pts, t);
      area = Math.abs(polyArea(polySoil)); perimeter = pathLength(pts, true); bedCount = 1;
      customEdges = pts;
      break;
    }
    case 'double': {
      const gap = 0.7;
      const a = rect(0, -(W / 2 + gap / 2), Lx, W), b = rect(0, W / 2 + gap / 2, Lx, W);
      polys = [a.pts, b.pts]; soils = [a.soil, b.soil]; area = 2 * (Lx - 2 * t) * (W - 2 * t); perimeter = 2 * (2 * Lx + 2 * W); bedCount = 2;
      break;
    }
    case 'lshape': {
      const arm = Math.max(1, Math.round(Lx * 0.6 * 2) / 2);
      const pts = [[-Lx / 2, -W / 2], [Lx / 2, -W / 2], [Lx / 2, W / 2 + arm], [Lx / 2 - W, W / 2 + arm], [Lx / 2 - W, W / 2], [-Lx / 2, W / 2]];
      polys = [pts];
      soils = [[0, 0, Lx, W], [Lx / 2 - W / 2, W / 2 + arm / 2 - t, W, arm + 2 * t]];
      area = (Lx - 2 * t) * (W - 2 * t) + (W - 2 * t) * arm; perimeter = 2 * (Lx + arm + W);
      break;
    }
    case 'fence': {
      const a = rect(0, 0, Lx, W); polys = [a.pts]; soils = [a.soil]; area = (Lx - 2 * t) * (W - 2 * t); perimeter = 2 * (Lx + W);
      fenceZ = -(W / 2 + 0.42);
      break;
    }
    default: {
      const a = rect(0, 0, Lx, W); polys = [a.pts]; soils = [a.soil]; area = (Lx - 2 * t) * (W - 2 * t); perimeter = 2 * (Lx + W);
    }
  }

  const stoneMat = stdMat({ map: stage.stone.map, bumpMap: stage.stone.bump, bumpScale: 2.0, color: '#f4f4f1', roughness: .92 });
  const topMat = stdMat({ map: stage.smooth, color: '#f4f4f1', roughness: .95 });
  const mats = [topMat, topMat, topMat, topMat, stoneMat, stoneMat];

  // steny z modulov max 2 m
  polys.forEach((pts, pi) => {
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const dx = q[0] - p[0], dz = q[1] - p[1];
      const len = Math.hypot(dx, dz);
      const ang = Math.atan2(-dz, dx);
      const mods = Math.max(1, Math.ceil(len / 2));
      const mlen = len / mods;
      for (let k = 0; k < mods; k++) {
        const f = (k + 0.5) / mods;
        const g = new THREE.BoxGeometry(mlen + (k === 0 || k === mods - 1 ? t * 0.5 : 0) + 0.002, wallH, t);
        const m = new THREE.Mesh(g, mats);
        m.position.set(p[0] + dx * f, wallH / 2 + ((pi + i) % 2) * 0.0008, p[1] + dz * f);
        m.rotation.y = ang;
        m.castShadow = m.receiveShadow = true;
        grp.add(m);
        const cop = new THREE.Mesh(new THREE.BoxGeometry(mlen + t * 0.9, 0.04, t + 0.05), topMat);
        cop.position.set(p[0] + dx * f, wallH + 0.02, p[1] + dz * f); cop.rotation.y = ang; cop.castShadow = cop.receiveShadow = true;
        grp.add(cop);
      }
    }
  });
  {
    const allp = polys.flat();
    const can = buildWateringCan();
    can.position.set(Math.max(...allp.map(p => p[0])) + 0.7, 0, Math.max(...allp.map(p => p[1])) - 0.15); can.rotation.y = -0.6;
    grp.add(can);
  }

  if (s.plants) {
    const soilMat = stdMat({ map: stage.soilTex, color: '#ffffff', roughness: 1 });
    const rnd = mulberry32(17);
    const plants = [];
    soils.forEach(([cx, cz, w, d]) => {
      const iw = w - 2 * t - 0.005, id = d - 2 * t - 0.005;
      const geo = new THREE.BoxGeometry(iw, 0.44, id);
      const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * iw * 2, uv.getY(i) * id * 2);
      const soil = new THREE.Mesh(geo, soilMat);
      soil.position.set(cx, 0.22, cz); soil.receiveShadow = true; grp.add(soil);
      // rastliny v radoch
      const step = 0.27;
      const nx = Math.max(1, Math.floor(iw / step)), nz = Math.max(1, Math.floor(id / step));
      for (let ix = 0; ix < nx; ix++) for (let iz = 0; iz < nz; iz++) {
        if (rnd() < 0.12) continue;
        plants.push([cx - iw / 2 + (ix + 0.5) * (iw / nx) + (rnd() - .5) * 0.04, cz - id / 2 + (iz + 0.5) * (id / nz) + (rnd() - .5) * 0.04, rnd()]);
      }
    });
    if (polySoil) {
      const shape = new THREE.Shape(polySoil.map(p => new THREE.Vector2(p[0], -p[1])));
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.44, bevelEnabled: false });
      geo.rotateX(-Math.PI / 2);
      const soil = new THREE.Mesh(geo, soilMat); soil.receiveShadow = true; grp.add(soil);
      const xs = polySoil.map(p => p[0]), zs = polySoil.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const inner = insetPoly(polySoil, 0.05), step = 0.27;
      const okPoly = polyArea(inner) * polyArea(polySoil) > 0 ? inner : polySoil;
      for (let x = x0 + step / 2; x < x1; x += step) for (let z = z0 + step / 2; z < z1; z += step) {
        if (!inPoly(x, z, okPoly) || rnd() < 0.12) continue;
        plants.push([x + (rnd() - .5) * 0.04, z + (rnd() - .5) * 0.04, rnd()]);
      }
    }
    addVegetables(grp, plants);
  }

  // plot za záhonom
  if (fenceZ !== null) {
    const f = buildBeton(stage, { length: Lx + 0.4, height: 1.5, color: 'siva', sides: 'jedno' });
    f.position.set(0, 0, fenceZ);
    f.rotation.y = 0;
    grp.add(f);
  }

  const maxZ = Math.max(...polys.flat().map(p => p[1]));
  const zOff = maxZ + 0.9;
  const lengthShown = Lx;
  if (customEdges) {
    const n = customEdges.length, cx = customEdges.reduce((a, p) => a + p[0], 0) / n, cz = customEdges.reduce((a, p) => a + p[1], 0) / n;
    const dims = customEdges.map((p, i) => {
      const q = customEdges[(i + 1) % n], mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
      const dx = q[0] - p[0], dz = q[1] - p[1], len = Math.hypot(dx, dz) || 1;
      let nx = -dz / len, nz = dx / len;
      if (nx * (mx - cx) + nz * (mz - cz) < 0) { nx = -nx; nz = -nz; }
      return { labelOnly: true, a: new THREE.Vector3(mx + nx * 0.45, 0.6, mz + nz * 0.45), text: `${fmt(len)} m`, scale: .6 };
    });
    grp.userData.metrics = {
      length: perimeter, totalHeight: wallH,
      rows: [['Tvar', `Vlastný tvar (${n} rohov)`], ['Obvod', `${fmt(perimeter)} m`], ['Výška plátov', '50 cm']],
      material: [['Počet záhonov', '1'], ['Obvod stien (orient.)', `${fmt(perimeter)} m`], ['Plocha na pestovanie', `${fmt(Math.max(area, 0), 1)} m²`]],
      dims,
    };
    return grp;
  }
  grp.userData.metrics = {
    length: Lx, totalHeight: wallH,
    rows: [
      ['Tvar', { rect: 'Obdĺžnik', double: 'Dva záhony vedľa seba', lshape: 'Tvar L', fence: 'Pri betónovom plote' }[s.shape]],
      ['Dĺžka', `${fmt(Lx)} m`],
      ['Šírka', `${fmt(W)} m`],
      ['Výška plátov', '50 cm'],
    ],
    material: [
      ['Počet záhonov', `${bedCount}`],
      ['Obvod stien (orient.)', `${fmt(perimeter)} m`],
      ['Plocha na pestovanie', `${fmt(Math.max(area, 0), 1)} m²`],
    ],
    dims: [
      { a: new THREE.Vector3(-lengthShown / 2, 0.02, zOff), b: new THREE.Vector3(lengthShown / 2, 0.02, zOff), text: `${fmt(Lx)} m`, tick: new THREE.Vector3(0, 0, .16), offset: new THREE.Vector3(0, 0.22, 0), scale: .85 },
      { a: new THREE.Vector3(lengthShown / 2 + 0.5, 0.02, -W / 2), b: new THREE.Vector3(lengthShown / 2 + 0.5, 0.02, W / 2), text: `${fmt(W)} m`, tick: new THREE.Vector3(.14, 0, 0), offset: new THREE.Vector3(0.1, 0.22, 0), scale: .7 },
    ],
  };
  return grp;
}

/* ============================================================
   2D editor trasy (vlastný tvar)
   ============================================================ */
const FENCE_PRESETS = [
  { l: 'Rovný', closed: false, pts: [[-6, 0], [6, 0]] },
  { l: 'Tvar L', closed: false, pts: [[-6, -3], [-6, 3], [4, 3]] },
  { l: 'Tvar U', closed: false, pts: [[-5, -4], [-5, 3], [5, 3], [5, -4]] },
  { l: 'Obdĺžnik', closed: true, pts: [[-5, -3], [-5, 3], [5, 3], [5, -3]] },
  { l: 'Zalomený', closed: false, pts: [[-8, 0], [-2, 0], [2, -4], [8, -4]] },
];
const BED_PRESETS = [
  { l: 'Obdĺžnik', closed: true, pts: [[-2, -0.4], [2, -0.4], [2, 0.4], [-2, 0.4]] },
  { l: 'Tvar L', closed: true, pts: [[-2, -0.4], [2, -0.4], [2, 2.4], [1.2, 2.4], [1.2, 0.4], [-2, 0.4]] },
  { l: 'Tvar U', closed: true, pts: [[-2, -1.5], [2, -1.5], [2, 1.5], [1.2, 1.5], [1.2, -0.7], [-1.2, -0.7], [-1.2, 1.5], [-2, 1.5]] },
  { l: 'Trojuholník', closed: true, pts: [[-1.5, 1.2], [1.5, 1.2], [0, -1.2]] },
  { l: 'Lichobežník', closed: true, pts: [[-2, 1], [2, 1], [1.2, -1], [-1.2, -1]] },
];

function segCross(a, b, c, d) {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}
function selfIntersects(pts, closed) {
  const n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) for (let j = i + 2; j < m; j++) {
    if (closed && i === 0 && j === m - 1) continue;
    if (segCross(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return true;
  }
  return false;
}

let peUid = 0;
class PathEditor {
  constructor(host, o) {
    this.host = host; this.s = o.s; this.bed = o.mode === 'bed';
    this.hist = o.hist; this.onChange = o.onChange;
    this.uid = ++peUid; this.W = 400; this.H = 300;
    this.sel = -1; this.hover = null; this.drag = null;
    this.snap = true; this.ortho = false;
    this.view = { cx: 0, cz: 0, k: this.bed ? 16 : 11 };
    this.build();
    this.fit();
    this.draw(); this.renderList();
  }

  get pts() { return this.s.path; }
  get closed() { return this.bed ? true : !!this.s.closed; }
  get minPts() { return this.closed ? 3 : 2; }

  build() {
    const presets = this.bed ? BED_PRESETS : FENCE_PRESETS;
    this.host.innerHTML = `
      <div class="pe">
        <div class="pe-presets"><span>Začať od:</span>${presets.map((p, i) => `<button type="button" class="chip" data-preset="${i}">${p.l}</button>`).join('')}</div>
        <svg class="pe-svg" viewBox="0 0 ${this.W} ${this.H}" tabindex="0" role="application" aria-label="Pôdorys. Kliknutím pridáte bod, ťahaním bod presuniete."></svg>
        <div class="pe-tools">
          <button type="button" class="tool-btn" data-act="undo">Späť</button>
          <button type="button" class="tool-btn" data-act="del">Zmazať bod</button>
          <button type="button" class="tool-btn" data-act="zin" aria-label="Priblížiť">＋</button>
          <button type="button" class="tool-btn" data-act="zout" aria-label="Oddialiť">－</button>
          <button type="button" class="tool-btn" data-act="fit">Prispôsobiť</button>
          <button type="button" class="tool-btn" data-act="clear">Vymazať</button>
        </div>
        <div class="pe-opts">
          <label class="pe-chk"><input type="checkbox" data-opt="snap" checked><span>Prichytávať na 0,5 m</span></label>
          <label class="pe-chk"><input type="checkbox" data-opt="ortho"><span>Pravé uhly</span></label>
          ${this.bed ? '' : '<label class="pe-chk"><input type="checkbox" data-opt="closed"><span>Uzavrieť obvod</span></label>'}
        </div>
        <p class="pe-hint">${this.bed
          ? 'Kliknutím do plochy pridáte roh záhonu, ťahaním ho presuniete. Kliknutím na stenu vložíte nový roh.'
          : 'Kliknutím do plochy pridáte bod plota, ťahaním bod presuniete. Kliknutím na úsek vložíte nový bod. Zelená čiarka značí lícnu stranu.'}
          Mapu posuniete ťahaním za prázdne miesto, kolieskom alebo tlačidlami ＋/－ ju priblížite či oddialite. Zmazanie: dvojklik na bod alebo tlačidlo „Zmazať bod“.</p>
        <p class="pe-warn" hidden>Obrys sa pretína – záhon bude vyzerať nesprávne.</p>
        <ol class="pe-list" aria-label="Dĺžky úsekov"></ol>
        <p class="pe-total"></p>
      </div>`;
    const q = (s) => this.host.querySelector(s);
    this.svg = q('.pe-svg'); this.listEl = q('.pe-list'); this.totalEl = q('.pe-total'); this.warnEl = q('.pe-warn');
    this.chkClosed = q('[data-opt="closed"]');
    const svg = this.svg;
    svg.addEventListener('pointerdown', (e) => this.onDown(e));
    svg.addEventListener('pointermove', (e) => this.onMove(e));
    svg.addEventListener('pointerup', (e) => this.onUp(e));
    svg.addEventListener('wheel', (e) => {
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      this.zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, (e.clientX - r.left) / r.width * this.W, (e.clientY - r.top) / r.height * this.H);
    }, { passive: false });
    svg.addEventListener('pointercancel', (e) => this.onUp(e));
    svg.addEventListener('pointerleave', () => { if (!this.drag && this.hover) { this.hover = null; this.draw(); } });
    svg.addEventListener('contextmenu', (e) => { const i = e.target.dataset.pt; if (i !== undefined) { e.preventDefault(); this.deletePoint(+i); } });
    svg.addEventListener('keydown', (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && this.sel >= 0) { e.preventDefault(); this.deletePoint(this.sel); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); this.undo(); }
    });
    this.host.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => this.applyPreset(presets[+b.dataset.preset])));
    this.host.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.act;
      if (a === 'undo') this.undo();
      else if (a === 'del') { if (this.sel >= 0) this.deletePoint(this.sel); }
      else if (a === 'zin') this.zoomAt(1.3);
      else if (a === 'zout') this.zoomAt(1 / 1.3);
      else if (a === 'fit') { this.fit(); this.changed(true); }
      else if (a === 'clear') { this.pushHist(); this.s.path = []; this.s.closed = false; this.sel = -1; this.changed(true); }
    }));
    q('[data-opt="snap"]').addEventListener('change', (e) => { this.snap = e.target.checked; });
    q('[data-opt="ortho"]').addEventListener('change', (e) => { this.ortho = e.target.checked; });
    if (this.chkClosed) this.chkClosed.addEventListener('change', (e) => {
      this.pushHist();
      this.s.closed = e.target.checked && this.pts.length >= 3;
      this.changed(false);
    });
  }

  /* --- geometria --- */
  scr(p) { return [(p[0] - this.view.cx) * this.view.k + this.W / 2, (p[1] - this.view.cz) * this.view.k + this.H / 2]; }
  world(e) {
    const r = this.svg.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * this.W, y = (e.clientY - r.top) / r.height * this.H;
    return [(x - this.W / 2) / this.view.k + this.view.cx, (y - this.H / 2) / this.view.k + this.view.cz];
  }
  snapPt(raw, anchor) {
    let [x, z] = raw;
    if (this.snap) { x = Math.round(x * 2) / 2; z = Math.round(z * 2) / 2; }
    else { x = Math.round(x * 100) / 100; z = Math.round(z * 100) / 100; }
    if (this.ortho && anchor) { if (Math.abs(raw[0] - anchor[0]) >= Math.abs(raw[1] - anchor[1])) z = anchor[1]; else x = anchor[0]; }
    const c = (v) => Math.max(-PATH_LIMIT, Math.min(PATH_LIMIT, v));
    return [c(x), c(z)];
  }
  fit() {
    const pts = this.pts;
    if (!pts || pts.length < 2) { this.view = { cx: 0, cz: 0, k: this.bed ? 16 : 11 }; return; }
    const L = envLayout(null, this.bed ? 'bed' : 'fence');
    // do záberu patrí aj dom a chodník, aby bolo vidno, kde kreslíte
    const xs = [...pts.map(p => p[0]), L.hx - 4.5 * L.hs, L.hx + 4.5 * L.hs];
    const zs = [...pts.map(p => p[1]), L.hz - 3.3 * L.hs, L.zf + 2.2];
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const w = Math.max(x1 - x0, 1), h = Math.max(z1 - z0, 1);
    const k = Math.max(3, Math.min(60, Math.min((this.W - 90) / w, (this.H - 90) / h)));
    this.view = { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, k };
  }

  /* --- história --- */
  pushHist() {
    this.hist.push(JSON.stringify({ path: this.s.path, closed: this.s.closed }));
    if (this.hist.length > 60) this.hist.shift();
  }
  undo() {
    const h = this.hist.pop(); if (!h) return;
    const d = JSON.parse(h);
    this.s.path = d.path; this.s.closed = d.closed; this.sel = -1;
    this.changed(false);
  }
  applyPreset(p) {
    this.pushHist();
    this.s.path = p.pts.map(q => [q[0], q[1]]);
    this.s.closed = p.closed; this.sel = -1;
    this.fit(); this.changed(true);
  }
  deletePoint(i) {
    if (this.pts.length <= this.minPts) return;
    this.pushHist(); this.pts.splice(i, 1); this.sel = -1;
    if (!this.bed && this.pts.length < 3) this.s.closed = false;
    this.changed(false);
  }
  changed(reframe) { this.draw(); this.renderList(); this.onChange(!!reframe); }

  /* --- ukazovateľ --- */
  onDown(e) {
    if (e.button > 0) return;
    const t = e.target, pts = this.pts;
    const pi = t.dataset ? t.dataset.pt : undefined, si = t.dataset ? t.dataset.seg : undefined;
    this.svg.focus({ preventScroll: true });
    if (pi !== undefined) {
      const now = performance.now();
      if (this.lastTap && this.lastTap.i === +pi && now - this.lastTap.t < 380) { // dvojklik / dvojité ťuknutie = zmazať bod
        this.lastTap = null; e.preventDefault(); this.deletePoint(+pi); return;
      }
      this.lastTap = { i: +pi, t: now };
      this.sel = +pi; this.pushHist(); this.drag = { i: +pi, moved: false };
      this.svg.setPointerCapture(e.pointerId); this.draw(); e.preventDefault(); return;
    }
    if (si !== undefined) {
      const i = +si; this.pushHist();
      pts.splice(i + 1, 0, this.snapPt(this.world(e), null));
      this.sel = i + 1; this.drag = { i: i + 1, moved: true };
      this.svg.setPointerCapture(e.pointerId); this.changed(false); e.preventDefault(); return;
    }
    // prázdne miesto: ťahanie posúva mapu, krátky klik pridá bod (na konci trasy)
    this.pan = { x: e.clientX, y: e.clientY, cx: this.view.cx, cz: this.view.cz, moved: false };
    this.svg.setPointerCapture(e.pointerId);
    e.preventDefault();
  }
  zoomAt(factor, cx = this.W / 2, cy = this.H / 2) {
    const v = this.view, nk = Math.max(3, Math.min(90, v.k * factor));
    // bod pod kurzorom ostane na mieste
    v.cx += (cx - this.W / 2) / v.k - (cx - this.W / 2) / nk;
    v.cz += (cy - this.H / 2) / v.k - (cy - this.H / 2) / nk;
    v.k = nk; this.draw();
  }
  onMove(e) {
    const pts = this.pts;
    if (this.pan) {
      const r = this.svg.getBoundingClientRect(), s = this.W / r.width;
      const dx = e.clientX - this.pan.x, dy = e.clientY - this.pan.y;
      if (!this.pan.moved && Math.hypot(dx, dy) < 6) return;
      this.pan.moved = true; this.svg.classList.add('is-pan');
      this.view.cx = this.pan.cx - dx * s / this.view.k; this.view.cz = this.pan.cz - dy * s / this.view.k;
      this.hover = null; this.draw();
      return;
    }
    if (this.drag) {
      const i = this.drag.i;
      const anchor = i > 0 ? pts[i - 1] : (pts[1] || null);
      const p = this.snapPt(this.world(e), anchor);
      if (p[0] !== pts[i][0] || p[1] !== pts[i][1]) { pts[i] = p; this.drag.moved = true; this.changed(false); }
      return;
    }
    const t = e.target;
    if (t.dataset && (t.dataset.pt !== undefined || t.dataset.seg !== undefined)) { if (this.hover) { this.hover = null; this.draw(); } return; }
    this.hover = this.snapPt(this.world(e), pts[pts.length - 1]);
    this.draw();
  }
  onUp(e) {
    if (this.pan) {
      const p = this.pan; this.pan = null; this.svg.classList.remove('is-pan');
      try { this.svg.releasePointerCapture(e.pointerId); } catch (_) { /* ok */ }
      if (!p.moved && e.type === 'pointerup') {
        const pts = this.pts;
        this.pushHist();
        pts.push(this.snapPt(this.world(e), pts[pts.length - 1]));
        this.sel = pts.length - 1;
        this.changed(pts.length === 2);
      }
      return;
    }
    if (!this.drag) return;
    if (!this.drag.moved && this.hist.length) this.hist.pop(); // klik bez pohybu nie je zmena
    else this.lastTap = null;
    this.drag = null;
    try { this.svg.releasePointerCapture(e.pointerId); } catch (_) { /* ok */ }
    this.draw(); this.renderList();
  }

  /* --- vykresľovanie --- */
  draw() {
    const { W, H } = this, k = this.view.k, pts = this.pts, closed = this.closed;
    const n = pts.length, step = k >= 16 ? 1 : 5, gp = k * step;
    const gx = W / 2 - this.view.cx * k, gz = H / 2 - this.view.cz * k;
    const id = `pe-g${this.uid}`;
    let h = `<defs><pattern id="${id}" width="${gp}" height="${gp}" patternUnits="userSpaceOnUse" x="${gx}" y="${gz}"><path d="M ${gp} 0 H 0 V ${gp}" fill="none" stroke="#dfe6e2" stroke-width="1"/></pattern></defs>`;
    h += `<rect width="${W}" height="${H}" fill="#eef5e8"/>`;
    h += this.envSvg();
    h += `<rect width="${W}" height="${H}" fill="url(#${id})"/>`;
    h += `<text x="8" y="14" class="pe-scale">mriežka ${step} m</text>`;
    const S = pts.map(p => this.scr(p));
    if (n >= 3 && closed) h += `<polygon class="pe-fill" points="${S.map(p => p.join(',')).join(' ')}"/>`;
    if (n >= 2) {
      const m = closed ? n : n - 1;
      for (let i = 0; i < m; i++) {
        const a = S[i], b = S[(i + 1) % n];
        h += `<line class="pe-line" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
      }
    }
    // lícna strana plota + dĺžky úsekov
    if (n >= 2) {
      const m = closed ? n : n - 1, sign = this.s.flip ? -1 : 1;
      for (let i = 0; i < m; i++) {
        const a = S[i], b = S[(i + 1) % n];
        const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        if (len < 1) continue;
        const ux = dx / len, uy = dy / len, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        if (!this.bed) h += `<line class="pe-front" x1="${mx}" y1="${my}" x2="${mx - uy * sign * 10}" y2="${my + ux * sign * 10}"/>`;
        if (len > 38) {
          const real = Math.hypot(pts[(i + 1) % n][0] - pts[i][0], pts[(i + 1) % n][1] - pts[i][1]);
          h += `<text class="pe-len" x="${mx}" y="${my - 6}" text-anchor="middle">${fmt(real, 1)} m</text>`;
        }
      }
      for (let i = 0; i < m; i++) {
        const a = S[i], b = S[(i + 1) % n];
        h += `<line class="pe-hit" data-seg="${i}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
      }
    }
    if (this.hover && n >= 1 && !this.drag) {
      const a = S[n - 1], b = this.scr(this.hover);
      h += `<line class="pe-ghost" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><circle class="pe-ghost-pt" cx="${b[0]}" cy="${b[1]}" r="4"/>`;
    }
    S.forEach((p, i) => {
      h += `<circle class="pe-pt${i === 0 ? ' is-start' : ''}${i === this.sel ? ' is-sel' : ''}" data-pt="${i}" cx="${p[0]}" cy="${p[1]}" r="${i === this.sel ? 9 : 7.5}"/>`;
    });
    if (n === 0) h += `<text class="pe-empty" x="${W / 2}" y="${H / 2}" text-anchor="middle">Kliknutím začnite kresliť</text>`;
    this.svg.innerHTML = h;
    if (this.chkClosed) { this.chkClosed.checked = !!this.s.closed && n >= 3; this.chkClosed.disabled = n < 3; }
    this.warnEl.hidden = !(this.bed && n >= 4 && selfIntersects(pts, true));
  }

  /** Dom, stromy, chodník a cesta – rovnaké súradnice ako v 3D, aby bolo jasné, kde kreslíte. */
  envSvg() {
    const L = envLayout(null, this.bed ? 'bed' : 'fence'), k = this.view.k;
    const X0 = -50, X1 = this.W + 50;
    const z = (zz) => this.scr([0, zz])[1];
    let h = `<rect x="${X0}" y="${z(L.zf)}" width="${X1 - X0}" height="${2.2 * k}" fill="#d6d8d3"/>`;
    h += `<rect x="${X0}" y="${z(L.zf + 2.2)}" width="${X1 - X0}" height="${7.1 * k}" fill="#8b9094"/>`;
    h += `<line x1="${X0}" x2="${X1}" y1="${z(L.zf + 5.8)}" y2="${z(L.zf + 5.8)}" stroke="#f3f3ef" stroke-width="2" stroke-dasharray="14 12"/>`;
    const lbl = (txt, x, y, c) => `<text x="${x}" y="${y}" text-anchor="middle" class="pe-env" fill="${c}">${txt}</text>`;
    h += lbl('CHODNÍK', 44, z(L.zf + 1.1) + 4, '#6d716c') + lbl('CESTA', 34, z(L.zf + 5.8) - 8, '#e8ebe9');
    L.trees.forEach(([x, zz, th, col]) => { const p = this.scr([x, zz]); h += `<circle cx="${p[0]}" cy="${p[1]}" r="${th * 0.3 * k}" fill="${col}" opacity=".55"/><circle cx="${p[0]}" cy="${p[1]}" r="${Math.max(2, 0.12 * k)}" fill="#6b5240"/>`; });
    const hw = 9 * L.hs, hd = 6.6 * L.hs, p0 = this.scr([L.hx - hw / 2, L.hz - hd / 2]);
    h += `<rect x="${p0[0]}" y="${p0[1]}" width="${hw * k}" height="${hd * k}" fill="#b4573f" stroke="#6e3a2e" stroke-width="2"/>`;
    h += `<line x1="${p0[0]}" x2="${p0[0] + hw * k}" y1="${p0[1] + hd * k / 2}" y2="${p0[1] + hd * k / 2}" stroke="#6e3a2e" stroke-width="2"/>`;
    h += `<rect x="${p0[0] + hw * k * 0.78}" y="${p0[1] + hd * k - 3}" width="${Math.max(6, 1.2 * L.hs * k)}" height="5" fill="#4a3b34"/>`;
    h += lbl('DOM', p0[0] + hw * k / 2, p0[1] + hd * k / 2 - 6, '#fff');
    return h;
  }

  /** Pôdorys návrhu ako obrázok (príloha dopytu). */
  renderPlan() {
    const pts = this.pts, W = 900, H = 675;
    if (pts.length < 2) return Promise.resolve(null);
    const L = envLayout(null, this.bed ? 'bed' : 'fence'), closed = this.closed;
    const xs = [...pts.map(p => p[0]), L.hx - 4.5 * L.hs, L.hx + 4.5 * L.hs], zs = [...pts.map(p => p[1]), L.hz - 3.3 * L.hs, L.zf + 2.2];
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const k = Math.max(4, Math.min(120, Math.min((W - 140) / Math.max(x1 - x0, 1), (H - 160) / Math.max(z1 - z0, 1))));
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, X = x => (x - cx) * k + W / 2, Z = z => (z - cz) * k + H / 2 + 14;
    const c = mkCanvas(W, H), g = c.getContext('2d');
    g.fillStyle = '#eef5e8'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#d6d8d3'; g.fillRect(0, Z(L.zf), W, 2.2 * k);
    g.fillStyle = '#8b9094'; g.fillRect(0, Z(L.zf + 2.2), W, 7.1 * k);
    g.strokeStyle = '#f3f3ef'; g.lineWidth = 3; g.setLineDash([22, 18]); g.beginPath(); g.moveTo(0, Z(L.zf + 5.8)); g.lineTo(W, Z(L.zf + 5.8)); g.stroke(); g.setLineDash([]);
    L.trees.forEach(([x, z, h, col]) => { g.globalAlpha = .5; g.fillStyle = col; g.beginPath(); g.arc(X(x), Z(z), h * 0.3 * k, 0, 7); g.fill(); g.globalAlpha = 1; });
    const hw = 9 * L.hs * k, hd = 6.6 * L.hs * k;
    g.fillStyle = '#b4573f'; g.strokeStyle = '#6e3a2e'; g.lineWidth = 3; g.fillRect(X(L.hx) - hw / 2, Z(L.hz) - hd / 2, hw, hd); g.strokeRect(X(L.hx) - hw / 2, Z(L.hz) - hd / 2, hw, hd);
    g.fillStyle = '#fff'; g.font = '600 15px Arial'; g.textAlign = 'center'; g.fillText('DOM', X(L.hx), Z(L.hz) + 5);
    g.fillStyle = '#6d716c'; g.font = '600 13px Arial'; g.textAlign = 'left'; g.fillText('CHODNÍK', 14, Z(L.zf + 1.1) + 5); g.fillStyle = '#e8ebe9'; g.fillText('CESTA', 14, Z(L.zf + 4.6));
    const n = pts.length, m = closed ? n : n - 1;
    if (closed && n >= 3) { g.fillStyle = 'rgba(65,177,128,.18)'; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); g.closePath(); g.fill(); }
    g.strokeStyle = '#17402e'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
    pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); if (closed) g.closePath(); g.stroke();
    g.font = '700 15px Arial'; g.textAlign = 'center'; g.lineJoin = 'round';
    for (let i = 0; i < m; i++) {
      const a = pts[i], b = pts[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const tx = X((a[0] + b[0]) / 2), ty = Z((a[1] + b[1]) / 2) - 9, txt = fmt(len, 1) + ' m';
      g.lineWidth = 5; g.strokeStyle = '#fff'; g.strokeText(txt, tx, ty); g.fillStyle = '#17402e'; g.fillText(txt, tx, ty);
    }
    pts.forEach((p, i) => { g.fillStyle = i === 0 ? '#17402e' : '#fff'; g.strokeStyle = '#17402e'; g.lineWidth = 3; g.beginPath(); g.arc(X(p[0]), Z(p[1]), 8, 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = '#17402e'; g.font = '700 18px Arial'; g.textAlign = 'left'; g.fillText(this.bed ? 'Pôdorys záhonu' : 'Pôdorys plota', 16, 28);
    g.fillStyle = '#666b68'; g.font = '13px Arial'; g.textAlign = 'right'; g.fillText('PlotStav · dom a ulica sú len orientačne · tmavý bod = začiatok trasy', W - 16, 28);
    return new Promise(r => c.toBlob(b => r(b), 'image/jpeg', 0.88));
  }

  renderList() {
    const pts = this.pts, n = pts.length, closed = this.closed;
    const m = n < 2 ? 0 : (closed ? n : n - 1);
    let html = '';
    for (let i = 0; i < m; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ro = closed && i === n - 1;
      html += `<li><label>${this.bed ? 'Stena' : 'Úsek'} ${i + 1}</label>` + (ro
        ? `<span class="pe-ro">${fmt(len, 2)} m</span>`
        : `<input type="text" inputmode="decimal" data-len="${i}" value="${fmt(len, 2).replace(/\s/g, '')}" aria-label="Dĺžka úseku ${i + 1} v metroch"><span>m</span>`) + '</li>';
    }
    this.listEl.innerHTML = html;
    this.listEl.querySelectorAll('[data-len]').forEach(inp => {
      const apply = () => this.setLength(+inp.dataset.len, parseFloat(inp.value.replace(',', '.')));
      inp.addEventListener('change', apply);
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
    });
    const tot = pathLength(pts, closed);
    this.totalEl.innerHTML = n < 2 ? 'Nakreslite aspoň dva body.' : `${this.bed ? 'Obvod záhonu' : 'Celková dĺžka'}: <strong>${fmt(tot, 1)} m</strong>`;
  }

  setLength(i, v) {
    const pts = this.pts;
    if (!(v > 0)) { this.renderList(); return; }
    v = Math.max(0.3, Math.min(PATH_LIMIT, v));
    const a = pts[i], b = pts[i + 1]; if (!b) return;
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    const ux = len > 0 ? dx / len : 1, uz = len > 0 ? dz / len : 0;
    const mx = a[0] + ux * v - b[0], mz = a[1] + uz * v - b[1];
    this.pushHist();
    for (let j = i + 1; j < pts.length; j++) pts[j] = [Math.round((pts[j][0] + mx) * 100) / 100, Math.round((pts[j][1] + mz) * 100) / 100];
    this.changed(false);
  }
}


/* ============================================================
   Okolie: dom, stromy, chodník a cesta (pre predstavu)
   ============================================================ */
function makeRoofTex() {
  const c = mkCanvas(256, 256), g = c.getContext('2d'), r = mulberry32(5);
  g.fillStyle = '#8a4a3a'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) {
    for (let col = -1; col < 9; col++) {
      const x = col * 32 + (row % 2) * 16, y = row * 16, v = 0.9 + r() * 0.2;
      g.fillStyle = `rgb(${Math.round(150 * v)},${Math.round(78 * v)},${Math.round(60 * v)})`;
      g.fillRect(x + 1, y + 1, 30, 14);
      g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, y + 13, 32, 3);
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function makePlasterTex() {
  const c = mkCanvas(256, 256), g = c.getContext('2d'), r = mulberry32(9);
  g.fillStyle = '#f1ebdf'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,255,255' : '120,110,90'},${r() * .07})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function makeAsphaltTex() {
  const c = mkCanvas(256, 256), g = c.getContext('2d'), r = mulberry32(11);
  g.fillStyle = '#5b5f62'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3500; i++) { const v = 70 + r() * 60; g.fillStyle = `rgba(${v},${v},${v},${r() * .35})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 1.5, 1 + r() * 1.5); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function makePavingTex() {
  const c = mkCanvas(256, 256), g = c.getContext('2d'), r = mulberry32(13);
  g.fillStyle = '#9d9f9b'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 4; col++) {
    const v = 178 + r() * 28, x = col * 64 + (row % 2) * 32, y = row * 32;
    g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.fillRect(x + 2, y + 2, 60, 28);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildHouse(tex, style, night) {
  if (style === 'moderny') return buildModernHouse(tex, night);
  const g = new THREE.Group();
  const W = 9, D = 6.6, WH = 3.1, rise = 1.9, ov = 0.45;
  const wallMat = stdMat({ map: tex.plaster, roughness: .95 });
  const roofMat = stdMat({ map: tex.roof, roughness: .8 });
  const trim = stdMat({ color: '#f7f7f4', roughness: .6 });
  const glass = stdMat({ color: night ? '#3a4a5a' : '#6f95b0', roughness: .12, metalness: .55, emissive: '#ffcf86', emissiveIntensity: night ? .55 : 0 });
  const dark = stdMat({ color: '#4a3b34', roughness: .7 });
  const add = (m, x, y, z, shadow = true) => { m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
  add(box(W + 0.12, 0.35, D + 0.12, stdMat({ color: '#8f918d', roughness: .95 })), 0, 0.175, 0);
  add(box(W, WH, D, wallMat), 0, 0.35 + WH / 2 - 0.35, 0);
  // štít
  const sh = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, rise)]);
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }), wallMat);
  gable.rotation.y = Math.PI / 2; gable.position.set(-W / 2, WH, 0); gable.castShadow = true; g.add(gable);
  // strecha
  const run = D / 2 + ov, len = Math.hypot(run, rise), a = Math.atan2(rise, run);
  [1, -1].forEach(sg => {
    const p = box(W + 0.9, 0.14, len + 0.05, roofMat);
    const uv = p.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (W + 0.9) / 2.4, uv.getY(i) * len / 2.4);
    p.rotation.x = sg * a; add(p, 0, WH + rise / 2 - 0.02 + 0.07 * Math.cos(a), sg * run / 2);
  });
  add(box(W + 0.95, 0.16, 0.22, stdMat({ color: '#6e3a2e', roughness: .8 })), 0, WH + rise + 0.04, 0);
  // komín
  add(box(0.7, 1.6, 0.7, stdMat({ color: '#b6a58f', roughness: .95 })), W / 2 - 1.6, WH + rise + 0.2, -0.9);
  add(box(0.85, 0.12, 0.85, trim), W / 2 - 1.6, WH + rise + 1.05, -0.9);
  // okná a dvere (prednou stranou +z)
  const fz = D / 2;
  const win = (x, y, w, h) => {
    add(box(w + 0.16, h + 0.16, 0.06, trim), x, y, fz + 0.03, false);
    add(box(w, h, 0.08, glass), x, y, fz + 0.045, false);
    add(box(0.035, h, 0.1, trim), x, y, fz + 0.05, false);
    add(box(w, 0.035, 0.1, trim), x, y, fz + 0.05, false);
    add(box(w + 0.3, 0.07, 0.2, trim), x, y - h / 2 - 0.1, fz + 0.1, false);
  };
  win(-2.9, 1.7, 1.3, 1.35); win(-0.9, 1.7, 1.3, 1.35); win(2.9, 1.7, 1.3, 1.35);
  add(box(1.2, 2.2, 0.08, dark), 1.3 + 0.35, 1.15, fz + 0.04, false);
  add(box(1.4, 0.12, 0.06, trim), 1.65, 2.32, fz + 0.04, false);
  add(box(1.6, 0.14, 0.9, stdMat({ color: '#b0b2ae', roughness: .95 })), 1.65, 0.09, fz + 0.45);
  add(box(0.05, 0.05, 0.05, stdMat({ color: '#d9c27a', metalness: .8, roughness: .3 })), 1.3 + 0.78, 1.1, fz + 0.1, false);
  // bočné okná
  [-1, 1].forEach(sx => { const m = box(0.06, 1.2, 1.1, glass); add(m, sx * (W / 2 + 0.02), 1.7, 0.4, false); add(box(0.04, 1.34, 1.24, trim), sx * (W / 2 + 0.005), 1.7, 0.4, false); });
  // okenice, odkvap, prístrešok nad vchodom, lampa a číslo domu
  const shut = stdMat({ color: '#3f5f4c', roughness: .8 });
  [[-2.9, 1.3], [-0.9, 1.3], [2.9, 1.3]].forEach(([x, w]) => [-1, 1].forEach(sx => add(box(0.42, 1.5, 0.05, shut), x + sx * (w / 2 + 0.36), 1.7, fz + 0.03, false)));
  const gut = stdMat({ color: '#e9e9e5', roughness: .5, metalness: .3 });
  [1, -1].forEach(sg => add(box(W + 0.9, 0.09, 0.09, gut), 0, WH - 0.04, sg * (D / 2 + ov - 0.03), false));
  add(box(0.07, WH - 0.2, 0.07, gut), W / 2 + 0.4, WH / 2 - 0.1, fz + ov - 0.03, false);
  const can = box(1.9, 0.07, 0.95, stdMat({ color: '#6e3a2e', roughness: .8 })); can.rotation.x = 0.12; add(can, 1.65, 2.55, fz + 0.5);
  [-0.82, 0.82].forEach(dx => add(box(0.06, 2.4, 0.06, trim), 1.65 + dx, 1.28, fz + 0.9, false));
  wallLamp(g, 0.62, 2.1, fz + 0.06, night);
  add(box(0.22, 0.14, 0.02, stdMat({ color: '#2b2e31' })), 2.62, 1.75, fz + 0.045, false);
  return g;
}

function buildTree(h, hue, seed) {
  const g = new THREE.Group(), r = mulberry32(seed);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.025, h * 0.045, h * 0.45, 8), stdMat({ color: '#6b5240', roughness: 1 }));
  trunk.position.y = h * 0.225; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 4; i++) {
    const rad = h * (0.26 - i * 0.03);
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), stdMat({ color: new THREE.Color(hue).offsetHSL((r() - .5) * .03, 0, (r() - .5) * .08), roughness: .9, flatShading: true }));
    m.position.set((r() - .5) * h * 0.18, h * (0.5 + i * 0.13), (r() - .5) * h * 0.18); m.castShadow = true; g.add(m);
  }
  return g;
}

function buildBush(rad, hue, seed) {
  const g = new THREE.Group(), r = mulberry32(seed);
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rad * (0.7 + r() * 0.4), 1), stdMat({ color: new THREE.Color(hue).offsetHSL(0, 0, (r() - .5) * .08), roughness: .95, flatShading: true }));
    m.position.set((i - 1) * rad * 0.8, rad * 0.6, (r() - .5) * rad * 0.5); m.scale.y = 0.8; m.castShadow = true; g.add(m);
  }
  return g;
}

/* ============================================================
   Nálada (deň / podvečer), nebo, moderný dom a rekvizity
   ============================================================ */
const MOODS = {
  day:     { fog: '#e4ece3', hemiSky: '#e6f0ff', hemiGround: '#8d9482', hemi: 1.5, sun: '#fff3dc', sunI: 2.2, dir: [0.9, 1.5, 1.1], exp: 1.05, grass: '#cdd9b8', night: false },
  evening: { fog: '#e6bd9e', hemiSky: '#9fb0e0', hemiGround: '#8a7a70', hemi: 1.45, sun: '#ffb877', sunI: 2.5, dir: [1.5, 0.55, 0.6], exp: 1.12, grass: '#c4c2a2', night: true },
};

function makeSkyDome(mood) {
  const W = 1024, H = 512, c = mkCanvas(W, H), g = c.getContext('2d'), r = mulberry32(mood === 'day' ? 4 : 8);
  const ev = mood === 'evening';
  const gr = g.createLinearGradient(0, 0, 0, H / 2);
  if (ev) { gr.addColorStop(0, '#34457c'); gr.addColorStop(.55, '#8d86b0'); gr.addColorStop(.85, '#e4a58a'); gr.addColorStop(1, '#f3c697'); }
  else { gr.addColorStop(0, '#6aa6e0'); gr.addColorStop(.55, '#b9d8ef'); gr.addColorStop(.9, '#e6f0f0'); gr.addColorStop(1, '#eef4ef'); }
  g.fillStyle = gr; g.fillRect(0, 0, W, H / 2);
  g.fillStyle = ev ? '#c9b49a' : '#d5e0cf'; g.fillRect(0, H / 2, W, H / 2);
  if (ev) { const rg = g.createRadialGradient(W * .72, H / 2, 10, W * .72, H / 2, 300); rg.addColorStop(0, 'rgba(255,200,120,.75)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H / 2); }
  // oblaky
  for (let i = 0; i < 30; i++) {
    const cx = r() * W, cy = H * (.1 + .26 * r()), s = .6 + r() * 1.1;
    for (let k = 0; k < 8; k++) {
      const x = cx + (r() - .5) * 120 * s, y = cy + (r() - .5) * 10 * s, rx = (26 + r() * 50) * s, ry = (8 + r() * 14) * s;
      const rg = g.createRadialGradient(x, y, 1, x, y, rx);
      rg.addColorStop(0, ev ? 'rgba(255,214,190,.55)' : 'rgba(255,255,255,.65)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y); g.fillStyle = rg; g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore();
    }
  }
  // vzdialený les a kopce
  const layer = (col, base, amp, f1, f2, off) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H / 2 + 40);
    for (let x = 0; x <= W; x += 4) g.lineTo(x, H / 2 - base - amp * (Math.sin(x * f1 + off) * .6 + Math.sin(x * f2 + off * 2) * .4 + 1) / 2 - r() * 1.2);
    g.lineTo(W, H / 2 + 40); g.fill();
  };
  layer(ev ? '#6d6a84' : '#a9c0ba', 1, 16, .011, .031, 1);
  layer(ev ? '#3c4a47' : '#7c9a78', 0, 8, .05, .13, 3);
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeLawnStripes() {
  const c = mkCanvas(64, 64), g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, 0, 32, 64);
  g.fillStyle = 'rgba(0,30,0,.07)'; g.fillRect(32, 0, 32, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowMat(on, color = '#ffd58a') {
  return stdMat({ color: on ? '#fff3d0' : '#e8e6df', emissive: color, emissiveIntensity: on ? 1.6 : 0, roughness: .4 });
}

function wallLamp(g, x, y, z, night) {
  const m = stdMat({ color: '#2b2e31', roughness: .5 });
  const a = box(0.1, 0.16, 0.08, m); a.position.set(x, y, z); g.add(a);
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), glowMat(night)); l.position.set(x, y - 0.14, z + 0.05); g.add(l);
}

function buildModernHouse(tex, night) {
  const g = new THREE.Group();
  const W = 9, D = 6.6;
  const white = stdMat({ map: tex.plaster, color: '#ffffff', roughness: .9 });
  const anth = stdMat({ color: '#3a4047', roughness: .75 });
  const wood = stdMat({ color: '#a8754b', roughness: .7 });
  const frame = stdMat({ color: '#1f2326', roughness: .5 });
  const glass = stdMat({ color: night ? '#3a4a5a' : '#7aa3bf', roughness: .1, metalness: .6, emissive: '#ffcf86', emissiveIntensity: night ? .55 : 0 });
  const add = (m, x, y, z, sh = true) => { m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; g.add(m); return m; };
  add(box(W + 0.1, 0.3, D + 0.1, stdMat({ color: '#5d6063', roughness: .9 })), 0, 0.15, 0);
  add(box(W, 3.0, D, white), 0, 1.5, 0);
  add(box(W + 0.35, 0.2, D + 0.35, anth), 0, 3.1, 0);
  // poschodie (konzola nad vchodom)
  const UW = 5.6, UD = D + 0.7, ux = 1.5, uz = 0.35;
  add(box(UW, 2.7, UD, anth), ux, 3.2 + 1.35, uz);
  add(box(UW + 0.3, 0.22, UD + 0.3, white), ux, 5.9 + 0.11, uz);
  const fzU = uz + UD / 2, fz = D / 2;
  const pane = (x, y, w, h, z) => {
    add(box(w + 0.12, h + 0.12, 0.08, frame), x, y, z + 0.04, false);
    add(box(w, h, 0.1, glass), x, y, z + 0.06, false);
    add(box(0.04, h, 0.12, frame), x, y, z + 0.07, false);
  };
  pane(-2.0, 1.55, 3.6, 2.1, fz);          // veľké okno v obývačke
  pane(ux - 0.2, 4.55, 4.4, 1.15, fzU);    // pásové okno
  add(box(1.05, 2.35, 0.1, anth), 2.25, 1.28, fz + 0.05, false);       // dvere
  add(box(1.5, 2.9, 0.09, wood), 3.55, 1.5, fz + 0.045, false);        // drevený obklad
  add(box(0.04, 1.4, 0.06, stdMat({ color: '#c9ccd0', metalness: .8, roughness: .3 })), 2.65, 1.2, fz + 0.14, false);
  wallLamp(g, 1.45, 2.45, fz + 0.06, night);
  // bočné okno a komín
  add(box(0.1, 1.5, 1.6, glass), W / 2 + 0.03, 1.6, -0.6, false);
  add(box(0.5, 1.1, 0.5, anth), -2.6, 6.45, -1.5);
  return g;
}

function buildCar(color) {
  const g = new THREE.Group();
  const paint = stdMat({ color, roughness: .35, metalness: .55 });
  const glass = stdMat({ color: '#1f2a33', roughness: .1, metalness: .7 });
  const black = stdMat({ color: '#15171a', roughness: .8 });
  const put = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  put(box(4.3, 0.55, 1.78, paint), 0, 0.62, 0);
  put(box(2.2, 0.5, 1.62, glass), -0.15, 1.12, 0);
  put(box(2.0, 0.07, 1.56, paint), -0.15, 1.4, 0);
  put(box(0.5, 0.2, 1.7, paint), 1.55, 0.96, 0);
  [[1.35, .82], [1.35, -.82], [-1.3, .82], [-1.3, -.82]].forEach(([x, z]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18), black); w.rotation.x = Math.PI / 2; put(w, x, 0.34, z);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 12), stdMat({ color: '#b9bec2', metalness: .8, roughness: .3 })); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.34, z); g.add(hub);
  });
  const hl = stdMat({ color: '#fff', emissive: '#fff4d0', emissiveIntensity: .3 }), tl = stdMat({ color: '#a52020', emissive: '#d02020', emissiveIntensity: .35 });
  put(box(0.06, 0.12, 0.35, hl), 2.16, 0.7, 0.6); put(box(0.06, 0.12, 0.35, hl), 2.16, 0.7, -0.6);
  put(box(0.06, 0.12, 0.45, tl), -2.16, 0.74, 0.6); put(box(0.06, 0.12, 0.45, tl), -2.16, 0.74, -0.6);
  return g;
}

function buildStreetLamp(night) {
  const g = new THREE.Group(), m = stdMat({ color: '#3b4046', roughness: .5, metalness: .5 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 5.2, 10), m); pole.position.y = 2.6; pole.castShadow = true; g.add(pole);
  const arm = box(1.1, 0.06, 0.06, m); arm.position.set(0.5, 5.15, 0); g.add(arm);
  const head = box(0.5, 0.12, 0.22, glowMat(night, '#ffd9a0')); head.position.set(1.0, 5.1, 0); g.add(head);
  if (night) { const pl = new THREE.PointLight('#ffcf8a', 22, 16, 1.6); pl.position.set(1.0, 4.8, 0); g.add(pl); }
  return g;
}

function buildFlowerBed(w, seed) {
  const g = new THREE.Group(), r = mulberry32(seed);
  const soil = box(w, 0.18, 0.55, stdMat({ color: '#4a3322', roughness: 1 })); soil.position.y = 0.09; soil.receiveShadow = true; g.add(soil);
  const n = Math.round(w * 22), im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 7, 6), stdMat({ roughness: .8 }), n);
  const cols = ['#e85d75', '#f4c542', '#ffffff', '#b46ad8', '#ff8a3d'], tmp = new THREE.Object3D(), col = new THREE.Color();
  for (let i = 0; i < n; i++) {
    tmp.position.set((r() - .5) * (w - 0.1), 0.24 + r() * 0.16, (r() - .5) * 0.45); tmp.scale.setScalar(0.7 + r() * 0.8); tmp.updateMatrix();
    im.setMatrixAt(i, tmp.matrix); col.set(r() > .35 ? cols[Math.floor(r() * cols.length)] : '#3f8a3a'); im.setColorAt(i, col);
  }
  im.castShadow = true; g.add(im);
  return g;
}

/**
 * Rozloženie okolia. Pri vlastnom tvare ('fence' / 'bed') je pevné v súradniciach sveta,
 * aby ho videl aj 2D editor; inak sa prispôsobí rozmerom konštrukcie (box3).
 */
function envLayout(box3, fixedKind) {
  if (fixedKind === 'fence') {
    return { hx: 0, hz: -9, hs: 1, zf: 6.5, cx: 0, R: 60,
      trees: [[-11.5, -7.5, 6.2, '#4f8a3c'], [11.5, -9.5, 7.2, '#5a9444'], [15, -14, 5.4, '#477f38'], [-18, -13, 6.8, '#5a9444']] };
  }
  if (fixedKind === 'bed') {
    return { hx: 0, hz: -5.5, hs: 0.75, zf: 4.2, cx: 0, R: 60,
      trees: [[-6.5, -6, 4.5, '#4f8a3c'], [6.5, -7, 5.2, '#5a9444'], [11, -12, 5.5, '#477f38']] };
  }
  const cx = (box3.min.x + box3.max.x) / 2, sx = box3.max.x - box3.min.x;
  const hs = sx < 8 ? 0.75 : 1, hx = cx, hz = box3.min.z - 6.9 * hs;
  return { hx, hz, hs, zf: box3.max.z + 2.4, cx, R: Math.max(sx, 14) / 2 + 40,
    trees: [[hx - 9.5 * hs - 2, hz + 1.5, 6.2, '#4f8a3c'], [hx + 9 * hs + 2.5, hz - 0.5, 7.2, '#5a9444'], [hx + 15, hz - 5, 5.4, '#477f38'], [hx - 18, hz - 4, 6.8, '#5a9444']] };
}

/** Postaví okolie – dom za plotom, chodník a cesta pred ním, stromy. */
function buildEnvironment(stage, box3, fixedKind) {
  const grp = new THREE.Group();
  if (!stage.envTex) stage.envTex = { roof: makeRoofTex(), plaster: makePlasterTex(), asphalt: makeAsphaltTex(), paving: makePavingTex() };
  const tex = stage.envTex;
  const L = envLayout(box3, fixedKind), { hx, hz, hs, zf, cx, R } = L;
  const night = !!stage.night;
  const house = buildHouse(tex, stage.houseStyle || 'klasicky', night);
  house.scale.setScalar(hs); house.position.set(hx, 0, hz);
  grp.add(house);
  const pav = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, 2), stdMat({ map: tex.paving, roughness: .9 }));
  tex.paving.repeat.set(R * 2 / 1.5, 1); pav.rotation.x = -Math.PI / 2; pav.position.set(cx, 0.012, zf + 1.1); pav.receiveShadow = true; grp.add(pav);
  const curb = new THREE.Mesh(new THREE.BoxGeometry(R * 2, 0.12, 0.16), stdMat({ color: '#c9cac6', roughness: .9 }));
  curb.position.set(cx, 0.06, zf + 2.2); curb.receiveShadow = true; grp.add(curb);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, 7), stdMat({ map: tex.asphalt, roughness: .95 }));
  tex.asphalt.repeat.set(R * 2 / 4, 2); road.rotation.x = -Math.PI / 2; road.position.set(cx, 0.008, zf + 5.8); road.receiveShadow = true; grp.add(road);
  const dashMat = stdMat({ color: '#e9e9e4', roughness: .8 });
  for (let x = cx - R; x < cx + R; x += 4) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.14), dashMat); d.rotation.x = -Math.PI / 2; d.position.set(x + 1, 0.013, zf + 5.8); grp.add(d); }
  // pruhy na trávniku
  if (!stage.lawnTex) stage.lawnTex = makeLawnStripes();
  const lz0 = hz - 22, lz1 = zf - 0.05, lawn = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, lz1 - lz0), new THREE.MeshBasicMaterial({ map: stage.lawnTex, transparent: true, depthWrite: false }));
  stage.lawnTex.repeat.set(R, (lz1 - lz0) / 2); lawn.rotation.x = -Math.PI / 2; lawn.position.set(cx, 0.004, (lz0 + lz1) / 2); lawn.renderOrder = -1; grp.add(lawn);
  // autá, lampa, záhony
  const car1 = buildCar('#c4ccd2'); car1.position.set(cx + 7, 0, zf + 4.2); grp.add(car1);
  const car2 = buildCar('#2f4a6b'); car2.position.set(cx - 13, 0, zf + 7.4); car2.rotation.y = Math.PI; grp.add(car2);
  const lamp = buildStreetLamp(night); lamp.position.set(cx - 6, 0, zf + 1.7); grp.add(lamp);
  const fb = buildFlowerBed(2.0, 9); fb.position.set(hx - 2.1 * hs, 0, hz + (3.3 + 1.0) * hs); fb.scale.setScalar(hs); grp.add(fb);
  L.trees.forEach(([x, z, h, col], i) => { const tr = buildTree(h, col, 31 + i); tr.position.set(x, 0, z); grp.add(tr); });
  [[-3.6, 0.9], [-0.5, 0.9], [4.2, 1.1]].forEach(([dx, dz], i) => { const bu = buildBush(0.5, '#3d7d3a', 71 + i); bu.position.set(hx + dx * hs, 0, hz + (3.3 + dz) * hs); bu.scale.setScalar(hs); grp.add(bu); });
  return grp;
}

/* ============================================================
   UI konfigurátora
   ============================================================ */
class Configurator {
  constructor(root) {
    this.root = root;
    this.state = {};
    Object.entries(SCHEMAS).forEach(([k, v]) => { this.state[k] = JSON.parse(JSON.stringify(v.defaults)); });
    this.histories = { beton: [], pletivo: [], zahony: [] };
    this.type = root.dataset.initial || 'beton';
    this.controlsEl = $('[data-controls]', root);
    this.summaryEl = $('[data-summary]', root);
    this.tabs = $$('[data-type]', root);
    this.opts = { person: true, dims: true, house: true, style: 'klasicky', mood: 'day' };
    this.pending = false;

    this.initStage();
    this.bindTabs();
    this.bindToolbar();
    this.select(this.type, true);
  }

  initStage() {
    const canvas = $('[data-canvas]', this.root);
    const loading = $('[data-loading]', this.root);
    const fallback = $('[data-fallback]', this.root);
    try {
      const test = document.createElement('canvas');
      if (!(test.getContext('webgl2') || test.getContext('webgl'))) throw new Error('no webgl');
      this.stage = new Stage(canvas);
      loading.hidden = true;
    } catch (err) {
      console.warn('3D scéna sa nespustila:', err);
      loading.hidden = true; fallback.hidden = false; canvas.hidden = true;
      this.stage = null;
    }
  }

  bindTabs() {
    this.tabs.forEach(b => b.addEventListener('click', () => this.select(b.dataset.type)));
    $('[data-tabs]', this.root).addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const i = this.tabs.findIndex(t => t.dataset.type === this.type);
      const n = this.tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + this.tabs.length) % this.tabs.length];
      n.focus(); this.select(n.dataset.type);
    });
  }

  bindToolbar() {
    const st = () => this.stage;
    $$('[data-act]', this.root).forEach(btn => btn.addEventListener('click', () => {
      const a = btn.dataset.act;
      if (!st()) return;
      if (a === 'rotate') {
        st().controls.autoRotate = !st().controls.autoRotate;
        btn.classList.toggle('is-on', st().controls.autoRotate); btn.setAttribute('aria-pressed', st().controls.autoRotate);
      } else if (a === 'top') st().topView();
      else if (a === 'reset') st().resetView();
      else if (a === 'person') {
        this.opts.person = !this.opts.person; btn.classList.toggle('is-on', this.opts.person); btn.setAttribute('aria-pressed', this.opts.person);
        st().person.visible = this.opts.person; st().dirty = true;
      } else if (a === 'house') {
        this.opts.house = !this.opts.house; btn.classList.toggle('is-on', this.opts.house); btn.setAttribute('aria-pressed', this.opts.house);
        st().env.visible = this.opts.house; st().dirty = true;
      } else if (a === 'dims') {
        this.opts.dims = !this.opts.dims; btn.classList.toggle('is-on', this.opts.dims); btn.setAttribute('aria-pressed', this.opts.dims);
        st().dims.visible = this.opts.dims; st().dirty = true;
      } else if (a === 'shot') this.snapshot();
    }));
    const stageEl = $('[data-stage]', this.root);
    stageEl.addEventListener('pointerdown', () => {
      if (this.stage && this.stage.controls.autoRotate) {
        this.stage.controls.autoRotate = false;
        const b = $('[data-act="rotate"]', this.root); b.classList.remove('is-on'); b.setAttribute('aria-pressed', 'false');
      }
    });
    $('[data-to-inquiry]', this.root).addEventListener('click', (e) => {
      const target = document.getElementById('cfg-dopyt');
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  }

  select(type, first = false) {
    if (!SCHEMAS[type]) type = 'beton';
    this.type = type;
    this.tabs.forEach(b => {
      const on = b.dataset.type === type;
      b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    });
    if (!first) {
      const u = new URL(location.href); u.searchParams.set('typ', type); history.replaceState(null, '', u);
    }
    this.renderControls();
    this.refresh(true);
  }

  renderControls() {
    const schema = SCHEMAS[this.type];
    const s = this.state[this.type];
    const wrap = this.controlsEl;
    wrap.innerHTML = '';
    this.editor = null;
    schema.fields(s).forEach(f => {
      const el = document.createElement('div');
      el.className = 'cfg-field cfg-field--' + f.type;
      el.dataset.fid = f.id;
      const id = `cfg-${this.type}-${f.id}`;
      if (f.type === 'range') {
        el.innerHTML = `<div class="cfg-label"><label for="${id}">${f.label}</label><output id="${id}-out">${fmt(s[f.id])}${f.unit || ''}</output></div>
          <input type="range" id="${id}" min="${f.min}" max="${f.max}" step="${f.step}" value="${s[f.id]}">`;
        const inp = $('input', el), out = $('output', el);
        const paint = () => { inp.style.setProperty('--p', ((inp.value - f.min) / (f.max - f.min) * 100) + '%'); };
        paint();
        inp.addEventListener('input', () => { s[f.id] = parseFloat(inp.value); out.textContent = fmt(s[f.id]) + (f.unit || ''); paint(); this.refresh(); });
      } else if (f.type === 'seg' || f.type === 'swatch') {
        el.innerHTML = `<div class="cfg-label"><span id="${id}-l">${f.label}</span></div><div class="${f.type === 'seg' ? 'seg' : 'sw'}" role="radiogroup" aria-labelledby="${id}-l"></div>`;
        const grp = $('[role=radiogroup]', el);
        f.options.forEach(o => {
          const b = document.createElement('button');
          b.type = 'button'; b.setAttribute('role', 'radio');
          const on = String(s[f.id]) === String(o.v);
          b.setAttribute('aria-checked', on); b.className = (f.type === 'seg' ? 'seg-btn' : 'sw-btn') + (on ? ' is-on' : '');
          b.innerHTML = f.type === 'seg'
            ? `${o.l}${o.extra ? '<small>príplatok</small>' : ''}`
            : `<i style="background:${o.hex}"></i><span>${o.l}${o.extra ? '<small>príplatok</small>' : ''}</span>`;
          b.addEventListener('click', () => {
            s[f.id] = o.v;
            this.afterChange(f.id);
          });
          grp.appendChild(b);
        });
      } else if (f.type === 'editor') {
        el.innerHTML = `<div class="cfg-label"><span>${f.label}</span></div><div class="pe-host"></div>`;
        this.editor = new PathEditor($('.pe-host', el), { s, mode: f.mode, hist: this.histories[this.type], onChange: (re) => this.refresh(re) });
      } else if (f.type === 'toggle') {
        el.innerHTML = `<label class="tgl"><input type="checkbox" id="${id}" ${s[f.id] ? 'checked' : ''}><span class="tgl-ui" aria-hidden="true"></span><span class="tgl-t"><strong>${f.label}</strong>${f.sub ? `<small>${f.sub}</small>` : ''}</span></label>`;
        $('input', el).addEventListener('change', (e) => { s[f.id] = e.target.checked; this.afterChange(f.id); });
      }
      if (f.hint) { const h = document.createElement('p'); h.className = 'cfg-help'; h.textContent = f.hint; el.appendChild(h); }
      wrap.appendChild(el);
    });
    this.renderEnvControls(wrap);
  }

  renderEnvControls(wrap) {
    const box = document.createElement('div');
    box.className = 'cfg-env';
    box.innerHTML = '<p class="cfg-sum-sub">Prostredie (len vizualizácia)</p>';
    const mk = (label, key, options, apply) => {
      const el = document.createElement('div');
      el.className = 'cfg-field cfg-field--seg';
      el.innerHTML = `<div class="cfg-label"><span>${label}</span></div><div class="seg" role="radiogroup" aria-label="${label}"></div>`;
      const grp = $('.seg', el);
      options.forEach(o => {
        const b = document.createElement('button');
        b.type = 'button'; b.setAttribute('role', 'radio'); b.textContent = o.l;
        const on = this.opts[key] === o.v;
        b.className = 'seg-btn' + (on ? ' is-on' : ''); b.setAttribute('aria-checked', on);
        b.addEventListener('click', () => {
          this.opts[key] = o.v;
          $$('.seg-btn', grp).forEach(x => { x.classList.remove('is-on'); x.setAttribute('aria-checked', 'false'); });
          b.classList.add('is-on'); b.setAttribute('aria-checked', 'true');
          apply(o.v);
        });
        grp.appendChild(b);
      });
      box.appendChild(el);
    };
    mk('Dom', 'style', [{ v: 'klasicky', l: 'Klasický' }, { v: 'moderny', l: 'Moderný' }], (v) => { if (this.stage) this.stage.houseStyle = v; this.refresh(); });
    mk('Denná doba', 'mood', [{ v: 'day', l: 'Deň' }, { v: 'evening', l: 'Podvečer' }], (v) => { if (this.stage) { this.stage.setMood(v); } this.refresh(); });
    wrap.appendChild(box);
  }

  afterChange(id) {
    // zmena druhu pletiva ovplyvní ostatné polia – vykresli panel znova (a zachovaj fokus)
    const a = document.activeElement;
    const fid = a && a.closest ? (a.closest('[data-fid]') || {}).dataset : null;
    this.normalize();
    this.renderControls();
    if (fid && fid.fid) {
      const sel = $(`[data-fid="${fid.fid}"] .is-on, [data-fid="${fid.fid}"] input`, this.controlsEl);
      if (sel) sel.focus({ preventScroll: true });
    }
    this.refresh(id === 'shape');
  }

  normalize() {
    const s = this.state[this.type];
    if (this.type === 'pletivo') {
      if (s.kind === '2d' && s.color === 'zinok') s.color = 'zelena';
      if (s.gate && s.shape !== 'vlastny' && s.length < 3) s.length = 3;
    }
  }

  refresh(reframe = false) {
    if (this.pending && !reframe) return;
    this.pending = true;
    requestAnimationFrame(() => {
      this.pending = false;
      this.rebuild(reframe);
      this.renderSummary();
    });
  }

  rebuild(reframe) {
    const s = this.state[this.type];
    let grp;
    const st = this.stage;
    if (!st) { // bez 3D – len metriky
      const dummy = { userData: {} };
      this.metrics = this.computeMetricsFallback();
      return;
    }
    st.clearGroup(st.content);
    try {
      if (this.type === 'beton') grp = buildBeton(st, s);
      else if (this.type === 'pletivo') grp = buildPletivo(st, s);
      else grp = buildZahony(st, s);
    } catch (err) { console.error(err); return; }
    st.content.add(grp);
    this.metrics = grp.userData.metrics;
    const box3 = new THREE.Box3().setFromObject(grp);
    // postava vedľa konštrukcie
    const px = box3.min.x + Math.min(1.8, (box3.max.x - box3.min.x) * 0.2);
    const pz = box3.max.z + 1.45;
    st.person.position.set(Math.max(box3.min.x + 0.8, px), 0, pz);
    st.person.rotation.y = 0.35;
    st.person.visible = this.opts.person;
    st.dims.visible = this.opts.dims;
    st.clearGroup(st.env);
    const cs = this.state[this.type];
    const custom = this.type === 'zahony' ? cs.shape === 'custom' : cs.shape === 'vlastny';
    st.env.add(buildEnvironment(st, box3, custom ? (this.type === 'zahony' ? 'bed' : 'fence') : null));
    st.env.visible = this.opts.house;
    st.setDims(this.metrics.dims, Math.min(2.6, Math.max(1, Math.max(box3.max.x - box3.min.x, 6) / 9)));
    const fb = box3.clone();
    if (this.opts.house && st.env.children[0] && st.env.children[0].children[0]) fb.expandByObject(st.env.children[0].children[0]);
    st.frame(fb, !!reframe);
    st.dirty = true;
  }

  computeMetricsFallback() {
    // jednoduchý výpočet bez three (ak WebGL nie je k dispozícii)
    const s = this.state[this.type];
    if (this.type === 'beton') {
      const bays = Math.ceil(s.length / 2), n = Math.round(s.height / 0.5);
      return { rows: [['Dĺžka', fmt(s.length) + ' m'], ['Výška', fmt(s.height) + ' m'], ['Prevedenie', s.sides === 'obojstranne' ? 'Obojstranné' : 'Jednostranné'], ['Farba', (CONCRETE_COLORS.find(c => c.v === s.color) || {}).l]],
        material: [['Betónové dosky', `${bays * n} ks`], ['Betónové stĺpiky', `${bays + 1} ks`]] };
    }
    if (this.type === 'pletivo') {
      const h = s.kind === '3d' ? s.height3d : s.height2d;
      return { rows: [['Druh', s.kind === '3d' ? '3D panely' : 'Rolované pletivo'], ['Dĺžka', fmt(s.length) + ' m'], ['Výška', fmt(h, 2) + ' m'], ['Farba', WIRE_COLORS[s.color].l]], material: [] };
    }
    return { rows: [['Dĺžka', fmt(s.length) + ' m'], ['Šírka', fmt(s.width) + ' m'], ['Tvar', s.shape]], material: [] };
  }

  renderSummary() {
    const m = this.metrics; if (!m) return;
    const title = SCHEMAS[this.type].title;
    const rowsHtml = m.rows.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
    const matHtml = m.material && m.material.length
      ? `<h3 class="cfg-sum-sub">Orientačný materiál</h3><dl class="cfg-dl cfg-dl--mat">${m.material.map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>` : '';
    this.summaryEl.innerHTML = `<h2 class="cfg-sum-title">Váš návrh: ${title}</h2><dl class="cfg-dl">${rowsHtml}</dl>${matHtml}`;

    // do formulára
    const summary = [...m.rows, ...(m.material || []).map(r => ['Materiál – ' + r[0], r[1]])];
    const st = this.state[this.type];
    if ((st.shape === 'vlastny' || st.shape === 'custom') && Array.isArray(st.path) && st.path.length) {
      summary.push(['Body trasy (x ; z v m)', st.path.map(p => `${fmt(p[0], 2)} ; ${fmt(p[1], 2)}`).join(' → ') + (st.closed || st.shape === 'custom' ? ' → späť na začiatok' : '')]);
    }
    const payload = { type: title, summary };
    const field = $('[data-config-field]');
    if (field) field.value = JSON.stringify(payload);
    const recap = $('[data-recap]');
    if (recap) recap.innerHTML = `<div class="recap"><strong>${title}</strong><ul>${m.rows.map(r => `<li><span>${r[0]}</span>${r[1]}</li>`).join('')}</ul><a class="link-arrow" href="#" data-back>Upraviť návrh</a></div>`;
    const back = recap && $('[data-back]', recap);
    if (back) back.addEventListener('click', (e) => { e.preventDefault(); this.root.scrollIntoView({ behavior: 'smooth' }); });
  }

  /** Obrázky pre dopyt: 3D scéna a (pri vlastnom tvare) pôdorys trasy. */
  async captureImages() {
    const out = { scene: null, plan: null };
    try {
      const st = this.stage;
      if (st) {
        st.renderer.render(st.scene, st.camera);
        out.scene = await (await fetch(st.canvas.toDataURL('image/jpeg', 0.85))).blob();
      }
      const s = this.state[this.type];
      if (this.editor && (s.shape === 'vlastny' || s.shape === 'custom')) out.plan = await this.editor.renderPlan();
    } catch (err) { console.warn('Obrázok návrhu sa nepodarilo vytvoriť', err); }
    return out;
  }

  snapshot() {
    const st = this.stage; if (!st) return;
    st.renderer.render(st.scene, st.camera);
    const url = st.canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url; a.download = `plotstav-navrh-${this.type}.png`;
    document.body.appendChild(a); a.click(); a.remove();
  }
}

/* ============================================================
   Štart
   ============================================================ */
const root = document.querySelector('[data-configurator]');
if (root) {
  const q = new URLSearchParams(location.search).get('typ');
  if (q && SCHEMAS[q]) root.dataset.initial = q;
  window.plotstavConfigurator = new Configurator(root);
}
