import { CURVE_TILES, ExtensionConfig, ExtensionPreset } from './extensionCatalog';
import { SoundItem } from './soundsCatalog';

export function buildManifestXml(config: ExtensionConfig): string {
  const safeId = config.bundleId.replace(/[^a-zA-Z0-9._-]/g, '') || 'com.aeinfinite.panel';
  const safeName = config.extensionName.replace(/[<>&"']/g, '') || 'AE Infinite';

  return `<?xml version="1.0" encoding="UTF-8"?>
<ExtensionManifest Version="7.0" ExtensionBundleId="${safeId}" ExtensionBundleVersion="1.0.0"
  ExtensionBundleName="${safeName}" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <ExtensionList>
    <Extension Id="${safeId}.main" Version="1.0.0" />
  </ExtensionList>
  <ExecutionEnvironment>
    <HostList>
      <Host Name="AEFT" Version="[16.0,99.9]" />
    </HostList>
    <LocaleList>
      <Locale Code="All" />
    </LocaleList>
    <RequiredRuntimeList>
      <RequiredRuntime Name="CSXS" Version="9.0" />
    </RequiredRuntimeList>
  </ExecutionEnvironment>
  <DispatchInfoList>
    <Extension Id="${safeId}.main">
      <DispatchInfo>
        <Resources>
          <MainPath>./client/index.html</MainPath>
          <ScriptPath>./jsx/host.jsx</ScriptPath>
          <CEFCommandLine>
            <Parameter>--enable-nodejs</Parameter>
            <Parameter>--mixed-context</Parameter>
          </CEFCommandLine>
        </Resources>
        <Lifecycle>
          <AutoVisible>true</AutoVisible>
        </Lifecycle>
        <UI>
          <Type>Panel</Type>
          <Menu>${safeName}</Menu>
          <Geometry>
            <Size>
              <Height>700</Height>
              <Width>400</Width>
            </Size>
            <MinSize>
              <Height>440</Height>
              <Width>320</Width>
            </MinSize>
            <MaxSize>
              <Height>1400</Height>
              <Width>860</Width>
            </MaxSize>
          </Geometry>
        </UI>
      </DispatchInfo>
    </Extension>
  </DispatchInfoList>
</ExtensionManifest>
`;
}

export function buildDebugFile(config: ExtensionConfig): string {
  const safeId = config.bundleId.replace(/[^a-zA-Z0-9._-]/g, '') || 'com.aeinfinite.panel';
  return `<?xml version="1.0" encoding="UTF-8"?>
<ExtensionList>
  <Extension Id="${safeId}.main">
    <HostList>
      <Host Name="AEFT" Port="8088" />
    </HostList>
  </Extension>
</ExtensionList>
`;
}

export function buildCsInterfaceJs(): string {
  return `function CSInterface() {}
CSInterface.prototype.evalScript = function (script, callback) {
  if (window.__adobe_cep__ && typeof window.__adobe_cep__.evalScript === "function") {
    window.__adobe_cep__.evalScript(script, callback || function () {});
  } else if (typeof callback === "function") {
    callback('{"ok":false,"error":"Open inside Adobe After Effects."}');
  }
};
`;
}

export function buildCepHtml(config: ExtensionConfig): string {
  const safeName = config.extensionName.replace(/[<>&]/g, '') || 'AE Infinite';
  const safeText = config.defaultText.replace(/"/g, '&quot;');

  const curveTilesHtml = CURVE_TILES.map((c) => {
    const x1 = 4 + c.curve[0] * 28;
    const y1 = 22 - c.curve[1] * 16;
    const x2 = 4 + c.curve[2] * 28;
    const y2 = 22 - c.curve[3] * 16;
    return `<button class="curve-tile" data-curve="${c.curve.join(',')}" data-cname="${c.name}">
      <svg viewBox="0 0 36 28" class="mini-curve"><path d="M 4 22 C ${x1.toFixed(1)} ${y1.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}, 32 6" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/></svg>
      <span>${c.name}</span>
    </button>`;
  }).join('\n          ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div id="bgLayer" class="bg-layer"></div>
  <div id="bgScrim" class="bg-scrim"></div>

  <div class="panel-shell">
    <header class="top-tabs">
      <div class="tab-row">
        <button class="tab-btn active" data-tab="edit">Edit</button>
        <button class="tab-btn" data-tab="graph">Curves</button>
        <button class="tab-btn" data-tab="extra">Extra</button>
        <button class="tab-btn" data-tab="presets">Presets</button>
        <button class="tab-btn" data-tab="utils">Utils</button>
        <button class="tab-btn" data-tab="sounds">Sounds</button>
      </div>
      <button id="settingsToggle" class="more-btn" title="Background & Settings">...</button>
    </header>

    <div id="settingsDrawer" class="settings-drawer hidden">
      <div class="drawer-row">
        <label class="field grow">
          <span>Text / Comp Prefix</span>
          <input id="textInput" type="text" value="${safeText}" />
        </label>
        <label class="field">
          <span>Solid</span>
          <input id="colorPicker" type="color" value="${config.solidHex}" />
        </label>
      </div>
      <div class="drawer-row">
        <label class="field"><span>Font</span><input id="fontSizeInput" type="number" value="${config.defaultFontSize}" /></label>
        <label class="field"><span>Stagger</span><input id="staggerInput" type="number" value="${config.staggerFrames}" /></label>
        <label class="field"><span>Fade</span><input id="fadeInput" type="number" value="${config.fadeFrames}" /></label>
        <label class="field"><span>Wiggle</span><input id="wiggleInput" type="text" value="${config.wiggleFreq},${config.wiggleAmp}" /></label>
      </div>
      <div class="drawer-row">
        <label class="upload-btn">
          Upload Background
          <input id="bgFileInput" type="file" accept="image/*" hidden />
        </label>
        <button id="clearBgBtn" class="mini-btn" type="button">Clear BG</button>
        <label class="field grow">
          <span>Dim</span>
          <input id="dimSlider" type="range" min="25" max="92" value="${config.bgDim}" />
        </label>
      </div>
    </div>

    <main class="tab-body">
      <!-- EDIT TAB -->
      <section id="tab-edit" class="tab-pane active">
        <div class="sec-label">NEW LAYERS</div>
        <div class="tile-grid">
          <button class="tile-btn" data-action="addText"><span class="ico">T</span><span>Text</span></button>
          <button class="tile-btn" data-action="addAdjustment"><span class="ico">◐</span><span>Adjust</span></button>
          <button class="tile-btn" data-action="addSolid"><span id="solidDot" class="solid-dot"></span><span class="ico">■</span><span>Solid</span></button>
          <button class="tile-btn" data-action="addNull"><span class="ico">▢</span><span>Null</span></button>
          <button class="tile-btn" data-action="addRect"><span class="ico">△</span><span>Shape</span></button>
          <button class="tile-btn" data-action="addEllipse"><span class="ico">○</span><span>Ellipse</span></button>
          <button class="tile-btn" data-action="addCamera"><span class="ico">⌖</span><span>Camera</span></button>
          <button class="tile-btn" data-action="addLight"><span class="ico">☀</span><span>Light</span></button>
          <button class="tile-btn" data-action="parentLast"><span class="ico">∞</span><span>Link</span></button>
          <button class="tile-btn" data-action="addMarker"><span class="ico">⚑</span><span>Marker</span></button>
        </div>

        <div class="sec-label">LAYERS</div>
        <div class="layers-split">
          <div class="anchor-box" title="9-Point Anchor Mover">
            <button class="a-dot" data-anchor="tl"></button>
            <button class="a-dot" data-anchor="tc"></button>
            <button class="a-dot" data-anchor="tr"></button>
            <button class="a-dot" data-anchor="ml"></button>
            <button class="a-dot active" data-anchor="mc"></button>
            <button class="a-dot" data-anchor="mr"></button>
            <button class="a-dot" data-anchor="bl"></button>
            <button class="a-dot" data-anchor="bc"></button>
            <button class="a-dot" data-anchor="br"></button>
          </div>
          <div class="layer-ops-grid">
            <button class="glass-btn" data-action="precompose">Precomp</button>
            <button class="glass-btn" data-action="precompEach">Precomp each</button>
            <button class="glass-btn" data-action="decompose">Decomp</button>
            <button class="glass-btn" data-action="duplicate">Duplicate</button>
            <button class="glass-btn" data-action="rename">Rename</button>
            <button class="glass-btn" data-action="stagger">Sequence</button>
            <button class="glass-btn" data-action="fitComp">Fit</button>
            <button class="glass-btn" data-action="reverseOrder">Invert</button>
          </div>
        </div>

        <div class="sec-label">TIMING &amp; ALIGN</div>
        <div class="btn-grid-3">
          <button class="glass-btn" data-action="split">Split</button>
          <button class="glass-btn" data-action="trimIn">Trim In</button>
          <button class="glass-btn" data-action="trimOut">Trim Out</button>
          <button class="glass-btn" data-action="snapPlayhead">Snap Start</button>
          <button class="glass-btn" data-action="autoFade">Auto-Fade</button>
          <button class="glass-btn" data-action="duplicateOffset">Dup + Offset</button>
          <button class="glass-btn" data-action="alignCenter">Center Comp</button>
          <button class="glass-btn" data-action="fitWidth">Fit Width</button>
          <button class="glass-btn" data-action="fitFill">Fill Frame</button>
          <button class="glass-btn" data-action="distributeX">Distribute X</button>
          <button class="glass-btn" data-action="distributeY">Distribute Y</button>
          <button class="glass-btn" data-action="resetTransform">Reset Xform</button>
          <button class="glass-btn" data-action="parentChain">Parent Chain</button>
          <button class="glass-btn" data-action="unparent">Unparent</button>
          <button class="glass-btn" data-action="timeReverse">Time Reverse</button>
        </div>

        <div class="sec-label">COPY STYLE &amp; SWITCHES</div>
        <div class="btn-grid-2">
          <button class="glass-btn" data-action="copyStyle">Copy fx</button>
          <button class="glass-btn" data-action="pasteStyle">Paste fx</button>
        </div>
        <div class="btn-grid-4">
          <button class="glass-btn" data-action="toggle3D">3D</button>
          <button class="glass-btn" data-action="toggleBlur">Blur</button>
          <button class="glass-btn" data-action="toggleShy">Shy</button>
          <button class="glass-btn" data-action="toggleLock">Lock</button>
        </div>
      </section>

      <!-- CURVES / GRAPH TAB -->
      <section id="tab-graph" class="tab-pane">
        <div class="graph-shell">
          <div class="graph-header">
            <div class="graph-left">
              <span id="curveTitle" class="curve-title">Custom</span>
              <div class="mode-seg">
                <button id="modeValueBtn" class="mode-btn active" type="button">Value</button>
                <button id="modeSpeedBtn" class="mode-btn" type="button">Speed</button>
              </div>
            </div>
            <div id="curveReadout" class="curve-readout">0.5617, 0.0092, 1.0000, 0.1859</div>
          </div>

          <div class="svg-wrap">
            <svg id="curveSvg" viewBox="0 0 320 220" class="curve-svg">
              <rect x="0" y="0" width="24" height="220" fill="rgba(0,0,0,0.45)" />
              <rect x="296" y="0" width="24" height="220" fill="rgba(0,0,0,0.45)" />
              <g stroke="rgba(255,255,255,0.09)" stroke-width="1">
                <line id="gLine100" x1="24" y1="26" x2="296" y2="26" />
                <line id="gLine75" x1="24" y1="68" x2="296" y2="68" />
                <line id="gLine50" x1="24" y1="110" x2="296" y2="110" />
                <line id="gLine25" x1="24" y1="152" x2="296" y2="152" />
                <line id="gLine0" x1="24" y1="194" x2="296" y2="194" />
                <line x1="92" y1="14" x2="92" y2="206" />
                <line x1="160" y1="14" x2="160" y2="206" />
                <line x1="228" y1="14" x2="228" y2="206" />
              </g>
              <g fill="rgba(255,255,255,0.4)" font-size="9" font-family="monospace">
                <text id="lbl100" x="6" y="29">100%</text>
                <text id="lbl75" x="10" y="71">75%</text>
                <text id="lbl50" x="10" y="113">50%</text>
                <text id="lbl25" x="10" y="155">25%</text>
                <text id="lbl0" x="14" y="197">0%</text>
                <text x="86" y="216">25%</text>
                <text x="154" y="216">50%</text>
                <text x="222" y="216">75%</text>
              </g>
              <line id="h1Line" x1="24" y1="194" x2="176" y2="192" stroke="rgba(255,255,255,0.42)" stroke-width="1.2" />
              <line id="h2Line" x1="296" y1="26" x2="296" y2="162" stroke="rgba(255,255,255,0.42)" stroke-width="1.2" />
              <path id="curvePath" d="M 24 194 C 176 192, 296 162, 296 26" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" />
              <circle id="midDot" cx="240" cy="115" r="3" fill="#4ade80" />
              <circle id="endDot0" cx="24" cy="194" r="3" fill="#9ca3af" />
              <circle id="endDot1" cx="296" cy="26" r="3" fill="#9ca3af" />
              <circle id="h1Dot" cx="176" cy="192" r="6" fill="#0f0f12" stroke="#ffffff" stroke-width="2" class="handle-dot" />
              <circle id="h2Dot" cx="296" cy="162" r="6" fill="#0f0f12" stroke="#ffffff" stroke-width="2" class="handle-dot" />
            </svg>
            <div class="graph-bottom-bar">
              <div class="zoom-pill">
                <button id="zoomOutBtn" type="button">-</button>
                <button id="zoomInBtn" type="button">+</button>
              </div>
              <div class="zoom-pill">
                <button id="flipCurveBtn" type="button" title="Invert Curve">⇄</button>
                <button id="resetCurveBtn" type="button" title="Reset Curve">⟲</button>
              </div>
            </div>
          </div>
        </div>

        <div class="apply-row">
          <button id="applyCurveBtn" class="pill-cta grow" type="button">Apply</button>
          <button id="readKeysBtn" class="glass-btn" type="button">Read keys</button>
          <button id="quickSaveCurveBtn" class="glass-btn" type="button">+</button>
        </div>

        <div class="curve-tiles-grid">
          ${curveTilesHtml}
        </div>

        <div class="sec-label">KEYFRAME &amp; EXPRESSIONS</div>
        <div class="btn-grid-3">
          <button class="glass-btn" data-action="linearKeys">Linear</button>
          <button class="glass-btn" data-action="holdKeys">Hold</button>
          <button class="glass-btn" data-action="reverseKeys">Reverse</button>
          <button class="glass-btn" data-action="wigglePos">Wiggle Pos</button>
          <button class="glass-btn" data-action="wiggleRot">Wiggle Rot</button>
          <button class="glass-btn" data-action="loopCycle">Loop Cycle</button>
          <button class="glass-btn" data-action="loopPingPong">PingPong</button>
          <button class="glass-btn" data-action="bounce">Bounce</button>
          <button class="glass-btn" data-action="clearExpr">Clear Expr</button>
        </div>
      </section>

      <!-- EXTRA TAB -->
      <section id="tab-extra" class="tab-pane">
        <div class="sec-label">RIGGING &amp; 3D</div>
        <div class="btn-grid-2">
          <button class="glass-btn" data-action="camOrbitRig">3D Camera Orbit Rig</button>
          <button class="glass-btn" data-action="lightRig3pt">3-Point Light Rig</button>
          <button class="glass-btn" data-action="separateDims">Separate XYZ</button>
          <button class="glass-btn" data-action="parallaxZ">Parallax Z-Space</button>
          <button class="glass-btn" data-action="autoOrient">Orient Along Path</button>
          <button class="glass-btn" data-action="addSlider">Add Slider Control</button>
        </div>

        <div class="sec-label">KINETIC TEXT</div>
        <div class="btn-grid-2">
          <button class="glass-btn" data-action="textFadeUp">Anim: Fade Up</button>
          <button class="glass-btn" data-action="textTracking">Anim: Tracking</button>
          <button class="glass-btn" data-action="textScalePop">Anim: Scale Pop</button>
          <button class="glass-btn" data-action="splitTextLines">Split Lines</button>
          <button class="glass-btn" data-action="dynamicTextBox">Dynamic Text Box</button>
          <button class="glass-btn" data-action="typewriter">Typewriter Expr</button>
        </div>

        <div class="sec-label">MASKS, MATTES &amp; FX</div>
        <div class="btn-grid-3">
          <button class="glass-btn" data-action="compMask">Comp Mask</button>
          <button class="glass-btn" data-action="vignette">Vignette</button>
          <button class="glass-btn" data-action="alphaMatte">Alpha Matte</button>
          <button class="glass-btn" data-action="lumaMatte">Luma Matte</button>
          <button class="glass-btn" data-action="fxGlowBlur">Glow + Blur</button>
          <button class="glass-btn" data-action="fxShadow">Drop Shadow</button>
          <button class="glass-btn" data-action="fxMotionTile">Motion Tile</button>
          <button class="glass-btn" data-action="fxTint">Tint B&amp;W</button>
          <button class="glass-btn" data-action="fxPosterize">Posterize 12f</button>
        </div>

        <div class="sec-label">PROCEDURAL EXPRESSIONS</div>
        <div class="btn-grid-3">
          <button class="glass-btn" data-action="exprSpin">Constant Spin</button>
          <button class="glass-btn" data-action="exprPulse">Pulse Scale</button>
          <button class="glass-btn" data-action="exprFadeIO">Fade I/O Expr</button>
        </div>
      </section>

      <!-- PRESETS TAB -->
      <section id="tab-presets" class="tab-pane">
        <div class="sec-label">SAVE AE INFINITE PRESET</div>
        <div class="preset-saver">
          <input id="presetNameInput" type="text" placeholder="Preset name (e.g. Fast Card Pop)" />
          <div class="preset-flags">
            <label><input id="presetScalePop" type="checkbox" checked /> Pop Scale</label>
            <label><input id="presetWiggleChk" type="checkbox" /> Wiggle</label>
          </div>
          <button id="savePresetBtn" class="pill-cta" type="button">Save Current Settings</button>
        </div>

        <div class="sec-label">SAVED PRESETS</div>
        <div id="presetList" class="preset-list"></div>
      </section>

      <!-- UTILS TAB -->
      <section id="tab-utils" class="tab-pane">
        <div class="sec-label">PROJECT &amp; CLEANUP</div>
        <div class="btn-grid-2">
          <button class="glass-btn" data-action="organizeBins">Organize Bins</button>
          <button class="glass-btn" data-action="purgeUnused">Purge Unused</button>
          <button class="glass-btn" data-action="deleteDisabled">Delete Hidden</button>
          <button class="glass-btn" data-action="unlockAll">Unlock All</button>
        </div>

        <div class="sec-label">COMPOSITION UTILITIES</div>
        <div class="btn-grid-2">
          <button class="glass-btn" data-action="centerAllAnchors">Center All Anchors</button>
          <button class="glass-btn" data-action="textToShapes">Text to Shapes</button>
          <button class="glass-btn" data-action="resize1080p">Resize 1080p</button>
          <button class="glass-btn" data-action="resizeVertical">Resize 9:16</button>
          <button class="glass-btn" data-action="trimWorkArea">Trim Work Area</button>
        </div>

        <div class="sec-label">LAYER LABEL COLORS</div>
        <div class="label-swatches">
          <button class="lbl-dot" style="background:#ef4444" data-label="1"></button>
          <button class="lbl-dot" style="background:#f59e0b" data-label="2"></button>
          <button class="lbl-dot" style="background:#38bdf8" data-label="8"></button>
          <button class="lbl-dot" style="background:#ec4899" data-label="5"></button>
          <button class="lbl-dot" style="background:#8b5cf6" data-label="10"></button>
          <button class="lbl-dot" style="background:#10b981" data-label="9"></button>
          <button class="lbl-dot" style="background:#fb923c" data-label="11"></button>
          <button class="lbl-dot" style="background:#94a3b8" data-label="15"></button>
        </div>
      </section>

      <!-- SOUNDS TAB -->
      <section id="tab-sounds" class="tab-pane">
        <div class="sounds-subtabs">
          <button class="subtab-btn active" data-subtab="sfx">Sound Effects</button>
          <button class="subtab-btn" data-subtab="songs">Songs</button>
        </div>

        <div id="subtab-sfx" class="subtab-pane active">
          <div id="sfxList" class="sound-list"></div>
        </div>

        <div id="subtab-songs" class="subtab-pane">
          <label class="upload-song-btn">
            + Upload Your Own Song (.mp3 / .wav)
            <input id="songUploadInput" type="file" accept="audio/*" multiple hidden />
          </label>
          <div id="songsList" class="sound-list"></div>
        </div>
      </section>
    </main>

    <footer id="statusToast" class="status-toast">
      <span>AE Infinite ready</span>
      <span class="footer-tag">AE Infinite</span>
    </footer>
  </div>

  <script src="CSInterface.js"></script>
  <script src="app.js"></script>
</body>
</html>
`;
}

export function buildCepCss(config: ExtensionConfig, hasBundledBg: boolean, bgExt: string): string {
  const bgUrlRule = hasBundledBg ? `background-image: url("assets/custom-bg.${bgExt}");` : '';
  const dimOpacity = (config.bgDim / 100).toFixed(2);

  return `:root {
  --glass: rgba(54, 50, 60, 0.72);
  --glass-hover: rgba(74, 69, 82, 0.85);
  --glass-border: rgba(255, 255, 255, 0.08);
  --text: #f3f4f6;
  --muted: rgba(255, 255, 255, 0.56);
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: #1a181d; color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; font-size: 11px; user-select: none; overflow: hidden; }
.bg-layer { position: fixed; inset: -12px; background-size: cover; background-position: center; filter: blur(${config.bgBlur}px); z-index: 0; ${bgUrlRule} }
.bg-scrim { position: fixed; inset: 0; background: rgba(20, 18, 24, ${dimOpacity}); z-index: 1; }
.panel-shell { position: relative; z-index: 2; display: flex; flex-direction: column; height: 100vh; }

.top-tabs { display: flex; align-items: center; justify-content: space-between; gap: 4px; padding: 9px 10px 7px; }
.tab-row { display: flex; align-items: center; gap: 2px; overflow-x: auto; }
.tab-btn { background: transparent; border: none; color: var(--muted); font-size: 11px; font-weight: 600; padding: 5px 10px; border-radius: 999px; cursor: pointer; white-space: nowrap; }
.tab-btn:hover { color: #ffffff; }
.tab-btn.active { background: #ffffff; color: #16151a; }
.more-btn { background: var(--glass); border: 1px solid var(--glass-border); color: var(--text); width: 26px; height: 26px; border-radius: 999px; cursor: pointer; font-weight: 700; flex-shrink: 0; }

.settings-drawer { margin: 0 10px 8px; padding: 8px; border-radius: 10px; background: rgba(28, 26, 33, 0.9); border: 1px solid var(--glass-border); display: flex; flex-direction: column; gap: 6px; }
.settings-drawer.hidden { display: none; }
.drawer-row { display: flex; gap: 6px; align-items: flex-end; }
.field { display: flex; flex-direction: column; gap: 2px; }
.field.grow { flex: 1; min-width: 0; }
.field span { font-size: 9.5px; color: var(--muted); }
.field input[type="text"], .field input[type="number"] { width: 100%; min-width: 38px; padding: 4px 6px; border-radius: 6px; border: 1px solid var(--glass-border); background: rgba(0,0,0,0.35); color: #fff; font-size: 11px; }
.field input[type="color"] { width: 32px; height: 24px; border: none; border-radius: 5px; cursor: pointer; background: transparent; }
.upload-btn, .mini-btn { padding: 5px 8px; border-radius: 6px; font-size: 10px; font-weight: 600; background: var(--glass); border: 1px solid var(--glass-border); color: #fff; cursor: pointer; white-space: nowrap; }

.tab-body { flex: 1; overflow-y: auto; padding: 4px 10px 12px; }
.tab-pane { display: none; flex-direction: column; gap: 9px; }
.tab-pane.active { display: flex; }
.sec-label { font-size: 10px; font-weight: 600; letter-spacing: 0.06em; color: var(--muted); margin-top: 2px; }

.tile-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.tile-btn { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; height: 52px; background: var(--glass); border: 1px solid var(--glass-border); border-radius: 9px; color: var(--text); font-size: 10px; font-weight: 500; cursor: pointer; }
.tile-btn:hover { background: var(--glass-hover); }
.tile-btn .ico { font-size: 13px; line-height: 1; }
.solid-dot { position: absolute; top: 5px; right: 5px; width: 6px; height: 6px; border-radius: 999px; background: ${config.solidHex}; }

.layers-split { display: flex; gap: 8px; align-items: stretch; }
.anchor-box { display: grid; grid-template-columns: repeat(3, 18px); grid-template-rows: repeat(3, 18px); gap: 6px; padding: 10px; background: var(--glass); border: 1px solid var(--glass-border); border-radius: 10px; align-items: center; justify-items: center; }
.a-dot { width: 7px; height: 7px; border-radius: 999px; border: none; background: rgba(255,255,255,0.3); cursor: pointer; }
.a-dot.active, .a-dot:hover { background: #ffffff; transform: scale(1.25); }

.layer-ops-grid { flex: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.btn-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.btn-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.btn-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.glass-btn { background: var(--glass); border: 1px solid var(--glass-border); border-radius: 8px; padding: 7px 6px; color: var(--text); font-size: 11px; font-weight: 500; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.glass-btn:hover { background: var(--glass-hover); }

/* Graph / Curves matching reference */
.graph-shell { background: rgba(34, 30, 38, 0.78); border: 1px solid var(--glass-border); border-radius: 12px; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
.graph-header { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.graph-left { display: flex; align-items: center; gap: 8px; }
.curve-title { font-weight: 700; font-size: 12px; color: #fff; }
.mode-seg { display: flex; background: rgba(0,0,0,0.35); border-radius: 999px; padding: 2px; border: 1px solid var(--glass-border); }
.mode-btn { background: transparent; border: none; color: var(--muted); font-size: 10px; font-weight: 600; padding: 2px 9px; border-radius: 999px; cursor: pointer; }
.mode-btn.active { background: #ffffff; color: #16151a; }
.curve-readout { font-family: monospace; font-size: 10px; color: rgba(255,255,255,0.75); }
.svg-wrap { position: relative; border-radius: 8px; overflow: hidden; }
.curve-svg { width: 100%; height: 196px; display: block; background: rgba(18, 16, 22, 0.72); touch-action: none; }
.handle-dot { cursor: grab; }
.graph-bottom-bar { position: absolute; left: 8px; right: 8px; bottom: 8px; display: flex; justify-content: space-between; pointer-events: none; }
.zoom-pill { pointer-events: auto; display: flex; gap: 4px; background: rgba(20,18,24,0.82); border: 1px solid var(--glass-border); border-radius: 999px; padding: 2px 6px; }
.zoom-pill button { background: transparent; border: none; color: #fff; font-size: 11px; cursor: pointer; padding: 1px 4px; }

.apply-row { display: flex; gap: 6px; align-items: center; }
.apply-row .grow { flex: 1; }
.pill-cta { background: #ffffff; color: #16151a; border: none; border-radius: 999px; padding: 8px 14px; font-size: 11.5px; font-weight: 700; cursor: pointer; }

.curve-tiles-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 5px; }
.curve-tile { background: var(--glass); border: 1px solid var(--glass-border); border-radius: 8px; padding: 5px 2px; display: flex; flex-direction: column; align-items: center; gap: 3px; color: var(--text); font-size: 9px; cursor: pointer; }
.curve-tile:hover { background: var(--glass-hover); }
.mini-curve { width: 32px; height: 22px; }

/* Presets & Sounds */
.preset-saver { background: var(--glass); border: 1px solid var(--glass-border); border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.preset-saver input[type="text"] { background: rgba(0,0,0,0.35); border: 1px solid var(--glass-border); border-radius: 7px; color: #fff; padding: 6px 8px; font-size: 11px; }
.preset-flags { display: flex; gap: 12px; font-size: 11px; }
.preset-list, .sound-list { display: flex; flex-direction: column; gap: 6px; }
.preset-item, .sound-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 9px; background: var(--glass); border: 1px solid var(--glass-border); }
.p-name { font-weight: 600; font-size: 11px; }
.p-meta { font-size: 9.5px; color: var(--muted); }
.preset-actions { display: flex; gap: 4px; }

.sounds-subtabs { display: flex; gap: 4px; background: rgba(0,0,0,0.3); padding: 3px; border-radius: 999px; border: 1px solid var(--glass-border); }
.subtab-btn { flex: 1; background: transparent; border: none; color: var(--muted); font-size: 11px; font-weight: 600; padding: 6px; border-radius: 999px; cursor: pointer; }
.subtab-btn.active { background: #ffffff; color: #16151a; }
.subtab-pane { display: none; flex-direction: column; gap: 8px; }
.subtab-pane.active { display: flex; }
.upload-song-btn { display: block; text-align: center; padding: 8px; border-radius: 9px; background: var(--glass); border: 1px dashed rgba(255,255,255,0.25); color: #fff; font-size: 11px; font-weight: 600; cursor: pointer; }

.label-swatches { display: grid; grid-template-columns: repeat(8, 1fr); gap: 6px; }
.lbl-dot { height: 22px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.2); cursor: pointer; }
.status-toast { display: flex; justify-content: space-between; align-items: center; padding: 6px 12px; background: rgba(18, 16, 22, 0.88); border-top: 1px solid var(--glass-border); font-size: 10.5px; color: var(--muted); }
.status-toast.ok { color: #86efac; }
.status-toast.err { color: #fca5a5; }
.footer-tag { color: rgba(255,255,255,0.4); font-size: 10px; }
`;
}

export function buildCepAppJs(
  config: ExtensionConfig,
  presets: ExtensionPreset[],
  sfxItems: SoundItem[],
  songItems: SoundItem[]
): string {
  const initialPresetsJson = JSON.stringify(presets);
  const bundledSfx = sfxItems.map((s) => ({
    id: s.id,
    name: s.name,
    downloadName: s.downloadName,
    relPath: `assets/sounds/${s.downloadName}`,
  }));
  const bundledSongs = songItems.map((s) => ({
    id: s.id,
    name: s.name,
    downloadName: s.downloadName,
    relPath: `assets/sounds/${s.downloadName}`,
  }));

  return `(function () {
  var cs = new CSInterface();
  var toast = document.getElementById("statusToast").firstElementChild;
  var toastWrap = document.getElementById("statusToast");
  var BG_KEY = "aeinfinite_bg_data";
  var DIM_KEY = "aeinfinite_bg_dim";
  var PRESETS_KEY = "aeinfinite_saved_presets_v1";
  var currentCurve = ${JSON.stringify(config.curve)};
  var curveMode = "${config.curveMode}";
  var activeAudio = null;
  var playingId = null;

  function setStatus(msg, isErr) {
    toast.textContent = msg;
    toastWrap.className = "status-toast " + (isErr ? "err" : "ok");
  }

  function esc(str) {
    return String(str || "").replace(/\\\\/g, "\\\\\\\\").replace(/"/g, '\\\\"');
  }

  function runJsx(call, cb) {
    cs.evalScript(call, function (raw) {
      try {
        var r = JSON.parse(raw);
        setStatus(r.ok ? r.message : r.error, !r.ok);
        if (cb) cb(r);
      } catch (e) {
        setStatus(raw || "Done", false);
      }
    });
  }

  try {
    var savedBg = localStorage.getItem(BG_KEY);
    if (savedBg) document.getElementById("bgLayer").style.backgroundImage = "url(" + savedBg + ")";
    var savedDim = localStorage.getItem(DIM_KEY);
    if (savedDim) {
      document.getElementById("dimSlider").value = savedDim;
      document.getElementById("bgScrim").style.background = "rgba(20,18,24," + (Number(savedDim) / 100) + ")";
    }
  } catch (e) {}

  document.getElementById("settingsToggle").addEventListener("click", function () {
    document.getElementById("settingsDrawer").classList.toggle("hidden");
  });
  document.getElementById("colorPicker").addEventListener("input", function (e) {
    document.getElementById("solidDot").style.background = e.target.value;
  });
  document.getElementById("bgFileInput").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      document.getElementById("bgLayer").style.backgroundImage = "url(" + reader.result + ")";
      try { localStorage.setItem(BG_KEY, reader.result); } catch (err) {}
      setStatus("Updated background image", false);
    };
    reader.readAsDataURL(f);
  });
  document.getElementById("clearBgBtn").addEventListener("click", function () {
    document.getElementById("bgLayer").style.backgroundImage = "none";
    try { localStorage.removeItem(BG_KEY); } catch (err) {}
    setStatus("Cleared background image", false);
  });
  document.getElementById("dimSlider").addEventListener("input", function (e) {
    document.getElementById("bgScrim").style.background = "rgba(20,18,24," + (Number(e.target.value) / 100) + ")";
    try { localStorage.setItem(DIM_KEY, e.target.value); } catch (err) {}
  });

  // Main Tabs
  var tabBtns = document.querySelectorAll(".tab-btn");
  for (var t = 0; t < tabBtns.length; t++) {
    tabBtns[t].addEventListener("click", function () {
      var target = this.getAttribute("data-tab");
      for (var i = 0; i < tabBtns.length; i++) tabBtns[i].classList.remove("active");
      this.classList.add("active");
      var panes = document.querySelectorAll(".tab-pane");
      for (var p = 0; p < panes.length; p++) panes[p].classList.remove("active");
      document.getElementById("tab-" + target).classList.add("active");
    });
  }

  // Sounds Subtabs
  var subBtns = document.querySelectorAll(".subtab-btn");
  for (var sb = 0; sb < subBtns.length; sb++) {
    subBtns[sb].addEventListener("click", function () {
      var target = this.getAttribute("data-subtab");
      for (var i = 0; i < subBtns.length; i++) subBtns[i].classList.remove("active");
      this.classList.add("active");
      var panes = document.querySelectorAll(".subtab-pane");
      for (var p = 0; p < panes.length; p++) panes[p].classList.remove("active");
      document.getElementById("subtab-" + target).classList.add("active");
    });
  }

  // Graph Editor with smooth window pointer dragging
  var svg = document.getElementById("curveSvg");
  var h1Dot = document.getElementById("h1Dot");
  var h2Dot = document.getElementById("h2Dot");
  var h1Line = document.getElementById("h1Line");
  var h2Line = document.getElementById("h2Line");
  var midDot = document.getElementById("midDot");
  var curvePath = document.getElementById("curvePath");
  var curveReadout = document.getElementById("curveReadout");
  var curveTitle = document.getElementById("curveTitle");
  var dragWhich = null;
  var overshootPad = false;

  function getYMetrics() {
    var yBottom = overshootPad ? 158 : 194;
    var yTop = overshootPad ? 62 : 26;
    return { yBottom: yBottom, yTop: yTop, ySpan: yBottom - yTop };
  }

  function renderCurve() {
    var m = getYMetrics();
    var fracs = [
      { id: "100", f: 1 }, { id: "75", f: 0.75 }, { id: "50", f: 0.5 }, { id: "25", f: 0.25 }, { id: "0", f: 0 }
    ];
    for (var fi = 0; fi < fracs.length; fi++) {
      var gy = m.yBottom - fracs[fi].f * m.ySpan;
      var gEl = document.getElementById("gLine" + fracs[fi].id);
      var lEl = document.getElementById("lbl" + fracs[fi].id);
      if (gEl) { gEl.setAttribute("y1", gy); gEl.setAttribute("y2", gy); }
      if (lEl) { lEl.setAttribute("y", gy + 3); }
    }
    var end0 = document.getElementById("endDot0");
    var end1 = document.getElementById("endDot1");
    if (end0) end0.setAttribute("cy", m.yBottom);
    if (end1) end1.setAttribute("cy", m.yTop);

    var x1 = 24 + currentCurve[0] * 272;
    var y1 = m.yBottom - currentCurve[1] * m.ySpan;
    var x2 = 24 + currentCurve[2] * 272;
    var y2 = m.yBottom - currentCurve[3] * m.ySpan;
    h1Dot.setAttribute("cx", x1); h1Dot.setAttribute("cy", y1);
    h2Dot.setAttribute("cx", x2); h2Dot.setAttribute("cy", y2);
    h1Line.setAttribute("y1", m.yBottom); h1Line.setAttribute("x2", x1); h1Line.setAttribute("y2", y1);
    h2Line.setAttribute("y1", m.yTop); h2Line.setAttribute("x2", x2); h2Line.setAttribute("y2", y2);
    curvePath.setAttribute("d", "M 24 " + m.yBottom + " C " + x1.toFixed(1) + " " + y1.toFixed(1) + ", " + x2.toFixed(1) + " " + y2.toFixed(1) + ", 296 " + m.yTop);
    var mx = 0.125 * 24 + 0.375 * x1 + 0.375 * x2 + 0.125 * 296;
    var my = 0.125 * m.yBottom + 0.375 * y1 + 0.375 * y2 + 0.125 * m.yTop;
    midDot.setAttribute("cx", mx.toFixed(1)); midDot.setAttribute("cy", my.toFixed(1));
    curveReadout.textContent = currentCurve.map(function (n) { return n.toFixed(4); }).join(", ");
  }
  renderCurve();

  function updateFromPointer(clientX, clientY) {
    var rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var m = getYMetrics();
    var px = ((clientX - rect.left) / rect.width) * 320;
    var py = ((clientY - rect.top) / rect.height) * 220;
    var nx = Math.max(0, Math.min(1, (px - 24) / 272));
    var minY = overshootPad ? -0.45 : 0;
    var maxY = overshootPad ? 1.45 : 1;
    var ny = Math.max(minY, Math.min(maxY, (m.yBottom - py) / m.ySpan));
    if (dragWhich === 1) { currentCurve[0] = nx; currentCurve[1] = ny; }
    else { currentCurve[2] = nx; currentCurve[3] = ny; }
    curveTitle.textContent = "Custom";
    renderCurve();
  }

  h1Dot.addEventListener("pointerdown", function (e) { e.preventDefault(); dragWhich = 1; });
  h2Dot.addEventListener("pointerdown", function (e) { e.preventDefault(); dragWhich = 2; });
  window.addEventListener("pointermove", function (e) { if (dragWhich) updateFromPointer(e.clientX, e.clientY); });
  window.addEventListener("pointerup", function () { dragWhich = null; });
  window.addEventListener("pointercancel", function () { dragWhich = null; });
  document.getElementById("zoomOutBtn").addEventListener("click", function () { overshootPad = false; renderCurve(); });
  document.getElementById("zoomInBtn").addEventListener("click", function () { overshootPad = true; renderCurve(); });

  document.getElementById("modeValueBtn").addEventListener("click", function () {
    curveMode = "value";
    this.classList.add("active");
    document.getElementById("modeSpeedBtn").classList.remove("active");
  });
  document.getElementById("modeSpeedBtn").addEventListener("click", function () {
    curveMode = "speed";
    this.classList.add("active");
    document.getElementById("modeValueBtn").classList.remove("active");
  });

  document.getElementById("flipCurveBtn").addEventListener("click", function () {
    currentCurve = [1 - currentCurve[2], 1 - currentCurve[3], 1 - currentCurve[0], 1 - currentCurve[1]];
    renderCurve();
  });
  document.getElementById("resetCurveBtn").addEventListener("click", function () {
    currentCurve = [0.33, 0, 0.67, 1];
    curveTitle.textContent = "Easy Ease";
    renderCurve();
  });

  document.getElementById("applyCurveBtn").addEventListener("click", function () {
    var outInf = Math.max(5, Math.min(100, Math.round(currentCurve[0] * 100)));
    var inInf = Math.max(5, Math.min(100, Math.round((1 - currentCurve[2]) * 100)));
    runJsx("MD_applyBezierCurve(" + inInf + ", " + outInf + ")");
  });

  document.getElementById("readKeysBtn").addEventListener("click", function () {
    runJsx("MD_readKeyCurve()", function (r) {
      if (r && r.curve) { currentCurve = r.curve; curveTitle.textContent = "From Keys"; renderCurve(); }
    });
  });

  document.getElementById("quickSaveCurveBtn").addEventListener("click", function () {
    var p = getParams();
    var list = loadPresets();
    var nm = curveTitle.textContent + " Curve";
    list.unshift({ id: "usr_" + Date.now(), name: nm, curve: currentCurve.slice(0), fadeFrames: p.fade, staggerFrames: p.stagger, scalePop: false, wiggleFreq: p.wFreq, wiggleAmp: p.wAmp, applyWiggle: false, applyBounce: false });
    savePresets(list);
    renderPresets();
    setStatus("Saved preset: " + nm, false);
  });

  // Presets
  function loadPresets() {
    try { var raw = localStorage.getItem(PRESETS_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return ${initialPresetsJson};
  }
  function savePresets(list) { try { localStorage.setItem(PRESETS_KEY, JSON.stringify(list)); } catch (e) {} }
  function renderPresets() {
    var list = loadPresets(), root = document.getElementById("presetList");
    root.innerHTML = "";
    for (var i = 0; i < list.length; i++) {
      (function (item) {
        var row = document.createElement("div");
        row.className = "preset-item";
        row.innerHTML = '<div><div class="p-name"></div><div class="p-meta"></div></div><div class="preset-actions"><button class="mini-btn apply-p">Apply</button>' + (item.isBuiltIn ? '' : '<button class="mini-btn del-p">Del</button>') + '</div>';
        row.querySelector(".p-name").textContent = item.name;
        row.querySelector(".p-meta").textContent = "Fade " + item.fadeFrames + "f · Stagger " + item.staggerFrames + "f";
        row.querySelector(".apply-p").addEventListener("click", function () { runJsx('MD_applyExtensionPreset("' + esc(JSON.stringify(item)) + '")'); });
        var delBtn = row.querySelector(".del-p");
        if (delBtn) delBtn.addEventListener("click", function () { savePresets(loadPresets().filter(function (x) { return x.id !== item.id; })); renderPresets(); });
        root.appendChild(row);
      })(list[i]);
    }
  }
  renderPresets();

  document.getElementById("savePresetBtn").addEventListener("click", function () {
    var name = document.getElementById("presetNameInput").value.trim() || ("Preset " + Date.now().toString().slice(-4));
    var p = getParams(), list = loadPresets();
    list.unshift({ id: "usr_" + Date.now(), name: name, curve: currentCurve.slice(0), fadeFrames: p.fade, staggerFrames: p.stagger, scalePop: document.getElementById("presetScalePop").checked, wiggleFreq: p.wFreq, wiggleAmp: p.wAmp, applyWiggle: document.getElementById("presetWiggleChk").checked, applyBounce: false });
    savePresets(list);
    document.getElementById("presetNameInput").value = "";
    renderPresets();
    setStatus("Saved preset: " + name, false);
  });

  // Sounds (Sound Effects + Songs)
  var sfxData = ${JSON.stringify(bundledSfx)};
  var songsData = ${JSON.stringify(bundledSongs)};

  function playPreview(item, btn) {
    if (activeAudio) { activeAudio.pause(); activeAudio = null; }
    if (playingId === item.id) { playingId = null; btn.textContent = "Play"; return; }
    activeAudio = new Audio(item.relPath || item.dataUrl);
    playingId = item.id;
    btn.textContent = "Stop";
    activeAudio.onended = function () { playingId = null; btn.textContent = "Play"; };
    activeAudio.play();
  }

  function renderSoundList(items, containerId, emptyMsg) {
    var root = document.getElementById(containerId);
    root.innerHTML = "";
    if (!items.length) {
      root.innerHTML = '<div class="p-meta" style="text-align:center;padding:16px 8px;">' + emptyMsg + '</div>';
      return;
    }
    for (var i = 0; i < items.length; i++) {
      (function (item) {
        var row = document.createElement("div");
        row.className = "sound-row";
        row.innerHTML = '<div><div class="p-name"></div><div class="p-meta"></div></div><div class="preset-actions"><button class="mini-btn play-s">Play</button><a class="mini-btn dl-s" style="text-decoration:none">Download</a><button class="mini-btn imp-s">AE</button></div>';
        row.querySelector(".p-name").textContent = item.name;
        row.querySelector(".p-meta").textContent = item.downloadName;
        var playBtn = row.querySelector(".play-s");
        playBtn.addEventListener("click", function () { playPreview(item, playBtn); });
        var dl = row.querySelector(".dl-s");
        dl.href = item.relPath || item.dataUrl;
        dl.download = item.downloadName;
        row.querySelector(".imp-s").addEventListener("click", function () {
          if (item.relPath) runJsx('MD_importAudio("' + esc("client/" + item.relPath) + '")');
          else setStatus("Download uploaded song and import into AE", false);
        });
        root.appendChild(row);
      })(items[i]);
    }
  }
  renderSoundList(sfxData, "sfxList", "No sound effects.");
  renderSoundList(songsData, "songsList", "No songs added yet. Upload your own audio files above.");

  document.getElementById("songUploadInput").addEventListener("change", function (e) {
    var files = e.target.files || [];
    for (var i = 0; i < files.length; i++) {
      (function (file) {
        var r = new FileReader();
        r.onload = function () {
          songsData.push({ id: "song_" + Date.now(), name: file.name.replace(/\\.[^.]+$/, ""), downloadName: file.name, dataUrl: r.result });
          renderSoundList(songsData, "songsList", "");
        };
        r.readAsDataURL(file);
      })(files[i]);
    }
  });

  function getParams() {
    var wRaw = (document.getElementById("wiggleInput").value || "3,40").split(",");
    return {
      color: document.getElementById("colorPicker").value || "${config.solidHex}",
      text: document.getElementById("textInput").value || "${config.defaultText}",
      fontSize: Number(document.getElementById("fontSizeInput").value) || ${config.defaultFontSize},
      stagger: Number(document.getElementById("staggerInput").value) || ${config.staggerFrames},
      fade: Number(document.getElementById("fadeInput").value) || ${config.fadeFrames},
      wFreq: Number(wRaw[0]) || 3,
      wAmp: Number(wRaw[1]) || 40
    };
  }

  var actionMap = {
    addSolid: function (p) { return 'MD_addSolid("' + esc(p.text || "Solid") + '", "' + esc(p.color) + '")'; },
    addText: function (p) { return 'MD_addText("' + esc(p.text) + '", ' + p.fontSize + ', "#FFFFFF")'; },
    addAdjustment: function () { return 'MD_addAdjustment()'; },
    addNull: function () { return 'MD_addNull(true)'; },
    addRect: function (p) { return 'MD_addShape("rect", "' + esc(p.color) + '")'; },
    addEllipse: function (p) { return 'MD_addShape("ellipse", "' + esc(p.color) + '")'; },
    addCamera: function () { return 'MD_addCamera(true)'; },
    addLight: function () { return 'MD_addLight("point")'; },
    addMarker: function (p) { return 'MD_addMarker("' + esc(p.text || "Cue") + '")'; },
    precompose: function (p) { return 'MD_precompose("' + esc(p.text || "Precomp") + '", true)'; },
    precompEach: function () { return 'MD_precompEach()'; },
    decompose: function () { return 'MD_decompose()'; },
    duplicate: function () { return 'MD_duplicate(0)'; },
    duplicateOffset: function (p) { return 'MD_duplicate(' + p.stagger + ')'; },
    rename: function (p) { return 'MD_batchRename("' + esc(p.text || "Layer") + '")'; },
    stagger: function (p) { return 'MD_staggerLayers(' + p.stagger + ')'; },
    fitComp: function () { return 'MD_fitToComp("fit")'; },
    fitWidth: function () { return 'MD_fitToComp("width")'; },
    fitFill: function () { return 'MD_fitToComp("fill")'; },
    reverseOrder: function () { return 'MD_reverseLayerOrder()'; },
    split: function () { return 'MD_splitAtPlayhead()'; },
    trimIn: function () { return 'MD_trimIn()'; },
    trimOut: function () { return 'MD_trimOut()'; },
    snapPlayhead: function () { return 'MD_snapToPlayhead()'; },
    autoFade: function (p) { return 'MD_autoFade(' + p.fade + ')'; },
    alignCenter: function () { return 'MD_alignToComp("both")'; },
    distributeX: function () { return 'MD_distribute("x")'; },
    distributeY: function () { return 'MD_distribute("y")'; },
    resetTransform: function () { return 'MD_resetTransform()'; },
    parentChain: function () { return 'MD_parentChain("chain")'; },
    parentLast: function () { return 'MD_parentChain("toLast")'; },
    unparent: function () { return 'MD_unparent()'; },
    timeReverse: function () { return 'MD_timeReverseLayer()'; },
    copyStyle: function () { return 'MD_copyStyle()'; },
    pasteStyle: function () { return 'MD_pasteStyle()'; },
    toggle3D: function () { return 'MD_toggleSwitch("threeDLayer")'; },
    toggleBlur: function () { return 'MD_toggleSwitch("motionBlur")'; },
    toggleShy: function () { return 'MD_toggleSwitch("shy")'; },
    toggleLock: function () { return 'MD_toggleSwitch("locked")'; },
    linearKeys: function () { return 'MD_setLinearKeys()'; },
    holdKeys: function () { return 'MD_setHoldKeys()'; },
    reverseKeys: function () { return 'MD_reverseKeyframes()'; },
    wigglePos: function (p) { return 'MD_applyWiggle(' + p.wFreq + ', ' + p.wAmp + ', "Position")'; },
    wiggleRot: function (p) { return 'MD_applyWiggle(' + p.wFreq + ', ' + p.wAmp + ', "Rotation")'; },
    loopCycle: function () { return 'MD_applyLoopOut("cycle")'; },
    loopPingPong: function () { return 'MD_applyLoopOut("pingpong")'; },
    bounce: function () { return 'MD_applyBounce()'; },
    clearExpr: function () { return 'MD_clearExpressions()'; },
    camOrbitRig: function () { return 'MD_createCameraRig()'; },
    lightRig3pt: function () { return 'MD_createLightRig()'; },
    separateDims: function () { return 'MD_separateDimensions()'; },
    parallaxZ: function () { return 'MD_parallaxZ(300)'; },
    autoOrient: function () { return 'MD_toggleAutoOrient()'; },
    addSlider: function () { return 'MD_addControl("Slider")'; },
    textFadeUp: function () { return 'MD_textAnimator("fadeUp")'; },
    textTracking: function () { return 'MD_textAnimator("tracking")'; },
    textScalePop: function () { return 'MD_textAnimator("scalePop")'; },
    splitTextLines: function () { return 'MD_splitTextLines()'; },
    dynamicTextBox: function () { return 'MD_createTextBox()'; },
    typewriter: function () { return 'MD_applyTypewriter()'; },
    compMask: function () { return 'MD_addCompMask()'; },
    vignette: function () { return 'MD_addVignette()'; },
    alphaMatte: function () { return 'MD_setTrackMatte("alpha")'; },
    lumaMatte: function () { return 'MD_setTrackMatte("luma")'; },
    fxGlowBlur: function () { return 'MD_addFxCombo("glowBlur")'; },
    fxShadow: function () { return 'MD_addFxCombo("shadow")'; },
    fxMotionTile: function () { return 'MD_addFxCombo("motionTile")'; },
    fxTint: function () { return 'MD_addFxCombo("tint")'; },
    fxPosterize: function () { return 'MD_addFxCombo("posterize")'; },
    exprSpin: function () { return 'MD_applyProceduralExpr("spin")'; },
    exprPulse: function () { return 'MD_applyProceduralExpr("pulse")'; },
    exprFadeIO: function () { return 'MD_applyProceduralExpr("fadeIO")'; },
    organizeBins: function () { return 'MD_organizeBins()'; },
    purgeUnused: function () { return 'MD_purgeUnused()'; },
    deleteDisabled: function () { return 'MD_deleteDisabled()'; },
    unlockAll: function () { return 'MD_unlockAll()'; },
    centerAllAnchors: function () { return 'MD_centerAllAnchors()'; },
    textToShapes: function () { return 'MD_textToShapes()'; },
    resize1080p: function () { return 'MD_resizeComp(1920, 1080)'; },
    resizeVertical: function () { return 'MD_resizeComp(1080, 1920)'; },
    trimWorkArea: function () { return 'MD_trimCompToWorkArea()'; }
  };

  document.addEventListener("click", function (ev) {
    var ct = ev.target.closest(".curve-tile");
    if (ct) {
      currentCurve = ct.getAttribute("data-curve").split(",").map(Number);
      if (currentCurve[1] < 0 || currentCurve[1] > 1 || currentCurve[3] < 0 || currentCurve[3] > 1) {
        overshootPad = true;
      }
      curveTitle.textContent = ct.getAttribute("data-cname") || "Custom";
      renderCurve();
      return;
    }
    var actEl = ev.target.closest("[data-action]");
    if (actEl) {
      var act = actEl.getAttribute("data-action");
      if (actionMap[act]) runJsx(actionMap[act](getParams()));
      return;
    }
    var anc = ev.target.closest("[data-anchor]");
    if (anc) {
      var dots = document.querySelectorAll(".a-dot");
      for (var d = 0; d < dots.length; d++) dots[d].classList.remove("active");
      anc.classList.add("active");
      runJsx('MD_setAnchor("' + anc.getAttribute("data-anchor") + '")');
      return;
    }
    var lbl = ev.target.closest("[data-label]");
    if (lbl) runJsx('MD_setLabel(' + lbl.getAttribute("data-label") + ')');
  });
})();
`;
}

export function buildInstallReadme(config: ExtensionConfig): string {
  const safeId = config.bundleId.replace(/[^a-zA-Z0-9._-]/g, '') || 'com.aeinfinite.panel';
  const safeName = config.extensionName || 'AE Infinite';

  return `${safeName} — Adobe After Effects Installation Guide
=====================================================================

OPTION A: Full CEP HTML5 Extension (Edit, Curves, Extra, Presets, Utils, Sounds)
---------------------------------------------------------------------------------
1. Unzip this archive and copy "${safeId}" into:

   Windows:
   C:\\Program Files (x86)\\Common Files\\Adobe\\CEP\\extensions\\${safeId}

   macOS:
   /Library/Application Support/Adobe/CEP/extensions/${safeId}

2. Enable PlayerDebugMode once:
   macOS Terminal:
   defaults write com.adobe.CSXS.9 PlayerDebugMode 1
   defaults write com.adobe.CSXS.10 PlayerDebugMode 1
   defaults write com.adobe.CSXS.11 PlayerDebugMode 1
   defaults write com.adobe.CSXS.12 PlayerDebugMode 1

   Windows regedit:
   Add String Value PlayerDebugMode = 1 under HKEY_CURRENT_USER\\Software\\Adobe\\CSXS.9..12

3. Restart After Effects and open:
   Window > Extensions > ${safeName}


OPTION B: Zero-Config ScriptUI Panel (.jsx)
-------------------------------------------
Copy ScriptUI_Panel/AE_Infinite_ScriptUI.jsx into:
   Windows: C:\\Program Files\\Adobe\\Adobe After Effects <Year>\\Support Files\\Scripts\\ScriptUI Panels\\
   macOS:   /Applications/Adobe After Effects <Year>/Scripts/ScriptUI Panels/

Restart After Effects and open: Window > AE_Infinite_ScriptUI.jsx
`;
}
