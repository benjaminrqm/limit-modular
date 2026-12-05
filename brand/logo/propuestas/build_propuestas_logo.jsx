// Propuestas de logo Limit Modular — 4 conceptos, una lámina de presentación por concepto (1920x1080).
// Cada lámina: versión principal (fondo grafito), fondo claro, una tinta, íconos a tamaño real y paleta.
#target illustrator
app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;

var ROOT = "/Users/benjaminriquelme/Documents/Claude Code MKT CSO/limit-modular-propuesta/brand/logo/propuestas/";
var OUT_NAME = "Propuestas Logo Limit Modular.ai";
var W = 1920, H = 1080, GAP = 200;
#include "logo_lib.jsx"

for (var d = app.documents.length - 1; d >= 0; d--)
  if (app.documents[d].name == OUT_NAME) app.documents[d].close(SaveOptions.DONOTSAVECHANGES);
var doc = app.documents.add(DocumentColorSpace.RGB, W, H);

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
