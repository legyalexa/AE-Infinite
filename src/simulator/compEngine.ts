import { ExtensionPreset } from '../extension/extensionCatalog';

export type LayerKind =
  | 'solid'
  | 'text'
  | 'adjustment'
  | 'null'
  | 'shape-rect'
  | 'shape-ellipse'
  | 'camera'
  | 'light'
  | 'precomp'
  | 'audio';

export interface SimLayer {
  id: string;
  name: string;
  kind: LayerKind;
  color: string;
  labelColor: string;
  text?: string;
  fontSize?: number;
  inFrame: number;
  outFrame: number;
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
  opacity: number;
  anchor: string;
  is3D: boolean;
  motionBlur: boolean;
  shy: boolean;
  locked?: boolean;
  enabled?: boolean;
  parentId: string | null;
  expressions: string[];
  keyframeFrames: number[];
  eased: boolean;
  nestedLayers?: SimLayer[];
}

export interface CompState {
  compName: string;
  width: number;
  height: number;
  fps: number;
  durationFrames: number;
  playheadFrame: number;
  layers: SimLayer[];
  selectedIds: string[];
  markers: { frame: number; label: string }[];
  projectBinsOrganized: boolean;
  unusedPurgedCount: number;
  copiedStyle: { opacity: number; labelColor: string } | null;
}

let idCounter = 100;
function nextId(prefix = 'lyr'): string {
  idCounter += 1;
  return `${prefix}_${idCounter}`;
}

export function createInitialCompState(): CompState {
  return {
    compName: 'Main_Render_1080p',
    width: 1920,
    height: 1080,
    fps: 30,
    durationFrames: 150,
    playheadFrame: 30,
    selectedIds: ['lyr_2'],
    markers: [{ frame: 30, label: 'Beat_01' }],
    projectBinsOrganized: false,
    unusedPurgedCount: 0,
    copiedStyle: null,
    layers: [
      {
        id: 'lyr_1',
        name: 'Headline_Text',
        kind: 'text',
        color: '#FFFFFF',
        labelColor: '#EF4444',
        text: 'AE INFINITE',
        fontSize: 88,
        inFrame: 10,
        outFrame: 140,
        x: 960,
        y: 480,
        width: 740,
        height: 110,
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: false,
        motionBlur: true,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [10, 28],
        eased: false,
      },
      {
        id: 'lyr_2',
        name: 'Hero_Card_Shape',
        kind: 'shape-rect',
        color: '#3B82F6',
        labelColor: '#38BDF8',
        inFrame: 0,
        outFrame: 150,
        x: 960,
        y: 540,
        width: 520,
        height: 300,
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: false,
        motionBlur: false,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [0, 24],
        eased: false,
      },
      {
        id: 'lyr_3',
        name: 'BG_Dark_Solid',
        kind: 'solid',
        color: '#162033',
        labelColor: '#818CF8',
        inFrame: 0,
        outFrame: 150,
        x: 960,
        y: 540,
        width: 1920,
        height: 1080,
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: false,
        motionBlur: false,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [],
        eased: false,
      },
    ],
  };
}

export interface ActionParams {
  color: string;
  text: string;
  fontSize: number;
  staggerFrames: number;
  fadeFrames: number;
  wiggleFreq: number;
  wiggleAmp: number;
  curve: [number, number, number, number];
}

export function executeSimulatedAction(
  state: CompState,
  action: string,
  params: ActionParams,
  extra?: { anchorPos?: string; labelColor?: string; preset?: ExtensionPreset; soundName?: string }
): { next: CompState; message: string; ok: boolean } {
  const selSet = new Set(state.selectedIds);
  const selectedLayers = state.layers.filter((l) => selSet.has(l.id));
  const cloneLayers = (ls: SimLayer[]) =>
    ls.map((l) => ({
      ...l,
      expressions: [...l.expressions],
      keyframeFrames: [...l.keyframeFrames],
    }));

  if (action === 'setAnchor' && extra?.anchorPos) {
    if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
    const layers = cloneLayers(state.layers).map((l) =>
      selSet.has(l.id) ? { ...l, anchor: extra.anchorPos! } : l
    );
    return {
      next: { ...state, layers },
      message: `Updated anchor (${extra.anchorPos.toUpperCase()}) on ${selectedLayers.length} layer(s)`,
      ok: true,
    };
  }

  if (action === 'setLabel' && extra?.labelColor) {
    if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
    const layers = cloneLayers(state.layers).map((l) =>
      selSet.has(l.id) ? { ...l, labelColor: extra.labelColor! } : l
    );
    return { next: { ...state, layers }, message: `Updated label color on ${selectedLayers.length} layer(s)`, ok: true };
  }

  if (action === 'importAudio' && extra?.soundName) {
    const id = nextId('aud');
    const lyr: SimLayer = {
      id,
      name: extra.soundName,
      kind: 'audio',
      color: '#10B981',
      labelColor: '#10B981',
      inFrame: state.playheadFrame,
      outFrame: Math.min(state.durationFrames, state.playheadFrame + 45),
      x: state.width / 2,
      y: state.height / 2,
      width: 0,
      height: 0,
      scale: 100,
      opacity: 100,
      anchor: 'mc',
      is3D: false,
      motionBlur: false,
      shy: false,
      locked: false,
      enabled: true,
      parentId: null,
      expressions: [],
      keyframeFrames: [],
      eased: false,
    };
    return {
      next: { ...state, layers: [lyr, ...cloneLayers(state.layers)], selectedIds: [id] },
      message: `Imported "${extra.soundName}" at frame ${state.playheadFrame}`,
      ok: true,
    };
  }

  if (action === 'applyPreset' && extra?.preset) {
    if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
    const p = extra.preset;
    let idx = 0;
    const layers = cloneLayers(state.layers).map((l) => {
      if (!selSet.has(l.id)) return l;
      const dur = l.outFrame - l.inFrame;
      const newIn = p.staggerFrames > 0 ? Math.min(state.durationFrames - 10, l.inFrame + idx * p.staggerFrames) : l.inFrame;
      const newOut = Math.min(state.durationFrames, newIn + dur);
      idx++;
      const keys = new Set(l.keyframeFrames);
      if (p.fadeFrames > 0) {
        keys.add(newIn);
        keys.add(Math.min(newOut, newIn + p.fadeFrames));
        keys.add(Math.max(newIn, newOut - p.fadeFrames));
        keys.add(newOut);
      }
      if (p.scalePop) {
        keys.add(newIn);
        keys.add(Math.min(newOut, newIn + 10));
      }
      const exprs = [...l.expressions];
      if (p.applyWiggle && p.wiggleFreq > 0) exprs.push(`Pos: wiggle(${p.wiggleFreq}, ${p.wiggleAmp})`);
      if (p.applyBounce) exprs.push('Inertial Bounce');
      return {
        ...l,
        inFrame: newIn,
        outFrame: newOut,
        keyframeFrames: Array.from(keys).sort((a, b) => a - b),
        eased: true,
        expressions: Array.from(new Set(exprs)),
      };
    });
    return { next: { ...state, layers }, message: `Applied preset: ${p.name}`, ok: true };
  }

  switch (action) {
    case 'addSolid': {
      const id = nextId('solid');
      const lyr: SimLayer = {
        id,
        name: params.text.trim() ? `${params.text.trim()}_Solid` : 'Solid Layer',
        kind: 'solid',
        color: params.color,
        labelColor: '#6366F1',
        inFrame: 0,
        outFrame: state.durationFrames,
        x: state.width / 2,
        y: state.height / 2,
        width: state.width,
        height: state.height,
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: false,
        motionBlur: false,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [],
        eased: false,
      };
      return { next: { ...state, layers: [lyr, ...cloneLayers(state.layers)], selectedIds: [id] }, message: `Created Solid: ${lyr.name}`, ok: true };
    }

    case 'addText': {
      const id = nextId('text');
      const txt = params.text.trim() || 'Motion Title';
      const lyr: SimLayer = {
        id,
        name: txt.slice(0, 22),
        kind: 'text',
        color: '#FFFFFF',
        labelColor: '#EF4444',
        text: txt,
        fontSize: params.fontSize || 96,
        inFrame: 0,
        outFrame: state.durationFrames,
        x: state.width / 2,
        y: state.height / 2,
        width: Math.min(1600, Math.max(240, txt.length * (params.fontSize * 0.56))),
        height: Math.round((params.fontSize || 96) * 1.25),
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: false,
        motionBlur: false,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [],
        eased: false,
      };
      return { next: { ...state, layers: [lyr, ...cloneLayers(state.layers)], selectedIds: [id] }, message: `Created Text: "${txt}"`, ok: true };
    }

    case 'addAdjustment': {
      const id = nextId('adj');
      const lyr: SimLayer = {
        id,
        name: 'Adjustment Layer',
        kind: 'adjustment',
        color: '#E2E8F0',
        labelColor: '#EC4899',
        inFrame: 0,
        outFrame: state.durationFrames,
        x: state.width / 2,
        y: state.height / 2,
        width: state.width,
        height: state.height,
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: false,
        motionBlur: false,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [],
        eased: false,
      };
      return { next: { ...state, layers: [lyr, ...cloneLayers(state.layers)], selectedIds: [id] }, message: 'Created Adjustment Layer', ok: true };
    }

    case 'addNull': {
      const id = nextId('null');
      const lyr: SimLayer = {
        id,
        name: 'Null_Control',
        kind: 'null',
        color: '#F43F5E',
        labelColor: '#FB7185',
        inFrame: 0,
        outFrame: state.durationFrames,
        x: state.width / 2,
        y: state.height / 2,
        width: 140,
        height: 140,
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: false,
        motionBlur: false,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [],
        eased: false,
      };
      const updated = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) && !l.parentId ? { ...l, parentId: id } : l
      );
      return {
        next: { ...state, layers: [lyr, ...updated], selectedIds: [id] },
        message: selectedLayers.length > 0 ? `Created Null & parented ${selectedLayers.length} layer(s)` : 'Created Null Object',
        ok: true,
      };
    }

    case 'addRect':
    case 'addEllipse': {
      const isEllipse = action === 'addEllipse';
      const id = nextId('shape');
      const lyr: SimLayer = {
        id,
        name: isEllipse ? 'Ellipse Shape' : 'Rectangle Shape',
        kind: isEllipse ? 'shape-ellipse' : 'shape-rect',
        color: params.color,
        labelColor: '#38BDF8',
        inFrame: 0,
        outFrame: state.durationFrames,
        x: state.width / 2,
        y: state.height / 2,
        width: 420,
        height: 420,
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: false,
        motionBlur: false,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [],
        eased: false,
      };
      return { next: { ...state, layers: [lyr, ...cloneLayers(state.layers)], selectedIds: [id] }, message: `Created ${lyr.name}`, ok: true };
    }

    case 'addCamera': {
      const id = nextId('cam');
      const lyr: SimLayer = {
        id,
        name: 'Camera 35mm',
        kind: 'camera',
        color: '#F59E0B',
        labelColor: '#F59E0B',
        inFrame: 0,
        outFrame: state.durationFrames,
        x: state.width / 2,
        y: state.height / 2,
        width: 160,
        height: 110,
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: true,
        motionBlur: false,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [],
        eased: false,
      };
      return { next: { ...state, layers: [lyr, ...cloneLayers(state.layers)], selectedIds: [id] }, message: 'Created 35mm Camera', ok: true };
    }

    case 'addLight': {
      const id = nextId('light');
      const lyr: SimLayer = {
        id,
        name: 'Key Light',
        kind: 'light',
        color: '#FACC15',
        labelColor: '#FACC15',
        inFrame: 0,
        outFrame: state.durationFrames,
        x: state.width / 2,
        y: 260,
        width: 120,
        height: 120,
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: true,
        motionBlur: false,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [],
        eased: false,
      };
      return { next: { ...state, layers: [lyr, ...cloneLayers(state.layers)], selectedIds: [id] }, message: 'Created Point Light', ok: true };
    }

    case 'precompose': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer to precomp.', ok: false };
      const minIn = Math.min(...selectedLayers.map((l) => l.inFrame));
      const maxOut = Math.max(...selectedLayers.map((l) => l.outFrame));
      const firstIdx = state.layers.findIndex((l) => selSet.has(l.id));
      const remaining = cloneLayers(state.layers.filter((l) => !selSet.has(l.id)));
      const id = nextId('precomp');
      const preName = params.text.trim() ? `${params.text.trim()}_Precomp` : `Precomp_${Math.floor(idCounter / 10)}`;
      const preLayer: SimLayer = {
        id,
        name: preName,
        kind: 'precomp',
        color: '#A855F7',
        labelColor: '#C084FC',
        inFrame: minIn,
        outFrame: maxOut,
        x: state.width / 2,
        y: state.height / 2,
        width: state.width,
        height: state.height,
        scale: 100,
        opacity: 100,
        anchor: 'mc',
        is3D: false,
        motionBlur: false,
        shy: false,
        locked: false,
        enabled: true,
        parentId: null,
        expressions: [],
        keyframeFrames: [],
        eased: false,
        nestedLayers: cloneLayers(selectedLayers),
      };
      remaining.splice(firstIdx, 0, preLayer);
      return { next: { ...state, layers: remaining, selectedIds: [id] }, message: `Precomposed ${selectedLayers.length} layer(s) into ${preName}`, ok: true };
    }

    case 'precompEach': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select layers to precomp individually.', ok: false };
      const newIds: string[] = [];
      const layers = state.layers.map((l) => {
        if (!selSet.has(l.id)) return { ...l };
        const pid = nextId('pre');
        newIds.push(pid);
        return { ...l, id: pid, name: `${l.name}_Precomp`, kind: 'precomp' as LayerKind, labelColor: '#C084FC', nestedLayers: [{ ...l }] };
      });
      return { next: { ...state, layers, selectedIds: newIds }, message: `Precomposed ${newIds.length} individual layer(s)`, ok: true };
    }

    case 'decompose': {
      const precomps = selectedLayers.filter((l) => l.kind === 'precomp' && l.nestedLayers && l.nestedLayers.length > 0);
      if (precomps.length === 0) return { next: state, message: 'Select a Precomp layer to decompose.', ok: false };
      const nextLayers: SimLayer[] = [];
      const extractedIds: string[] = [];
      let total = 0;
      for (const l of state.layers) {
        if (selSet.has(l.id) && l.kind === 'precomp' && l.nestedLayers) {
          for (const nested of l.nestedLayers) {
            const copy = { ...nested, id: nextId('decomp') };
            nextLayers.push(copy);
            extractedIds.push(copy.id);
            total++;
          }
        } else {
          nextLayers.push({ ...l });
        }
      }
      return { next: { ...state, layers: nextLayers, selectedIds: extractedIds }, message: `Decomposed ${total} nested layer(s)`, ok: true };
    }

    case 'duplicate':
    case 'duplicateOffset': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer to duplicate.', ok: false };
      const offset = action === 'duplicateOffset' ? (params.staggerFrames || 5) : 0;
      const nextLayers: SimLayer[] = [];
      const newIds: string[] = [];
      for (const l of state.layers) {
        if (selSet.has(l.id)) {
          const dupId = nextId('dup');
          nextLayers.push({
            ...l,
            id: dupId,
            name: `${l.name} Copy`,
            inFrame: Math.min(state.durationFrames - 5, l.inFrame + offset),
            outFrame: Math.min(state.durationFrames, l.outFrame + offset),
            expressions: [...l.expressions],
            keyframeFrames: l.keyframeFrames.map((f) => Math.min(state.durationFrames, f + offset)),
          });
          newIds.push(dupId);
        }
        nextLayers.push({ ...l });
      }
      return { next: { ...state, layers: nextLayers, selectedIds: newIds }, message: `Duplicated ${newIds.length} layer(s)`, ok: true };
    }

    case 'rename': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const base = params.text.trim() || 'Layer';
      let count = 1;
      const layers = cloneLayers(state.layers).map((l) => {
        if (!selSet.has(l.id)) return l;
        return { ...l, name: `${base}_${String(count++).padStart(2, '0')}` };
      });
      return { next: { ...state, layers }, message: `Renamed ${selectedLayers.length} layer(s)`, ok: true };
    }

    case 'split': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const t = state.playheadFrame;
      let count = 0;
      const nextLayers: SimLayer[] = [];
      const newIds: string[] = [];
      for (const l of state.layers) {
        if (selSet.has(l.id) && l.inFrame < t && l.outFrame > t) {
          const topId = nextId('split');
          nextLayers.push({ ...l, id: topId, name: `${l.name}_B`, inFrame: t, outFrame: l.outFrame, keyframeFrames: l.keyframeFrames.filter((k) => k >= t) });
          nextLayers.push({ ...l, outFrame: t, keyframeFrames: l.keyframeFrames.filter((k) => k <= t) });
          newIds.push(topId);
          count++;
        } else {
          nextLayers.push({ ...l });
        }
      }
      if (count === 0) return { next: state, message: 'Move playhead inside selected layer.', ok: false };
      return { next: { ...state, layers: nextLayers, selectedIds: newIds }, message: `Split ${count} layer(s) at f${t}`, ok: true };
    }

    case 'parentChain':
    case 'parentLast': {
      if (selectedLayers.length < 2) return { next: state, message: 'Select at least 2 layers.', ok: false };
      const layers = cloneLayers(state.layers);
      if (action === 'parentLast') {
        const master = selectedLayers[selectedLayers.length - 1];
        for (const l of layers) if (selSet.has(l.id) && l.id !== master.id) l.parentId = master.id;
        return { next: { ...state, layers }, message: `Linked ${selectedLayers.length - 1} layer(s) to ${master.name}`, ok: true };
      } else {
        for (let i = 0; i < selectedLayers.length - 1; i++) {
          const child = layers.find((l) => l.id === selectedLayers[i].id);
          if (child) child.parentId = selectedLayers[i + 1].id;
        }
        return { next: { ...state, layers }, message: `Linked ${selectedLayers.length} layers in chain`, ok: true };
      }
    }

    case 'unparent': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const layers = cloneLayers(state.layers).map((l) => (selSet.has(l.id) ? { ...l, parentId: null } : l));
      return { next: { ...state, layers }, message: `Unparented ${selectedLayers.length} layer(s)`, ok: true };
    }

    case 'copyStyle': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select a source layer.', ok: false };
      const src = selectedLayers[0];
      return { next: { ...state, copiedStyle: { opacity: src.opacity, labelColor: src.labelColor } }, message: `Copied style from ${src.name}`, ok: true };
    }

    case 'pasteStyle': {
      if (!state.copiedStyle) return { next: state, message: 'Copy style first.', ok: false };
      if (selectedLayers.length === 0) return { next: state, message: 'Select target layer(s).', ok: false };
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, opacity: state.copiedStyle!.opacity, labelColor: state.copiedStyle!.labelColor } : l
      );
      return { next: { ...state, layers }, message: `Pasted style onto ${selectedLayers.length} layer(s)`, ok: true };
    }

    case 'alignCenter': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const layers = cloneLayers(state.layers).map((l) => (selSet.has(l.id) ? { ...l, x: state.width / 2, y: state.height / 2 } : l));
      return { next: { ...state, layers }, message: `Centered ${selectedLayers.length} layer(s)`, ok: true };
    }

    case 'fitWidth':
    case 'fitComp':
    case 'fitFill': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const layers = cloneLayers(state.layers).map((l) => {
        if (!selSet.has(l.id)) return l;
        const rx = (state.width / Math.max(1, l.width)) * 100;
        const ry = (state.height / Math.max(1, l.height)) * 100;
        const s = Math.round(action === 'fitWidth' ? rx : action === 'fitFill' ? Math.max(rx, ry) : Math.min(rx, ry));
        return { ...l, scale: s, x: state.width / 2, y: state.height / 2 };
      });
      return { next: { ...state, layers }, message: `Fitted ${selectedLayers.length} layer(s) to comp`, ok: true };
    }

    case 'distributeX':
    case 'distributeY': {
      if (selectedLayers.length < 3) return { next: state, message: 'Select 3+ layers.', ok: false };
      const prop = action === 'distributeX' ? 'x' : 'y';
      const sorted = [...selectedLayers].sort((a, b) => a[prop] - b[prop]);
      const min = sorted[0][prop];
      const max = sorted[sorted.length - 1][prop];
      const span = max - min < 20 ? (prop === 'x' ? 960 : 540) : max - min;
      const start = max - min < 20 ? (prop === 'x' ? 480 : 270) : min;
      const step = span / (sorted.length - 1);
      const posMap = new Map<string, number>();
      sorted.forEach((l, i) => posMap.set(l.id, Math.round(start + step * i)));
      const layers = cloneLayers(state.layers).map((l) => (posMap.has(l.id) ? { ...l, [prop]: posMap.get(l.id)! } : l));
      return { next: { ...state, layers }, message: `Distributed ${sorted.length} layers`, ok: true };
    }

    case 'resetTransform': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, x: state.width / 2, y: state.height / 2, scale: 100, opacity: 100, anchor: 'mc' } : l
      );
      return { next: { ...state, layers }, message: 'Reset transform', ok: true };
    }

    case 'trimIn': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) && state.playheadFrame < l.outFrame ? { ...l, inFrame: state.playheadFrame } : l
      );
      return { next: { ...state, layers }, message: `Trimmed In Point to f${state.playheadFrame}`, ok: true };
    }

    case 'trimOut': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) && state.playheadFrame > l.inFrame ? { ...l, outFrame: state.playheadFrame } : l
      );
      return { next: { ...state, layers }, message: `Trimmed Out Point to f${state.playheadFrame}`, ok: true };
    }

    case 'stagger': {
      if (selectedLayers.length < 2) return { next: state, message: 'Select 2+ layers.', ok: false };
      const step = params.staggerFrames || 5;
      const baseIn = selectedLayers[0].inFrame;
      let idx = 0;
      const layers = cloneLayers(state.layers).map((l) => {
        if (!selSet.has(l.id)) return l;
        const dur = l.outFrame - l.inFrame;
        const newIn = Math.min(state.durationFrames - 10, baseIn + idx * step);
        idx++;
        return { ...l, inFrame: newIn, outFrame: Math.min(state.durationFrames, newIn + dur) };
      });
      return { next: { ...state, layers }, message: `Sequenced ${selectedLayers.length} layers by ${step}f`, ok: true };
    }

    case 'snapPlayhead': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const layers = cloneLayers(state.layers).map((l) => {
        if (!selSet.has(l.id)) return l;
        const dur = l.outFrame - l.inFrame;
        return { ...l, inFrame: state.playheadFrame, outFrame: Math.min(state.durationFrames, state.playheadFrame + dur) };
      });
      return { next: { ...state, layers }, message: `Snapped to f${state.playheadFrame}`, ok: true };
    }

    case 'reverseOrder': {
      if (selectedLayers.length < 2) return { next: state, message: 'Select 2+ layers.', ok: false };
      const rev = [...selectedLayers].reverse();
      let ptr = 0;
      const layers = state.layers.map((l) => (selSet.has(l.id) ? { ...rev[ptr++] } : { ...l }));
      return { next: { ...state, layers }, message: 'Inverted layer order', ok: true };
    }

    case 'timeReverse': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, keyframeFrames: [...l.keyframeFrames].reverse() } : l
      );
      return { next: { ...state, layers }, message: 'Time-reversed selected layer(s)', ok: true };
    }

    case 'autoFade': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select at least 1 layer.', ok: false };
      const f = params.fadeFrames || 12;
      const layers = cloneLayers(state.layers).map((l) => {
        if (!selSet.has(l.id)) return l;
        const keys = Array.from(new Set([...l.keyframeFrames, l.inFrame, Math.min(l.outFrame, l.inFrame + f), Math.max(l.inFrame, l.outFrame - f), l.outFrame])).sort((a, b) => a - b);
        return { ...l, keyframeFrames: keys };
      });
      return { next: { ...state, layers }, message: `Added ${f}f Auto-Fade I/O`, ok: true };
    }

    case 'applyCurve':
    case 'easyEase': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select a layer first.', ok: false };
      const layers = cloneLayers(state.layers).map((l) => {
        if (!selSet.has(l.id)) return l;
        const keys = l.keyframeFrames.length > 0 ? l.keyframeFrames : [l.inFrame, Math.min(l.outFrame, l.inFrame + 20)];
        return { ...l, keyframeFrames: keys, eased: true };
      });
      return { next: { ...state, layers }, message: `Applied curve (${params.curve.map((n) => n.toFixed(2)).join(', ')})`, ok: true };
    }

    case 'readKeys': {
      return { next: state, message: 'Read curve from selected keyframes', ok: true };
    }

    case 'linearKeys':
    case 'holdKeys': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select a layer first.', ok: false };
      const layers = cloneLayers(state.layers).map((l) => (selSet.has(l.id) ? { ...l, eased: false } : l));
      return { next: { ...state, layers }, message: action === 'holdKeys' ? 'Set keyframes to Hold' : 'Reset keyframes to Linear', ok: true };
    }

    case 'reverseKeys':
      return { next: state, message: 'Reversed selected keyframes timing', ok: true };

    case 'wigglePos':
    case 'wiggleRot': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select a layer.', ok: false };
      const expr = `${action === 'wiggleRot' ? 'Rot' : 'Pos'}: wiggle(${params.wiggleFreq}, ${params.wiggleAmp})`;
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, expressions: [...l.expressions.filter((e) => !e.includes('wiggle')), expr] } : l
      );
      return { next: { ...state, layers }, message: `Applied ${expr}`, ok: true };
    }

    case 'loopCycle':
    case 'loopPingPong': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select a layer.', ok: false };
      const mode = action === 'loopPingPong' ? 'pingpong' : 'cycle';
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, expressions: [...l.expressions.filter((e) => !e.includes('loopOut')), `loopOut("${mode}")`] } : l
      );
      return { next: { ...state, layers }, message: `Applied loopOut("${mode}")`, ok: true };
    }

    case 'bounce': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select a layer.', ok: false };
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, expressions: [...l.expressions.filter((e) => !e.includes('Bounce')), 'Inertial Bounce'] } : l
      );
      return { next: { ...state, layers }, message: 'Applied Inertial Bounce', ok: true };
    }

    case 'clearExpr': {
      if (selectedLayers.length === 0) return { next: state, message: 'Select a layer.', ok: false };
      const layers = cloneLayers(state.layers).map((l) => (selSet.has(l.id) ? { ...l, expressions: [] } : l));
      return { next: { ...state, layers }, message: 'Cleared expressions', ok: true };
    }

    // Extra Tab Tools
    case 'camOrbitRig': {
      const nId = nextId('rig');
      const cId = nextId('cam');
      const ctrl: SimLayer = {
        id: nId, name: 'Cam_Orbit_Ctrl', kind: 'null', color: '#F43F5E', labelColor: '#F59E0B',
        inFrame: 0, outFrame: state.durationFrames, x: state.width / 2, y: state.height / 2, width: 140, height: 140,
        scale: 100, opacity: 100, anchor: 'mc', is3D: true, motionBlur: false, shy: false, parentId: null, expressions: [], keyframeFrames: [], eased: false,
      };
      const cam: SimLayer = {
        id: cId, name: 'Main_3D_Cam', kind: 'camera', color: '#F59E0B', labelColor: '#F59E0B',
        inFrame: 0, outFrame: state.durationFrames, x: state.width / 2, y: state.height / 2, width: 160, height: 110,
        scale: 100, opacity: 100, anchor: 'mc', is3D: true, motionBlur: false, shy: false, parentId: nId, expressions: [], keyframeFrames: [], eased: false,
      };
      return { next: { ...state, layers: [cam, ctrl, ...cloneLayers(state.layers)], selectedIds: [nId] }, message: 'Created 3D Camera Orbit Rig', ok: true };
    }

    case 'lightRig3pt': {
      const k: SimLayer = {
        id: nextId('lt'), name: 'Key_Light', kind: 'light', color: '#FACC15', labelColor: '#FACC15',
        inFrame: 0, outFrame: state.durationFrames, x: state.width * 0.3, y: state.height * 0.3, width: 110, height: 110,
        scale: 100, opacity: 100, anchor: 'mc', is3D: true, motionBlur: false, shy: false, parentId: null, expressions: [], keyframeFrames: [], eased: false,
      };
      const f: SimLayer = { ...k, id: nextId('lt'), name: 'Fill_Light', x: state.width * 0.75, y: state.height * 0.6 };
      const r: SimLayer = { ...k, id: nextId('lt'), name: 'Rim_Light', x: state.width * 0.5, y: state.height * 0.15 };
      return { next: { ...state, layers: [k, f, r, ...cloneLayers(state.layers)] }, message: 'Created 3-Point Light Rig', ok: true };
    }

    case 'separateDims':
      return { next: state, message: 'Separated Position X / Y / Z dimensions', ok: true };

    case 'parallaxZ': {
      const layers = cloneLayers(state.layers).map((l) => (selSet.has(l.id) ? { ...l, is3D: true } : l));
      return { next: { ...state, layers }, message: 'Distributed selected layers in 3D Z-space', ok: true };
    }

    case 'autoOrient':
      return { next: state, message: 'Toggled Orient Along Path', ok: true };

    case 'addSlider': {
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, expressions: [...l.expressions, 'FX: Slider Control'] } : l
      );
      return { next: { ...state, layers }, message: 'Added Expression Slider Control', ok: true };
    }

    case 'textFadeUp':
    case 'textTracking':
    case 'textScalePop': {
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, keyframeFrames: [l.inFrame, Math.min(l.outFrame, l.inFrame + 24)], eased: true } : l
      );
      return { next: { ...state, layers }, message: `Added Text Animator (${action.replace('text', '')})`, ok: true };
    }

    case 'splitTextLines':
      return { next: state, message: 'Split multi-line text into individual layers', ok: true };

    case 'dynamicTextBox': {
      const id = nextId('box');
      const box: SimLayer = {
        id, name: 'Dynamic_Text_Box', kind: 'shape-rect', color: '#1E293B', labelColor: '#38BDF8',
        inFrame: 0, outFrame: state.durationFrames, x: state.width / 2, y: 480, width: 780, height: 150,
        scale: 100, opacity: 90, anchor: 'mc', is3D: false, motionBlur: false, shy: false, parentId: null, expressions: ['sourceRectAtTime()'], keyframeFrames: [], eased: false,
      };
      return { next: { ...state, layers: [box, ...cloneLayers(state.layers)], selectedIds: [id] }, message: 'Created Dynamic Text Box', ok: true };
    }

    case 'typewriter': {
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, expressions: [...l.expressions, 'Typewriter'] } : l
      );
      return { next: { ...state, layers }, message: 'Applied Typewriter reveal expression', ok: true };
    }

    case 'compMask':
      return { next: state, message: 'Added comp-sized Mask to selected layer(s)', ok: true };

    case 'vignette': {
      const id = nextId('vig');
      const vig: SimLayer = {
        id, name: 'Vignette', kind: 'adjustment', color: '#000000', labelColor: '#64748B',
        inFrame: 0, outFrame: state.durationFrames, x: state.width / 2, y: state.height / 2, width: state.width, height: state.height,
        scale: 100, opacity: 65, anchor: 'mc', is3D: false, motionBlur: false, shy: false, parentId: null, expressions: [], keyframeFrames: [], eased: false,
      };
      return { next: { ...state, layers: [vig, ...cloneLayers(state.layers)], selectedIds: [id] }, message: 'Created Circular Vignette', ok: true };
    }

    case 'alphaMatte':
    case 'lumaMatte':
      return { next: state, message: `Set ${action === 'alphaMatte' ? 'Alpha' : 'Luma'} Track Matte`, ok: true };

    case 'fxGlowBlur':
    case 'fxShadow':
    case 'fxMotionTile':
    case 'fxTint':
    case 'fxPosterize': {
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, expressions: [...l.expressions, `FX: ${action.replace('fx', '')}`] } : l
      );
      return { next: { ...state, layers }, message: `Applied effect (${action.replace('fx', '')})`, ok: true };
    }

    case 'exprSpin':
    case 'exprPulse':
    case 'exprFadeIO': {
      const tag = action === 'exprSpin' ? 'Rot: time*60' : action === 'exprPulse' ? 'Scale: Pulse' : 'Op: Fade I/O';
      const layers = cloneLayers(state.layers).map((l) =>
        selSet.has(l.id) ? { ...l, expressions: [...l.expressions, tag] } : l
      );
      return { next: { ...state, layers }, message: `Applied ${tag} expression`, ok: true };
    }

    case 'addMarker': {
      const label = params.text.trim() || `Cue_${state.markers.length + 1}`;
      const markers = [...state.markers.filter((m) => m.frame !== state.playheadFrame), { frame: state.playheadFrame, label }];
      return { next: { ...state, markers }, message: `Added marker "${label}" at f${state.playheadFrame}`, ok: true };
    }

    case 'toggle3D': {
      if (!selectedLayers.length) return { next: state, message: 'Select a layer.', ok: false };
      return { next: { ...state, layers: cloneLayers(state.layers).map((l) => (selSet.has(l.id) ? { ...l, is3D: !l.is3D } : l)) }, message: 'Toggled 3D switch', ok: true };
    }

    case 'toggleBlur': {
      if (!selectedLayers.length) return { next: state, message: 'Select a layer.', ok: false };
      return { next: { ...state, layers: cloneLayers(state.layers).map((l) => (selSet.has(l.id) ? { ...l, motionBlur: !l.motionBlur } : l)) }, message: 'Toggled Motion Blur', ok: true };
    }

    case 'toggleShy': {
      if (!selectedLayers.length) return { next: state, message: 'Select a layer.', ok: false };
      return { next: { ...state, layers: cloneLayers(state.layers).map((l) => (selSet.has(l.id) ? { ...l, shy: !l.shy } : l)) }, message: 'Toggled Shy switch', ok: true };
    }

    case 'toggleLock': {
      if (!selectedLayers.length) return { next: state, message: 'Select a layer.', ok: false };
      return { next: { ...state, layers: cloneLayers(state.layers).map((l) => (selSet.has(l.id) ? { ...l, locked: !l.locked } : l)) }, message: 'Toggled Lock switch', ok: true };
    }

    case 'organizeBins':
      return { next: { ...state, projectBinsOrganized: true }, message: 'Organized project items into bins', ok: true };

    case 'purgeUnused':
      return { next: { ...state, unusedPurgedCount: state.unusedPurgedCount + 3 }, message: 'Purged 3 unused footage items', ok: true };

    case 'deleteDisabled':
      return { next: { ...state, layers: cloneLayers(state.layers).filter((l) => l.enabled !== false) }, message: 'Cleaned hidden/disabled layers', ok: true };

    case 'unlockAll':
      return { next: { ...state, layers: cloneLayers(state.layers).map((l) => ({ ...l, locked: false })) }, message: 'Unlocked all layers', ok: true };

    case 'centerAllAnchors':
      return { next: { ...state, layers: cloneLayers(state.layers).map((l) => ({ ...l, anchor: 'mc' })) }, message: 'Centered all layer anchors', ok: true };

    case 'textToShapes':
      return {
        next: {
          ...state,
          layers: cloneLayers(state.layers).map((l) =>
            selSet.has(l.id) && l.kind === 'text' ? { ...l, kind: 'shape-rect' as LayerKind, name: `${l.name} Outlines` } : l
          ),
        },
        message: 'Converted selected text to shape outlines',
        ok: true,
      };

    case 'resize1080p':
      return { next: { ...state, width: 1920, height: 1080, compName: 'Main_Render_1080p' }, message: 'Resized comp to 1920x1080', ok: true };

    case 'resizeVertical':
      return { next: { ...state, width: 1080, height: 1920, compName: 'Main_Vertical_9x16' }, message: 'Resized comp to 1080x1920 (9:16)', ok: true };

    case 'trimWorkArea':
      return { next: { ...state, durationFrames: 120 }, message: 'Trimmed comp to Work Area (120f)', ok: true };

    default:
      return { next: state, message: 'Executed action', ok: true };
  }
}
