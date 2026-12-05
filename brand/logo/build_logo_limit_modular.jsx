// Logo Limit Modular SpA — versión vectorial limpia basada en el logo original:
// casa con techo a dos aguas partido (acero | oro), "L" de acero como muro y piso,
// "M" dorada al centro y un módulo/contenedor con puerta a la derecha.
// Genera 4 mesas de trabajo editables y exporta PNG + SVG. Ejecutar en Illustrator.
#target illustrator
app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;

var ROOT = "/Users/benjaminriquelme/Documents/Claude Code MKT CSO/limit-modular-propuesta/brand/logo/";
var OUT_NAME = "Logo Limit Modular.ai";

function rgb(r, g, b) { var c = new RGBColor(); c.red = r; c.green = g; c.blue = b; return c; }
// Paleta
var GRAFITO = rgb(20, 22, 28), ACERO = rgb(158, 163, 171), ORO = rgb(201, 161, 91),
    MODULO = rgb(92, 98, 108), BLANCO = rgb(255, 255, 255),
    ACERO_OSC = rgb(108, 114, 124), ORO_OSC = rgb(176, 134, 62), MODULO_CLARO = rgb(140, 146, 156), TINTA = rgb(28, 30, 36);

function font(n) { try { return app.textFonts.getByName(n); } catch (e) { return app.textFonts[0]; } }
var F_WORD = font("AvenirNext-DemiBold"), F_SPA = font("AvenirNext-Medium");

for (var d = app.documents.length - 1; d >= 0; d--)
  if (app.documents[d].name == OUT_NAME) app.documents[d].close(SaveOptions.DONOTSAVECHANGES);

var doc = app.documents.add(DocumentColorSpace.RGB, 1200, 1200);
var AB = [
  { name: "Principal fondo oscuro", w: 1200, h: 1200 },
  { name: "Principal fondo claro", w: 1200, h: 1200 },
  { name: "Isotipo", w: 1000, h: 1000 },
  { name: "Horizontal", w: 2000, h: 700 }
];
var GAP = 200, cursorX = 0;
for (var i = 0; i < AB.length; i++) {
  AB[i].x = cursorX;
  var r = [cursorX, 0, cursorX + AB[i].w, -AB[i].h];
  if (i == 0) doc.artboards[0].artboardRect = r; else doc.artboards.add(r);
  doc.artboards[i].name = AB[i].name;
  cursorX += AB[i].w + GAP;
}

// ---------- helpers: coordenadas locales (origen arriba-izquierda, y hacia abajo) ----------
var L, OX, OY, SC;
function at(ox, oy, sc) { OX = ox; OY = oy; SC = sc; }
function P(x, y) { return [OX + x * SC, OY - y * SC]; }
function poly(pts, color, name, parent) {
  var p = (parent || L).pathItems.add();
  var a = []; for (var i = 0; i < pts.length; i++) a.push(P(pts[i][0], pts[i][1]));
  p.setEntirePath(a); p.closed = true; p.stroked = false; p.filled = true; p.fillColor = color; p.name = name; return p;
}
function box(x, y, w, h, color, name, parent) { return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], color, name, parent); }
function bg(i, color) {
  var a = AB[i]; var r = L.pathItems.rectangle(0, a.x, a.w, a.h);
  r.stroked = false; r.filled = true; r.fillColor = color; r.name = "Fondo"; r.locked = true; return r;
}

// ---------- isotipo (caja de diseño 600 x 480 unidades) ----------
var K = 150 / 282; // pendiente del techo
function isotipo(c) {
  var g = L.groupItems.add(); g.name = "Isotipo";
  // Techo: dos aguas partidas en el vértice
  poly([[0, 150], [282, 0], [282, 40], [0, 190]], c.acero, "Techo acero", g);
  poly([[290, 0], [600, 0 + 310 * K], [600, 40 + 310 * K], [290, 40]], c.oro, "Techo oro", g);
  // L: muro + piso (el muro sigue la pendiente del techo con una junta de 8)
  poly([[0, 198], [40, 198 - 40 * K], [40, 440], [170, 440], [170, 480], [0, 480]], c.acero, "L muro y piso", g);
  // M
  poly([[190, 480], [190, 200], [246, 200], [310, 336], [374, 200], [430, 200], [430, 480],
        [380, 480], [380, 302], [330, 410], [290, 410], [240, 302], [240, 480]], c.oro, "M", g);
  // Módulo / contenedor con puerta
  var m = g.compoundPathItems.add(); m.name = "Modulo marco";
  box(446, 232, 154, 248, c.modulo, "ext", m);
  box(460, 246, 126, 220, c.modulo, "int", m);
  m.pathItems[1].polarity = PolarityValues.NEGATIVE;
  for (var i = 0; i < m.pathItems.length; i++) { m.pathItems[i].fillColor = c.modulo; }
  box(523, 246, 8, 220, c.modulo, "Puerta junta", g);
  box(551, 246, 6, 220, c.modulo, "Puerta panel", g);
  return g;
}

// ---------- logotipo ----------
function texto(str, size, f, color, track) {
  var t = L.textFrames.pointText([0, 0]); t.contents = str;
  var a = t.textRange.characterAttributes; a.textFont = f; a.size = size; a.fillColor = color; a.tracking = track;
  return t;
}
function wordmark(cx, top, size, c, align) {
  var g = L.groupItems.add(); g.name = "Logotipo";
  var t = texto("LIMIT MODULAR", size, F_WORD, c.acero, 120); t.name = "LIMIT MODULAR";
  for (var i = 6; i < 13; i++) t.textRange.characters[i].characterAttributes.fillColor = c.oro;
  // quitar el tracking del último carácter para centrar ópticamente
  t.textRange.characters[12].characterAttributes.tracking = 0;
  t.move(g, ElementPlacement.PLACEATEND);
  var b = t.geometricBounds, w = b[2] - b[0];
  var left = align == "left" ? cx : cx - w / 2;
  t.translate(left - b[0], top - b[1]);
  b = t.geometricBounds;
  // SpA con líneas a los lados
  var s = texto("SpA", size * 0.52, F_SPA, c.acero, 60); s.name = "SpA";
  s.textRange.characters[2].characterAttributes.tracking = 0;
  s.move(g, ElementPlacement.PLACEATEND);
  var sb = s.geometricBounds, sw = sb[2] - sb[0], sh = sb[1] - sb[3];
  var mid = (b[0] + b[2]) / 2, sTop = b[3] - size * 0.05;
  s.translate(mid - sw / 2 - sb[0], sTop - sb[1]);
  var lineY = sTop - sh / 2, lw = (b[2] - b[0]) * 0.34, pad = size * 0.32, th = Math.max(2, size * 0.035);
  var l1 = g.pathItems.rectangle(lineY + th / 2, mid - sw / 2 - pad - lw, lw, th);
  var l2 = g.pathItems.rectangle(lineY + th / 2, mid + sw / 2 + pad, lw, th);
  l1.stroked = l2.stroked = false; l1.filled = l2.filled = true; l1.fillColor = l2.fillColor = c.oro;
  l1.name = "Linea izq"; l2.name = "Linea der";
  return g;
}

var OSCURO = { acero: ACERO, oro: ORO, modulo: MODULO };
var CLARO = { acero: ACERO_OSC, oro: ORO_OSC, modulo: MODULO_CLARO };

// 1. Principal fondo oscuro
L = doc.layers[0]; L.name = AB[0].name;
bg(0, GRAFITO); at(AB[0].x + 300, -250, 1); isotipo(OSCURO); wordmark(AB[0].x + 600, -800, 90, OSCURO);
// 2. Principal fondo claro
L = doc.layers.add(); L.name = AB[1].name;
bg(1, BLANCO); at(AB[1].x + 300, -250, 1); isotipo(CLARO); wordmark(AB[1].x + 600, -800, 90, CLARO);
// 3. Isotipo
L = doc.layers.add(); L.name = AB[2].name;
bg(2, GRAFITO); at(AB[2].x + 200, -260, 1); isotipo(OSCURO);
// 4. Horizontal
L = doc.layers.add(); L.name = AB[3].name;
bg(3, GRAFITO); at(0, 0, 0.8);
var gI = isotipo(OSCURO), gW = wordmark(0, 0, 118, OSCURO, "left");
var ib = gI.geometricBounds, wb = gW.geometricBounds;
var iw = ib[2] - ib[0], ih = ib[1] - ib[3], ww = wb[2] - wb[0], wh = wb[1] - wb[3], sep = 80;
var x0 = AB[3].x + (AB[3].w - (iw + sep + ww)) / 2;
gI.translate(x0 - ib[0], -(AB[3].h - ih) / 2 - ib[1]);
gW.translate(x0 + iw + sep - wb[0], -(AB[3].h - wh) / 2 - wb[1]);

doc.saveAs(File(ROOT + OUT_NAME));

// ---------- exportar ----------
var names = ["Logo-Limit-Modular-oscuro", "Logo-Limit-Modular-claro", "Isotipo-Limit-Modular", "Logo-Limit-Modular-horizontal"];
for (var i = 0; i < AB.length; i++) {
  doc.artboards.setActiveArtboardIndex(i);
  var o = new ExportOptionsPNG24(); o.artBoardClipping = true; o.antiAliasing = true; o.transparency = false;
  o.horizontalScale = o.verticalScale = 200;
  doc.exportFile(File(ROOT + names[i] + ".png"), ExportType.PNG24, o);
}
var sv = new ExportOptionsSVG(); sv.saveMultipleArtboards = true; sv.artboardRange = "1-4";
sv.fontType = SVGFontType.OUTLINEFONT; sv.embedRasterImages = true;
doc.exportFile(File(ROOT + "Logo-Limit-Modular.svg"), ExportType.SVG, sv);
doc.artboards.setActiveArtboardIndex(0);
doc.save();
"OK";
