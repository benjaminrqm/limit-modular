// Kits finales de los 4 conceptos de logo Limit Modular, para elegir uno.
// Por concepto: un .ai con 8 versiones del logo + una lámina de aplicaciones, y exportes SVG/PNG.
#target illustrator
app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;

var ROOT = "/Users/benjaminriquelme/Documents/Claude Code MKT CSO/limit-modular-propuesta/brand/logo/propuestas/kits/";
#include "logo_lib.jsx"

var SLUG = ["01-esquina", "02-perfil-plegado", "03-su-espacio", "04-volumen"];
var VERS = [ // nombre, ancho, alto, tipo, paleta, x, y (posición de la mesa)
  ["Horizontal oscuro", 1600, 600, "H", DARK, -3400, -1800], ["Horizontal claro", 1600, 600, "H", LIGHT, -1680, -1800],
  ["Una tinta blanco", 1600, 600, "H", MONO_W, 40, -1800], ["Una tinta negro", 1600, 600, "H", MONO_K, 1760, -1800],
  ["Vertical oscuro", 1200, 1200, "V", DARK, -3400, -1080], ["Vertical claro", 1200, 1200, "V", LIGHT, -2080, -1080],
  ["Isotipo oscuro", 1000, 1000, "I", DARK, -760, -1080], ["Isotipo claro", 1000, 1000, "I", LIGHT, 360, -1080]
];
var SEP = 120;

function mkdir(p) { var f = Folder(p); if (!f.exists) f.create(); return p; }
mkdir(ROOT);

for (var n = 0; n < C.length; n++) {
  var c = C[n], dir = mkdir(ROOT + SLUG[n] + "/"), fname = "Logo " + c.n + " " + c.name + ".ai";
  for (var d = app.documents.length - 1; d >= 0; d--) if (app.documents[d].name == fname) app.documents[d].close(SaveOptions.DONOTSAVECHANGES);
  var doc = app.documents.add(DocumentColorSpace.RGB, 1600, 600);

  // ---------- 8 versiones ----------
  for (var v = 0; v < VERS.length; v++) {
    var V = VERS[v], w = V[1], h = V[2], k = V[4]; AX = V[5]; AY = V[6];
    var r = [AX, -AY, AX + w, -(AY + h)];
    if (v == 0) doc.artboards[0].artboardRect = r; else doc.artboards.add(r);
    doc.artboards[v].name = V[0];
    L = v == 0 ? doc.layers[0] : doc.layers.add(); L.name = V[0];
    var bg = rect(L, 0, 0, w, h, k.bg, "Fondo"); bg.locked = true;
    var it;
    if (V[3] == "H") { it = lockH(L, c, k, 300); fit(it, w * 0.8, h * 0.56); }
    else if (V[3] == "V") { it = lockV(L, c, k, 360); fit(it, w * 0.72, h * 0.66); }
    else { it = c.iso(L, 0, 0, 560, k); }
    center(it, 0, 0, w, h);
  }

  // ---------- aplicaciones ----------
  var AW = 1920, AH = 1080; AX = -3400; AY = 300;
  doc.artboards.add([AX, -AY, AX + AW, -(AY + AH)]); var ai = doc.artboards.length - 1; doc.artboards[ai].name = "Aplicaciones";
  L = doc.layers.add(); L.name = "Aplicaciones";
  var bga = rect(L, 0, 0, AW, AH, PAPEL, "Fondo"); bga.locked = true;
  var gray = hex("#6E747D"), ink = GRAFITO;

  // tarjeta frente / reverso (proporción 85 x 55 mm)
  rect(L, 80, 80, 560, 362, GRAFITO, "Tarjeta frente");
  var tv = lockV(L, c, DARK, 110); fit(tv, 330, 230); center(tv, 80, 80, 560, 362);
  rect(L, 80, 472, 560, 362, hex("#FFFFFF"), "Tarjeta reverso");
  var th = lockH(L, c, LIGHT, 44); fit(th, 300, 60); moveTo(th, 120, 512);
  rect(L, 120, 610, 40, 3, LIGHT.gold, "Linea tarjeta");
  label(L, 120, 660, "Elías Cerda", AV_D, 26, ink);
  label(L, 120, 692, "Contacto comercial", AV_R, 16, gray);
  label(L, 120, 748, "+56 9 3216 4951", AV_M, 16, ink);
  label(L, 120, 774, "limitmodular@gmail.com", AV_M, 16, ink);
  label(L, 120, 800, "@limitmodular.cl", AV_M, 16, ink);
  label(L, 80, 870, "TARJETA DE PRESENTACIÓN", AV_D, 12, gray, 200);

  // contenedor rotulado
  var CX = 700, CY = 80, CW = 1140, CH = 470;
  rect(L, CX, CY, CW, CH, hex("#1B1E24"), "Contenedor");
  for (var x = CX + 14; x < CX + CW - 10; x += 26) rect(L, x, CY + 18, 9, CH - 36, hex("#23272E"), "Corrugado");
  rect(L, CX, CY, CW, 18, hex("#0D0F13"), "Riel superior"); rect(L, CX, CY + CH - 18, CW, 18, hex("#0D0F13"), "Riel inferior");
  rect(L, CX, CY, 22, CH, hex("#0D0F13"), "Poste izq"); rect(L, CX + CW - 22, CY, 22, CH, hex("#0D0F13"), "Poste der");
  var cl = lockH(L, c, DARK, 150); fit(cl, 820, 190); center(cl, CX, CY, CW, CH);
  label(L, CX, 590, "MÓDULO / CONTENEDOR ROTULADO", AV_D, 12, gray, 200);

  // barra del sitio web
  var WY = 640;
  rect(L, CX, WY, CW, 84, hex("#000000"), "Barra web");
  var wl = lockH(L, c, DARK, 40); fit(wl, 260, 40); center(wl, CX + 36, WY, 260, 84); moveTo(wl, CX + 36, bnd(wl).t);
  var items = ["Catálogo", "Empresas", "Proceso", "Contacto"], ix = CX + 560;
  for (var q = 0; q < items.length; q++) { label(L, ix, WY + 48, items[q], AV_R, 15, hex("#C9CCD1")); ix += 110; }
  rrect(L, CX + CW - 130, WY + 24, 100, 36, 18, DARK.gold, "Boton cotizar");
  label(L, CX + CW - 113, WY + 48, "Cotizar", AV_D, 15, GRAFITO);
  label(L, CX, 760, "SITIO WEB", AV_D, 12, gray, 200);

  // perfil de redes + casco
  var av = L.pathItems.ellipse(-(AY + 800), AX + CX, 200, 200); fill(av, GRAFITO); av.name = "Avatar";
  var ai2 = c.iso(L, 0, 0, 104, DARK); center(ai2, CX, 800, 200, 200);
  label(L, CX, 1040, "PERFIL DE REDES", AV_D, 12, gray, 200);
  rrect(L, CX + 260, 800, 360, 200, 24, hex("#FFFFFF"), "Sticker");
  var sl = lockH(L, c, LIGHT, 60); fit(sl, 300, 120); center(sl, CX + 260, 800, 360, 200);
  label(L, CX + 260, 1040, "ADHESIVO / FIRMA DE CORREO", AV_D, 12, gray, 200);
  rrect(L, CX + 680, 800, 460, 200, 24, DARK.gold, "Lona");
  var ll = lockH(L, c, MONO, 70); fit(ll, 400, 120); center(ll, CX + 680, 800, 460, 200);
  label(L, CX + 680, 1040, "LONA DE OBRA (UNA TINTA)", AV_D, 12, gray, 200);
  label(L, 80, 1040, "Concepto " + c.n + " · " + c.name, AV_D, 16, ink);

  doc.saveAs(File(dir + fname));

  // ---------- exportes ----------
  var base = "Limit-Modular-" + SLUG[n];
  for (var v = 0; v < doc.artboards.length; v++) {
    doc.artboards.setActiveArtboardIndex(v);
    var nm = doc.artboards[v].name.toLowerCase().replace(/ /g, "-").replace(/ó/g, "o");
    var o = new ExportOptionsPNG24(); o.artBoardClipping = true; o.antiAliasing = true; o.transparency = false;
    if (v < VERS.length) { o.horizontalScale = o.verticalScale = 200; }
    doc.exportFile(File(dir + base + "-" + nm + ".png"), ExportType.PNG24, o);
  }
  var sv = new ExportOptionsSVG(); sv.saveMultipleArtboards = true; sv.artboardRange = "1-" + VERS.length;
  sv.fontType = SVGFontType.OUTLINEFONT; sv.embedRasterImages = true;
  doc.exportFile(File(dir + base + ".svg"), ExportType.SVG, sv);
  doc.artboards.setActiveArtboardIndex(0);
  doc.save();
}
"OK";
