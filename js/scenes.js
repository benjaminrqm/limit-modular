/* Limit Modular — escenas 3D (Three.js): ruta, portal y obra.
   Unidades en metros. Contenedor 20' = 6,06 × 2,59 × 2,44. El camión avanza hacia +x. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const seg = (p, a, b) => clamp((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const eo = t => 1 - Math.pow(1 - t, 3);
const ei = t => t * t * t;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

const L = 6.06, H = 2.59, W = 2.44, R = 0.5;          // contenedor y radio de rueda
const GOLD = 0xB8975A, STEEL = 0xA7ADB5, GRAF = 0x111318;

/* ---------- texturas dibujadas en canvas ---------- */
function tex(w, h, draw, rep = [1, 1], srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8;
  return t;
}
function corrugate(x, w, h, base, hi, lo, step = 16) {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < w / step; i++) {
    const g = x.createLinearGradient(i * step, 0, i * step + step, 0);
    g.addColorStop(0, hi); g.addColorStop(.45, base); g.addColorStop(.6, lo); g.addColorStop(1, base);
    x.fillStyle = g; x.fillRect(i * step, 0, step, h);
  }
}
function noise(x, w, h, n, a) {
  for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * a})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
}
function isotype(x, ox, oy, s, steel = '#A7ADB5', gold = '#B8975A') { // caja de 100 unidades
  const u = s / 100;
  x.fillStyle = gold; x.fillRect(ox, oy + 66 * u, 100 * u, 34 * u);
  x.fillStyle = steel; x.fillRect(ox, oy, 30 * u, 60 * u);
  x.fillRect(ox + 36 * u, oy, 64 * u, 6 * u); x.fillRect(ox + 36 * u, oy + 54 * u, 64 * u, 6 * u);
  x.fillRect(ox + 36 * u, oy, 6 * u, 60 * u); x.fillRect(ox + 94 * u, oy, 6 * u, 60 * u);
}
function rails(x, w, h) { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, w, h * .045); x.fillRect(0, h * .955, w, h * .045); }

let T = null; // texturas compartidas (se crean una vez)
function textures() {
  if (T) return T;
  T = {};
  T.corrDark = tex(512, 220, (x, w, h) => { corrugate(x, w, h, '#24282f', '#343943', '#15181d'); rails(x, w, h); }, [3, 1]);
  T.corrSteel = tex(512, 220, (x, w, h) => { corrugate(x, w, h, '#8f959d', '#b4b9c0', '#6c7179'); rails(x, w, h); }, [3, 1]);
  T.brand = tex(1024, 438, (x, w, h) => {
    corrugate(x, w, h, '#22262d', '#323741', '#14171c', 18); rails(x, w, h);
    x.fillStyle = '#B8975A'; x.fillRect(0, h - 40, w, 10);
    isotype(x, 150, 120, 190);
    x.font = '700 150px Montserrat, Avenir Next, Arial'; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
    if ('letterSpacing' in x) x.letterSpacing = '14px';
    x.fillText('LIMIT', 400, 236);
    x.font = '500 78px Montserrat, Avenir Next, Arial'; x.fillStyle = '#A7ADB5';
    if ('letterSpacing' in x) x.letterSpacing = '22px';
    x.fillText('MODULAR', 402, 312);
  });
  T.door = tex(256, 438, (x, w, h) => {
    corrugate(x, w, h, '#23272e', '#333842', '#14171c', 14); rails(x, w, h);
    x.fillStyle = '#8b9098'; [0.3, 0.7].forEach(f => { x.fillRect(w * f - 5, 10, 10, h - 20); x.fillRect(w * f - 14, h * .5 - 6, 28, 12); });
  });
  T.road = tex(1024, 256, (x, w, h) => {
    x.fillStyle = '#2a2c31'; x.fillRect(0, 0, w, h); noise(x, w, h, 9000, .12);
    x.fillStyle = '#e9e6df'; x.fillRect(0, 18, w, 7); x.fillRect(0, h - 25, w, 7);
    x.fillRect(0, h / 2 - 4, w * .38, 8);
  }, [25, 1]);
  T.gravel = tex(512, 512, (x, w, h) => { x.fillStyle = '#24262b'; x.fillRect(0, 0, w, h); noise(x, w, h, 26000, .18); }, [40, 40]);
  T.lattice = tex(128, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.strokeStyle = '#d4ad5f'; x.lineCap = 'square';
    x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12);
    x.lineWidth = 7; x.beginPath(); x.moveTo(8, 8); x.lineTo(w - 8, h - 8); x.moveTo(w - 8, 8); x.lineTo(8, h - 8); x.stroke();
  });
  T.facade = tex(1024, 438, (x, w, h) => {      // como sus módulos reales: acero negro corrugado, ventanas con marco madera y rejas
    corrugate(x, w, h, '#1c1e22', '#2c2f35', '#101114', 16); rails(x, w, h);
    [[90, 230], [420, 360], [850, 120]].forEach(([wx, ww]) => {
      const y0 = 110, wh = 200;
      x.fillStyle = '#121316'; x.fillRect(wx - 12, y0 - 12, ww + 24, wh + 24);
      x.fillStyle = '#7a3a22'; x.fillRect(wx - 6, y0 - 6, ww + 12, wh + 12);           // marco color madera
      const g = x.createLinearGradient(0, y0, 0, y0 + wh); g.addColorStop(0, '#9fb4c8'); g.addColorStop(.55, '#d9d6cc'); g.addColorStop(1, '#6f7a70');
      x.fillStyle = g; x.fillRect(wx, y0, ww, wh);
      x.fillStyle = 'rgba(255,236,200,.18)'; x.fillRect(wx, y0, ww, wh);
      x.fillStyle = '#7a3a22'; x.fillRect(wx + ww / 2 - 4, y0, 8, wh);
      x.fillStyle = '#0d0e10'; for (let i = 1; i < 9; i++) x.fillRect(wx - 8, y0 + i * wh / 9 - 4, ww + 16, 8); // rejas horizontales
    });
    x.fillStyle = '#ffe9b8'; [[350, 70], [800, 70]].forEach(([lx, ly]) => { x.fillRect(lx, ly, 18, 26); });    // faroles
  });
  T.end = tex(512, 438, (x, w, h) => { corrugate(x, w, h, '#1c1e22', '#2c2f35', '#101114', 16); rails(x, w, h); });
  T.wood = tex(512, 512, (x, w, h) => {
    for (let i = 0; i < 16; i++) { x.fillStyle = `hsl(32,${28 + Math.random() * 8}%,${48 + Math.random() * 8}%)`; x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, i * 32, w, 2); }
    noise(x, w, h, 4000, .08);
  }, [2, 2]);
  T.sky = tex(16, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#07080b'); g.addColorStop(.55, '#161a22'); g.addColorStop(.8, '#3b3631'); g.addColorStop(1, '#4a3d2c');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  T.sky.wrapS = T.sky.wrapT = THREE.ClampToEdgeWrapping;
  T.window = tex(256, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#cfe2f5'); g.addColorStop(.62, '#f4efe3'); g.addColorStop(.63, '#8f9a7d'); g.addColorStop(1, '#6d7760');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  });
  T.screen = tex(256, 160, (x, w, h) => { x.fillStyle = '#0d1016'; x.fillRect(0, 0, w, h); isotype(x, 90, 40, 76); });
  T.hills = tex(1024, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.fillStyle = '#101218'; x.beginPath(); x.moveTo(0, h);
    for (let i = 0; i <= 64; i++) x.lineTo(i * w / 64, h * (.35 + .3 * Math.sin(i * .7) * Math.sin(i * .23) + .12 * Math.sin(i * 2.1)));
    x.lineTo(w, h); x.fill();
  }, [3, 1]);
  return T;
}

const std = (o) => new THREE.MeshStandardMaterial(o);
const HIDE = new THREE.MeshBasicMaterial({ visible: false });
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m;
}
function rod(a, b, r, mat, parent) { // cilindro entre dos puntos
  const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), mat);
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); parent.add(m); return m;
}

/* ---------- contenedor de marca con puertas traseras ---------- */
function makeContainer(doors = true) {
  const t = textures(), g = new THREE.Group();
  const side = std({ map: t.brand, roughness: .55, metalness: .35 });
  const plain = std({ map: t.corrDark, roughness: .6, metalness: .35 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(L, H, W), [plain, doors ? HIDE : plain, plain, std({ color: 0x0c0d10 }), side, side]);
  body.castShadow = body.receiveShadow = true; g.add(body);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(L - .06, H - .06, W - .06),
    [std({ color: 0x111216, side: THREE.BackSide }), HIDE, std({ color: 0x0d0e11, side: THREE.BackSide }), std({ color: 0x1b1c20, side: THREE.BackSide }), std({ color: 0x131418, side: THREE.BackSide }), std({ color: 0x131418, side: THREE.BackSide })]);
  g.add(inner);
  const frame = std({ color: 0x0e1013, roughness: .5, metalness: .5 });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => box(.14, H + .02, .14, frame, sx * (L / 2 - .05), 0, sz * (W / 2 - .05), g));
  const dl = [];
  if (doors) {
    const dm = std({ map: t.door, roughness: .55, metalness: .35 });
    [1, -1].forEach(s => {
      const pivot = new THREE.Group(); pivot.position.set(-L / 2 - .02, 0, s * W / 2);
      box(.05, H - .04, W / 2, dm, 0, 0, -s * W / 4, pivot); g.add(pivot); dl.push({ pivot, s });
    });
  }
  return { group: g, doors: dl };
}

/* ---------- camión: cabina al frente (+x), ruedas con giro = distancia / radio ---------- */
function makeTruck(withContainer = true) {
  const g = new THREE.Group(), wheels = [];
  const paint = std({ color: 0x1d2027, roughness: .4, metalness: .55 });
  const dark = std({ color: 0x0b0c0e, roughness: .8 });
  const gold = std({ color: GOLD, roughness: .4, metalness: .6 });
  box(7.6, .32, 2.1, dark, -.35, 1.0, 0, g);                                  // chasis
  box(7.3, .12, 2.46, std({ color: 0x2a2d33, roughness: .7, metalness: .4 }), -.6, 1.2, 0, g); // plataforma
  const cab = new THREE.Group(); cab.position.set(4.55, 0, 0); g.add(cab);
  box(2.1, 1.9, 2.42, paint, 0, 2.05, 0, cab);
  box(1.7, .5, 2.3, paint, -.15, 3.22, 0, cab);
  box(.06, .9, 2.1, std({ color: 0x0a1018, roughness: .08, metalness: .9 }), 1.06, 2.45, 0, cab); // parabrisas
  box(2.12, .12, 2.44, gold, 0, 1.4, 0, cab);                                  // franja dorada
  box(.25, .5, 2.44, dark, 1.1, 1.1, 0, cab);                                   // parachoques
  const lamp = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffe7c0, emissiveIntensity: 3 });
  [-.85, .85].forEach(z => box(.06, .16, .34, lamp, 1.24, 1.55, z, cab));
  const tail = new THREE.MeshStandardMaterial({ color: 0x400, emissive: 0xff2a1a, emissiveIntensity: 2 });
  [-1.05, 1.05].forEach(z => box(.05, .12, .22, tail, -4.28, 1.05, z, g));
  const tire = std({ color: 0x121316, roughness: .9 }), hub = std({ color: 0x9aa0a8, roughness: .35, metalness: .8 });
  const tg = new THREE.CylinderGeometry(R, R, .36, 24).rotateX(Math.PI / 2), hg = new THREE.CylinderGeometry(.27, .27, .38, 16).rotateX(Math.PI / 2);
  [4.6, -1.7, -2.85].forEach(x => [-1.02, 1.02].forEach(z => {
    const w = new THREE.Group(); w.position.set(x, R, z);
    const m1 = new THREE.Mesh(tg, tire); m1.castShadow = true; w.add(m1); w.add(new THREE.Mesh(hg, hub));
    box(.5, .07, .39, dark, 0, 0, 0, w); box(.07, .5, .39, dark, 0, 0, 0, w);   // rayos: se ve el giro
    g.add(w); wheels.push(w);
  }));
  let cont = null;
  if (withContainer) { cont = makeContainer(true); cont.group.position.set(-.6, 1.26 + H / 2, 0); g.add(cont.group); }
  return { group: g, wheels, container: cont, roll(d) { wheels.forEach(w => w.rotation.z = -d / R); } };
}

function skyScene(fogNear, fogFar) {
  const s = new THREE.Scene(); s.background = textures().sky; s.fog = new THREE.Fog(0x1c1d22, fogNear, fogFar); return s;
}
function sun(scene, pos, size = 30, i = 2.2) {
  const d = new THREE.DirectionalLight(0xffe2b8, i); d.position.copy(pos); d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 160 });
  d.shadow.bias = -.0004; scene.add(d, d.target); return d;
}

/* =================== 1 · RUTA =================== */
function makeRuta() {
  const t = textures(), scene = skyScene(40, 230), camera = new THREE.PerspectiveCamera(30, 2, .1, 600);
  scene.add(new THREE.HemisphereLight(0xb7c6de, 0x2a2622, 1.9)); sun(scene, v3(-20, 30, 24), 20, 3.2);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), std({ map: t.gravel, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 9), std({ map: t.road, roughness: .95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, .01, .9); road.receiveShadow = true; scene.add(road);
  const hills = new THREE.Mesh(new THREE.PlaneGeometry(900, 60), new THREE.MeshBasicMaterial({ map: t.hills, transparent: true, fog: false })); hills.position.set(0, 10, -170); scene.add(hills);
  // defensas y postes de luz que pasan
  const postGeo = new THREE.BoxGeometry(.12, .8, .12), posts = new THREE.InstancedMesh(postGeo, std({ color: 0x8e939b, metalness: .6, roughness: .4 }), 44);
  scene.add(posts); box(400, .28, .06, std({ color: 0xb9bdc3, metalness: .7, roughness: .35 }), 0, .72, 5.9, scene);
  const poles = [];
  const pm = std({ color: 0x2b2e34, metalness: .6, roughness: .5 }), lm = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffd28a, emissiveIntensity: 4 });
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); box(.18, 8, .18, pm, 0, 4, 0, g); box(.12, .12, 2.4, pm, 0, 7.9, 1.1, g); box(.5, .14, .9, lm, 0, 7.8, 2.1, g); g.position.z = -4.8; scene.add(g); poles.push(g); }
  const truck = makeTruck(true); scene.add(truck.group);
  const m4 = new THREE.Matrix4();
  return {
    scene, camera,
    update(p, time) {
      const d = p * 230;                                              // metros recorridos
      truck.roll(d);
      truck.group.position.y = Math.sin(d * 2.1) * .012;
      t.road.offset.x = (d / 16) % 1;
      t.hills.offset.x = (d * .0012) % 1;
      for (let i = 0; i < 44; i++) { const x = ((i * 5 - d) % 220 + 220) % 220 - 110; m4.makeTranslation(x, .4, 5.9); posts.setMatrixAt(i, m4); }
      posts.instanceMatrix.needsUpdate = true;
      poles.forEach((g, i) => g.position.x = ((i * 28 - d * 1) % 252 + 252) % 252 - 126);
      const k = io(p);
      camera.position.set(lerp(11, -10, k), lerp(2.6, 3.6, k), lerp(12.5, 13.5, k));
      camera.lookAt(lerp(1.2, -.2, k), 2.0, 0);
      camera.filmOffset = camera.aspect > 1.3 ? -7 * (1 - k * .6) : 0; camera.updateProjectionMatrix();
    }
  };
}

/* =================== 3 · PORTAL =================== */
function makeInterior() {
  const t = textures(), scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0b0e);
  const camera = new THREE.PerspectiveCamera(58, 2, .05, 50);
  const lw = 5.9, lh = 2.45, ld = 2.3;
  const wall = std({ color: 0xe8e3da, roughness: .9 }), ceil = std({ color: 0xd9d6d0, roughness: .9 });
  const floor = std({ map: t.wood, roughness: .7 });
  const room = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, ld), [wall, wall, ceil, floor, wall, wall].map(m => { const c = m.clone(); c.side = THREE.BackSide; return c; }));
  room.position.y = lh / 2; room.receiveShadow = true; scene.add(room);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: t.window })); win.position.set(.6, 1.45, ld / 2 - .01); win.rotation.y = Math.PI; scene.add(win);
  const fr = std({ color: 0x15171b, roughness: .5, metalness: .4 });
  box(2.5, .06, .06, fr, .6, 2.05, ld / 2 - .03, scene); box(2.5, .06, .06, fr, .6, .85, ld / 2 - .03, scene); box(.06, 1.26, .06, fr, .6, 1.45, ld / 2 - .03, scene);
  const panel = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3dd, emissiveIntensity: 2.2 });
  [-1.4, 1.2].forEach(x => box(1.0, .03, .5, panel, x, lh - .02, 0, scene));
  const desk = std({ color: 0xcfc6b5, roughness: .6 }), blk = std({ color: 0x1b1d22, roughness: .6 });
  box(1.7, .05, .75, desk, 1.2, .75, -.7, scene); [[.45, -.38], [1.95, -.38], [.45, -1.02], [1.95, -1.02]].forEach(([x, z]) => box(.05, .73, .05, blk, x, .37, z, scene));
  box(.62, .38, .03, blk, 1.2, 1.1, -.95, scene);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.58, .34), new THREE.MeshBasicMaterial({ map: t.screen })); scr.position.set(1.2, 1.1, -.93); scene.add(scr);
  box(.5, .06, .5, blk, 1.2, .48, -.2, scene); box(.5, .55, .06, blk, 1.2, .78, .05, scene);
  box(.4, 1.9, 1.0, std({ color: 0xd7cfbf, roughness: .7 }), -2.6, .95, -.55, scene);
  [.45, .95, 1.45].forEach(y => box(.42, .03, 1.0, desk, -2.6, y, -.55, scene));
  box(.32, .36, .32, std({ color: 0x2a2d33 }), -1.7, .18, .8, scene);
  const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 1), std({ color: 0x4d6b45, roughness: .8, flatShading: true })); leaf.position.set(-1.7, .75, .8); scene.add(leaf);
  box(1.6, .06, .55, std({ color: GOLD, roughness: .5, metalness: .4 }), -.6, .02, 0, scene);
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0x6d6255, 1.4));
  const p1 = new THREE.PointLight(0xffe4bf, 6, 0, 1.4); p1.position.set(-1.2, 2.2, 0); scene.add(p1);
  const p2 = new THREE.PointLight(0xffe4bf, 6, 0, 1.4); p2.position.set(1.3, 2.2, 0); scene.add(p2);
  const d = new THREE.DirectionalLight(0xfff0d8, 1.8); d.position.set(.6, 3, 6); scene.add(d);
  return { scene, camera };
}
function makePortal() {
  const t = textures(), scene = skyScene(30, 140), camera = new THREE.PerspectiveCamera(40, 2, .05, 400);
  scene.add(new THREE.HemisphereLight(0x8ea3c2, 0x0b0c10, .7)); sun(scene, v3(-30, 26, 18), 22, 1.2);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std({ map: t.gravel, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const flood = new THREE.SpotLight(0xffd9a0, 900, 60, .5, .6, 1.6); flood.position.set(-16, 8, 7); flood.target.position.set(-3.6, 2, 0); flood.castShadow = true; scene.add(flood, flood.target);
  const truck = makeTruck(true); scene.add(truck.group);
  // patio con contenedores apilados al fondo
  [[-4, 0, -9], [3, 0, -9], [-4, 1, -9], [12, 0, -10], [-14, 0, 9], [-14, 1, 9], [9, 0, 10]].forEach(([x, lvl, z]) => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(L, H, W), std({ map: lvl ? t.corrSteel : t.corrDark, roughness: .6, metalness: .3 })); c.position.set(x, H / 2 + lvl * H, z); c.castShadow = c.receiveShadow = true; scene.add(c);
  });
  const inside = makeInterior();
  const doors = truck.container.doors, rear = -.6 - L / 2;
  let useInterior = false;
  return {
    scene, camera,
    get active() { return useInterior ? inside : this._ext; },
    _ext: { scene, camera },
    update(p, time) {
      const open = io(seg(p, .26, .48)) * 1.95;
      doors.forEach(d => d.pivot.rotation.y = d.s * open);
      useInterior = p >= .76;
      if (!useInterior) {
        const a = io(seg(p, 0, .3)), b = io(seg(p, .44, .74));
        const x = lerp(lerp(-19, -13, a), .4, b), y = lerp(lerp(4.2, 2.5, a), 2.55, b), z = lerp(lerp(6.5, .3, a), 0, b);
        camera.position.set(x, y, z);
        camera.lookAt(lerp(rear, 6, b), lerp(2.2, 2.55, b), 0);
      } else {
        const k = io(seg(p, .76, 1));
        inside.camera.position.set(lerp(-2.6, -1.7, k), lerp(1.55, 1.62, k), lerp(.55, .2, k));
        inside.camera.lookAt(lerp(2.4, 2.6, k), lerp(1.15, 1.0, k), lerp(-.55, -.25, k));
      }
    }
  };
}

/* =================== 4 · OBRA (montaje + selector de niveles) =================== */
export const NIV = 5;                                   // niveles de 2 módulos
function makeObra(planTex) {
  const t = textures(), scene = skyScene(50, 220), camera = new THREE.PerspectiveCamera(34, 2, .1, 600);
  scene.add(new THREE.HemisphereLight(0xb7c6de, 0x2a2622, 1.8)); const sl = sun(scene, v3(-24, 40, 30), 28, 3.2);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), std({ map: t.gravel, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 7), std({ map: t.road, roughness: .95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, .01, 10); road.receiveShadow = true; scene.add(road);
  // fundación y trazado dorado del perímetro
  const slab = box(7.0, .3, 5.6, std({ color: 0x6f7176, roughness: .9 }), 0, .15, 0, scene);
  const lineM = new THREE.MeshBasicMaterial({ color: GOLD });
  const lines = [[0, -2.95, 7.2, 'x'], [3.65, 0, 6.0, 'z'], [0, 2.95, 7.2, 'x'], [-3.65, 0, 6.0, 'z']].map(([x, z, len, ax]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(ax == 'x' ? len : .08, .04, ax == 'z' ? len : .08), lineM); m.position.set(x, .33, z); scene.add(m); return { m, ax };
  });
  // grúa torre
  const MX = -9.5, MZ = -7.5, HT = 25;
  const latt = std({ map: t.lattice, alphaTest: .5, side: THREE.DoubleSide, roughness: .5, metalness: .4 });
  const mastT = t.lattice.clone(); mastT.repeat.set(1, HT / 1.6); mastT.needsUpdate = true;
  box(1.6, HT, 1.6, std({ map: mastT, alphaTest: .5, side: THREE.DoubleSide, roughness: .5, metalness: .4 }), MX, HT / 2, MZ, scene);
  box(3, .6, 3, std({ color: 0x5b5d62 }), MX, .3, MZ, scene);
  const slew = new THREE.Group(); slew.position.set(MX, HT, MZ); scene.add(slew);
  const jibT = t.lattice.clone(); jibT.repeat.set(26, 1); jibT.needsUpdate = true;
  box(34, 1.3, 1.3, std({ map: jibT, alphaTest: .5, side: THREE.DoubleSide, roughness: .5, metalness: .4 }), 7, .65, 0, slew);
  box(1.6, 4.5, 1.6, latt, 0, 3.5, 0, slew);
  box(3.2, 1.8, 1.8, std({ color: 0x77797e, roughness: .9 }), -8.5, -.2, 0, slew);
  box(1.4, 1.5, 1.4, std({ color: 0x2b2e34, roughness: .4, metalness: .5 }), 1.6, -.8, 1.4, slew);
  const tie = std({ color: 0xc9cdd3, metalness: .8, roughness: .3 });
  rod(v3(0, 5.6, 0), v3(23, 1.3, 0), .05, tie, slew); rod(v3(0, 5.6, 0), v3(-9.5, 1.3, 0), .05, tie, slew);
  const trolley = box(1.3, .4, 1.4, std({ color: 0x2b2e34, metalness: .5 }), 10, -.25, 0, slew);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 6).translate(0, -.5, 0), tie); scene.add(cable);
  const hook = new THREE.Group(); scene.add(hook);
  box(.6, .8, .5, std({ color: GOLD, roughness: .4, metalness: .5 }), 0, .4, 0, hook);
  const hk = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 8, 16, Math.PI * 1.5), tie); hk.position.y = -.15; hook.add(hk);
  const slingGeo = new THREE.BufferGeometry(); slingGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(24), 3));
  const slings = new THREE.LineSegments(slingGeo, new THREE.LineBasicMaterial({ color: 0xd8dbe0 })); scene.add(slings);
  // módulos: estructura de acero (planos para poder abrirlos) + fachada que llega tres niveles después
  const raw = std({ map: t.corrSteel, roughness: .55, metalness: .35, side: THREE.DoubleSide });
  const post = std({ color: 0x2b2e34, metalness: .5, roughness: .5 });
  const levels = [], mods = [];
  for (let k = 0; k < NIV; k++) {
    const lg = new THREE.Group(); scene.add(lg);
    const fac = std({ map: t.facade, roughness: .55, metalness: .25, emissive: 0x000000 });
    const end = std({ map: t.end, roughness: .6, metalness: .25 });
    levels.push({ g: lg, fac, open: 0, hover: 0 });
    for (let s = 0; s < 2; s++) {
      const m = new THREE.Group(); m.userData.level = k; lg.add(m);
      const z0 = s ? 1.235 : -1.235;
      const home = v3(0, .3 + k * (H + .02) + H / 2, z0);
      const add = (geo, mat, x, y, z, ry, rx) => { const p = new THREE.Mesh(geo, mat); p.position.set(x, y, z); if (ry) p.rotation.y = ry; if (rx) p.rotation.x = rx; p.castShadow = p.receiveShadow = true; p.userData.level = k; m.add(p); return p; };
      const long = new THREE.PlaneGeometry(L, H), short = new THREE.PlaneGeometry(W, H), top = new THREE.PlaneGeometry(L, W);
      const front = add(long, raw, 0, 0, W / 2, 0), back = add(long, raw, 0, 0, -W / 2, Math.PI);
      add(short, raw, L / 2, 0, 0, Math.PI / 2); add(short, raw, -L / 2, 0, 0, -Math.PI / 2);
      const roof = add(top, raw, 0, H / 2, 0, 0, -Math.PI / 2);
      const ft = planTex[k].clone(); ft.needsUpdate = true; ft.repeat.set(1, .5); ft.offset.set(0, s ? 0 : .5);
      add(top, std({ map: ft, roughness: .8 }), 0, -H / 2 + .03, 0, 0, -Math.PI / 2);
      [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { const pp = box(.12, H, .12, post, a * (L / 2 - .04), 0, b * (W / 2 - .04), m); pp.userData.level = k; });
      const clad = new THREE.Group(); clad.position.y = H / 2; m.add(clad);
      const cf = new THREE.Mesh(long, fac); cf.position.set(0, -H / 2, W / 2 + .04); clad.add(cf);
      const cb = new THREE.Mesh(long, fac); cb.position.set(0, -H / 2, -W / 2 - .04); cb.rotation.y = Math.PI; clad.add(cb);
      [1, -1].forEach(sx => { const ce = new THREE.Mesh(short, end); ce.position.set(sx * (L / 2 + .04), -H / 2, 0); ce.rotation.y = sx * Math.PI / 2; clad.add(ce); });
      clad.children.forEach(c => { c.userData.level = k; c.castShadow = true; });
      // al abrir el cajón se ocultan techo y muros que miran a la cámara (el trasero deja ver su planta)
      mods.push({ m, home, roof, front: [front, cf], clad, k, s });
    }
  }
  const truck = makeTruck(false); truck.group.position.z = 10; scene.add(truck.group);

  const PARK = -4, TRUCK_MOD = v3(PARK - .6, 1.26 + H / 2, 10), SAFE = .3 + NIV * (H + .02) + H + 2.2, SL = 1.6;
  const PRE = .125, CYC = .74, NM = NIV * 2, CL = (CYC - PRE) / NM;
  const hookPos = v3(), tmp = v3();
  function setHook(p) {
    hookPos.copy(p);
    const dx = p.x - MX, dz = p.z - MZ, r = clamp(Math.hypot(dx, dz), 3, 23);
    slew.rotation.y = Math.atan2(-dz, dx); trolley.position.x = r;
    cable.position.set(MX + dx / Math.hypot(dx, dz) * r, HT - .45, MZ + dz / Math.hypot(dx, dz) * r);
    cable.scale.y = Math.max(.1, HT - .45 - (p.y + .8));
    hook.position.copy(p);
  }
  function slingTo(m) {
    const a = slingGeo.attributes.position.array; let i = 0;
    if (m) { [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([x, z]) => { a[i++] = hookPos.x; a[i++] = hookPos.y - .15; a[i++] = hookPos.z; tmp.set(x * L / 2.3, H / 2, z * W / 2.3).applyMatrix4(m.matrixWorld); a[i++] = tmp.x; a[i++] = tmp.y; a[i++] = tmp.z; }); }
    else a.fill(0);
    slingGeo.attributes.position.needsUpdate = true; slings.visible = !!m;
  }
  const lift = i => v3(mods[i].home.x, mods[i].home.y + H / 2 + SL, mods[i].home.z);
  const pick = v3(TRUCK_MOD.x, TRUCK_MOD.y + H / 2 + SL, TRUCK_MOD.z);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hover = -1, sel = -1, selF = 0;
  const camA = v3(), camL = v3();
  const api = {
    scene, camera, levels,
    update(p, time) {
      // trazado y fundación
      const draw = seg(p, 0, .07) * 4;
      lines.forEach((l, i) => { const f = clamp(draw - i); l.m.scale[l.ax] = Math.max(.001, f); l.m.visible = f > 0; });
      slab.scale.y = Math.max(.01, eo(seg(p, .06, .12))); slab.position.y = .15 * slab.scale.y;
      // ciclos: llega el camión, la grúa levanta el módulo, lo monta, el camión se va
      const c = (p - PRE) / CL, ci = Math.floor(c), s = c - ci;
      let placed = 0, carried = -1, truckX = -90, carry = null;
      for (let i = 0; i < NM; i++) {
        const md = mods[i];
        if (p < PRE || i > ci) { md.m.visible = false; continue; }
        md.m.visible = true;
        if (i < ci || c >= NM) { md.m.position.copy(md.home); md.m.rotation.y = 0; placed++; continue; }
        if (s < .3) { md.m.position.set(TRUCK_MOD.x + (truckX = PARK - (1 - eo(seg(s, 0, .22))) * 86) - PARK, TRUCK_MOD.y, TRUCK_MOD.z); md.m.rotation.y = 0; }
        else if (s < .78) { carried = i; }
        else { md.m.position.copy(md.home); md.m.rotation.y = 0; placed += seg(s, .78, .84); }
      }
      // gancho
      if (p < PRE) setHook(v3(pick.x, SAFE, pick.z));
      else if (c >= NM) setHook(v3(lerp(mods[NM - 1].home.x, pick.x, io(seg(p, CYC, CYC + .05))), SAFE, lerp(mods[NM - 1].home.z, pick.z, io(seg(p, CYC, CYC + .05)))));
      else {
        const prev = ci > 0 ? lift(ci - 1) : v3(pick.x, SAFE, pick.z), tgt = lift(ci);
        if (s < .22) { const k = io(seg(s, 0, .2)); setHook(v3(lerp(prev.x, pick.x, k), lerp(prev.y + 1.5, SAFE, Math.min(1, k * 2)), lerp(prev.z, pick.z, k))); }
        else if (s < .3) setHook(v3(pick.x, lerp(SAFE, pick.y, io(seg(s, .22, .3))), pick.z));
        else if (s < .42) setHook(v3(pick.x, lerp(pick.y, SAFE, io(seg(s, .3, .42))), pick.z));
        else if (s < .62) { const k = io(seg(s, .42, .62)); setHook(v3(lerp(pick.x, tgt.x, k), SAFE, lerp(pick.z, tgt.z, k))); }
        else if (s < .78) setHook(v3(tgt.x, lerp(SAFE, tgt.y, io(seg(s, .62, .78))), tgt.z));
        else setHook(v3(tgt.x, lerp(tgt.y, tgt.y + 1.5, io(seg(s, .78, .9))), tgt.z));
        if (s >= .3 && s < .78) {
          const md = mods[ci]; carry = md.m;
          md.m.position.set(hookPos.x, hookPos.y - SL - H / 2, hookPos.z);
          md.m.rotation.y = Math.sin(time * 1.25) * .014 * 4;     // balanceo de la carga
        }
        truckX = s < .3 ? PARK - (1 - eo(seg(s, 0, .22))) * 86 : PARK + ei(seg(s, .8, 1)) * 90;
      }
      if (carry) carry.updateMatrixWorld(true);
      slingTo(carry);
      truck.group.visible = p >= PRE && c < NM;
      truck.group.position.x = truckX; truck.roll(truckX);
      // fachada: tres niveles por detrás; al final se completa
      const lv = placed / 2 + seg(p, CYC, .8) * 3.2;
      mods.forEach(md => { const f = clamp(lv - 3 - md.k); md.clad.scale.y = Math.max(.001, eo(f)); md.clad.visible = f > 0; });
      // selector: cajones
      const selMode = p > .8;
      levels.forEach((l, k) => {
        l.open += ((selMode && sel === k ? 1 : 0) - l.open) * .12;
        l.g.position.z = io(l.open) * 4.4;
        l.hover += ((selMode && (hover === k || sel === k) ? 1 : 0) - l.hover) * .2;
        l.fac.emissive.setHex(GOLD); l.fac.emissiveIntensity = l.hover * .35;
      });
      mods.forEach(md => { const o = levels[md.k].open > .03; md.roof.visible = !o; md.front.forEach(f => f.visible = !o); });
      // cámara: obra en 3/4 que gira; luego vista frontal del edificio; con un nivel abierto, encuadre del cajón
      const q = seg(p, .12, .8), a = lerp(-.62, .42, io(seg(p, 0, .8)));
      const ty = lerp(9, 10, q), R = lerp(54, 58, q);
      camA.set(Math.sin(a) * R - 3, lerp(15, 17, q), Math.cos(a) * R); camL.set(camera.aspect < 1 ? 0 : -3.5, ty, 0);
      const sm = io(seg(p, .8, .87));
      camA.lerp(v3(0, 9.5, 37), sm); camL.lerp(v3(0, 6.7, 0), sm);
      selF += ((sel >= 0 && selMode ? 1 : 0) - selF) * .08;
      if (selF > .001) { const yk = mods[Math.max(sel, 0) * 2].home.y; camA.lerp(v3(0, yk + 11, 19), io(selF)); camL.lerp(v3(0, yk - .6, 3.4), io(selF)); }
      camera.position.copy(camA); camera.lookAt(camL);
    },
    pick(x, y) { // x, y en coordenadas normalizadas de la escena
      ndc.set(x, y); ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(levels.map(l => l.g), true)[0];
      return hit ? hit.object.userData.level ?? -1 : -1;
    },
    set hover(k) { hover = k; }, get hover() { return hover; },
    set selected(k) { sel = k; }, get selected() { return sel; },
    levelScreen(k, w, h) { const v = v3(0, mods[k * 2].home.y + H / 2, 2.4 + levels[k].g.position.z).project(camera); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }
  };
  return api;
}

export function createScenes(renderer, planCanvases) {
  const planTex = planCanvases.map(c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  return { ruta: makeRuta(), obra: makeObra(planTex) };
}
