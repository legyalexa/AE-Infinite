export type FeatureTab = 'edit' | 'graph' | 'extra' | 'presets' | 'utils' | 'sounds';

export interface ExtensionFeature {
  id: string;
  name: string;
  tab: FeatureTab;
  group: string;
  description: string;
  jsxCall: string;
}

export interface CurvePresetTile {
  id: string;
  name: string;
  curve: [number, number, number, number];
}

export interface ExtensionPreset {
  id: string;
  name: string;
  isBuiltIn?: boolean;
  curve: [number, number, number, number];
  fadeFrames: number;
  staggerFrames: number;
  scalePop: boolean;
  wiggleFreq: number;
  wiggleAmp: number;
  applyWiggle: boolean;
  applyBounce: boolean;
}

export interface ExtensionConfig {
  extensionName: string;
  bundleId: string;
  accentHex: string;
  solidHex: string;
  defaultText: string;
  defaultFontSize: number;
  staggerFrames: number;
  fadeFrames: number;
  wiggleFreq: number;
  wiggleAmp: number;
  curve: [number, number, number, number];
  curveMode: 'value' | 'speed';
  bgImageDataUrl: string | null;
  bgImageName: string | null;
  bgBlur: number;
  bgDim: number;
}

export const CURVE_TILES: CurvePresetTile[] = [
  { id: 'c_smooth', name: 'Smooth', curve: [0.45, 0.05, 0.55, 0.95] },
  { id: 'c_linear', name: 'Linear', curve: [0.25, 0.25, 0.75, 0.75] },
  { id: 'c_easy', name: 'Easy Ease', curve: [0.33, 0.0, 0.67, 1.0] },
  { id: 'c_silk', name: 'Silk', curve: [0.6, 0.0, 0.4, 1.0] },
  { id: 'c_expo_out', name: 'Expo Out', curve: [0.16, 1.0, 0.3, 1.0] },
  { id: 'c_expo_in', name: 'Expo In', curve: [0.56, 0.01, 1.0, 0.19] },
  { id: 'c_punch', name: 'Punch', curve: [0.8, 0.0, 0.2, 1.0] },
  { id: 'c_snap_out', name: 'Snap Out', curve: [0.08, 0.92, 0.2, 1.0] },
  { id: 'c_glide', name: 'Glide', curve: [0.25, 0.0, 0.35, 1.0] },
  { id: 'c_back_out', name: 'Back Out', curve: [0.18, 1.25, 0.36, 1.0] },
  { id: 'c_anticipate', name: 'Anticipate', curve: [0.55, -0.25, 0.65, 1.0] },
  { id: 'c_spring', name: 'Spring', curve: [0.22, 1.32, 0.32, 1.0] },
];

export const DEFAULT_PRESETS: ExtensionPreset[] = [
  {
    id: 'preset_pop_in',
    name: 'Smooth Pop In',
    isBuiltIn: true,
    curve: [0.16, 1.0, 0.3, 1.0],
    fadeFrames: 8,
    staggerFrames: 4,
    scalePop: true,
    wiggleFreq: 0,
    wiggleAmp: 0,
    applyWiggle: false,
    applyBounce: false,
  },
  {
    id: 'preset_cinematic_fade',
    name: 'Cinematic Fade I/O',
    isBuiltIn: true,
    curve: [0.42, 0.0, 0.58, 1.0],
    fadeFrames: 18,
    staggerFrames: 6,
    scalePop: false,
    wiggleFreq: 0,
    wiggleAmp: 0,
    applyWiggle: false,
    applyBounce: false,
  },
  {
    id: 'preset_snappy_stagger',
    name: 'Snappy Stagger',
    isBuiltIn: true,
    curve: [0.12, 0.9, 0.2, 1.0],
    fadeFrames: 6,
    staggerFrames: 5,
    scalePop: true,
    wiggleFreq: 0,
    wiggleAmp: 0,
    applyWiggle: false,
    applyBounce: true,
  },
  {
    id: 'preset_handheld_float',
    name: 'Handheld Drift',
    isBuiltIn: true,
    curve: [0.33, 0.0, 0.67, 1.0],
    fadeFrames: 12,
    staggerFrames: 0,
    scalePop: false,
    wiggleFreq: 1.5,
    wiggleAmp: 18,
    applyWiggle: true,
    applyBounce: false,
  },
];

export const DEFAULT_CONFIG: ExtensionConfig = {
  extensionName: 'AE Infinite',
  bundleId: 'com.aeinfinite.panel',
  accentHex: '#FFFFFF',
  solidHex: '#3B82F6',
  defaultText: 'Motion Title',
  defaultFontSize: 96,
  staggerFrames: 5,
  fadeFrames: 12,
  wiggleFreq: 3,
  wiggleAmp: 40,
  curve: [0.5617, 0.0092, 1.0, 0.1859],
  curveMode: 'value',
  bgImageDataUrl: null,
  bgImageName: null,
  bgBlur: 8,
  bgDim: 68,
};

export const TAB_LABELS: Record<FeatureTab, string> = {
  edit: 'Edit',
  graph: 'Curves',
  extra: 'Extra',
  presets: 'Presets',
  utils: 'Utils',
  sounds: 'Sounds',
};

export const EXTENSION_FEATURES: ExtensionFeature[] = [
  // === EDIT TAB (35) ===
  { id: 'add_text', name: 'Add Text', tab: 'edit', group: 'New Layers', description: 'Creates a centered text layer with custom font size.', jsxCall: 'MD_addText(text, size, hex)' },
  { id: 'add_adjust', name: 'Add Adjustment', tab: 'edit', group: 'New Layers', description: 'Creates an Adjustment Layer above the current selection.', jsxCall: 'MD_addAdjustment()' },
  { id: 'add_solid', name: 'Add Solid', tab: 'edit', group: 'New Layers', description: 'Creates a comp-sized Solid using the active swatch dot.', jsxCall: 'MD_addSolid(name, hex)' },
  { id: 'add_null', name: 'Add Null + Parent', tab: 'edit', group: 'New Layers', description: 'Creates a Null Object and parents selected layers to it.', jsxCall: 'MD_addNull(true)' },
  { id: 'add_shape', name: 'Add Rect Shape', tab: 'edit', group: 'New Layers', description: 'Creates a parametric Rectangle Shape layer.', jsxCall: 'MD_addShape("rect", hex)' },
  { id: 'add_ellipse', name: 'Add Ellipse Shape', tab: 'edit', group: 'New Layers', description: 'Creates a parametric Ellipse Shape layer.', jsxCall: 'MD_addShape("ellipse", hex)' },
  { id: 'add_camera', name: 'Add 35mm Camera', tab: 'edit', group: 'New Layers', description: 'Creates a Two-Node 35mm Camera centered in comp.', jsxCall: 'MD_addCamera(true)' },
  { id: 'add_light', name: 'Add Point Light', tab: 'edit', group: 'New Layers', description: 'Creates a shadow-casting Point Light.', jsxCall: 'MD_addLight("point")' },
  { id: 'link_parent', name: 'Link to Last', tab: 'edit', group: 'New Layers', description: 'Parents all selected layers to the last selected layer.', jsxCall: 'MD_parentChain("toLast")' },
  { id: 'add_marker', name: 'Comp Marker', tab: 'edit', group: 'New Layers', description: 'Drops a labeled marker at the current playhead frame.', jsxCall: 'MD_addMarker(label)' },

  { id: 'anchor_grid', name: '9-Point Anchor Grid', tab: 'edit', group: 'Layers & Anchor', description: 'Repositions anchor point to any corner/edge/center without moving layer visually.', jsxCall: 'MD_setAnchor("tl".."br")' },
  { id: 'precomp', name: 'Precomp', tab: 'edit', group: 'Layers & Anchor', description: 'Precomposes selected layers trimmed to their combined span.', jsxCall: 'MD_precompose(name, true)' },
  { id: 'precomp_each', name: 'Precomp Each', tab: 'edit', group: 'Layers & Anchor', description: 'Precomposes every selected layer into its own individual precomp.', jsxCall: 'MD_precompEach()' },
  { id: 'decomp', name: 'Decomp', tab: 'edit', group: 'Layers & Anchor', description: 'Extracts all nested layers from a precomp back into the active comp.', jsxCall: 'MD_decompose()' },
  { id: 'duplicate', name: 'Duplicate', tab: 'edit', group: 'Layers & Anchor', description: 'Duplicates selected layers cleanly in order.', jsxCall: 'MD_duplicate(0)' },
  { id: 'dup_offset', name: 'Duplicate + Offset', tab: 'edit', group: 'Layers & Anchor', description: 'Duplicates selected layers and shifts start time by stagger frames.', jsxCall: 'MD_duplicate(stagger)' },
  { id: 'batch_rename', name: 'Rename', tab: 'edit', group: 'Layers & Anchor', description: 'Sequentially renames selected layers (Prefix_01, Prefix_02...).', jsxCall: 'MD_batchRename(prefix)' },
  { id: 'sequence', name: 'Sequence / Stagger', tab: 'edit', group: 'Layers & Anchor', description: 'Staggers selected layers sequentially by stagger frame count.', jsxCall: 'MD_staggerLayers(stagger)' },
  { id: 'fit_comp', name: 'Fit to Comp', tab: 'edit', group: 'Layers & Anchor', description: 'Scales selected layer proportionally to fit inside the comp frame.', jsxCall: 'MD_fitToComp("fit")' },
  { id: 'invert_order', name: 'Invert Order', tab: 'edit', group: 'Layers & Anchor', description: 'Reverses the top-to-bottom timeline stacking order of selected layers.', jsxCall: 'MD_reverseLayerOrder()' },

  { id: 'split_playhead', name: 'Split at Playhead', tab: 'edit', group: 'Timing & Align', description: 'Splits selected layers cleanly at the playhead.', jsxCall: 'MD_splitAtPlayhead()' },
  { id: 'trim_in', name: 'Trim In', tab: 'edit', group: 'Timing & Align', description: 'Trims selected layer In Points to the playhead.', jsxCall: 'MD_trimIn()' },
  { id: 'trim_out', name: 'Trim Out', tab: 'edit', group: 'Timing & Align', description: 'Trims selected layer Out Points to the playhead.', jsxCall: 'MD_trimOut()' },
  { id: 'snap_start', name: 'Snap Start', tab: 'edit', group: 'Timing & Align', description: 'Shifts layer start time so In Point lands on the playhead.', jsxCall: 'MD_snapToPlayhead()' },
  { id: 'auto_fade', name: 'Auto-Fade I/O', tab: 'edit', group: 'Timing & Align', description: 'Adds smooth 0-100-0% Opacity fade keyframes at In and Out.', jsxCall: 'MD_autoFade(fadeFrames)' },
  { id: 'time_reverse', name: 'Time Reverse Layer', tab: 'edit', group: 'Timing & Align', description: 'Toggles layer time-reverse playback on selected layers.', jsxCall: 'MD_timeReverseLayer()' },
  { id: 'center_comp', name: 'Center in Comp', tab: 'edit', group: 'Timing & Align', description: 'Centers selected layers horizontally and vertically in the comp.', jsxCall: 'MD_alignToComp("both")' },
  { id: 'fit_width', name: 'Fit Width', tab: 'edit', group: 'Timing & Align', description: 'Scales selected layer to match composition width.', jsxCall: 'MD_fitToComp("width")' },
  { id: 'fit_fill', name: 'Fill Comp Frame', tab: 'edit', group: 'Timing & Align', description: 'Scales selected layer to cover the entire composition frame.', jsxCall: 'MD_fitToComp("fill")' },
  { id: 'dist_x', name: 'Distribute X', tab: 'edit', group: 'Timing & Align', description: 'Evenly spaces 3+ selected layers along the X axis.', jsxCall: 'MD_distribute("x")' },
  { id: 'dist_y', name: 'Distribute Y', tab: 'edit', group: 'Timing & Align', description: 'Evenly spaces 3+ selected layers along the Y axis.', jsxCall: 'MD_distribute("y")' },
  { id: 'reset_xform', name: 'Reset Transform', tab: 'edit', group: 'Timing & Align', description: 'Resets Position, Scale, Rotation, and Opacity to defaults.', jsxCall: 'MD_resetTransform()' },
  { id: 'parent_chain', name: 'Parent Chain', tab: 'edit', group: 'Timing & Align', description: 'Links selected layers sequentially 1 -> 2 -> 3.', jsxCall: 'MD_parentChain("chain")' },
  { id: 'unparent', name: 'Unparent', tab: 'edit', group: 'Timing & Align', description: 'Clears parent links on selected layers.', jsxCall: 'MD_unparent()' },
  { id: 'copy_fx', name: 'Copy fx', tab: 'edit', group: 'Copy Style', description: 'Copies Blend Mode, Opacity, and Effects stack from the selected layer.', jsxCall: 'MD_copyStyle()' },
  { id: 'paste_fx', name: 'Paste fx', tab: 'edit', group: 'Copy Style', description: 'Pastes copied Blend Mode, Opacity, and Effects onto selected layers.', jsxCall: 'MD_pasteStyle()' },
  { id: 'toggle_switches', name: '3D / Blur / Shy / Lock', tab: 'edit', group: 'Switches', description: 'Batch toggles 3D, Motion Blur, Shy, or Lock switches across selected layers.', jsxCall: 'MD_toggleSwitch(name)' },

  // === GRAPH / CURVES TAB (14) ===
  { id: 'apply_bezier', name: 'Apply Custom Curve', tab: 'graph', group: 'Curves', description: 'Applies dragged Bezier [x1, y1, x2, y2] in Value or Speed mode to selected keyframes.', jsxCall: 'MD_applyBezierCurve(inInf, outInf, mode)' },
  { id: 'read_keys', name: 'Read Selected Keys', tab: 'graph', group: 'Curves', description: 'Reads temporal ease influence from selected AE keyframes onto the curve graph.', jsxCall: 'MD_readKeyCurve()' },
  { id: 'curve_presets', name: '12 Curve Preset Tiles', tab: 'graph', group: 'Curves', description: 'Smooth, Linear, Easy Ease, Silk, Expo Out, Expo In, Punch, Snap Out, Glide, Back Out, Anticipate, Spring.', jsxCall: 'MD_applyBezierCurve(...)' },
  { id: 'linear_keys', name: 'Linear Keyframes', tab: 'graph', group: 'Curves', description: 'Resets selected keyframes back to Linear interpolation.', jsxCall: 'MD_setLinearKeys()' },
  { id: 'hold_keys', name: 'Toggle Hold Keys', tab: 'graph', group: 'Curves', description: 'Converts selected keyframes to Hold interpolation.', jsxCall: 'MD_setHoldKeys()' },
  { id: 'reverse_keys', name: 'Reverse Keyframes', tab: 'graph', group: 'Curves', description: 'Reverses keyframe timing order on selected properties.', jsxCall: 'MD_reverseKeyframes()' },
  { id: 'wiggle_pos', name: 'Wiggle Position', tab: 'graph', group: 'Expressions', description: 'Applies wiggle(freq, amp) to Position.', jsxCall: 'MD_applyWiggle(freq, amp, "Position")' },
  { id: 'wiggle_rot', name: 'Wiggle Rotation', tab: 'graph', group: 'Expressions', description: 'Applies wiggle(freq, amp) to Rotation.', jsxCall: 'MD_applyWiggle(freq, amp, "Rotation")' },
  { id: 'loop_cycle', name: 'Loop Cycle / PingPong', tab: 'graph', group: 'Expressions', description: 'Applies loopOut("cycle") or loopOut("pingpong") to keyframed properties.', jsxCall: 'MD_applyLoopOut(mode)' },
  { id: 'inertial_bounce', name: 'Inertial Bounce', tab: 'graph', group: 'Expressions', description: 'Injects spring overshoot decay expression after keyframes.', jsxCall: 'MD_applyBounce()' },
  { id: 'clear_expr', name: 'Clear Expressions', tab: 'graph', group: 'Expressions', description: 'Removes expressions across transform properties.', jsxCall: 'MD_clearExpressions()' },

  // === EXTRA TAB (24 NEW FEATURES) ===
  { id: 'cam_orbit_rig', name: '3D Camera Orbit Rig', tab: 'extra', group: 'Rigging & 3D', description: 'Creates a 3D Null controller and parents a 35mm Camera to it for smooth orbit animation.', jsxCall: 'MD_createCameraRig()' },
  { id: 'light_rig_3pt', name: '3-Point Light Rig', tab: 'extra', group: 'Rigging & 3D', description: 'Generates Key, Fill, and Rim lights positioned around comp center.', jsxCall: 'MD_createLightRig()' },
  { id: 'separate_dims', name: 'Separate Dimensions', tab: 'extra', group: 'Rigging & 3D', description: 'Separates Position into independent X, Y, and Z properties.', jsxCall: 'MD_separateDimensions()' },
  { id: 'parallax_z', name: 'Parallax Z-Space', tab: 'extra', group: 'Rigging & 3D', description: 'Spreads selected 3D layers in Z-depth for instant camera parallax.', jsxCall: 'MD_parallaxZ(300)' },
  { id: 'auto_orient_path', name: 'Orient Along Path', tab: 'extra', group: 'Rigging & 3D', description: 'Toggles Auto-Orient Along Path on selected layers.', jsxCall: 'MD_toggleAutoOrient()' },
  { id: 'add_slider_ctrl', name: 'Add Slider Control', tab: 'extra', group: 'Rigging & 3D', description: 'Adds an Expression Slider Control effect to selected layers.', jsxCall: 'MD_addControl("Slider")' },

  { id: 'text_anim_fadeup', name: 'Text Anim: Fade Up', tab: 'extra', group: 'Kinetic Type', description: 'Adds a per-character Opacity + Y-offset Range Selector animator.', jsxCall: 'MD_textAnimator("fadeUp")' },
  { id: 'text_anim_track', name: 'Text Anim: Tracking', tab: 'extra', group: 'Kinetic Type', description: 'Adds a cinematic Tracking expansion Range Selector animator.', jsxCall: 'MD_textAnimator("tracking")' },
  { id: 'text_anim_pop', name: 'Text Anim: Scale Pop', tab: 'extra', group: 'Kinetic Type', description: 'Adds per-character Scale 0->100% reveal animator.', jsxCall: 'MD_textAnimator("scalePop")' },
  { id: 'split_text_lines', name: 'Split Text to Lines', tab: 'extra', group: 'Kinetic Type', description: 'Splits multi-line text layer into separate stacked text layers.', jsxCall: 'MD_splitTextLines()' },
  { id: 'dynamic_text_box', name: 'Dynamic Text Box', tab: 'extra', group: 'Kinetic Type', description: 'Creates a responsive shape box linked to text bounds via sourceRectAtTime().', jsxCall: 'MD_createTextBox()' },
  { id: 'typewriter_expr', name: 'Typewriter Reveal', tab: 'extra', group: 'Kinetic Type', description: 'Applies a clean Source Text typewriter reveal expression.', jsxCall: 'MD_applyTypewriter()' },

  { id: 'comp_mask', name: 'Comp-Sized Mask', tab: 'extra', group: 'Masks & FX', description: 'Adds a full-comp rectangular mask onto selected layers.', jsxCall: 'MD_addCompMask()' },
  { id: 'vignette_layer', name: 'Circular Vignette', tab: 'extra', group: 'Masks & FX', description: 'Creates an inverted feathered black solid vignette at top of comp.', jsxCall: 'MD_addVignette()' },
  { id: 'matte_alpha', name: 'Alpha Track Matte', tab: 'extra', group: 'Masks & FX', description: 'Sets the layer immediately above as an Alpha Track Matte.', jsxCall: 'MD_setTrackMatte("alpha")' },
  { id: 'matte_luma', name: 'Luma Track Matte', tab: 'extra', group: 'Masks & FX', description: 'Sets the layer immediately above as a Luma Track Matte.', jsxCall: 'MD_setTrackMatte("luma")' },
  { id: 'fx_glow_blur', name: 'Add Glow + Blur', tab: 'extra', group: 'Masks & FX', description: 'Adds AE Glow and Gaussian Blur effects to selected layers.', jsxCall: 'MD_addFxCombo("glowBlur")' },
  { id: 'fx_drop_shadow', name: 'Add Drop Shadow', tab: 'extra', group: 'Masks & FX', description: 'Adds a subtle soft Drop Shadow effect to selected layers.', jsxCall: 'MD_addFxCombo("shadow")' },
  { id: 'fx_motion_tile', name: 'Motion Tile Mirror', tab: 'extra', group: 'Masks & FX', description: 'Adds Motion Tile with Mirror Edges enabled for seamless shakes/wipes.', jsxCall: 'MD_addFxCombo("motionTile")' },
  { id: 'fx_tint_bw', name: 'Add Tint B&W', tab: 'extra', group: 'Masks & FX', description: 'Applies Tint black-and-white monochrome pass.', jsxCall: 'MD_addFxCombo("tint")' },
  { id: 'fx_posterize_12', name: 'Posterize Time 12fps', tab: 'extra', group: 'Masks & FX', description: 'Applies Posterize Time at 12fps for tactile frame-stepped motion.', jsxCall: 'MD_addFxCombo("posterize")' },

  { id: 'expr_spin', name: 'Constant Spin Expr', tab: 'extra', group: 'Procedural Exprs', description: 'Applies time * 60 rotation spin expression.', jsxCall: 'MD_applyProceduralExpr("spin")' },
  { id: 'expr_pulse', name: 'Pulse Breathing Expr', tab: 'extra', group: 'Procedural Exprs', description: 'Applies smooth sine-wave breathing scale expression.', jsxCall: 'MD_applyProceduralExpr("pulse")' },
  { id: 'expr_fade_io', name: 'Keyless Fade I/O Expr', tab: 'extra', group: 'Procedural Exprs', description: 'Automatically fades opacity at inPoint/outPoint via expression.', jsxCall: 'MD_applyProceduralExpr("fadeIO")' },

  // === PRESETS TAB (2) ===
  { id: 'preset_save', name: 'Save Extension Preset', tab: 'presets', group: 'AE Infinite Presets', description: 'Saves current Bezier curve, fade, stagger, and wiggle parameters as a reusable preset.', jsxCall: 'localStorage + ZIP bundle' },
  { id: 'preset_apply', name: 'Apply Extension Preset', tab: 'presets', group: 'AE Infinite Presets', description: 'Applies a saved AE Infinite preset to selected layers.', jsxCall: 'MD_applyExtensionPreset(json)' },

  // === UTILS TAB (10) ===
  { id: 'organize_bins', name: 'Organize Project Bins', tab: 'utils', group: 'Project & Cleanup', description: 'Sorts Comps, Precomps, Footage, Solids, and Audio into numbered folders.', jsxCall: 'MD_organizeBins()' },
  { id: 'purge_unused', name: 'Purge Unused Footage', tab: 'utils', group: 'Project & Cleanup', description: 'Safely deletes unused footage items from the Project panel.', jsxCall: 'MD_purgeUnused()' },
  { id: 'delete_disabled', name: 'Delete Hidden Layers', tab: 'utils', group: 'Project & Cleanup', description: 'Removes all eyeball-disabled layers from the active composition.', jsxCall: 'MD_deleteDisabled()' },
  { id: 'unlock_all', name: 'Unlock All Layers', tab: 'utils', group: 'Project & Cleanup', description: 'Unlocks every locked layer in the active composition.', jsxCall: 'MD_unlockAll()' },
  { id: 'center_all_anchors', name: 'Center All Anchors', tab: 'utils', group: 'Comp Utilities', description: 'Centers the anchor point on every layer in the composition.', jsxCall: 'MD_centerAllAnchors()' },
  { id: 'text_to_shapes', name: 'Text to Shapes', tab: 'utils', group: 'Comp Utilities', description: 'Converts selected Text layers into editable vector Shape layers.', jsxCall: 'MD_textToShapes()' },
  { id: 'resize_1080p', name: 'Resize 1920x1080', tab: 'utils', group: 'Comp Utilities', description: 'Resizes active comp to 16:9 Full HD 1080p.', jsxCall: 'MD_resizeComp(1920, 1080)' },
  { id: 'resize_vertical', name: 'Resize 1080x1920', tab: 'utils', group: 'Comp Utilities', description: 'Resizes active comp to 9:16 Reels/Shorts vertical.', jsxCall: 'MD_resizeComp(1080, 1920)' },
  { id: 'trim_workarea', name: 'Trim Comp to Work Area', tab: 'utils', group: 'Comp Utilities', description: 'Trims composition duration to match the current Work Area.', jsxCall: 'MD_trimCompToWorkArea()' },
  { id: 'label_colors', name: '8-Color Label Swatches', tab: 'utils', group: 'Comp Utilities', description: 'Applies After Effects timeline label colors across selected layers.', jsxCall: 'MD_setLabel(idx)' },

  // === SOUNDS TAB (3) ===
  { id: 'sounds_sfx_preview', name: 'Preview & Download SFX', tab: 'sounds', group: 'Sound Effects', description: 'Preview and download your 8 uploaded sound effects (Mogged, Metal Pipe, Fahh, Switch, Vine Boom, Discord Mute, Ding, iPhone Camera).', jsxCall: 'MD_importAudio(path)' },
  { id: 'sounds_songs_library', name: 'Songs Upload & Library', tab: 'sounds', group: 'Songs', description: 'Upload, preview, download, and bundle your own music tracks inside the Songs sub-tab.', jsxCall: 'MD_importAudio(path)' },
];
