// Exporta las piezas del logo concepto 03 "Su espacio" para la animación de After Effects:
// el logotipo LIMIT y MODULAR como .ai vectoriales (cada uno con su mesa ajustada) y un JSON
// con la posición de cada pieza respecto del isotipo (isotipo de 600 px, origen arriba-izquierda).
#target illustrator
app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
#include "../propuestas/logo_lib.jsx"

var OUT = "/Users/benjaminriquelme/Documents/Claude Code MKT CSO/limit-modular-propuesta/brand/logo/animacion/piezas/";
if (!Folder(OUT).exists) Folder(OUT).create();
var S = 600;

var doc = app.documents.add(DocumentColorSpace.RGB, 4000, 1000);
L = doc.layers[0]; AX = 0; AY = 0;
var g = lockH(L, C[2], DARK, S);
var word = null;
for (var i = 0; i < g.groupItems.length; i++) if (g.groupItems[i].name == "Logotipo") word = g.groupItems[i];
var parts = [];
for (var i = 0; i < word.pageItems.length; i++) parts.push(word.pageItems[i]);
parts.sort(function (a, b) { return bnd(a).t - bnd(b).t; }); // arriba LIMIT, abajo MODULAR
var names = ["LIMIT", "MODULAR"], info = { iso: S };

for (var i = 0; i < 2; i++) {
  var b = bnd(parts[i]);
  info[names[i]] = { x: b.l, y: b.t, w: b.w, h: b.h };
  var d2 = app.documents.add(DocumentColorSpace.RGB, Math.ceil(b.w) + 4, Math.ceil(b.h) + 4);
  var dup = parts[i].duplicate(d2.layers[0], ElementPlacement.PLACEATBEGINNING);
  var db = dup.geometricBounds;
  d2.artboards[0].artboardRect = [db[0], db[1], db[2], db[3]];
  var o = new IllustratorSaveOptions(); o.pdfCompatible = true;
  d2.saveAs(File(OUT + names[i] + ".ai"), o);
  d2.close(SaveOptions.DONOTSAVECHANGES);
}
doc.close(SaveOptions.DONOTSAVECHANGES);

var f = new File(OUT + "layout.json"); f.encoding = "UTF-8"; f.open("w");
f.write('{"iso":' + S + ',"LIMIT":{"x":' + info.LIMIT.x + ',"y":' + info.LIMIT.y + ',"w":' + info.LIMIT.w + ',"h":' + info.LIMIT.h +
        '},"MODULAR":{"x":' + info.MODULAR.x + ',"y":' + info.MODULAR.y + ',"w":' + info.MODULAR.w + ',"h":' + info.MODULAR.h + '}}');
f.close();
"OK";
