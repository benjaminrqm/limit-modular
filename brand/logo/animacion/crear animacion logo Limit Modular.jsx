// Limit Modular — animación del logo, concepto 03 "Su espacio" (4K, 25 fps, 6 s).
// La historia del logo se arma como una obra: la base dorada se instala, la grúa baja el módulo
// de acero, el tercer módulo se dibuja en línea (el espacio por construir) y entra el nombre.
// Isotipo con capas de forma nativas (nítidas a cualquier tamaño); logotipo vectorial desde Illustrator.
(function () {
var ROOT = "/Users/benjaminriquelme/Documents/Claude Code MKT CSO/limit-modular-propuesta/brand/logo/animacion/";
var NAME = "Limit Modular - animacion logo";
var FPS = 25, W = 3840, H = 2160, DUR = 6;

// posiciones medidas en Illustrator (isotipo de 600 px; ver piezas/layout.json)
var S = 600, U = S / 100;
var LIM = { x: 816, y: 66, w: 1155.301, h: 250.700 }, MOD = { x: 816, y: 396.925, w: 1155.301, h: 137.075 };
var OX = (W - (LIM.x + LIM.w)) / 2, OY = (H - S) / 2;

function rgb(h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; }
var BG = rgb("#111318"), STEEL = rgb("#A7ADB5"), GOLD = rgb("#B8975A");

// no perder trabajo abierto: si hay cambios sin guardar en un proyecto con archivo, se guardan; si no tiene archivo, se aborta
if (app.project && app.project.dirty) {
    if (app.project.file) app.project.save();
    else return "Hay un proyecto sin guardar abierto en After Effects: guárdalo y vuelve a correr el script.";
}
if (app.project) app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);
app.newProject();
var proj = app.project;
proj.bitsPerChannel = 16;                               // degradado suave, sin escalones
app.beginUndoGroup(NAME);

var comp = proj.items.addComp(NAME, W, H, 1, DUR, FPS);
comp.bgColor = BG;
comp.motionBlur = true;
comp.shutterAngle = 180;

function keys(prop, arr) { for (var i = 0; i < arr.length; i++) prop.setValueAtTime(arr[i][0], arr[i][1]); }
function ease(prop, inf, outf) {
    for (var k = 1; k <= prop.numKeys; k++) {
        var dims = prop.value instanceof Array ? prop.value.length : 1;
        if (prop.propertyValueType == PropertyValueType.TwoD_SPATIAL || prop.propertyValueType == PropertyValueType.ThreeD_SPATIAL) dims = 1;
        var a = [], b = [];
        for (var d = 0; d < dims; d++) { a.push(new KeyframeEase(0, inf || 80)); b.push(new KeyframeEase(0, outf || inf || 80)); }
        prop.setTemporalEaseAtKey(k, a, b);
    }
}

// ---- fondo grafito con viñeta suave ----
var bg = comp.layers.addSolid(BG, "Fondo", W, H, 1, DUR);
var ramp = bg.property("Effects").addProperty("ADBE Ramp");
ramp.property(1).setValue([W / 2, H / 2]);
ramp.property(2).setValue(rgb("#1A1D24").concat(1));
ramp.property(3).setValue([W / 2 + 2400, H / 2]);
ramp.property(4).setValue(rgb("#0B0C10").concat(1));
ramp.property(5).setValue(2);
ramp.property(6).setValue(40);                         // dispersión: evita anillos de banding en el degradado

// ---- módulos del isotipo (capas de forma) ----
// cada capa se ancla en el punto desde donde se anima: x, y = ancla en la caja de 100 unidades
function shapeRect(name, ax, ay, cx, cy, w, h, color, stroke) {
    var l = comp.layers.addShape(); l.name = name;
    var grp = l.property("Contents").addProperty("ADBE Vector Group"); grp.name = name;
    var c = grp.property("Contents");
    var r = c.addProperty("ADBE Vector Shape - Rect");
    r.property("Size").setValue([w * U, h * U]);
    r.property("Position").setValue([(cx - ax) * U, (cy - ay) * U]);
    if (stroke) {
        var s = c.addProperty("ADBE Vector Graphic - Stroke");
        s.property("Color").setValue(color); s.property("Stroke Width").setValue(stroke * U);
        s.property("Line Join").setValue(1); // miter
        c.addProperty("ADBE Vector Filter - Trim");
    } else {
        var f = c.addProperty("ADBE Vector Graphic - Fill"); f.property("Color").setValue(color);
    }
    l.property("Position").setValue([OX + ax * U, OY + ay * U]);
    l.motionBlur = true;
    return l;
}
// base dorada (0,66 — 100x34): se instala desde la izquierda
var base = shapeRect("Modulo base", 0, 83, 50, 83, 100, 34, GOLD);
// módulo de acero vertical (0,0 — 30x60): baja desde arriba como con grúa
var vert = shapeRect("Modulo acero", 15, 30, 15, 30, 30, 60, STEEL);
// módulo por construir: contorno de 64x60 con trazo de 6 hacia adentro (línea central 58x54)
var line = shapeRect("Modulo por construir", 68, 30, 68, 30, 58, 54, STEEL, 6);

// ---- logotipo (vectorial, rasterizado continuo) ----
function vec(file, name, b) {
    var it = proj.importFile(new ImportOptions(new File(ROOT + "piezas/" + file)));
    var l = comp.layers.add(it); l.name = name;
    l.collapseTransformation = true; // nítido al escalar
    var sx = b.w / it.width * 100, sy = b.h / it.height * 100;
    l.property("Scale").setValue([sx, sy]);
    l.property("Position").setValue([OX + b.x + b.w / 2, OY + b.y + b.h / 2]);
    l.motionBlur = true;
    return l;
}
var lim = vec("LIMIT.ai", "LIMIT", LIM), mod = vec("MODULAR.ai", "MODULAR", MOD);

// ---- tiempos ----
var B0 = 0.30, B1 = 1.05;            // base se extiende
var V0 = 0.85, V1 = 1.55, V2 = 1.75; // módulo baja, aterriza y asienta
var T0 = 1.65, T1 = 2.45;            // contorno se dibuja
var L0 = 2.35, L1 = 3.05;            // LIMIT
var M0 = 2.65, M1 = 3.35;            // MODULAR
var Z0 = 1.2, Z1 = DUR;              // empuje lento de cámara

// base: escala horizontal desde el borde izquierdo
keys(base.property("Scale"), [[B0, [0, 100]], [B1, [100, 100]]]);
ease(base.property("Scale"), 85, 70);
keys(base.property("Opacity"), [[B0, 0], [B0 + 0.12, 100]]);

// módulo de acero: cae, rebota leve y asienta; la base acusa el golpe
var vp = vert.property("Position"), vy = OY + 30 * U;
keys(vp, [[V0, [OX + 15 * U, vy - 520]], [V1, [OX + 15 * U, vy + 10]], [V2, [OX + 15 * U, vy]]]);
ease(vp, 75, 60);
keys(vert.property("Opacity"), [[V0, 0], [V0 + 0.2, 100]]);
keys(base.property("Position"), [[V1 - 0.02, [OX, OY + 83 * U]], [V1 + 0.08, [OX, OY + 83 * U + 6]], [V2 + 0.1, [OX, OY + 83 * U]]]);
ease(base.property("Position"), 60);

// contorno: se dibuja en línea, en sentido horario desde la esquina superior izquierda
var tr = line.property("Contents").property(1).property("Contents").property("ADBE Vector Filter - Trim");
keys(tr.property("End"), [[T0, 0], [T1, 100]]);
ease(tr.property("End"), 70, 85);
tr.property("Offset").setValue(-90);
keys(line.property("Opacity"), [[T0, 0], [T0 + 0.05, 100]]);

// LIMIT: barrido de izquierda a derecha con leve desplazamiento
function wipe(l, t0, t1, dx) {
    var m = l.property("Masks").addProperty("Mask"), w = l.source.width, h = l.source.height;
    function sh(x) { var s = new Shape(); s.vertices = [[-20, -20], [x, -20], [x, h + 20], [-20, h + 20]]; s.closed = true; return s; }
    keys(m.property("Mask Path"), [[t0, sh(-20)], [t1, sh(w * 1.12 + 40)]]); // pasa entera, incluido el calado
    ease(m.property("Mask Path"), 70, 85);
    m.property("Mask Feather").setValue([w * 0.06, 0]);
    var p = l.property("Position"), v = p.value;
    keys(p, [[t0, [v[0] - dx, v[1]]], [t1 + 0.25, v]]);
    ease(p, 60, 90);
}
wipe(lim, L0, L1, 60);
wipe(mod, M0, M1, 90);

// control de cámara: empuje sutil de todo el logo
// (capa de ajuste con Transformar, centrada en el cuadro: no altera las posiciones animadas)
var cam = comp.layers.addSolid([1, 1, 1], "Camara (empuje)", W, H, 1, DUR); cam.adjustmentLayer = true;
var tf = cam.property("Effects").addProperty("ADBE Geometry2");
keys(tf.property("ADBE Geometry2-0003"), [[0, 97], [Z1, 103]]); // escala uniforme
tf.property("ADBE Geometry2-0011").setValue(false);               // usar el obturador de la composición
cam.moveToBeginning();

// orden visual: base y módulo por encima del contorno
line.moveAfter(vert);

comp.openInViewer();
var rq = proj.renderQueue.items.add(comp), om = rq.outputModule(1), tpl = om.templates, chosen = "";
for (var i = 0; i < tpl.length; i++) if (/H\.264/.test(tpl[i]) && /Match Render/.test(tpl[i])) { chosen = tpl[i]; break; }
if (chosen) om.applyTemplate(chosen);
om.file = new File(ROOT + NAME + (chosen ? ".mp4" : ".mov"));
proj.save(new File(ROOT + NAME + ".aep"));
app.endUndoGroup();
proj.renderQueue.render();
proj.save();
var f = new File(ROOT + "ultimo_resultado.txt"); f.open("w"); f.write("ok " + (chosen || "mov")); f.close();
return "ok";
})();
