/* Limit Modular — ruta 3D (Three.js).
   Unidades en metros. Contenedor 20' = 6,06 × 2,59 × 2,44. El camión avanza hacia +x por un mundo fijo
   (paisaje de la zona central: potreros secos, álamos, cerros y cordillera al fondo). */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const sm = t => t * t * (3 - 2 * t);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

const L = 6.06, H = 2.59, W = 2.44, R = 0.5;          // contenedor y radio de rueda
const GOLD = 0xB8975A;

/* ---------- ruido (determinista) ---------- */
function hsh(i, j) { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); }
function vn(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hsh(i, j), hsh(i + 1, j), u), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), u), v);
}
function fbm(x, y, o = 5) { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 3.7; a *= .5; } return s / n; }
function ridge(x, y, o = 5) { let s = 0, a = .5, f = 1, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(vn(x * f, y * f) * 2 - 1); n *= n; s += n * a * w; w = clamp(n * 1.6); f *= 2.1; a *= .5; } return s; }
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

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
function noise(x, w, h, n, a, s = 2) {
  for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * a})`; x.fillRect(Math.random() * w, Math.random() * h, s, s); }
}
function grime(x, w, h, a = .1) { // chorreado vertical y polvo en la base, como un contenedor usado
  for (let i = 0; i < 70; i++) { const gx = Math.random() * w, gw = 2 + Math.random() * 10, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(120,110,95,${Math.random() * a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(gx, 0, gw, h * (.2 + Math.random() * .6)); }
  const d = x.createLinearGradient(0, h * .75, 0, h); d.addColorStop(0, 'rgba(150,125,95,0)'); d.addColorStop(1, `rgba(150,125,95,${a * 2.2})`); x.fillStyle = d; x.fillRect(0, h * .75, w, h * .25);
}
function isotype(x, ox, oy, s, steel = '#A7ADB5', gold = '#B8975A') { // caja de 100 unidades
  const u = s / 100;
  x.fillStyle = gold; x.fillRect(ox, oy + 66 * u, 100 * u, 34 * u);
  x.fillStyle = steel; x.fillRect(ox, oy, 30 * u, 60 * u);
  x.fillRect(ox + 36 * u, oy, 64 * u, 6 * u); x.fillRect(ox + 36 * u, oy + 54 * u, 64 * u, 6 * u);
  x.fillRect(ox + 36 * u, oy, 6 * u, 60 * u); x.fillRect(ox + 94 * u, oy, 6 * u, 60 * u);
}
function rails(x, w, h) { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, w, h * .045); x.fillRect(0, h * .955, w, h * .045); }
function corrNormal(ribs, w = 1024) { // mapa de normales del corrugado trapezoidal
  return tex(w, 8, (x, w, h) => {
    for (let i = 0; i < w; i++) {
      const u = (i / w * ribs) % 1;
      const s = u < .28 ? 0 : u < .5 ? -sm(clamp((u - .28) / .05)) * sm(clamp((.5 - u) / .05)) : u < .78 ? 0 : sm(clamp((u - .78) / .05)) * sm(clamp((1 - u) / .05));
      const nx = s * .8, l = Math.hypot(nx, 1);
      x.fillStyle = `rgb(${Math.round((nx / l * .5 + .5) * 255)},128,${Math.round((1 / l * .5 + .5) * 255)})`; x.fillRect(i, 0, 1, h);
    }
  }, [1, 1], false);
}

let T = null; // texturas compartidas (se crean una vez)
function textures() {
  if (T) return T;
  T = {};
  T.corrN = corrNormal(22); T.endN = corrNormal(9, 512);
  T.corrDark = tex(512, 220, (x, w, h) => { corrugate(x, w, h, '#1e2126', '#23272d', '#191b20', w / 9); grime(x, w, h, .08); rails(x, w, h); });
  T.brand = tex(1024, 438, (x, w, h) => {
    corrugate(x, w, h, '#1d2025', '#23262c', '#17191d', w / 22); grime(x, w, h, .09); rails(x, w, h);
    x.fillStyle = '#B8975A'; x.fillRect(0, h - 40, w, 10);
    isotype(x, 150, 120, 190);
    x.font = '700 150px Montserrat, Avenir Next, Arial'; x.fillStyle = '#eceae6'; x.textBaseline = 'alphabetic';
    if ('letterSpacing' in x) x.letterSpacing = '14px';
    x.fillText('LIMIT', 400, 236);
    x.font = '500 78px Montserrat, Avenir Next, Arial'; x.fillStyle = '#A7ADB5';
    if ('letterSpacing' in x) x.letterSpacing = '22px';
    x.fillText('MODULAR', 402, 312);
    noise(x, w, h, 5000, .06);
  });
  T.door = tex(512, 438, (x, w, h) => {
    x.fillStyle = '#1d2025'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) { // dos hojas, cuatro paneles cada una
      const ox = i * w / 2 + 8, ww = w / 2 - 16;
      for (let k = 0; k < 4; k++) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#262a30'); g.addColorStop(1, '#1a1c21'); x.fillStyle = g; x.fillRect(ox + 8, 20 + k * (h - 40) / 4 + 6, ww - 16, (h - 40) / 4 - 12); }
    }
    x.fillStyle = '#0c0d10'; x.fillRect(w / 2 - 3, 0, 6, h);
    grime(x, w, h, .1); rails(x, w, h);
    x.fillStyle = '#e6e3dc'; x.font = '600 18px Inter, Arial'; x.fillText('LMSU 200 519 3', 300, 70); x.fillText('22G1', 300, 96);
  });
  T.road = tex(1024, 256, (x, w, h) => {
    x.fillStyle = '#3d3e40'; x.fillRect(0, 0, w, h); noise(x, w, h, 30000, .16, 2);
    for (let i = 0; i < 18; i++) { x.fillStyle = `rgba(0,0,0,${.05 + Math.random() * .08})`; x.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 200, 8 + Math.random() * 30); } // parches
    x.fillStyle = 'rgba(0,0,0,.12)'; [.22, .36, .64, .78].forEach(f => x.fillRect(0, h * f - 10, w, 20));                                  // huellas de neumáticos
    x.fillStyle = '#e4e1d8'; x.fillRect(0, 10, w, 7); x.fillRect(0, h - 17, w, 7);
    x.fillRect(0, h / 2 - 4, w * .375, 8);
    noise(x, w, h, 6000, .25, 1);
  }, [1, 1]);
  T.grass = tex(256, 256, (x, w, h) => {
    x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { const g = 170 + Math.random() * 85 | 0; x.strokeStyle = `rgba(${g},${g},${g},.6)`; x.beginPath(); const px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); x.lineTo(px + (Math.random() - .5) * 4, py - 2 - Math.random() * 5); x.stroke(); }
  }, [1, 1]);
  return T;
}

const std = (o) => new THREE.MeshStandardMaterial(o);
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true; if (parent) parent.add(m); return m;
}
function rbox(w, h, d, r, mat, x, y, z, parent) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
function rod(a, b, r, mat, parent, seg = 8) { // cilindro entre dos puntos
  const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), mat);
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); m.castShadow = true; parent.add(m); return m;
}

/* =================== MUNDO: cielo, luz, terreno, árboles =================== */
const SUN = v3(-.42, .5, .76).normalize();
const HAZE = new THREE.Color().setRGB(.60, .63, .66);       // lineal; igual al horizonte del cielo
const SKY_V = `varying vec3 vP;
void main(){ vP = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }`;
const SKY_F = `uniform vec3 sunDir; uniform vec2 uOff; varying vec3 vP;
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * ns(p); p = p * 2.02 + vec2(3.1, 1.7); a *= .5; } return v; }
void main(){
  vec3 d = normalize(vP); float h = clamp(d.y, 0., 1.);
  vec3 zen = vec3(.07, .19, .48), hor = vec3(.60, .63, .66);
  vec3 col = mix(hor, zen, pow(h, .48));
  float s = max(dot(d, sunDir), 0.);
  col += vec3(.95, .75, .5) * (pow(s, 14.) * .45 + pow(s, 3.) * .07);
  col += vec3(1., .92, .8) * smoothstep(.9993, .9997, s) * 30.;
  if (d.y > 0.) {
    vec2 uv = d.xz / (d.y + .1) * .85 + uOff;
    float c = fb(uv), cov = smoothstep(.52, .74, c) * smoothstep(.0, .2, d.y);
    float lit = fb(uv + sunDir.xz * .08);
    vec3 cc = mix(vec3(1., .985, .96), vec3(.50, .54, .61), smoothstep(.48, .82, lit));
    cc += vec3(1., .85, .6) * pow(s, 6.) * .5;
    col = mix(col, cc * 1.08, cov * .92);
  } else col = mix(hor, vec3(.30, .26, .20), smoothstep(0., -.3, d.y));
  col = mix(col, hor, pow(1. - h, 14.) * .7);
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const P = {
  straw: new THREE.Color('#c3a96d'), straw2: new THREE.Color('#a68e57'), green: new THREE.Color('#878c55'), dgreen: new THREE.Color('#55612f'),
  plow: new THREE.Color('#8c7155'), gravel: new THREE.Color('#8f8a82'),
  far: new THREE.Color('#857f66'), rock: new THREE.Color('#87827d'), snow: new THREE.Color('#f3f3f1')
};

function makeWorld(renderer) {
  const scene = new THREE.Scene(), t = textures();
  scene.fog = new THREE.FogExp2(HAZE.clone(), .00105);
  const skyMat = new THREE.ShaderMaterial({ uniforms: { sunDir: { value: SUN }, uOff: { value: new THREE.Vector2() } }, vertexShader: SKY_V, fragmentShader: SKY_F, side: THREE.BackSide, depthWrite: false, fog: false });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 48, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
  const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(40, 48, 24), skyMat));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envScene, .02, .1, 100).texture; pm.dispose();

  scene.add(new THREE.HemisphereLight(0xc3d6ee, 0x7a6748, .45));
  const sun = new THREE.DirectionalLight(0xfff0dc, 3.1); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0003; sun.shadow.normalBias = .02;
  scene.add(sun, sun.target);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 260 });
  sun.shadow.camera.updateProjectionMatrix();

  const roadZ = .9;
  const flatD = z => Math.abs(z - roadZ) - 6.5;
  const height = (x, z) => {
    const dz = flatD(z);
    let h = 0;
    if (dz > 0) {
      const r = sm(clamp(dz / 45)), side = z > roadZ ? .3 : 1;
      h = (fbm(x * .006 + 3, z * .006, 5) - .42) * 58 * r * side + (fbm(x * .04, z * .04, 3) - .5) * 1.4 * sm(clamp(dz / 6));
      h = Math.max(h, -1.5 * r);
    }
    const m = sm(clamp((-z - 260) / 440));
    if (m > 0) h += m * (ridge(x * .0021 + 7, z * .0021, 6) * 380 + 25);
    return h;
  };
  const colorAt = (x, z, h, c) => {
    const dz = flatD(z);
    c.copy(P.straw).lerp(P.straw2, vn(x * .07, z * .07));
    const n = fbm(x * .012 + 5, z * .012, 4);
    if (n > .55) c.lerp(P.green, sm(clamp((n - .55) / .08)) * .85);
    if (fbm(x * .05 + 9, z * .05, 3) > .63) c.lerp(P.dgreen, .65);                    // matorral
    const plain = 1 - sm(clamp((dz - 25) / 50)), ph = hsh(Math.floor(x / 52) + .5, Math.floor(z / 36) + .5);  // potreros
    if (ph < .22) c.lerp(P.green, .8 * plain); else if (ph < .36) c.lerp(P.plow, .8 * plain);
    if (h > 30) c.lerp(P.far, sm(clamp((h - 30) / 120)) * .55);
    if (h > 150) c.lerp(P.rock, sm(clamp((h - 150) / 120)) * .7);
    if (h > 300 + vn(x * .02, z * .02) * 50) c.lerp(P.snow, .92);
    const roadside = Math.abs(z - roadZ);
    if (roadside < 8.5) c.lerp(P.gravel, sm(clamp((8.5 - roadside) / 2.5)) * .9);
    c.multiplyScalar(.9 + vn(x * .35, z * .35) * .2);
    return c;
  };

  // terreno: malla más densa cerca del camino
  const X0 = -800, X1 = 1000, NX = 220, NZ = 150;
  const pos = new Float32Array((NX + 1) * (NZ + 1) * 3), col = new Float32Array(pos.length), uv = new Float32Array((NX + 1) * (NZ + 1) * 2), c = new THREE.Color();
  let k = 0, q = 0;
  for (let j = 0; j <= NZ; j++) {
    const u = j / NZ, z = 220 - 1500 * Math.pow(u, 1.6);
    for (let i = 0; i <= NX; i++) {
      const x = X0 + (X1 - X0) * i / NX, h = height(x, z);
      pos[k] = x; pos[k + 1] = h; pos[k + 2] = z;
      colorAt(x, z, h, c); col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b; k += 3;
      uv[q++] = x / 6; uv[q++] = z / 6;
    }
  }
  const idx = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); tg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  tg.setIndex(idx); tg.computeVertexNormals();
  const terrain = new THREE.Mesh(tg, std({ vertexColors: true, map: t.grass, roughness: .97, metalness: 0, envMapIntensity: .6 }));
  terrain.receiveShadow = true; scene.add(terrain);

  return { scene, height, roadZ,
    follow(distance, camera) {
      sky.position.copy(camera.position);
      skyMat.uniforms.uOff.value.set(distance * .00035, distance * .00012);
      sun.target.position.set(distance, 0, 0);
      sun.position.copy(sun.target.position).addScaledVector(SUN, 120);
    } };
}

/* árboles: copas de ruido (quillay / espino) y álamos en hilera, como los potreros de la zona central */
let TG = null;
function treeGeos() {
  if (TG) return TG;
  const lobe = (r, x, y, z, sy = 1, detail = 1) => {
    let g = new THREE.IcosahedronGeometry(r, detail); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g);
    const p = g.attributes.position, cl = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      const fq = 2.6 / r, n = 1 + (fbm(vx * fq + x * 3, (vy * fq + vz * fq * .8) / Math.max(1, sy * .5) + z, 4) - .5) * .8 + (hsh(Math.round(vx * 6), Math.round(vy * 6 + vz * 6)) - .5) * .12;
      p.setXYZ(i, vx * n + x, vy * n * sy + y, vz * n + z);
      const ao = .45 + .55 * clamp((vy / r + 1) / 2), sp = .8 + hsh(vx * 9.1, vy * 7.3 + vz) * .35;
      cl[i * 3] = cl[i * 3 + 1] = cl[i * 3 + 2] = ao * sp;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.computeVertexNormals(); return g;
  };
  TG = {
    round: mergeGeometries([lobe(1.9, 0, 3.7, 0, .8), lobe(1.4, 1.2, 3.3, .5, .85), lobe(1.5, -1, 3.4, -.5, .85), lobe(1.3, .2, 4.6, -.2, .8), lobe(1.2, -.3, 3.2, 1.1, .8)]),
    poplar: mergeGeometries([lobe(1.3, 0, 8.6, 0, 4.6), lobe(.9, .2, 13.2, .1, 2.6)]),
    trunk: new THREE.CylinderGeometry(.12, .22, 3.4, 7).translate(0, 1.7, 0),
    tuft: lobe(.42, 0, .12, 0, .55, 0)
  };
  return TG;
}
function forest(scene, world, list) { // list: [{x,z,s,type}]
  const g = treeGeos(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), rnd = rng(11);
  const crownM = std({ vertexColors: true, roughness: .95, envMapIntensity: .5 }), trunkM = std({ color: 0x4a3c2e, roughness: 1 });
  const types = { round: ['#5f6c36', '#4c5a2b', '#707a42', '#596234'], poplar: ['#4c6a2c', '#58762f', '#7f8a3c', '#44602a'] };
  ['round', 'poplar'].forEach(tp => {
    const L = list.filter(o => o.type === tp); if (!L.length) return;
    const crowns = new THREE.InstancedMesh(g[tp], crownM, L.length), trunks = new THREE.InstancedMesh(g.trunk, trunkM, L.length);
    L.forEach((o, i) => {
      const y = world.height(o.x, o.z) - .2;
      q.setFromAxisAngle(v3(0, 1, 0), rnd() * 6.28);
      const sx = o.s * (.85 + rnd() * .3);
      m4.compose(v3(o.x, y, o.z), q, v3(sx, o.s * (tp === 'poplar' ? .85 + rnd() * .3 : 1), sx));
      crowns.setMatrixAt(i, m4); trunks.setMatrixAt(i, m4);
      crowns.setColorAt(i, c.set(types[tp][Math.floor(rnd() * 4)]).multiplyScalar(.85 + rnd() * .3));
    });
    [crowns, trunks].forEach(m => { m.receiveShadow = true; scene.add(m); });
  });
}
function tufts(scene, world, n, pick) {
  const g = treeGeos(), m = new THREE.InstancedMesh(g.tuft, std({ vertexColors: true, roughness: 1 }), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), rnd = rng(5);
  for (let i = 0; i < n; i++) {
    const [x, z] = pick(rnd), s = .3 + rnd() * .5;
    q.setFromAxisAngle(v3(0, 1, 0), rnd() * 6.28);
    m4.compose(v3(x, world.height(x, z) - .05, z), q, v3(s * (1 + rnd() * .6), s * (.6 + rnd() * .6), s * (1 + rnd() * .6))); m.setMatrixAt(i, m4);
    m.setColorAt(i, c.copy(rnd() < .65 ? P.straw2 : P.dgreen).multiplyScalar(.6 + rnd() * .3));
  }
  m.receiveShadow = true; scene.add(m);
}

/* ---------- contenedor 20' de marca: corrugado real, esquineros, barras de cierre ---------- */
function makeContainer() {
  const t = textures(), g = new THREE.Group();
  const ns = new THREE.Vector2(1.1, 1.1);
  const side = std({ map: t.brand, normalMap: t.corrN, normalScale: ns, roughness: .58, metalness: .3 });
  const end = std({ map: t.corrDark, normalMap: t.endN, normalScale: ns, roughness: .6, metalness: .3 });
  const door = std({ map: t.door, roughness: .58, metalness: .3 });
  const top = std({ color: 0x1b1d21, roughness: .7, metalness: .3 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(L - .04, H - .04, W - .04), [end, door, top, top, side, side]);
  body.castShadow = body.receiveShadow = true; g.add(body);
  const frame = std({ color: 0x17191c, roughness: .5, metalness: .5 }), cast = std({ color: 0x2b2d31, roughness: .6, metalness: .5 });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => {
    box(.16, H - .2, .16, frame, sx * (L / 2 - .06), 0, sz * (W / 2 - .06), g);
    [-1, 1].forEach(sy => box(.19, .13, .19, cast, sx * (L / 2 - .07), sy * (H / 2 - .055), sz * (W / 2 - .07), g));
  });
  [-1, 1].forEach(sy => [-1, 1].forEach(sz => box(L - .4, .12, .07, frame, 0, sy * (H / 2 - .06), sz * (W / 2 - .02), g))); // largueros
  // puertas: 4 barras de cierre con manillas
  const bar = std({ color: 0x9a9ea4, roughness: .35, metalness: .9 });
  [-.92, -.36, .36, .92].forEach(z => {
    rod(v3(-L / 2 - .05, -H / 2 + .12, z), v3(-L / 2 - .05, H / 2 - .12, z), .025, bar, g, 6);
    box(.06, .05, .28, bar, -L / 2 - .08, -.25, z + (z > 0 ? -.12 : .12), g);
  });
  [-1, 1].forEach(sz => [-.95, -.32, .32, .95].forEach(y => box(.06, .14, .08, frame, -L / 2 - .02, y, sz * (W / 2 - .03), g))); // bisagras
  return g;
}

/* ---------- camión pluma: cabina blanca al frente (+x) ---------- */
function makeTruck() {
  const g = new THREE.Group(), body = new THREE.Group(), wheels = [];
  g.add(body);
  const white = new THREE.MeshPhysicalMaterial({ color: 0xeeeeea, roughness: .3, metalness: .05, clearcoat: 1, clearcoatRoughness: .1 });
  const dark = std({ color: 0x17191c, roughness: .7, metalness: .3 });
  const black = std({ color: 0x0b0c0d, roughness: .85 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x2c3440, roughness: .04, metalness: .85, envMapIntensity: 1.2 });
  const chrome = std({ color: 0xdfe3e8, roughness: .12, metalness: 1 });
  const gold = std({ color: GOLD, roughness: .35, metalness: .7 });
  const steel = std({ color: 0x2c2f34, roughness: .55, metalness: .55 });
  // chasis y plataforma
  [-.46, .46].forEach(z => box(8.9, .3, .12, dark, -.15, .98, z, body));
  for (let x = -4; x < 4; x += 1.6) box(.12, .22, .92, dark, x, .98, 0, body);
  box(7.0, .16, 2.48, steel, -.85, 1.22, 0, body);
  [1, -1].forEach(s => box(7.0, .26, .07, steel, -.85, 1.13, s * 1.22, body));
  box(.14, 2.4, 2.3, steel, 2.82, 2.4, 0, body);                                                // protector de cabina
  for (let i = 0; i < 5; i++) box(.06, .06, 2.2, dark, 2.88, 1.6 + i * .42, 0, body);
  // cabina (con su propia suspensión)
  const cab = new THREE.Group(); cab.position.set(3.4, 1.08, 0); body.add(cab);
  rbox(2.3, 2.4, 2.48, .16, white, 1.15, 1.32, 0, cab);
  rbox(1.95, .55, 2.34, .22, white, .95, 2.72, 0, cab);
  const ws = rbox(.06, 1.02, 2.24, .03, glass, 2.29, 1.98, 0, cab); ws.rotation.z = .07;
  box(.36, .06, 2.32, dark, 2.32, 2.53, 0, cab);                                                    // visera
  rbox(.1, .92, 1.6, .03, black, 2.3, .98, 0, cab);                                                // parrilla
  for (let i = 0; i < 6; i++) box(.04, .045, 1.5, dark, 2.36, .6 + i * .15, 0, cab);
  rbox(.36, .46, 2.52, .08, std({ color: 0x34373c, roughness: .5, metalness: .4 }), 2.24, .12, 0, cab); // parachoques
  const lamp = std({ color: 0xe9edf0, roughness: .08, metalness: .5, emissive: 0xfff3dc, emissiveIntensity: .25 });
  [1, -1].forEach(s => {
    rbox(.08, .22, .48, .04, lamp, 2.36, .34, s * .9, cab);
    box(.95, .82, .02, glass, 1.62, 1.98, s * 1.245, cab);                                            // ventana lateral
    box(.03, 1.5, .02, dark, .98, 1.2, s * 1.246, cab);                                               // junta de puerta
    box(.26, .05, .03, dark, 1.75, 1.42, s * 1.25, cab);
    box(2.3, .1, .02, gold, 1.15, .55, s * 1.246, cab);                                               // franja de marca
    rod(v3(2.2, 2.05, s * 1.2), v3(2.38, 2.05, s * 1.5), .022, dark, cab);
    rbox(.12, .56, .22, .04, dark, 2.4, 1.82, s * 1.52, cab);                                         // espejos
    box(.55, .06, .26, dark, 1.75, -.06, s * 1.12, cab); box(.55, .06, .24, dark, 1.75, .34, s * 1.17, cab); // pisaderas
  });
  // estanque, caja de herramientas, guardabarros
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(.26, .26, 1.1, 20).rotateZ(Math.PI / 2), std({ color: 0x9da2a8, roughness: .35, metalness: .9 })); tank.position.set(2.5, .72, 1.02); tank.castShadow = true; body.add(tank);
  box(1.1, .55, .5, dark, 2.4, .75, -1.0, body);
  const fend = new THREE.CylinderGeometry(R + .1, R + .1, .42, 20, 1, true, -Math.PI / 2, Math.PI);
  [1, -1].forEach(s => { const f = new THREE.Mesh(fend, black); f.rotation.x = Math.PI / 2; f.position.set(4.6, R + .02, s * 1.03); body.add(f); });
  [1, -1].forEach(s => { box(.03, .62, .62, black, -3.62, .62, s * .95, body); box(2.0, .05, .62, black, -2.3, 1.12, s * .95, body); });
  const tail = std({ color: 0x5a0d08, emissive: 0xff2a1a, emissiveIntensity: .5 });
  [-1.0, 1.0].forEach(z => box(.06, .14, .32, tail, -4.38, 1.06, z, body));
  // ruedas: neumático con perfil, llanta, tuercas
  const tire = std({ color: 0x141414, roughness: .92 });
  const prof = [[.3, -.17], [.43, -.18], [.485, -.16], [.5, -.11], [.5, .11], [.485, .16], [.43, .18], [.3, .17]].map(([r, y]) => new THREE.Vector2(r, y));
  const tgeo = new THREE.LatheGeometry(prof, 40).rotateX(Math.PI / 2);
  const rim = std({ color: 0xb9bec4, roughness: .3, metalness: .9 }), rimD = std({ color: 0x3a3d42, roughness: .5, metalness: .6 });
  const rgeo = new THREE.CylinderGeometry(.31, .31, .3, 28).rotateX(Math.PI / 2), hgeo = new THREE.CylinderGeometry(.11, .13, .34, 14).rotateX(Math.PI / 2);
  const nut = new THREE.CylinderGeometry(.022, .022, .05, 6).rotateX(Math.PI / 2), hole = new THREE.CylinderGeometry(.045, .045, .02, 10).rotateX(Math.PI / 2);
  function ring(geometry, count, radius, offset) {
    return mergeGeometries(Array.from({ length: count }, (_, i) => {
      const angle = (i + offset) / count * Math.PI * 2;
      return geometry.clone().translate(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    }));
  }
  const nuts = ring(nut, 8, .17, 0), holes = ring(hole, 6, .25, .5);
  const wheel = (x, z, outer) => {
    const w = new THREE.Group(); w.position.set(x, R, z);
    const tm = new THREE.Mesh(tgeo, tire); tm.castShadow = true; w.add(tm);
    w.add(new THREE.Mesh(rgeo, rim));
    if (outer) {
      const s = Math.sign(z);
      const lugNuts = new THREE.Mesh(nuts, chrome), airHoles = new THREE.Mesh(holes, black);
      lugNuts.position.z = s * .17;
      airHoles.position.z = s * .155;
      w.add(new THREE.Mesh(hgeo, rimD), lugNuts, airHoles);
    }
    g.add(w); wheels.push(w);
  };
  [1, -1].forEach(s => { wheel(4.6, s * 1.03, true); [-1.7, -2.95].forEach(x => { wheel(x, s * 1.05, true); wheel(x, s * .7, false); }); });
  const container = makeContainer(); container.position.set(-.8, 1.3 + H / 2, 0); body.add(container);
  // La suspensión depende del tramo de camino, también al saltar o retroceder con el scroll.
  const bump = x => (vn(x * .45, 7.3) - .5) * .045 + (vn(x * 2.1, 1.1) - .5) * .012;
  return {
    group: g, body,
    drive(distance) {
      g.position.x = distance;
      wheels.forEach(w => w.rotation.z = -distance / R);
      const front = bump(distance + 4.6), rear = bump(distance - 2.3);
      body.rotation.z = (front - rear) / 6.9;
      body.position.y = (front + rear) / 2;
      body.rotation.x = bump(distance * .7 + 50) * .6;
      cab.rotation.z = body.rotation.z * .4;
    }
  };
}

export function makeRuta(renderer) {
  const t = textures(), world = makeWorld(renderer), scene = world.scene, Z = world.roadZ;
  const camera = new THREE.PerspectiveCamera(34, 2, .3, 5000);
  const rt = t.road.clone(); rt.repeat.set(1800 / 12, 1); rt.needsUpdate = true;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1800, 8.2), std({ map: rt, roughness: .88, envMapIntensity: .4 })); road.rotation.x = -Math.PI / 2; road.position.set(100, .03, Z); road.receiveShadow = true; scene.add(road);
  // cercos de alambre y postes de luz de madera
  const wood = std({ color: 0x6b5641, roughness: 1 }), fp = [];
  for (let x = -160; x < 460; x += 3.3) [-6.3].forEach(dz => fp.push([x + (hsh(x, dz) - .5) * .4, Z + dz]));
  const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(.06, .07, 1.3, 6).translate(0, .6, 0), wood, fp.length), m4 = new THREE.Matrix4();
  fp.forEach(([x, z], i) => { m4.makeRotationZ((hsh(x, 3) - .5) * .08); m4.setPosition(x, world.height(x, z), z); posts.setMatrixAt(i, m4); });
  posts.castShadow = true; scene.add(posts);
  const wireM = new THREE.LineBasicMaterial({ color: 0x3b3a37, transparent: true, opacity: .55 }), wp = [];
  [-6.3].forEach(dz => [.55, .95].forEach(y => wp.push(-160, y, Z + dz, 460, y, Z + dz)));
  for (let x = -120; x < 460; x += 44) {                                                         // tendido eléctrico con catenaria
    const pg = new THREE.Group(); pg.position.set(x, 0, Z - 9.5); scene.add(pg);
    box(.26, 9.4, .26, wood, 0, 4.7, 0, pg).geometry = new THREE.CylinderGeometry(.12, .16, 9.4, 8);
    box(.12, .14, 2.3, wood, 0, 8.9, 0, pg);
    if (x + 44 < 460) [-1, 0, 1].forEach(o => { for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12, s = u => 9.05 - Math.sin(u * Math.PI) * .7; wp.push(x + a * 44, s(a), Z - 9.5 + o, x + b * 44, s(b), Z - 9.5 + o); } });
  }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); scene.add(new THREE.LineSegments(wg, wireM));
  // árboles: álamos en hileras de potrero + quillayes y espinos dispersos
  const r = rng(3), trees = [];
  [[-40, 40, -24], [140, 330, -24], [-10, 260, -66], [60, 210, 30], [380, 520, -40]].forEach(([a, b, z]) => { for (let x = a; x < b; x += 4 + r() * 1.2) if (r() > .08) trees.push({ x, z: z + (r() - .5), s: 1, type: 'poplar' }); });
  for (let i = 0; i < 900 && trees.length < 640; i++) {
    const x = -300 + r() * 900, z = -460 + r() * 520;
    if (Math.abs(z - Z) < 14 || (z > Z && z < 20)) continue;
    if (fbm(x * .02, z * .02, 3) < .5 && r() > .18) continue;
    trees.push({ x, z, s: .8 + r() * .7, type: 'round' });
  }
  for (let i = 0; i < 60; i++) { const x = -60 + r() * 420, z = Z - 9 - r() * 10; trees.push({ x, z, s: .25 + r() * .2, type: 'round' }); } // arbustos junto al cerco
  forest(scene, world, trees);
  tufts(scene, world, 900, rr => [-80 + rr() * 460, Z - 6.8 - rr() * 18]);

  const truck = makeTruck(); scene.add(truck.group);
  const views = [[0, v3(12.5, 1.45, 8.2)], [.45, v3(1.2, 2.3, 13.2)], [1, v3(-12.5, 3.1, 9.4)]];
  const offset = v3();
  return {
    scene, camera,
    update(progress) {
      const k = clamp(progress), distance = k * 230;
      truck.drive(distance);
      const i = k < views[1][0] ? 0 : 1;
      const f = io(seg(k, views[i][0], views[i + 1][0]));
      offset.copy(views[i][1]).lerp(views[i + 1][1], f);
      const far = Math.max(1, 1.95 / camera.aspect);
      camera.position.set(distance + offset.x * far, offset.y * (1 + (far - 1) * .25), offset.z * far);
      camera.lookAt(distance + .7, 2 + k * .2 + truck.body.position.y * .5, 0);
      world.follow(distance, camera);
    }
  };
}
