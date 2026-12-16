import { ExtensionConfig } from './extensionCatalog';
import { buildHostJsx } from './hostJsx';

export function buildScriptUiPanel(config: ExtensionConfig): string {
  const safeName = config.extensionName.replace(/"/g, '\\"') || 'AE Infinite';
  const safeText = config.defaultText.replace(/"/g, '\\"') || 'Motion Title';

  return `/*
  ${safeName} - Standalone Dockable ScriptUI Panel (.jsx)
  Drop into: After Effects > Scripts > ScriptUI Panels > Restart AE > Window > AE_Infinite_ScriptUI.jsx
*/

${buildHostJsx()}

(function (thisObj) {
  function buildUI(obj) {
    var win = (obj instanceof Panel) ? obj : new Window("palette", "${safeName}", undefined, { resizeable: true });
    win.orientation = "column";
    win.alignChildren = ["fill", "top"];
    win.spacing = 6;
    win.margins = 8;

    var paramGrp = win.add("panel", undefined, "Quick Parameters");
    paramGrp.orientation = "column";
    paramGrp.alignChildren = ["fill", "top"];
    paramGrp.spacing = 4;

    var r1 = paramGrp.add("group");
    r1.add("statictext", undefined, "Text/Name:");
    var txtInput = r1.add("edittext", undefined, "${safeText}");
    txtInput.characters = 14;

    var r2 = paramGrp.add("group");
    r2.add("statictext", undefined, "Hex:");
    var hexInput = r2.add("edittext", undefined, "${config.solidHex}");
    hexInput.characters = 7;
    r2.add("statictext", undefined, "Stagger:");
    var stagInput = r2.add("edittext", undefined, "${config.staggerFrames}");
    stagInput.characters = 3;

    var tabs = win.add("tabbedpanel");
    tabs.alignChildren = ["fill", "fill"];

    function addBtn(parent, label, fn) {
      var b = parent.add("button", undefined, label);
      b.onClick = fn;
      return b;
    }

    var tEdit = tabs.add("tab", undefined, "Edit");
    tEdit.orientation = "column";
    tEdit.alignChildren = ["fill", "top"];
    addBtn(tEdit, "Add Text", function () { MD_addText(txtInput.text, ${config.defaultFontSize}, "#FFFFFF"); });
    addBtn(tEdit, "Add Adjustment", function () { MD_addAdjustment(); });
    addBtn(tEdit, "Add Solid", function () { MD_addSolid(txtInput.text, hexInput.text); });
    addBtn(tEdit, "Add Null + Parent", function () { MD_addNull(true); });
    addBtn(tEdit, "Precomp", function () { MD_precompose(txtInput.text, true); });
    addBtn(tEdit, "Precomp Each", function () { MD_precompEach(); });
    addBtn(tEdit, "Decomp", function () { MD_decompose(); });
    addBtn(tEdit, "Duplicate", function () { MD_duplicate(0); });
    addBtn(tEdit, "Rename", function () { MD_batchRename(txtInput.text); });
    addBtn(tEdit, "Sequence / Stagger", function () { MD_staggerLayers(Number(stagInput.text) || 5); });
    addBtn(tEdit, "Center Anchor", function () { MD_setAnchor("mc"); });
    addBtn(tEdit, "Fit to Comp", function () { MD_fitToComp("fit"); });
    addBtn(tEdit, "Invert Order", function () { MD_reverseLayerOrder(); });
    addBtn(tEdit, "Copy fx", function () { MD_copyStyle(); });
    addBtn(tEdit, "Paste fx", function () { MD_pasteStyle(); });

    var tGraph = tabs.add("tab", undefined, "Curves");
    tGraph.orientation = "column";
    tGraph.alignChildren = ["fill", "top"];
    addBtn(tGraph, "Easy Ease (F9)", function () { MD_easeKeys(33.33); });
    addBtn(tGraph, "Expo Out (20/80)", function () { MD_applyBezierCurve(20, 80); });
    addBtn(tGraph, "Expo In (80/20)", function () { MD_applyBezierCurve(80, 20); });
    addBtn(tGraph, "Snap Out (10/90)", function () { MD_applyBezierCurve(10, 90); });
    addBtn(tGraph, "Linear Keys", function () { MD_setLinearKeys(); });
    addBtn(tGraph, "Hold Keys", function () { MD_setHoldKeys(); });
    addBtn(tGraph, "Reverse Keys", function () { MD_reverseKeyframes(); });
    addBtn(tGraph, "Wiggle Position", function () { MD_applyWiggle(${config.wiggleFreq}, ${config.wiggleAmp}, "Position"); });
    addBtn(tGraph, "LoopOut Cycle", function () { MD_applyLoopOut("cycle"); });
    addBtn(tGraph, "Inertial Bounce", function () { MD_applyBounce(); });

    var tExtra = tabs.add("tab", undefined, "Extra");
    tExtra.orientation = "column";
    tExtra.alignChildren = ["fill", "top"];
    addBtn(tExtra, "3D Camera Orbit Rig", function () { MD_createCameraRig(); });
    addBtn(tExtra, "3-Point Light Rig", function () { MD_createLightRig(); });
    addBtn(tExtra, "Separate Dimensions", function () { MD_separateDimensions(); });
    addBtn(tExtra, "Parallax Z-Space", function () { MD_parallaxZ(300); });
    addBtn(tExtra, "Text Anim: Fade Up", function () { MD_textAnimator("fadeUp"); });
    addBtn(tExtra, "Text Anim: Tracking", function () { MD_textAnimator("tracking"); });
    addBtn(tExtra, "Dynamic Text Box", function () { MD_createTextBox(); });
    addBtn(tExtra, "Circular Vignette", function () { MD_addVignette(); });
    addBtn(tExtra, "Add Glow + Blur", function () { MD_addFxCombo("glowBlur"); });
    addBtn(tExtra, "Motion Tile Mirror", function () { MD_addFxCombo("motionTile"); });

    var tUtils = tabs.add("tab", undefined, "Utils");
    tUtils.orientation = "column";
    tUtils.alignChildren = ["fill", "top"];
    addBtn(tUtils, "Organize Project Bins", function () { MD_organizeBins(); });
    addBtn(tUtils, "Purge Unused Footage", function () { MD_purgeUnused(); });
    addBtn(tUtils, "Delete Hidden Layers", function () { MD_deleteDisabled(); });
    addBtn(tUtils, "Unlock All Layers", function () { MD_unlockAll(); });
    addBtn(tUtils, "Center All Anchors", function () { MD_centerAllAnchors(); });
    addBtn(tUtils, "Text to Shapes", function () { MD_textToShapes(); });
    addBtn(tUtils, "Resize 1920x1080", function () { MD_resizeComp(1920, 1080); });
    addBtn(tUtils, "Resize 1080x1920", function () { MD_resizeComp(1080, 1920); });

    win.layout.layout(true);
    return win;
  }

  var ui = buildUI(thisObj);
  if (ui instanceof Window) {
    ui.center();
    ui.show();
  }
})(this);
`;
}
