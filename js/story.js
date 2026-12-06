/* Limit Modular — historia con scroll.
   1 Ruta: camión 3D arriba, catálogo deslizándose por la carretera abajo.
   2 Grúa: la I de LIMIT es una viga que baja colgada del gancho.
   3 Portal: se abren las puertas del contenedor y entramos.
   4 Obra: cada módulo baja del camión y la grúa arma el edificio; al final, selector de niveles.
   Sin WebGL o con "reducir movimiento", #story queda en .static (página normal). */
const story = document.getElementById('story');
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const $ = (s, r = document) => r.querySelector(s);

const LEVELS = [
  { t: 'Baños y camarines', d: 'Duchas, casilleros y servicios.', f: 'img/reales/bano-ducha.webp' },
  { t: 'Bodega modular', d: 'Insumos y herramientas, a mano.', f: 'img/reales/bodega-interior.webp' },
  { t: 'Oficinas modulares', d: 'Listas para trabajar.' },
  { t: 'Salas de reuniones', d: 'Para su equipo, en terreno.' },
  { t: 'Contenedor habitacional', d: 'Dormitorio, cocina y baño.', f: 'img/reales/estar-cocina.webp' }
];
const nn = k => String(k + 1).padStart(2, '0');

/* ---------- plantas de ejemplo (200 px por metro; arriba módulo trasero, abajo el delantero) ---------- */
function plans() {
  const PX = 200, Wc = 1212, Hc = 976, half = Hc / 2;
  return LEVELS.map((lv, k) => {
    const c = document.createElement('canvas'); c.width = Wc; c.height = Hc;
    const x = c.getContext('2d');
    x.fillStyle = '#efe9df'; x.fillRect(0, 0, Wc, Hc);
    x.strokeStyle = 'rgba(0,0,0,.06)'; x.lineWidth = 1;
    for (let i = 0; i < Wc; i += PX / 2) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, Hc); x.stroke(); }
    for (let i = 0; i < Hc; i += PX / 2) { x.beginPath(); x.moveTo(0, i); x.lineTo(Wc, i); x.stroke(); }
    const ink = '#2b2e34', gold = '#B8975A';
    const R = (a, b, w, h, fill, stroke = ink, lw = 4) => { if (fill) { x.fillStyle = fill; x.fillRect(a, b, w, h); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.strokeRect(a, b, w, h); } };
    const C = (a, b, r, fill = '#fff') => { x.beginPath(); x.arc(a, b, r, 0, Math.PI * 2); x.fillStyle = fill; x.fill(); x.strokeStyle = ink; x.lineWidth = 3; x.stroke(); };
    const door = (a, b, r, rot) => { x.save(); x.translate(a, b); x.rotate(rot); x.strokeStyle = ink; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(r, 0); x.arc(0, 0, r, 0, -Math.PI / 2, true); x.stroke(); x.restore(); };
    const label = (s, a, b, size = 34) => { x.fillStyle = '#6e6e73'; x.font = `600 ${size}px Inter, Arial`; x.textAlign = 'center'; x.fillText(s, a, b); };
    // muros: dos módulos de 6,06 × 2,44 unidos por el lado largo
    for (let m = 0; m < 2; m++) { const y0 = m * half; R(10, y0 + 10, Wc - 20, half - 20, null, ink, 18); }
    x.fillStyle = '#efe9df'; x.fillRect(300, half - 14, 600, 28);    // vano entre módulos
    // ventanas
    x.fillStyle = '#9fb8cf'; [[160, 4, 280, 12], [760, 4, 280, 12], [160, Hc - 16, 280, 12], [760, Hc - 16, 280, 12]].forEach(r => x.fillRect(...r));
    const F = [
      () => { // baños y camarines
        for (let i = 0; i < 4; i++) { R(30 + i * 150, 30, 140, 190, '#fff'); C(100 + i * 150, 140, 34); }
        for (let i = 0; i < 3; i++) { R(660 + i * 170, 30, 160, 170, '#dfe7ee'); x.beginPath(); x.arc(740 + i * 170, 115, 18, 0, 7); x.fillStyle = ink; x.fill(); }
        for (let i = 0; i < 9; i++) R(40 + i * 120, half + 30, 110, 120, '#d7cfbf');
        R(140, half + 250, 900, 70, '#cfc6b5'); label('Camarines', 606, Hc - 90); label('Duchas', 910, 270); label('Servicios', 330, 270);
        door(1160, half + 330, 110, Math.PI);
      },
      () => { // bodega
        for (let i = 0; i < 2; i++) for (let j = 0; j < 5; j++) R(40 + j * 230, 30 + i * (half + 0), 200, 110, '#d7cfbf');
        for (let j = 0; j < 5; j++) R(40 + j * 230, Hc - 140, 200, 110, '#d7cfbf');
        R(450, half - 120, 300, 240, '#cbb58a', ink, 3); label('Pallets', 600, half + 12);
        label('Estanterías', 606, 200); door(1160, half + 330, 110, Math.PI);
      },
      () => { // oficinas
        for (let i = 0; i < 3; i++) { R(60 + i * 300, 40, 240, 110, '#cfc6b5'); C(180 + i * 300, 200, 36, '#2b2e34'); }
        R(980, 40, 200, 380, '#d7cfbf'); label('Archivo', 1080, 450, 28);
        for (let i = 0; i < 3; i++) { R(60 + i * 300, Hc - 150, 240, 110, '#cfc6b5'); C(180 + i * 300, Hc - 200, 36, '#2b2e34'); }
        R(950, half + 60, 220, 300, '#e3dccd'); label('Recepción', 1060, half + 400, 28); label('Puestos de trabajo', 470, half + 12);
        door(1160, half + 330, 110, Math.PI);
      },
      () => { // salas de reuniones
        x.fillStyle = '#cfc6b5'; x.beginPath(); x.roundRect(260, 250, 640, 476, 60); x.fill(); x.strokeStyle = ink; x.lineWidth = 4; x.stroke();
        for (let i = 0; i < 5; i++) { C(320 + i * 130, 200, 34, '#2b2e34'); C(320 + i * 130, 776, 34, '#2b2e34'); }
        C(200, half, 34, '#2b2e34'); C(960, half, 34, '#2b2e34');
        R(1100, 300, 30, 380, '#1b1d22'); label('Pantalla', 1060, 260, 26); label('Mesa para 12', 580, half + 12);
        door(1160, half + 330, 110, Math.PI);
      },
      () => { // habitacional
        R(40, 40, 420, 380, '#e9e2d4'); R(70, 60, 360, 70, '#fff'); label('Dormitorio', 250, 470);
        R(560, 30, 300, 120, '#d7cfbf'); R(900, 30, 280, 250, '#dfe7ee'); C(1040, 200, 36); label('Baño', 1040, 330, 28);
        R(40, half + 30, 700, 110, '#cfc6b5'); C(140, half + 85, 30, '#fff'); R(330, half + 50, 120, 70, '#fff');
        R(120, Hc - 250, 360, 160, '#cbb58a'); R(620, Hc - 200, 300, 130, '#d7cfbf'); label('Cocina y estar', 606, half + 260);
        door(1160, half + 330, 110, Math.PI);
      }
    ];
    F[k]();
    // sello del nivel
    x.fillStyle = gold; x.fillRect(Wc - 230, Hc - 100, 200, 60);
    x.fillStyle = '#111318'; x.font = '700 34px Montserrat, Arial'; x.textAlign = 'center'; x.fillText('NIVEL ' + nn(k), Wc - 130, Hc - 58);
    return c;
  });
}

/* ---------- respaldo estático ---------- */
function staticMode(canvases) {
  story.classList.add('static');
  const list = $('#lvlList'), panel = $('#lvlPanel');
  if (!list || list.children.length) return;
  LEVELS.forEach((lv, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = `Nivel ${nn(k)} · ${lv.t}`;
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => { [...list.children].forEach(o => o.setAttribute('aria-pressed', String(o === b))); showPanel(k, canvases); };
    list.appendChild(b);
  });
  $('.x', panel).onclick = () => { panel.hidden = true; [...list.children].forEach(o => o.setAttribute('aria-pressed', 'false')); };
}
const planURL = [];
function showPanel(k, canvases) {
  const panel = $('#lvlPanel');
  $('#lpN').textContent = 'Nivel ' + nn(k); $('#lpT').textContent = LEVELS[k].t; $('#lpD').textContent = LEVELS[k].d;
  if (canvases) { planURL[k] = planURL[k] || canvases[k].toDataURL('image/png'); $('#lpPlan').src = planURL[k]; }
  const foto = $('#lpFoto'); if (LEVELS[k].f) { foto.src = LEVELS[k].f; foto.alt = LEVELS[k].t; foto.hidden = false; } else foto.hidden = true;
  panel.hidden = false;
}

/* ---------- 2 · la viga (DOM + SVG) ---------- */
function makeGrua(sec) {
  const pin = $('.pin', sec), jib = $('.jib', sec), cable = $('.cable', sec), load = $('.load', sec);
  const hook = $('.hook', load), slings = $('.slings', load), beam = $('.beam', load);
  const word = $('.word', sec), sub = $('.word-sub', sec), slot = $('.slot', word);
  const why = $('.g-why', sec), about = $('.g-about', sec);
  const JY = 104; // altura del brazo de la grúa
  let G = null;
  function layout() {
    const w = pin.clientWidth, h = pin.clientHeight;
    const f = parseFloat(getComputedStyle(word).fontSize);
    const top = clamp(h * .2, 160, 240);
    word.style.top = top + 'px'; sub.style.top = (top + f * .98) + 'px';
    const keep = word.style.transform; word.style.transform = 'none';             // medir sin la escala aplicada
    const sr = slot.getBoundingClientRect(), pr = pin.getBoundingClientRect();
    word.style.transform = keep;
    const cx = sr.left - pr.left + sr.width / 2;
    const bw = f * .2, bh = f * .70, by = top + f * .158;      // viga = altura de mayúscula de Montserrat
    const hw = Math.max(34, f * .22), hh = hw * 1.25, sh = Math.max(40, f * .32);
    Object.assign(hook.style, { width: hw + 'px', height: hh + 'px', left: -hw / 2 + 'px', top: 0 });
    Object.assign(slings.style, { width: bw + 'px', height: sh + 'px', left: -bw / 2 + 'px', top: hh * .78 + 'px' });
    Object.assign(beam.style, { width: bw + 'px', height: bh + 'px', left: -bw / 2 + 'px', top: hh * .78 + sh + 'px' });
    const drop = hh * .78 + sh;                               // del punto de giro (arriba del gancho) a la viga
    G = { w, h, f, cx, land: by - drop, start: JY + 26, drop };
    // brazo de celosía, torre y carro
    const tx = Math.max(60, w * .08), y0 = JY - 16, y1 = JY + 10;
    let d = `M0 ${y0}H${w}M0 ${y1}H${w}`;
    for (let x = 0; x < w; x += 26) d += `M${x} ${y1}L${x + 13} ${y0}L${x + 26} ${y1}`;
    let m = `M${tx - 14} ${y0}V${h}M${tx + 14} ${y0}V${h}`;
    for (let y = y1; y < h; y += 28) m += `M${tx - 14} ${y}L${tx + 14} ${y + 28}M${tx + 14} ${y}L${tx - 14} ${y + 28}`;
    jib.setAttribute('viewBox', `0 0 ${w} ${h}`); jib.style.height = h + 'px';
    jib.innerHTML = `<path d="${m}" stroke="#3a3d44" stroke-width="2" fill="none"/>
      <path d="M${tx - 22} ${y0 - 46}h44v46h-44z" fill="#22252b"/><path d="M${tx} ${y0 - 70}L${tx - 160} ${y0}M${tx} ${y0 - 70}L${tx + w * .55} ${y0}" stroke="#5a5e66" stroke-width="1.5"/>
      <path d="${d}" stroke="#B8975A" stroke-width="2" fill="none" opacity=".85"/>
      <rect x="${cx - 18}" y="${y1}" width="36" height="12" rx="2" fill="#2b2e34"/>`;
    cable.style.left = cx + 'px'; cable.style.top = (y1 + 12) + 'px';
  }
  return {
    layout,
    update(p, t) {
      if (!G) layout();
      const k = seg(p, .05, .42), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const land = seg(p, .42, .47), rise = seg(p, .47, .6);
      const py = G.start + (G.land - G.start) * e + (k >= 1 ? 0 : 0);
      const sway = Math.sin(t * 1.25) * .014 * (1 - land);    // balanceo: sin(t × 1,25) × 0,014 rad
      load.style.left = G.cx + 'px'; load.style.top = py + 'px';
      load.style.transform = `rotate(${sway}rad)`;
      const up = rise * (py - G.start + 30);
      hook.style.transform = `translateY(${-up}px)`;
      slings.style.opacity = 1 - land; slings.style.transform = `scaleY(${1 - land * .4})`; slings.style.transformOrigin = 'top';
      cable.style.height = Math.max(0, py - up - parseFloat(cable.style.top)) + 'px';
      const ws = seg(p, .44, .52);
      word.style.opacity = .25 + .75 * ws; sub.style.opacity = ws; sub.style.transform = `translateY(${(1 - ws) * 14}px)`;
      const a = seg(p, .5, .62) * (1 - seg(p, .74, .8)), b = seg(p, .8, .9);
      // si el bloque de abajo choca con el logo, el logo (con su viga) sube y se achica: nunca se tapan
      const show = Math.max(a, b), box = a >= b ? why : about, cTop = G.h - 46 - box.offsetHeight;
      const wTop = parseFloat(word.style.top), wH = G.f * .98 + sub.offsetHeight, minTop = JY + 34;
      let lift = 0, sc = 1;
      if (wTop + wH + 18 > cTop) {
        lift = Math.min(wTop - minTop, wTop + wH + 18 - cTop);
        sc = clamp((cTop - 18 - (wTop - lift)) / wH, .45, 1);
      }
      lift *= show; sc = 1 - (1 - sc) * show;
      word.style.transformOrigin = '50% 0'; word.style.transform = `translateY(${-lift}px) scale(${sc})`;
      sub.style.transform = `translateY(${(1 - ws) * 14 - lift - (1 - sc) * G.f * .98}px) scale(${sc})`;
      load.style.transformOrigin = '0 0';
      load.style.transform = `translate(${(G.cx - G.w / 2) * (sc - 1)}px,${(py - wTop) * (sc - 1) - lift}px) scale(${sc}) rotate(${sway}rad)`;
      cable.style.height = Math.max(0, py - up - lift - parseFloat(cable.style.top)) + 'px';
      cable.style.transform = `translateX(${(G.cx - G.w / 2) * (sc - 1)}px)`;
      why.style.opacity = a; why.classList.toggle('in', a > .5); why.style.transform = `translateY(${(1 - seg(p, .5, .62)) * 30}px)`; why.style.visibility = a > .01 ? 'visible' : 'hidden';
      about.style.opacity = b; about.style.transform = `translateY(${(1 - b) * 30}px)`; about.style.visibility = b > .01 ? 'visible' : 'hidden';
    }
  };
}

/* ---------- controlador ---------- */
async function init() {
  const canvases = plans();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return staticMode(canvases);
  let THREEmod, S, renderer;
  try {
    await Promise.race([document.fonts.load('700 80px Montserrat'), new Promise(r => setTimeout(r, 1500))]);
    await document.fonts.load('500 40px Montserrat').catch(() => {});
    [THREEmod, S] = await Promise.all([import('three'), import('./scenes.js?v=7')]);
    renderer = new THREEmod.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('sin WebGL');
  } catch (e) { console.warn('Historia en modo estático:', e); return staticMode(canvases); }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREEmod.SRGBColorSpace;
  const scenes = S.createScenes(renderer, canvases);
  story.classList.remove('static');
  const cv = renderer.domElement;

  const secs = [...story.querySelectorAll('.sc')].map(el => ({ el, name: el.dataset.scene, stage: $('.stage', el), snap: $('.stage .snap', el), p: 0 }));
  const by = n => secs.find(s => s.name === n);
  const grua = makeGrua(by('grua').el);
  const track = $('.sc-ruta .track'), road = $('.sc-ruta .road');
  const O = by('obra').el, build = $('.ob-build', O), sel = $('.ob-sel', O), diaN = $('#diaN'), diaF = $('#diaF');
  const steps = [...O.querySelectorAll('.steps li')], delivery = $('.delivery', O), tip = $('#lvlTip'), panel = $('#lvlPanel');
  const PH = steps.map(li => ({ day: +li.dataset.day, t: li.querySelector('h4').textContent }));

  let host = null, size = [0, 0];
  function attach(sec) {
    if (host === sec) return;
    if (host && host.snap) { // foto de la última imagen para la escena que se deja
      host.snap.width = cv.width; host.snap.height = cv.height;
      host.snap.getContext('2d').drawImage(cv, 0, 0);
    }
    host = sec; sec.stage.appendChild(cv); size = [0, 0];
  }
  function fit() {
    const w = host.stage.clientWidth, h = host.stage.clientHeight;
    if (w === size[0] && h === size[1]) return;
    size = [w, h]; renderer.setSize(w, h, false);
    [scenes.ruta.camera, scenes.obra.camera].forEach(c => { c.userData.fov ??= c.fov; c.aspect = w / h; c.fov = c.userData.fov * (c.aspect < 1 ? 1.45 : 1); c.updateProjectionMatrix(); });
  }

  let progress = function () {
    const vh = innerHeight;
    let best = null, bestV = 0;
    secs.forEach(s => {
      const r = s.el.getBoundingClientRect();
      s.p = clamp(-r.top / (r.height - vh)); s.vis = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (s.stage && s.vis > bestV) { bestV = s.vis; best = s; }
    });
    return bestV > 0 ? best : null;
  };

  // selector de niveles
  const obra = scenes.obra;
  function ndc(e) { const r = by('obra').stage.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1, e.clientX - r.left, e.clientY - r.top]; }
  const selActive = () => by('obra').p > .84;
  O.addEventListener('pointermove', e => {
    if (!selActive() || e.pointerType === 'touch') return;
    if (panel.contains(e.target)) { obra.hover = -1; tip.hidden = true; return; }
    const [x, y, px, py] = ndc(e), k = obra.pick(x, y);
    obra.hover = k; O.style.cursor = k >= 0 ? 'pointer' : '';
    if (k >= 0 && k !== obra.selected) { tip.innerHTML = `Nivel ${nn(k)} · ${LEVELS[k].t}<small>Pulse para abrir</small>`; tip.style.left = px + 'px'; tip.style.top = py + 'px'; tip.hidden = false; }
    else tip.hidden = true;
  });
  O.addEventListener('pointerleave', () => { obra.hover = -1; tip.hidden = true; });
  O.addEventListener('click', e => {
    if (!selActive() || panel.contains(e.target) || e.target.closest('a,button')) return;
    const [x, y] = ndc(e), k = obra.pick(x, y);
    if (k < 0) return;
    if (obra.selected === k) { obra.selected = -1; panel.hidden = true; }
    else { obra.selected = k; showPanel(k, canvases); }
    tip.hidden = true;
  });
  $('.x', panel).addEventListener('click', () => { obra.selected = -1; panel.hidden = true; });

  let raf = 0, last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    const active = progress();
    // DOM: se actualiza siempre que la sección esté a la vista
    const ru = by('ruta'), gr = by('grua'), ob = by('obra');
    if (ru.vis > 0) {
      const q = seg(ru.p, .06, .96), max = Math.max(0, track.scrollWidth - road.clientWidth);
      track.style.transform = `translate3d(${-q * max}px,0,0)`; road.style.setProperty('--lane', -q * max * 1.4 + 'px');
    }
    if (gr.vis > 0) grua.update(gr.p, t);
    if (ob.vis > 0) {
      const p = ob.p, day = Math.round(p < .125 ? 1 + seg(p, 0, .125) * 13 : 14 + seg(p, .125, .8) * 6);
      diaN.textContent = String(day).padStart(2, '0');
      let ph = PH[0].t; PH.forEach(f => { if (day >= f.day) ph = f.t; });
      if (day >= 20) ph = 'Entregado';
      diaF.textContent = ph;
      steps.forEach((li, i) => li.classList.toggle('on', day >= PH[i].day));
      const dv = seg(p, .74, .77); delivery.style.opacity = dv; delivery.style.pointerEvents = dv > .5 && p < .82 ? 'auto' : 'none';
      const s = seg(p, .8, .86); build.style.opacity = 1 - s; sel.style.opacity = s; sel.style.visibility = s > .01 ? 'visible' : 'hidden';
      if (s < .5 && obra.selected >= 0) { obra.selected = -1; panel.hidden = true; }
      if (!selActive()) { obra.hover = -1; tip.hidden = true; }
    }
    if (!active) return;
    attach(active); fit();
    const sc = scenes[active.name];
    sc.update(active.p, t);
    renderer.render(sc.scene, sc.camera);
    last = t;
  }
  addEventListener('resize', () => { size = [0, 0]; grua.layout(); });
  document.fonts.ready.then(() => grua.layout());

  // ?shot=obra:0.5 → muestra esa escena fija en ese punto (solo para pruebas con capturas)
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) {
    const [n, v] = shot.split(':'), s = by(n);
    if (s) {
      Object.assign($('.pin', s.el).style, { position: 'fixed', inset: '0', zIndex: 9999 });
      const real = progress;
      progress = () => { real(); secs.forEach(o => o.vis = o === s ? innerHeight : 0); s.p = +v; return s.stage ? s : null; };
      if (n === 'obra' && location.hash.startsWith('#lvl')) { obra.selected = +location.hash.slice(4); showPanel(obra.selected, canvases); }
    }
  }
  raf = requestAnimationFrame(frame);
}
init();
