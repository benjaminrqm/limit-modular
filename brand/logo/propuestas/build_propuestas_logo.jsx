// Propuestas de logo Limit Modular — 4 conceptos, una lámina de presentación por concepto (1920x1080).
// Cada lámina: versión principal (fondo grafito), fondo claro, una tinta, íconos a tamaño real y paleta.
#target illustrator
app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;

var ROOT = "/Users/benjaminriquelme/Documents/Claude Code MKT CSO/limit-modular-propuesta/brand/logo/propuestas/";
var OUT_NAME = "Propuestas Logo Limit Modular.ai";
var W = 1920, H = 1080, GAP = 200;

function hex(h) { var c = new RGBColor(); c.red = parseInt(h.substr(1, 2), 16); c.green = parseInt(h.substr(3, 2), 16); c.blue = parseInt(h.substr(5, 2), 16); return c; }
function font(n) { try { return app.textFonts.getByName(n); } catch (e) { return app.textFonts.getByName("AvenirNext-Regular"); } }

var PAPEL = hex("#F4F2EE"), GRAFITO = hex("#111318");
var DARK = { bg: hex("#111318"), ink: hex("#FFFFFF"), steel: hex("#A7ADB5"), gold: hex("#B8975A"), deep: hex("#5A616B"), soft: hex("#D9C29A") };
var LIGHT = { bg: hex("#FFFFFF"), ink: hex("#111318"), steel: hex("#6E747D"), gold: hex("#A6834A"), deep: hex("#3A3F47"), soft: hex("#CDB386") };
var W1 = hex("#FFFFFF"), ORO = hex("#B8975A");
var MONO = { bg: ORO, ink: W1, steel: W1, gold: W1, deep: W1, soft: W1 };

for (var d = app.documents.length - 1; d >= 0; d--)
  if (app.documents[d].name == OUT_NAME) app.documents[d].close(SaveOptions.DONOTSAVECHANGES);
var doc = app.documents.add(DocumentColorSpace.RGB, W, H);

// ---------- helpers (origen arriba-izquierda de cada lámina) ----------
var L, AX = 0;
function P(x, y) { return [AX + x, -y]; }
function fill(p, c) { p.stroked = false; p.filled = true; p.fillColor = c; return p; }
function poly(par, pts, c, name) {
  var p = par.pathItems.add(), a = [];
  for (var i = 0; i < pts.length; i++) a.push(P(pts[i][0], pts[i][1]));
  p.setEntirePath(a); p.closed = true; fill(p, c); if (name) p.name = name; return p;
}
function rect(par, x, y, w, h, c, name) { return poly(par, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, name); }
function rrect(par, x, y, w, h, r, c, name) {
  var p = par.pathItems.roundedRectangle(-y, AX + x, w, h, r, r); fill(p, c); if (name) p.name = name; return p;
}
function grp(par, name) { var g = par.groupItems.add(); g.name = name; return g; }
function bnd(it) { var b = it.geometricBounds; return { l: b[0] - AX, t: -b[1], r: b[2] - AX, b: -b[3], w: b[2] - b[0], h: b[1] - b[3] }; }
function moveTo(it, x, y) { var b = bnd(it); it.translate(x - b.l, -(y - b.t)); }

// ---------- isotipos (caja de diseño 100 x 100, dibujados al tamaño s) ----------
// 01 · Esquina: las 4 esquinas de un contenedor marcan el límite; al centro, el módulo.
function iso1(par, x, y, s, k) {
  var g = grp(par, "Isotipo"), u = s / 100, t = 13, a = 40;
  function Lp(pts) { var r = []; for (var i = 0; i < pts.length; i++) r.push([x + pts[i][0] * u, y + pts[i][1] * u]); return r; }
  poly(g, Lp([[0, 0], [a, 0], [a, t], [t, t], [t, a], [0, a]]), k.steel, "Esquina sup izq");
  poly(g, Lp([[100, 0], [100 - a, 0], [100 - a, t], [100 - t, t], [100 - t, a], [100, a]]), k.steel, "Esquina sup der");
  poly(g, Lp([[0, 100], [0, 100 - a], [t, 100 - a], [t, 100 - t], [a, 100 - t], [a, 100]]), k.steel, "Esquina inf izq");
  poly(g, Lp([[100, 100], [100, 100 - a], [100 - t, 100 - a], [100 - t, 100 - t], [100 - a, 100 - t], [100 - a, 100]]), k.steel, "Esquina inf der");
  rect(g, x + 37 * u, y + 37 * u, 26 * u, 26 * u, k.gold, "Modulo");
  return g;
}
// 02 · Perfil: L y M en un solo trazo continuo, como una plancha de acero plegada.
function iso2(par, x, y, s, k) {
  var g = grp(par, "Isotipo"), u = s / 100, sw = 14 * u;
  var pts = [[7, 0], [7, 93], [38, 93], [38, 7], [65.5, 60], [93, 7], [93, 100]];
  var p = g.pathItems.add(), a = [];
  for (var i = 0; i < pts.length; i++) a.push(P(x + pts[i][0] * u, y + pts[i][1] * u));
  p.setEntirePath(a); p.closed = false; p.filled = false; p.stroked = true;
  p.strokeColor = k.gold; p.strokeWidth = sw; p.strokeJoin = StrokeJoin.MITERENDJOIN; p.strokeCap = StrokeCap.BUTTENDCAP; p.strokeMiterLimit = 2;
  p.name = "Perfil LM";
  return g;
}
// 03 · Espacio: dos módulos construidos forman la L; el tercero, en línea, es el espacio por construir.
function iso3(par, x, y, s, k) {
  var g = grp(par, "Isotipo"), u = s / 100;
  rect(g, x, y + 66 * u, 100 * u, 34 * u, k.gold, "Modulo base");
  rect(g, x, y, 30 * u, 60 * u, k.steel, "Modulo vertical");
  var c = g.compoundPathItems.add(); c.name = "Modulo por construir";
  rect(c, x + 36 * u, y, 64 * u, 60 * u, k.steel, "ext");
  rect(c, x + 42 * u, y + 6 * u, 52 * u, 48 * u, k.steel, "int");
  c.pathItems[1].polarity = PolarityValues.NEGATIVE;
  return g;
}
// 04 · Volumen: un módulo en isométrico, techo dorado y chapa corrugada.
function iso4(par, x, y, s, k) {
  var g = grp(par, "Isotipo"), u = s / 100, T = 0.57735;
  function Q(pts) { var r = []; for (var i = 0; i < pts.length; i++) r.push([x + pts[i][0] * u, y + pts[i][1] * u]); return r; }
  var seam = Math.max(1, 2.6 * u);
  var faces = [
    [Q([[50, 0], [93.3, 25], [50, 50], [6.7, 25]]), k.gold, "Techo"],
    [Q([[6.7, 25], [50, 50], [50, 100], [6.7, 75]]), k.steel, "Cara izquierda"],
    [Q([[50, 50], [93.3, 25], [93.3, 75], [50, 100]]), k.deep, "Cara derecha"]
  ];
  for (var i = 0; i < faces.length; i++) {
    var f = poly(g, faces[i][0], faces[i][1], faces[i][2]);
    f.stroked = true; f.strokeColor = k.bg; f.strokeWidth = seam; f.strokeJoin = StrokeJoin.ROUNDENDJOIN;
  }
  for (var cx = 57; cx <= 87; cx += 6) { // corrugado
    var top = 50 - (cx - 50) * T + 7, bot = 100 - (cx - 50) * T - 7;
    var l = g.pathItems.add(); l.setEntirePath([P(x + cx * u, y + top * u), P(x + cx * u, y + bot * u)]);
    l.filled = false; l.stroked = true; l.strokeColor = k.bg; l.strokeWidth = Math.max(0.6, 1.6 * u); l.name = "Corrugado";
  }
  return g;
}

// ---------- logotipos (texto convertido a contornos para medir y alinear exacto) ----------
function txt(par, segs, size, track) { // segs: [[texto, fuente, color], ...]
  var full = ""; for (var i = 0; i < segs.length; i++) full += segs[i][0];
  var t = par.textFrames.pointText(P(0, 0)); t.contents = full;
  var a = t.textRange.characterAttributes; a.size = size; a.tracking = track;
  var n = 0;
  for (var i = 0; i < segs.length; i++) for (var j = 0; j < segs[i][0].length; j++, n++) {
    var ca = t.textRange.characters[n].characterAttributes; ca.textFont = segs[i][1]; ca.fillColor = segs[i][2];
  }
  t.textRange.characters[n - 1].characterAttributes.tracking = 0;
  var o = t.createOutline(); o.name = "Logotipo"; return o;
}
var WIDE_B = font("AcuminConcept-WideSemibold"), WIDE_L = font("AcuminConcept-WideLight"),
    BAR_SB = font("Barlow-SemiBold"), MON_B = font("Montserrat-Bold"), MON_M = font("Montserrat-Medium"),
    FUT_M = font("Futura-Medium"), AV_D = font("AvenirNext-DemiBold"), AV_R = font("AvenirNext-Regular"), AV_M = font("AvenirNext-Medium");

function word1(par, k) { return txt(par, [["LIMIT", WIDE_B, k.ink], [" MODULAR", WIDE_L, k.steel]], 100, 60); }
function word2(par, k) { return txt(par, [["LIMIT MODULAR", BAR_SB, k.ink]], 100, 300); }
function word3(par, k) { // bloque justificado en dos líneas
  var g = grp(par, "Logotipo");
  var a = txt(g, [["LIMIT", MON_B, k.ink]], 100, 120), b = txt(g, [["MODULAR", MON_M, k.steel]], 100, 120);
  var wa = bnd(a).w, wb = bnd(b).w; b.resize(wa / wb * 100, wa / wb * 100);
  var ba = bnd(a); moveTo(b, ba.l, ba.b + ba.h * 0.32);
  return g;
}
function word4(par, k) { return txt(par, [["LIMIT ", FUT_M, k.ink], ["MODULAR", FUT_M, k.gold]], 100, 340); }

var C = [
  { iso: iso1, word: word1, stack: false, n: "01", name: "Esquina",
    why: "Las esquinas de acero de un contenedor definen su límite: el espacio que cabe adentro. Cuatro esquinas encierran un módulo dorado al centro. Es simple, se reconoce a 16 px y no depende de las letras.",
    type: "Acumin Wide Semibold + Light", sw: ["#111318", "#A7ADB5", "#B8975A", "#F4F2EE"] },
  { iso: iso2, word: word2, stack: false, n: "02", name: "Perfil plegado",
    why: "La L y la M se dibujan en un solo trazo continuo, como una plancha de acero plegada en fábrica. Es un monograma propio, de una sola tinta, que funciona en bordado, vinilo y corte láser.",
    type: "Barlow SemiBold, espaciado amplio", sw: ["#111318", "#B8975A", "#FFFFFF", "#F4F2EE"] },
  { iso: iso3, word: word3, stack: true, n: "03", name: "Su espacio",
    why: "Dos módulos construidos forman la L. El tercero queda en línea: es el espacio que el cliente todavía va a construir. Cuenta la promesa de la marca: “Su espacio. A su medida.”",
    type: "Montserrat Bold + Medium en bloque justificado", sw: ["#111318", "#A7ADB5", "#B8975A", "#F4F2EE"] },
  { iso: iso4, word: word4, stack: false, n: "04", name: "Volumen",
    why: "Un módulo en perspectiva isométrica: techo dorado, muros de acero y chapa corrugada. Es el más ilustrativo de los cuatro y comunica volumen y producto industrial de un vistazo.",
    type: "Futura Medium, espaciado amplio", sw: ["#111318", "#5A616B", "#A7ADB5", "#B8975A"] }
];

// lockup horizontal: isotipo + logotipo a la derecha, centrados en vertical; devuelve el grupo
function lockH(par, c, k, s) {
  var g = grp(par, "Logo horizontal");
  var i = c.iso(g, 0, 0, s, k), w = c.word(g, k);
  var target = c.stack ? s * 0.78 : s * 0.30; w.resize(target / bnd(w).h * 100, target / bnd(w).h * 100);
  var bi = bnd(i); moveTo(w, bi.r + s * 0.36, bi.t + (bi.h - bnd(w).h) / 2);
  return g;
}
function lockV(par, c, k, s) {
  var g = grp(par, "Logo vertical");
  var i = c.iso(g, 0, 0, s, k), w = c.word(g, k);
  var tw = c.stack ? s * 1.25 : s * 2.6; w.resize(tw / bnd(w).w * 100, tw / bnd(w).w * 100);
  var bi = bnd(i), bw = bnd(w); moveTo(w, bi.l + (bi.w - bw.w) / 2, bi.b + s * 0.34);
  return g;
}
function center(it, x, y, w, h) { var b = bnd(it); moveTo(it, x + (w - b.w) / 2, y + (h - b.h) / 2); }
function fit(it, maxW, maxH) { var b = bnd(it), f = Math.min(maxW / b.w, maxH / b.h, 1); if (f < 1) it.resize(f * 100, f * 100); }

function label(par, x, y, str, f, size, color, track) {
  var t = par.textFrames.pointText(P(x, y)); t.contents = str;
  var a = t.textRange.characterAttributes; a.textFont = f; a.size = size; a.fillColor = color; a.tracking = track || 0; return t;
}
function para(par, x, y, w, h, str, f, size, lead, color) {
  var r = par.pathItems.rectangle(-y, AX + x, w, h); var t = par.textFrames.areaText(r); t.contents = str;
  var a = t.textRange.characterAttributes; a.textFont = f; a.size = size; a.leading = lead; a.autoLeading = false; a.fillColor = color; return t;
}

// ---------- láminas ----------
for (var n = 0; n < C.length; n++) {
  var c = C[n]; AX = n * (W + GAP);
  var r = [AX, 0, AX + W, -H];
  if (n == 0) doc.artboards[0].artboardRect = r; else doc.artboards.add(r);
  doc.artboards[n].name = "Concepto " + c.n + " " + c.name;
  L = n == 0 ? doc.layers[0] : doc.layers.add(); L.name = "Concepto " + c.n + " " + c.name;

  var bg = rect(L, 0, 0, W, H, PAPEL, "Fondo"); bg.locked = true;
  // principal
  rect(L, 60, 60, 1120, 700, GRAFITO, "Panel principal");
  var m = lockH(L, c, DARK, 190); fit(m, 960, 420); center(m, 60, 60, 1120, 700);
  // fondo claro
  rect(L, 60, 790, 545, 230, hex("#FFFFFF"), "Panel claro");
  var lt = lockH(L, c, LIGHT, 80); fit(lt, 440, 150); center(lt, 60, 790, 545, 230);
  // una tinta
  rect(L, 635, 790, 545, 230, ORO, "Panel una tinta");
  var mo = lockH(L, c, MONO, 80); fit(mo, 440, 150); center(mo, 635, 790, 545, 230);

  // columna derecha
  var X0 = 1240, ink = GRAFITO, gray = hex("#6E747D");
  label(L, X0, 92, "CONCEPTO " + c.n, AV_D, 15, hex("#A6834A"), 200);
  label(L, X0, 150, c.name, AV_D, 46, ink, -10);
  para(L, X0, 178, 600, 190, c.why, AV_R, 18, 27, gray);

  label(L, X0, 410, "ÍCONO / REDES", AV_D, 12, gray, 200);
  var sizes = [140, 72, 36], ix = X0;
  for (var q = 0; q < sizes.length; q++) {
    var z = sizes[q];
    rrect(L, ix, 430 + (140 - z), z, z, z * 0.22, GRAFITO, "Icono " + z);
    var ic = c.iso(L, 0, 0, z * 0.58, DARK); center(ic, ix, 430 + (140 - z), z, z);
    ix += z + 28;
  }
  // vertical pequeño a la derecha de los íconos
  var v = lockV(L, c, LIGHT, 56); fit(v, 170, 140); center(v, ix + 10, 430, 1860 - ix - 10, 140);

  label(L, X0, 630, "PALETA", AV_D, 12, gray, 200);
  for (var q = 0; q < c.sw.length; q++) {
    var sx = X0 + q * 150, sc = hex(c.sw[q]);
    var dot = L.pathItems.ellipse(-650, AX + sx, 56, 56); fill(dot, sc);
    if (c.sw[q] == "#FFFFFF" || c.sw[q] == "#F4F2EE") { dot.stroked = true; dot.strokeColor = hex("#D2D0CB"); dot.strokeWidth = 1; }
    label(L, sx, 735, c.sw[q], AV_M, 14, ink, 20);
  }
  label(L, X0, 800, "TIPOGRAFÍA", AV_D, 12, gray, 200);
  label(L, X0, 832, c.type, AV_M, 18, ink);
  label(L, X0, 1000, "Limit Modular SpA · Propuesta de identidad · Diciembre 2026", AV_R, 13, gray);
}

doc.saveAs(File(ROOT + OUT_NAME));
for (var n = 0; n < C.length; n++) {
  doc.artboards.setActiveArtboardIndex(n);
  var o = new ExportOptionsPNG24(); o.artBoardClipping = true; o.antiAliasing = true; o.transparency = false;
  doc.exportFile(File(ROOT + "Concepto-" + C[n].n + ".png"), ExportType.PNG24, o);
}
doc.artboards.setActiveArtboardIndex(0);
doc.save();
"OK";
