/**
 * Generates clean, ES3-compliant Adobe After Effects ExtendScript (jsx/host.jsx)
 * for AE Infinite. Compatible with After Effects CC 2019 through AE 2026+.
 */
export function buildHostJsx(): string {
  return `/* ==========================================================================
   AE Infinite - Adobe After Effects ExtendScript Host (ES3 Safe)
   78+ Tools across Edit, Curves, Extra, Presets, Utils, and Sounds.
   ========================================================================== */

function mdJsonStringify(obj) {
  if (typeof JSON !== "undefined" && JSON.stringify) {
    try { return JSON.stringify(obj); } catch (e) {}
  }
  if (obj === null) return "null";
  var t = typeof obj;
  if (t === "number" || t === "boolean") return String(obj);
  if (t === "string") {
    return '"' + obj.replace(/\\\\/g, "\\\\\\\\").replace(/"/g, '\\\\"').replace(/\\n/g, "\\\\n").replace(/\\r/g, "\\\\r") + '"';
  }
  if (obj instanceof Array) {
    var arr = [];
    for (var i = 0; i < obj.length; i++) arr.push(mdJsonStringify(obj[i]));
    return "[" + arr.join(",") + "]";
  }
  if (t === "object") {
    var pairs = [];
    for (var k in obj) {
      if (obj.hasOwnProperty(k)) pairs.push(mdJsonStringify(String(k)) + ":" + mdJsonStringify(obj[k]));
    }
    return "{" + pairs.join(",") + "}";
  }
  return '""';
}

function mdJsonParse(str) {
  if (typeof JSON !== "undefined" && JSON.parse) return JSON.parse(str);
  return eval("(" + str + ")");
}

function mdOk(msg, extra) {
  var o = { ok: true, message: msg };
  if (extra) {
    for (var k in extra) if (extra.hasOwnProperty(k)) o[k] = extra[k];
  }
  return mdJsonStringify(o);
}

function mdErr(msg) {
  return mdJsonStringify({ ok: false, error: msg });
}

function mdGetActiveComp() {
  var item = app.project.activeItem;
  if (!item || !(item instanceof CompItem)) return null;
  return item;
}

function mdHexToRgb(hex) {
  var clean = String(hex || "#3B82F6").replace("#", "");
  if (clean.length === 3) {
    clean = clean.charAt(0) + clean.charAt(0) + clean.charAt(1) + clean.charAt(1) + clean.charAt(2) + clean.charAt(2);
  }
  var num = parseInt(clean, 16);
  if (isNaN(num)) return [0.23, 0.51, 0.96];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function mdMoveAboveSelection(comp, newLayer, sel) {
  if (sel && sel.length > 0) {
    var topIndex = comp.numLayers;
    for (var i = 0; i < sel.length; i++) {
      if (sel[i].index < topIndex && sel[i] !== newLayer) topIndex = sel[i].index;
    }
    var target = comp.layer(topIndex);
    if (target && target !== newLayer) newLayer.moveBefore(target);
  }
}

function mdSnapshotSelection(comp) {
  var arr = [];
  var sel = comp.selectedLayers;
  for (var i = 0; i < sel.length; i++) arr.push(sel[i]);
  return arr;
}

function mdSortByIndexAsc(layers) {
  var copy = layers.slice(0);
  copy.sort(function (a, b) { return a.index - b.index; });
  return copy;
}

function mdSetAnchorOnLayer(layer, gridPos, time) {
  if (!layer.sourceRectAtTime) return false;
  var rect = layer.sourceRectAtTime(time, false);
  if (!rect || (rect.width === 0 && rect.height === 0)) return false;

  var xFactor = 0.5, yFactor = 0.5;
  if (gridPos.indexOf("l") !== -1) xFactor = 0;
  else if (gridPos.indexOf("r") !== -1) xFactor = 1;
  if (gridPos.indexOf("t") !== -1) yFactor = 0;
  else if (gridPos.indexOf("b") !== -1) yFactor = 1;

  var newAnchor = [rect.left + rect.width * xFactor, rect.top + rect.height * yFactor];
  var tr = layer.property("ADBE Transform Group");
  var anchorProp = tr.property("ADBE Anchor Point");
  var posProp = tr.property("ADBE Position");
  var scaleProp = tr.property("ADBE Scale");
  var rotProp = tr.property("ADBE Rotate Z");

  var oldAnchor = anchorProp.value;
  var oldPos = posProp.value;
  var scaleVal = scaleProp.value;
  var dx = (newAnchor[0] - oldAnchor[0]) * (scaleVal[0] / 100);
  var dy = (newAnchor[1] - oldAnchor[1]) * (scaleVal[1] / 100);

  var rad = (rotProp ? rotProp.value : 0) * Math.PI / 180;
  var cosA = Math.cos(rad), sinA = Math.sin(rad);
  var rdx = dx * cosA - dy * sinA;
  var rdy = dx * sinA + dy * cosA;

  if (anchorProp.numKeys === 0) {
    if (oldAnchor.length === 3) anchorProp.setValue([newAnchor[0], newAnchor[1], oldAnchor[2]]);
    else anchorProp.setValue(newAnchor);
  }
  if (posProp.numKeys === 0) {
    if (oldPos.length === 3) posProp.setValue([oldPos[0] + rdx, oldPos[1] + rdy, oldPos[2]]);
    else posProp.setValue([oldPos[0] + rdx, oldPos[1] + rdy]);
  }
  return true;
}

/* ==========================================================================
   EDIT TAB
   ========================================================================== */

function MD_addSolid(name, hexColor) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  app.beginUndoGroup("AE Infinite: Add Solid");
  try {
    var sel = mdSnapshotSelection(comp);
    var layerName = (name && String(name).length > 0) ? String(name) : "Solid Layer";
    var solid = comp.layers.addSolid(mdHexToRgb(hexColor), layerName, comp.width, comp.height, comp.pixelAspect, comp.duration);
    mdMoveAboveSelection(comp, solid, sel);
    return mdOk("Created Solid: " + solid.name);
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_addText(textStr, fontSize, hexColor) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  app.beginUndoGroup("AE Infinite: Add Text");
  try {
    var sel = mdSnapshotSelection(comp);
    var content = (textStr && String(textStr).length > 0) ? String(textStr) : "Motion Title";
    var txtLayer = comp.layers.addText(content);
    var textProp = txtLayer.property("ADBE Text Properties").property("ADBE Text Document");
    var doc = textProp.value;
    doc.fontSize = Number(fontSize) > 4 ? Number(fontSize) : 96;
    doc.fillColor = mdHexToRgb(hexColor || "#FFFFFF");
    doc.justification = ParagraphJustification.CENTER_JUSTIFY;
    textProp.setValue(doc);
    mdSetAnchorOnLayer(txtLayer, "mc", comp.time);
    txtLayer.property("ADBE Transform Group").property("ADBE Position").setValue([comp.width / 2, comp.height / 2]);
    mdMoveAboveSelection(comp, txtLayer, sel);
    return mdOk("Created Text Layer");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_addAdjustment() {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  app.beginUndoGroup("AE Infinite: Add Adjustment");
  try {
    var sel = mdSnapshotSelection(comp);
    var adj = comp.layers.addSolid([1, 1, 1], "Adjustment Layer", comp.width, comp.height, comp.pixelAspect, comp.duration);
    adj.adjustmentLayer = true;
    adj.label = 5;
    mdMoveAboveSelection(comp, adj, sel);
    return mdOk("Created Adjustment Layer");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_addNull(parentSelected) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  app.beginUndoGroup("AE Infinite: Add Null");
  try {
    var sel = mdSnapshotSelection(comp);
    var nul = comp.layers.addNull(comp.duration);
    nul.name = "Null_Control";
    nul.label = 2;
    mdMoveAboveSelection(comp, nul, sel);
    if (parentSelected && sel.length > 0) {
      for (var i = 0; i < sel.length; i++) if (sel[i] !== nul && sel[i].parent === null) sel[i].parent = nul;
      return mdOk("Created Null & parented " + sel.length + " layer(s)");
    }
    return mdOk("Created Null Object");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_addShape(shapeType, hexColor) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  app.beginUndoGroup("AE Infinite: Add Shape");
  try {
    var sel = mdSnapshotSelection(comp);
    var shape = comp.layers.addShape();
    var isEllipse = (shapeType === "ellipse");
    shape.name = isEllipse ? "Ellipse Shape" : "Rectangle Shape";
    var grp = shape.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
    grp.name = isEllipse ? "Ellipse 1" : "Rectangle 1";
    var grpContents = grp.property("ADBE Vectors Group");
    var geom = grpContents.addProperty(isEllipse ? "ADBE Vector Shape - Ellipse" : "ADBE Vector Shape - Rect");
    geom.property("ADBE Vector " + (isEllipse ? "Ellipse" : "Rect") + " Size").setValue([420, 420]);
    var fill = grpContents.addProperty("ADBE Vector Graphic - Fill");
    fill.property("ADBE Vector Fill Color").setValue(mdHexToRgb(hexColor || "#3B82F6"));
    mdMoveAboveSelection(comp, shape, sel);
    return mdOk("Created " + shape.name);
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_addCamera(twoNode) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  app.beginUndoGroup("AE Infinite: Add Camera");
  try {
    var cam = comp.layers.addCamera("Camera 35mm", [comp.width / 2, comp.height / 2]);
    if (!twoNode) cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
    return mdOk("Created 35mm Camera");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_addLight(kind) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  app.beginUndoGroup("AE Infinite: Add Light");
  try {
    var lt = comp.layers.addLight("Key Light", [comp.width / 2, comp.height / 2]);
    if (kind === "spot") lt.lightType = LightType.SPOT;
    else if (kind === "parallel") lt.lightType = LightType.PARALLEL;
    else if (kind === "ambient") lt.lightType = LightType.AMBIENT;
    else lt.lightType = LightType.POINT;
    lt.castsShadows = true;
    return mdOk("Created " + lt.name);
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_precompose(compName, trimToSpan) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select at least 1 layer to precompose.");
  app.beginUndoGroup("AE Infinite: Precomp");
  try {
    var sorted = mdSortByIndexAsc(sel);
    var indices = [], minIn = sorted[0].inPoint, maxOut = sorted[0].outPoint;
    for (var i = 0; i < sorted.length; i++) {
      indices.push(sorted[i].index);
      if (sorted[i].inPoint < minIn) minIn = sorted[i].inPoint;
      if (sorted[i].outPoint > maxOut) maxOut = sorted[i].outPoint;
    }
    var baseName = (compName && String(compName).length > 0) ? String(compName) : ("Precomp_" + comp.numLayers);
    var newComp = comp.layers.precompose(indices, baseName, true);
    if (trimToSpan && maxOut > minIn) {
      for (var j = 1; j <= newComp.numLayers; j++) newComp.layer(j).startTime -= minIn;
      newComp.duration = maxOut - minIn;
      var preLayer = comp.selectedLayers[0];
      if (preLayer) preLayer.startTime = minIn;
    }
    return mdOk("Precomposed " + sorted.length + " layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_precompEach() {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select layers first.");
  app.beginUndoGroup("AE Infinite: Precomp Each");
  try {
    for (var i = 0; i < sel.length; i++) {
      var l = sel[i], tIn = l.inPoint, tOut = l.outPoint;
      var nc = comp.layers.precompose([l.index], l.name + "_Precomp", true);
      if (tOut > tIn) {
        nc.layer(1).startTime -= tIn;
        nc.duration = tOut - tIn;
        comp.selectedLayers[0].startTime = tIn;
      }
    }
    return mdOk("Precomposed " + sel.length + " individual layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_decompose() {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select a precomp layer.");
  app.beginUndoGroup("AE Infinite: Decomp");
  try {
    var extractedTotal = 0;
    for (var i = 0; i < sel.length; i++) {
      var preLayer = sel[i];
      if (!(preLayer instanceof AVLayer) || !(preLayer.source instanceof CompItem)) continue;
      var srcComp = preLayer.source, timeOffset = preLayer.startTime, parentRef = preLayer.parent, insertBefore = preLayer;
      for (var j = srcComp.numLayers; j >= 1; j--) {
        srcComp.layer(j).copyToComp(comp);
        var copied = comp.layer(1);
        copied.moveBefore(insertBefore);
        copied.startTime += timeOffset;
        if (copied.inPoint < preLayer.inPoint) copied.inPoint = preLayer.inPoint;
        if (copied.outPoint > preLayer.outPoint) copied.outPoint = preLayer.outPoint;
        if (parentRef && copied.parent === null) copied.parent = parentRef;
        insertBefore = copied;
        extractedTotal++;
      }
      preLayer.remove();
    }
    if (extractedTotal === 0) return mdErr("Selected layer is not a Precomp.");
    return mdOk("Decomposed " + extractedTotal + " nested layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_duplicate(offsetFrames) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select at least 1 layer.");
  app.beginUndoGroup("AE Infinite: Duplicate");
  try {
    var sorted = mdSortByIndexAsc(sel);
    var offsetSec = (Number(offsetFrames) || 0) * comp.frameDuration;
    for (var i = 0; i < sorted.length; i++) {
      var dup = sorted[i].duplicate();
      if (offsetSec !== 0) dup.startTime += offsetSec;
      dup.selected = true;
      sorted[i].selected = false;
    }
    return mdOk("Duplicated " + sorted.length + " layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_batchRename(prefix) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select at least 1 layer.");
  app.beginUndoGroup("AE Infinite: Rename");
  try {
    var base = (prefix && String(prefix).length > 0) ? String(prefix) : "Layer";
    var sorted = mdSortByIndexAsc(sel);
    for (var i = 0; i < sorted.length; i++) {
      sorted[i].name = base + "_" + (i + 1 < 10 ? "0" + (i + 1) : String(i + 1));
    }
    return mdOk("Renamed " + sorted.length + " layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_splitAtPlayhead() {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select at least 1 layer.");
  app.beginUndoGroup("AE Infinite: Split");
  try {
    var t = comp.time, count = 0;
    for (var i = 0; i < sel.length; i++) {
      var l = sel[i];
      if (l.inPoint < t && l.outPoint > t) {
        var origOut = l.outPoint, dup = l.duplicate();
        dup.moveBefore(l);
        l.outPoint = t; dup.inPoint = t; dup.outPoint = origOut;
        l.selected = false; dup.selected = true;
        count++;
      }
    }
    if (count === 0) return mdErr("Move playhead inside selected layer.");
    return mdOk("Split " + count + " layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_parentChain(mode) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length < 2) return mdErr("Select at least 2 layers.");
  app.beginUndoGroup("AE Infinite: Parent");
  try {
    if (mode === "toLast") {
      var master = sel[sel.length - 1];
      for (var i = 0; i < sel.length - 1; i++) sel[i].parent = master;
      return mdOk("Parented " + (sel.length - 1) + " layer(s) to " + master.name);
    }
    for (var j = 0; j < sel.length - 1; j++) sel[j].parent = sel[j + 1];
    return mdOk("Linked " + sel.length + " layers");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_unparent() {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select at least 1 layer.");
  app.beginUndoGroup("AE Infinite: Unparent");
  try {
    for (var i = 0; i < sel.length; i++) sel[i].parent = null;
    return mdOk("Unparented " + sel.length + " layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_copyStyle() {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select a source layer.");
  try {
    var src = sel[0], fxList = [], fxGroup = src.property("ADBE Effect Parade");
    if (fxGroup) {
      for (var i = 1; i <= fxGroup.numProperties; i++) {
        var fx = fxGroup.property(i), props = [];
        for (var p = 1; p <= fx.numProperties; p++) {
          var prop = fx.property(p);
          if (prop.propertyValueType !== PropertyValueType.NO_VALUE && prop.propertyValueType !== PropertyValueType.CUSTOM_VALUE) {
            try { props.push({ matchName: prop.matchName, val: prop.value }); } catch (e) {}
          }
        }
        fxList.push({ matchName: fx.matchName, enabled: fx.enabled, props: props });
      }
    }
    $._mdCopiedStyle = { blendingMode: src.blendingMode, opacity: src.property("ADBE Transform Group").property("ADBE Opacity").value, effects: fxList };
    return mdOk("Copied style (" + fxList.length + " fx)");
  } catch (e) { return mdErr(e.toString()); }
}

function MD_pasteStyle() {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  if (!$._mdCopiedStyle) return mdErr("Copy fx from a layer first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select target layer(s).");
  app.beginUndoGroup("AE Infinite: Paste Style");
  try {
    var st = $._mdCopiedStyle;
    for (var i = 0; i < sel.length; i++) {
      var l = sel[i];
      if (st.blendingMode) l.blendingMode = st.blendingMode;
      var opProp = l.property("ADBE Transform Group").property("ADBE Opacity");
      if (opProp && opProp.numKeys === 0) opProp.setValue(st.opacity);
      var fxGroup = l.property("ADBE Effect Parade");
      if (fxGroup && st.effects) {
        for (var f = 0; f < st.effects.length; f++) {
          var item = st.effects[f];
          if (fxGroup.canAddProperty(item.matchName)) {
            var added = fxGroup.addProperty(item.matchName);
            added.enabled = item.enabled;
            for (var p = 0; p < item.props.length; p++) {
              try { added.property(item.props[p].matchName).setValue(item.props[p].val); } catch (e) {}
            }
          }
        }
      }
    }
    return mdOk("Pasted fx onto " + sel.length + " layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_setAnchor(gridPos) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select at least 1 layer.");
  app.beginUndoGroup("AE Infinite: Anchor");
  try {
    var c = 0;
    for (var i = 0; i < sel.length; i++) if (mdSetAnchorOnLayer(sel[i], gridPos || "mc", comp.time)) c++;
    return mdOk("Updated anchor on " + c + " layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_alignToComp(axis) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select at least 1 layer.");
  app.beginUndoGroup("AE Infinite: Align");
  try {
    for (var i = 0; i < sel.length; i++) {
      var posProp = sel[i].property("ADBE Transform Group").property("ADBE Position");
      var v = posProp.value;
      var nx = (axis === "v") ? v[0] : comp.width / 2;
      var ny = (axis === "h") ? v[1] : comp.height / 2;
      posProp.setValue(v.length === 3 ? [nx, ny, v[2]] : [nx, ny]);
    }
    return mdOk("Aligned " + sel.length + " layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_fitToComp(mode) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select at least 1 layer.");
  app.beginUndoGroup("AE Infinite: Fit");
  try {
    for (var i = 0; i < sel.length; i++) {
      var l = sel[i];
      if (!l.sourceRectAtTime) continue;
      var rect = l.sourceRectAtTime(comp.time, false);
      if (rect.width <= 0 || rect.height <= 0) continue;
      var rx = (comp.width / rect.width) * 100, ry = (comp.height / rect.height) * 100;
      var s = mode === "fill" ? Math.max(rx, ry) : (mode === "width" ? rx : (mode === "height" ? ry : Math.min(rx, ry)));
      var sc = l.property("ADBE Transform Group").property("ADBE Scale");
      sc.setValue(sc.value.length === 3 ? [s, s, s] : [s, s]);
      var p = l.property("ADBE Transform Group").property("ADBE Position");
      p.setValue(p.value.length === 3 ? [comp.width / 2, comp.height / 2, p.value[2]] : [comp.width / 2, comp.height / 2]);
    }
    return mdOk("Fitted " + sel.length + " layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_distribute(axis) {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length < 3) return mdErr("Select at least 3 layers.");
  app.beginUndoGroup("AE Infinite: Distribute");
  try {
    var idx = (axis === "y") ? 1 : 0;
    sel.sort(function (a, b) {
      return a.property("ADBE Transform Group").property("ADBE Position").value[idx] - b.property("ADBE Transform Group").property("ADBE Position").value[idx];
    });
    var firstVal = sel[0].property("ADBE Transform Group").property("ADBE Position").value[idx];
    var lastVal = sel[sel.length - 1].property("ADBE Transform Group").property("ADBE Position").value[idx];
    var step = (lastVal - firstVal) / (sel.length - 1);
    for (var i = 1; i < sel.length - 1; i++) {
      var prop = sel[i].property("ADBE Transform Group").property("ADBE Position");
      var v = prop.value; v[idx] = firstVal + step * i; prop.setValue(v);
    }
    return mdOk("Distributed " + sel.length + " layers");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_resetTransform() {
  var comp = mdGetActiveComp();
  if (!comp) return mdErr("Open or select a composition first.");
  var sel = mdSnapshotSelection(comp);
  if (sel.length === 0) return mdErr("Select at least 1 layer.");
  app.beginUndoGroup("AE Infinite: Reset Transform");
  try {
    for (var i = 0; i < sel.length; i++) {
      var tr = sel[i].property("ADBE Transform Group");
      var p = tr.property("ADBE Position"), s = tr.property("ADBE Scale"), r = tr.property("ADBE Rotate Z"), o = tr.property("ADBE Opacity");
      if (p) p.setValue(p.value.length === 3 ? [comp.width / 2, comp.height / 2, 0] : [comp.width / 2, comp.height / 2]);
      if (s) s.setValue(s.value.length === 3 ? [100, 100, 100] : [100, 100]);
      if (r) r.setValue(0);
      if (o) o.setValue(100);
    }
    return mdOk("Reset transform");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_trimIn() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Trim In");
  try { for (var i = 0; i < sel.length; i++) if (comp.time < sel[i].outPoint) sel[i].inPoint = comp.time; return mdOk("Trimmed In"); }
  catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_trimOut() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Trim Out");
  try { for (var i = 0; i < sel.length; i++) if (comp.time > sel[i].inPoint) sel[i].outPoint = comp.time; return mdOk("Trimmed Out"); }
  catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_staggerLayers(frames) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (sel.length < 2) return mdErr("Select 2+ layers.");
  app.beginUndoGroup("AE Infinite: Sequence");
  try {
    var step = (Number(frames) || 5) * comp.frameDuration, base = sel[0].inPoint;
    for (var i = 0; i < sel.length; i++) sel[i].startTime += ((base + i * step) - sel[i].inPoint);
    return mdOk("Sequenced " + sel.length + " layers");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_snapToPlayhead() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Snap Start");
  try { for (var i = 0; i < sel.length; i++) sel[i].startTime += (comp.time - sel[i].inPoint); return mdOk("Snapped to playhead"); }
  catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_reverseLayerOrder() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (sel.length < 2) return mdErr("Select 2+ layers.");
  app.beginUndoGroup("AE Infinite: Invert Order");
  try {
    var sorted = mdSortByIndexAsc(sel), topTarget = sorted[0];
    for (var i = sorted.length - 1; i >= 0; i--) if (sorted[i] !== topTarget) sorted[i].moveBefore(topTarget);
    return mdOk("Inverted layer order");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_autoFade(fadeFrames) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Auto-Fade");
  try {
    var dur = (Number(fadeFrames) || 12) * comp.frameDuration;
    for (var i = 0; i < sel.length; i++) {
      var l = sel[i], op = l.property("ADBE Transform Group").property("ADBE Opacity");
      if (!op) continue;
      var tIn = l.inPoint, tOut = l.outPoint, d = (tOut - tIn <= dur * 2) ? (tOut - tIn) * 0.4 : dur;
      op.setValueAtTime(tIn, 0); op.setValueAtTime(tIn + d, 100); op.setValueAtTime(tOut - d, 100); op.setValueAtTime(tOut, 0);
    }
    return mdOk("Added Auto-Fade I/O");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_timeReverseLayer() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  if (!comp.selectedLayers.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Time Reverse");
  try { app.executeCommand(app.findMenuCommandId("Time-Reverse Layer")); return mdOk("Time-reversed layer(s)"); }
  catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

/* ==========================================================================
   CURVES / GRAPH TAB
   ========================================================================== */

function MD_applyBezierCurve(inInf, outInf) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var props = comp.selectedProperties; if (!props || !props.length) return mdErr("Select keyframes in timeline.");
  app.beginUndoGroup("AE Infinite: Apply Curve");
  try {
    var infIn = Math.min(100, Math.max(0.1, Number(inInf) || 33.33));
    var infOut = Math.min(100, Math.max(0.1, Number(outInf) || 33.33));
    var easeIn = new KeyframeEase(0, infIn), easeOut = new KeyframeEase(0, infOut), count = 0;
    for (var i = 0; i < props.length; i++) {
      var p = props[i];
      if (!p.canVaryOverTime || !p.selectedKeys || !p.selectedKeys.length) continue;
      var dims = 1;
      if (p.propertyValueType === PropertyValueType.TwoD || p.propertyValueType === PropertyValueType.TwoD_SPATIAL) dims = 2;
      else if (p.propertyValueType === PropertyValueType.ThreeD || p.propertyValueType === PropertyValueType.ThreeD_SPATIAL) dims = 3;
      var arrIn = [], arrOut = [];
      for (var d = 0; d < dims; d++) { arrIn.push(easeIn); arrOut.push(easeOut); }
      for (var k = 0; k < p.selectedKeys.length; k++) { p.setTemporalEaseAtKey(p.selectedKeys[k], arrIn, arrOut); count++; }
    }
    if (count === 0) return mdErr("No selected keyframes found.");
    return mdOk("Applied curve to " + count + " keyframe(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_readKeyCurve() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var props = comp.selectedProperties; if (!props || !props.length) return mdErr("Select keyframes to read.");
  try {
    for (var i = 0; i < props.length; i++) {
      var p = props[i];
      if (p.canVaryOverTime && p.selectedKeys && p.selectedKeys.length >= 2) {
        var eOut = p.keyOutTemporalEase(p.selectedKeys[0])[0].influence;
        var eIn = p.keyInTemporalEase(p.selectedKeys[1])[0].influence;
        var x1 = Math.max(0.05, Math.min(0.95, eOut / 100));
        var x2 = Math.max(0.05, Math.min(0.95, 1 - (eIn / 100)));
        return mdOk("Read curve from selected keys", { curve: [x1, 0.0, x2, 1.0] });
      }
    }
    return mdErr("Select 2+ keyframes on a single property.");
  } catch (e) { return mdErr(e.toString()); }
}

function MD_easeKeys(influence) { return MD_applyBezierCurve(influence, influence); }

function MD_setLinearKeys() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var props = comp.selectedProperties; if (!props || !props.length) return mdErr("Select keyframes.");
  app.beginUndoGroup("AE Infinite: Linear Keys");
  try {
    var c = 0;
    for (var i = 0; i < props.length; i++) {
      var p = props[i]; if (!p.canVaryOverTime || !p.selectedKeys) continue;
      for (var k = 0; k < p.selectedKeys.length; k++) { p.setInterpolationTypeAtKey(p.selectedKeys[k], KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR); c++; }
    }
    return mdOk("Set " + c + " key(s) to Linear");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_setHoldKeys() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var props = comp.selectedProperties; if (!props || !props.length) return mdErr("Select keyframes.");
  app.beginUndoGroup("AE Infinite: Hold Keys");
  try {
    var c = 0;
    for (var i = 0; i < props.length; i++) {
      var p = props[i]; if (!p.canVaryOverTime || !p.selectedKeys) continue;
      for (var k = 0; k < p.selectedKeys.length; k++) { p.setInterpolationTypeAtKey(p.selectedKeys[k], KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); c++; }
    }
    return mdOk("Set " + c + " key(s) to Hold");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_reverseKeyframes() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: Reverse Keys");
  try { app.executeCommand(app.findMenuCommandId("Time-Reverse Keyframes")); return mdOk("Reversed keyframes"); }
  catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_applyWiggle(freq, amp, propName) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Wiggle");
  try {
    var f = Number(freq) || 3, a = Number(amp) || 40, target = propName === "Rotation" ? "ADBE Rotate Z" : "ADBE Position";
    for (var i = 0; i < sel.length; i++) {
      var p = sel[i].property("ADBE Transform Group").property(target);
      if (p && p.canSetExpression) p.expression = "wiggle(" + f + ", " + a + ");";
    }
    return mdOk("Applied wiggle(" + f + ", " + a + ")");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_applyLoopOut(loopType) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var props = comp.selectedProperties; if (!props || !props.length) return mdErr("Select a keyframed property.");
  app.beginUndoGroup("AE Infinite: LoopOut");
  try {
    var mode = (loopType === "pingpong") ? "pingpong" : "cycle", c = 0;
    for (var i = 0; i < props.length; i++) if (props[i].canSetExpression && props[i].numKeys >= 2) { props[i].expression = 'loopOut("' + mode + '");'; c++; }
    if (!c) return mdErr("Select a property with 2+ keyframes.");
    return mdOk('Applied loopOut("' + mode + '")');
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_applyBounce() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var props = comp.selectedProperties; if (!props || !props.length) return mdErr("Select a keyframed property.");
  app.beginUndoGroup("AE Infinite: Inertial Bounce");
  try {
    var expr = "amp=0.08;freq=3.0;decay=5.0;n=0;if(numKeys>0){n=nearestKey(time).index;if(key(n).time>time)n--;}if(n===0){value;}else{t=time-key(n).time;v=velocityAtTime(key(n).time-thisComp.frameDuration/10);value+v*amp*Math.sin(freq*t*2*Math.PI)/Math.exp(decay*t);}";
    var c = 0;
    for (var i = 0; i < props.length; i++) if (props[i].canSetExpression && props[i].numKeys >= 2) { props[i].expression = expr; c++; }
    if (!c) return mdErr("Select a property with 2+ keyframes.");
    return mdOk("Applied Inertial Bounce");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_clearExpressions() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Clear Expressions");
  try {
    var keys = ["ADBE Anchor Point", "ADBE Position", "ADBE Scale", "ADBE Rotate Z", "ADBE Opacity"], c = 0;
    for (var i = 0; i < sel.length; i++) {
      var tr = sel[i].property("ADBE Transform Group");
      for (var k = 0; k < keys.length; k++) {
        var p = tr.property(keys[k]);
        if (p && p.expression && p.expression.length > 0) { p.expression = ""; c++; }
      }
    }
    return mdOk("Cleared " + c + " expression(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

/* ==========================================================================
   EXTRA TAB: RIGGING, 3D, KINETIC TYPE, MASKS, FX, PROCEDURAL EXPRS
   ========================================================================== */

function MD_createCameraRig() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: 3D Camera Rig");
  try {
    var ctrl = comp.layers.addNull(comp.duration);
    ctrl.name = "Cam_Orbit_Ctrl"; ctrl.threeDLayer = true; ctrl.label = 2;
    var cam = comp.layers.addCamera("Main_3D_Cam", [comp.width / 2, comp.height / 2]);
    cam.parent = ctrl;
    return mdOk("Created 3D Camera Orbit Rig");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_createLightRig() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: 3-Point Light Rig");
  try {
    var k = comp.layers.addLight("Key_Light", [comp.width * 0.25, comp.height * 0.25]); k.intensity.setValue(120); k.castsShadows = true;
    var f = comp.layers.addLight("Fill_Light", [comp.width * 0.8, comp.height * 0.65]); f.intensity.setValue(55);
    var r = comp.layers.addLight("Rim_Light", [comp.width * 0.5, comp.height * 0.1]); r.intensity.setValue(85);
    return mdOk("Created 3-Point Light Rig");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_separateDimensions() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Separate Dimensions");
  try {
    for (var i = 0; i < sel.length; i++) {
      var pos = sel[i].property("ADBE Transform Group").property("ADBE Position");
      if (pos) pos.dimensionsSeparated = true;
    }
    return mdOk("Separated Position XYZ dimensions");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_parallaxZ(stepZ) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (sel.length < 2) return mdErr("Select 2+ layers.");
  app.beginUndoGroup("AE Infinite: Parallax Z-Space");
  try {
    var zStep = Number(stepZ) || 300;
    for (var i = 0; i < sel.length; i++) {
      sel[i].threeDLayer = true;
      var pos = sel[i].property("ADBE Transform Group").property("ADBE Position");
      var v = pos.value;
      pos.setValue([v[0], v[1], i * zStep]);
    }
    return mdOk("Distributed " + sel.length + " layers in Z-space");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_toggleAutoOrient() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Orient Along Path");
  try {
    for (var i = 0; i < sel.length; i++) {
      sel[i].autoOrient = (sel[i].autoOrient === AutoOrientType.ALONG_PATH) ? AutoOrientType.NO_AUTO_ORIENT : AutoOrientType.ALONG_PATH;
    }
    return mdOk("Toggled Orient Along Path");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_addControl(kind) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Add Control");
  try {
    for (var i = 0; i < sel.length; i++) {
      sel[i].property("ADBE Effect Parade").addProperty("ADBE Slider Control");
    }
    return mdOk("Added Slider Control");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_textAnimator(kind) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a Text layer.");
  app.beginUndoGroup("AE Infinite: Text Animator");
  try {
    var count = 0;
    for (var i = 0; i < sel.length; i++) {
      var l = sel[i];
      if (!(l instanceof TextLayer)) continue;
      var anims = l.property("ADBE Text Properties").property("ADBE Text Animators");
      var anim = anims.addProperty("ADBE Text Animator");
      var props = anim.property("ADBE Text Animator Properties");
      if (kind === "tracking") {
        props.addProperty("ADBE Text Tracking Amount").setValue(45);
      } else if (kind === "scalePop") {
        props.addProperty("ADBE Text Scale 3D").setValue([0, 0]);
      } else {
        props.addProperty("ADBE Text Opacity").setValue(0);
        props.addProperty("ADBE Text Position 3D").setValue([0, 60]);
      }
      var selGroup = anim.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
      var startProp = selGroup.property("ADBE Text Percent Start");
      startProp.setValueAtTime(l.inPoint, 0);
      startProp.setValueAtTime(l.inPoint + 24 * comp.frameDuration, 100);
      count++;
    }
    if (!count) return mdErr("Select a Text layer.");
    return mdOk("Added Text Animator (" + kind + ")");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_splitTextLines() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length || !(sel[0] instanceof TextLayer)) return mdErr("Select a Text layer.");
  app.beginUndoGroup("AE Infinite: Split Text Lines");
  try {
    var src = sel[0];
    var doc = src.property("ADBE Text Properties").property("ADBE Text Document").value;
    var lines = String(doc.text).split(/\\r|\\n/);
    if (lines.length < 2) return mdErr("Text must have 2+ lines.");
    for (var i = 0; i < lines.length; i++) {
      var dup = src.duplicate();
      var dp = dup.property("ADBE Text Properties").property("ADBE Text Document");
      var d = dp.value; d.text = lines[i]; dp.setValue(d);
      dup.name = lines[i].slice(0, 20) || ("Line_" + (i + 1));
    }
    src.enabled = false;
    return mdOk("Split into " + lines.length + " line layers");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_createTextBox() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length || !(sel[0] instanceof TextLayer)) return mdErr("Select a Text layer.");
  app.beginUndoGroup("AE Infinite: Dynamic Text Box");
  try {
    var txt = sel[0];
    var box = comp.layers.addShape();
    box.name = txt.name + "_Box";
    box.moveAfter(txt);
    var grp = box.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
    var rect = grp.property("ADBE Vectors Group").addProperty("ADBE Vector Shape - Rect");
    rect.property("ADBE Vector Rect Size").expression = 'var t=thisComp.layer("' + txt.name + '").sourceRectAtTime(time,false);[t.width+48,t.height+32];';
    rect.property("ADBE Vector Rect Roundness").setValue(12);
    grp.property("ADBE Vectors Group").addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue([0.12, 0.14, 0.18]);
    box.property("ADBE Transform Group").property("ADBE Position").expression = 'var l=thisComp.layer("' + txt.name + '");var r=l.sourceRectAtTime(time,false);l.toComp([r.left+r.width/2,r.top+r.height/2]);';
    return mdOk("Created Dynamic Text Box");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_applyTypewriter() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length || !(sel[0] instanceof TextLayer)) return mdErr("Select a Text layer.");
  app.beginUndoGroup("AE Infinite: Typewriter");
  try {
    var sp = sel[0].property("ADBE Text Properties").property("ADBE Text Document");
    sp.expression = 'var s=value;var t=Math.max(0,time-inPoint);var n=Math.floor(t*24);s.substr(0,n);';
    return mdOk("Applied Typewriter expression");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_addCompMask() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Comp-Sized Mask");
  try {
    for (var i = 0; i < sel.length; i++) {
      var m = sel[i].property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
      var s = new Shape();
      s.vertices = [[0, 0], [comp.width, 0], [comp.width, comp.height], [0, comp.height]];
      s.closed = true;
      m.property("ADBE Mask Shape").setValue(s);
    }
    return mdOk("Added comp-sized mask");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_addVignette() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: Vignette");
  try {
    var v = comp.layers.addSolid([0, 0, 0], "Vignette", comp.width, comp.height, comp.pixelAspect, comp.duration);
    var m = v.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
    m.inverted = true;
    m.property("ADBE Mask Feather").setValue([220, 220]);
    var rx = comp.width * 0.45, ry = comp.height * 0.45, cx = comp.width / 2, cy = comp.height / 2;
    var s = new Shape();
    s.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
    s.inTangents = [[-rx * 0.55, 0], [0, -ry * 0.55], [rx * 0.55, 0], [0, ry * 0.55]];
    s.outTangents = [[rx * 0.55, 0], [0, ry * 0.55], [-rx * 0.55, 0], [0, -ry * 0.55]];
    s.closed = true;
    m.property("ADBE Mask Shape").setValue(s);
    v.property("ADBE Transform Group").property("ADBE Opacity").setValue(65);
    return mdOk("Created Circular Vignette");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_setTrackMatte(kind) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer below a matte layer.");
  app.beginUndoGroup("AE Infinite: Track Matte");
  try {
    for (var i = 0; i < sel.length; i++) {
      if (sel[i].index <= 1) continue;
      var matteLayer = comp.layer(sel[i].index - 1);
      if (sel[i].setTrackMatte) {
        sel[i].setTrackMatte(matteLayer, kind === "luma" ? TrackMatteType.LUMA : TrackMatteType.ALPHA);
      } else {
        sel[i].trackMatteType = kind === "luma" ? TrackMatteType.LUMA : TrackMatteType.ALPHA;
      }
    }
    return mdOk("Set " + kind + " Track Matte");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_addFxCombo(kind) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Add FX");
  try {
    for (var i = 0; i < sel.length; i++) {
      var fx = sel[i].property("ADBE Effect Parade");
      if (kind === "glowBlur") { fx.addProperty("ADBE Glo2"); fx.addProperty("ADBE Gaussian Blur 2"); }
      else if (kind === "shadow") { var ds = fx.addProperty("ADBE Drop Shadow"); ds.property("ADBE Drop Shadow-0005").setValue(24); }
      else if (kind === "motionTile") { var mt = fx.addProperty("ADBE Tile"); mt.property("ADBE Tile-0006").setValue(1); }
      else if (kind === "tint") { fx.addProperty("ADBE Tint"); }
      else if (kind === "posterize") { var pt = fx.addProperty("ADBE Posterize Time"); pt.property("ADBE Posterize Time-0001").setValue(12); }
    }
    return mdOk("Applied FX: " + kind);
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_applyProceduralExpr(kind) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Procedural Expression");
  try {
    for (var i = 0; i < sel.length; i++) {
      var tr = sel[i].property("ADBE Transform Group");
      if (kind === "spin") tr.property("ADBE Rotate Z").expression = "time * 60;";
      else if (kind === "pulse") tr.property("ADBE Scale").expression = "var s = Math.sin(time * 3) * 6; value + [s, s];";
      else if (kind === "fadeIO") tr.property("ADBE Opacity").expression = "var d=0.4; if(time<inPoint+d) linear(time,inPoint,inPoint+d,0,value); else if(time>outPoint-d) linear(time,outPoint-d,outPoint,value,0); else value;";
    }
    return mdOk("Applied " + kind + " expression");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

/* ==========================================================================
   PRESETS TAB
   ========================================================================== */

function MD_applyExtensionPreset(presetJson) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Apply Preset");
  try {
    var preset = mdJsonParse(presetJson);
    var inInf = Math.min(100, Math.max(10, Math.round((preset.curve[0] || 0.16) * 100)));
    var outInf = Math.min(100, Math.max(10, Math.round((1 - (preset.curve[2] || 0.3)) * 100)));
    var easeIn = new KeyframeEase(0, inInf), easeOut = new KeyframeEase(0, outInf);
    if (preset.staggerFrames > 0 && sel.length > 1) {
      var stepSec = preset.staggerFrames * comp.frameDuration, baseIn = sel[0].inPoint;
      for (var s = 0; s < sel.length; s++) sel[s].startTime += ((baseIn + s * stepSec) - sel[s].inPoint);
    }
    for (var i = 0; i < sel.length; i++) {
      var l = sel[i], tr = l.property("ADBE Transform Group");
      if (preset.fadeFrames > 0) {
        var fDur = preset.fadeFrames * comp.frameDuration, op = tr.property("ADBE Opacity");
        if (op && l.outPoint - l.inPoint > fDur * 2) {
          op.setValueAtTime(l.inPoint, 0); op.setValueAtTime(l.inPoint + fDur, 100);
          op.setValueAtTime(l.outPoint - fDur, 100); op.setValueAtTime(l.outPoint, 0);
        }
      }
      if (preset.scalePop) {
        var sc = tr.property("ADBE Scale"), pDur = Math.max(8, preset.fadeFrames || 10) * comp.frameDuration, curSc = sc.value;
        sc.setValueAtTime(l.inPoint, curSc.length === 3 ? [0, 0, curSc[2]] : [0, 0]);
        sc.setValueAtTime(l.inPoint + pDur, curSc);
        for (var k = 1; k <= sc.numKeys; k++) {
          var eA = [], eB = []; for (var d = 0; d < curSc.length; d++) { eA.push(easeIn); eB.push(easeOut); }
          sc.setTemporalEaseAtKey(k, eA, eB);
        }
      }
      if (preset.applyWiggle && preset.wiggleFreq > 0) {
        var pos = tr.property("ADBE Position");
        if (pos && pos.canSetExpression) pos.expression = "wiggle(" + preset.wiggleFreq + ", " + preset.wiggleAmp + ");";
      }
    }
    return mdOk("Applied preset: " + (preset.name || "Custom"));
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

/* ==========================================================================
   UTILS & SOUNDS TAB
   ========================================================================== */

function MD_addMarker(comment) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: Marker");
  try { comp.markerProperty.setValueAtTime(comp.time, new MarkerValue(comment || "Cue")); return mdOk("Added marker"); }
  catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_toggleSwitch(switchName) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Toggle Switch");
  try {
    if (switchName === "motionBlur") comp.motionBlur = true;
    for (var i = 0; i < sel.length; i++) sel[i][switchName] = !sel[i][switchName];
    return mdOk("Toggled " + switchName);
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_setLabel(labelIdx) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  var sel = mdSnapshotSelection(comp); if (!sel.length) return mdErr("Select a layer.");
  app.beginUndoGroup("AE Infinite: Label Color");
  try {
    var idx = Math.min(16, Math.max(0, Number(labelIdx) || 9));
    for (var i = 0; i < sel.length; i++) sel[i].label = idx;
    return mdOk("Applied label color #" + idx);
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_organizeBins() {
  app.beginUndoGroup("AE Infinite: Organize Bins");
  try {
    function getOrMake(name) {
      for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof FolderItem && it.name === name) return it; }
      return app.project.items.addFolder(name);
    }
    var fC = getOrMake("01_Comps"), fP = getOrMake("02_Precomps"), fF = getOrMake("03_Footage"), fS = getOrMake("04_Solids"), fA = getOrMake("05_Audio"), moved = 0;
    for (var i = app.project.numItems; i >= 1; i--) {
      var item = app.project.item(i); if (item instanceof FolderItem) continue;
      if (item instanceof CompItem) { item.parentFolder = item.usedIn.length > 0 ? fP : fC; moved++; }
      else if (item instanceof FootageItem) {
        if (item.mainSource instanceof SolidSource) item.parentFolder = fS;
        else if (!item.hasVideo && item.hasAudio) item.parentFolder = fA;
        else item.parentFolder = fF;
        moved++;
      }
    }
    return mdOk("Organized " + moved + " item(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_purgeUnused() {
  app.beginUndoGroup("AE Infinite: Purge Unused");
  try {
    var removed = 0;
    for (var i = app.project.numItems; i >= 1; i--) {
      var item = app.project.item(i);
      if (item instanceof FootageItem && item.usedIn.length === 0) { item.remove(); removed++; }
    }
    return mdOk("Purged " + removed + " unused item(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_deleteDisabled() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: Delete Hidden");
  try {
    var removed = 0;
    for (var i = comp.numLayers; i >= 1; i--) if (!comp.layer(i).enabled) { comp.layer(i).remove(); removed++; }
    return mdOk("Removed " + removed + " hidden layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_unlockAll() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: Unlock All");
  try { for (var i = 1; i <= comp.numLayers; i++) comp.layer(i).locked = false; return mdOk("Unlocked all layers"); }
  catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_centerAllAnchors() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: Center All Anchors");
  try {
    var c = 0; for (var i = 1; i <= comp.numLayers; i++) if (mdSetAnchorOnLayer(comp.layer(i), "mc", comp.time)) c++;
    return mdOk("Centered anchors on " + c + " layer(s)");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_textToShapes() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  if (!comp.selectedLayers.length) return mdErr("Select a Text layer.");
  app.beginUndoGroup("AE Infinite: Text to Shapes");
  try { app.executeCommand(app.findMenuCommandId("Create Shapes from Text")); return mdOk("Converted text to shapes"); }
  catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_resizeComp(w, h) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: Resize Comp");
  try { comp.width = Number(w) || 1920; comp.height = Number(h) || 1080; return mdOk("Resized comp to " + comp.width + "x" + comp.height); }
  catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_trimCompToWorkArea() {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: Trim to Work Area");
  try { app.executeCommand(app.findMenuCommandId("Trim Comp to Work Area")); return mdOk("Trimmed comp to Work Area"); }
  catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}

function MD_importAudio(relativePath) {
  var comp = mdGetActiveComp(); if (!comp) return mdErr("Open a comp.");
  app.beginUndoGroup("AE Infinite: Import Audio");
  try {
    var extRoot = File($.fileName).parent.parent;
    var audioFile = new File(extRoot.fsName + "/" + relativePath);
    if (!audioFile.exists) return mdErr("Audio file not found: " + relativePath);
    var io = new ImportOptions(audioFile);
    var item = app.project.importFile(io);
    var layer = comp.layers.add(item);
    layer.startTime = comp.time;
    return mdOk("Imported " + item.name + " at playhead");
  } catch (e) { return mdErr(e.toString()); } finally { app.endUndoGroup(); }
}
`;
}
