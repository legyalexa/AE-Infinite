# AE Infinite

**AE Infinite** is an Adobe After Effects extension studio and interactive panel builder. Customize your extension settings, upload a custom panel background and audio tracks, test workflows in a live interactive composition simulator, and export a ready-to-install `.zip` containing both the full **CEP HTML5 Extension** (`com.aeinfinite.panel`) and a zero-config **ScriptUI Panel** (`AE_Infinite_ScriptUI.jsx`).

---

## Features (75+ Tools Across 6 Tabs)

### 1. Edit
- **New Layers:** Text, Adjustment Layer, Solid (with custom color swatch), Null + Parent, Rectangle Shape, Ellipse Shape, 35mm Two-Node Camera, Point Light, Link-to-Last, and Composition Markers.
- **Layers & Anchor:** 9-Point Anchor Grid (TL to BR without shifting visual position), Precomp, Precomp Each, Decomp, Duplicate, Duplicate + Offset, Batch Rename, Sequence/Stagger, Fit to Comp, and Invert Order.
- **Timing & Alignment:** Split at Playhead, Trim In/Out, Snap Start, Auto-Fade I/O, Time Reverse Layer, Center in Comp, Fit Width, Fill Frame, Distribute X/Y, Reset Transform, Parent Chain, and Unparent.
- **Copy Style & Switches:** Copy/Paste FX & Blend Mode stack, plus batch toggles for 3D, Motion Blur, Shy, and Lock.

### 2. Curves (Graph Editor)
- Interactive cubic Bezier curve editor with **Value** and **Speed** mode toggle, overshoot headroom zoom (`-` / `+`), flip, reset, midpoint indicator, and 4-decimal easing readout.
- **Read Keys** inspects selected After Effects keyframe ease influence back into the graph, and **Apply** writes the active curve directly to selected keyframes.
- **12 Curve Preset Tiles:** Smooth, Linear, Easy Ease, Silk, Expo Out, Expo In, Punch, Snap Out, Glide, Back Out, Anticipate, and Spring.
- **Keyframe & Expressions:** Linear, Hold, Reverse Keys, Wiggle Position/Rotation, Loop Cycle, Loop PingPong, Inertial Bounce, and Clear Expressions.

### 3. Extra
- **Rigging & 3D:** 3D Camera Orbit Rig, 3-Point Light Rig, Separate XYZ Dimensions, Parallax Z-Space spread, Orient Along Path, and Add Slider Control.
- **Kinetic Text:** Per-character Fade Up, Tracking, and Scale Pop animators, Split Text to Lines, `sourceRectAtTime()` Dynamic Text Box, and Typewriter Reveal expression.
- **Masks, Mattes & FX:** Comp-Sized Mask, Circular Vignette, Alpha Track Matte, Luma Track Matte, Glow + Blur, Drop Shadow, Motion Tile (Mirror Edges), Tint B&W, and Posterize Time 12fps.
- **Procedural Expressions:** Constant Spin, Breathing Pulse Scale, and Keyless Fade I/O.

### 4. Presets
- Save your current **AE Infinite** Bezier curve, fade duration, stagger frames, pop scale, and wiggle parameters into reusable extension presets persisted locally and bundled into exported ZIPs.

### 5. Utils
- **Project & Cleanup:** Organize Project Bins, Purge Unused Footage, Delete Hidden Layers, and Unlock All Layers.
- **Composition Utilities:** Center All Anchors, Convert Text to Shapes, Resize 1920x1080, Resize 1080x1920 (9:16), Trim Comp to Work Area, and 8-Color Layer Label Swatches.

### 6. Sounds
- Split into **Sound Effects** and **Songs** sub-tabs:
  - **Sound Effects:** Bundled `.mp3` SFX library with instant in-panel **Preview**, **Save/Download**, and **+AE** direct project import (`Mogged`, `Metal Pipe`, `Fahh`, `Switch`, `Vine Boom`, `Discord Mute`, `Ding`, `iPhone Camera`).
  - **Songs:** Upload your own `.mp3` / `.wav` audio tracks to preview, download, import into AE, or bundle inside your exported extension ZIP.

---

## Installing the Exported Extension in After Effects

Click **Download Extension ZIP** inside the studio and extract the archive.

### Option A: Full CEP Extension (`com.aeinfinite.panel`)
Includes all 6 tabs (Edit, Curves, Extra, Presets, Utils, Sounds), custom background support, interactive graph editor, and bundled audio assets.

1. Copy the extracted `com.aeinfinite.panel` folder to your CEP extensions directory:
   - **Windows:** `C:\Program Files (x86)\Common Files\Adobe\CEP\extensions\com.aeinfinite.panel`
   - **macOS:** `/Library/Application Support/Adobe/CEP/extensions/com.aeinfinite.panel`
2. Enable `PlayerDebugMode` once for unsigned local CEP panels:
   - **macOS (Terminal):**
     ```bash
     defaults write com.adobe.CSXS.9 PlayerDebugMode 1
     defaults write com.adobe.CSXS.10 PlayerDebugMode 1
     defaults write com.adobe.CSXS.11 PlayerDebugMode 1
     defaults write com.adobe.CSXS.12 PlayerDebugMode 1
     ```
   - **Windows (`regedit`):** Create a String Value `PlayerDebugMode = 1` under `HKEY_CURRENT_USER\Software\Adobe\CSXS.9` through `CSXS.12`.
3. Restart After Effects and open **Window > Extensions > AE Infinite**.

### Option B: Zero-Config ScriptUI Panel (`AE_Infinite_ScriptUI.jsx`)
No `PlayerDebugMode` setup required.

1. Copy `ScriptUI_Panel/AE_Infinite_ScriptUI.jsx` into After Effects' ScriptUI Panels folder:
   - **Windows:** `C:\Program Files\Adobe\Adobe After Effects <Year>\Support Files\Scripts\ScriptUI Panels\`
   - **macOS:** `/Applications/Adobe After Effects <Year>/Scripts/ScriptUI Panels/`
2. Restart After Effects and open **Window > AE_Infinite_ScriptUI.jsx**.

---

## Local Development

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:3000)
npm run dev

# Type-check with TypeScript
npm run lint

# Build for production
npm run build
```

---

## Project Structure

```text
├── public/assets/aistudio/     # Bundled audio assets & visual references
├── src/
│   ├── components/             # Studio UI, extension preview, simulator & inspector
│   ├── extension/              # CEP HTML/CSS/JS, ES3 ExtendScript host, ScriptUI & ZIP builder
│   ├── simulator/              # Interactive After Effects layer/comp simulator engine
│   ├── App.tsx                 # Main studio workspace
│   └── main.tsx                # Application entry point
├── index.html
├── package.json
└── vite.config.ts
```

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Packaging:** JSZip (client-side ZIP bundling of CEP manifest, ES3 `.jsx`, assets, and ScriptUI fallback)
- **Adobe Runtime:** CEP (`CSInterface`) + ES3-compliant After Effects ExtendScript
