import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlignCenter,
  ArrowLeftRight,
  Bookmark,
  Box,
  Camera,
  Circle,
  ClipboardCopy,
  ClipboardPaste,
  Copy,
  CopyPlus,
  Download,
  Edit3,
  Eye,
  Flag,
  FolderTree,
  Layers,
  Lightbulb,
  Link2,
  Lock,
  Maximize2,
  Minus,
  MoreHorizontal,
  Music,
  PenLine,
  Play,
  Plus,
  PlusSquare,
  RotateCcw,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Triangle,
  Type,
  Upload,
  Volume2,
  Wand2,
  Wrench,
  ArrowUpDown,
  ListOrdered,
} from 'lucide-react';
import {
  CURVE_TILES,
  ExtensionConfig,
  ExtensionPreset,
  FeatureTab,
} from '../extension/extensionCatalog';
import { SoundItem } from '../extension/soundsCatalog';

interface ExtensionPanelPreviewProps {
  config: ExtensionConfig;
  presets: ExtensionPreset[];
  sfxItems: SoundItem[];
  songItems: SoundItem[];
  onUploadSongs: (files: FileList) => void;
  onDeleteSong: (id: string) => void;
  onSavePreset: (preset: Omit<ExtensionPreset, 'id'>) => void;
  onDeletePreset: (id: string) => void;
  onAction: (
    action: string,
    extra?: {
      anchorPos?: string;
      labelColor?: string;
      preset?: ExtensionPreset;
      soundName?: string;
    }
  ) => void;
  lastStatus: { message: string; ok: boolean } | null;
  onConfigChange: (patch: Partial<ExtensionConfig>) => void;
}

const ANCHOR_POINTS = ['tl', 'tc', 'tr', 'ml', 'mc', 'mr', 'bl', 'bc', 'br'];
const LABEL_COLORS = [
  '#EF4444', '#F59E0B', '#38BDF8', '#EC4899',
  '#8B5CF6', '#10B981', '#FB923C', '#94A3B8',
];

export const ExtensionPanelPreview: React.FC<ExtensionPanelPreviewProps> = ({
  config,
  presets,
  sfxItems,
  songItems,
  onUploadSongs,
  onDeleteSong,
  onSavePreset,
  onDeletePreset,
  onAction,
  lastStatus,
  onConfigChange,
}) => {
  const [activeTab, setActiveTab] = useState<FeatureTab>('edit');
  const [soundsSubTab, setSoundsSubTab] = useState<'sfx' | 'songs'>('sfx');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState('mc');
  const [activeCurveName, setActiveCurveName] = useState('Custom');
  const [overshootPad, setOvershootPad] = useState(false);
  const [draggingHandle, setDraggingHandle] = useState<1 | 2 | null>(null);
  const [presetName, setPresetName] = useState('');
  const [presetScalePop, setPresetScalePop] = useState(true);
  const [presetWiggle, setPresetWiggle] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const curveRef = useRef(config.curve);
  curveRef.current = config.curve;

  const yBottom = overshootPad ? 158 : 194;
  const yTop = overshootPad ? 62 : 26;
  const ySpan = yBottom - yTop;

  // Clean window-level pointer tracking so curve handles never freeze or jump
  useEffect(() => {
    if (!draggingHandle) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = ((e.clientX - rect.left) / rect.width) * 320;
      const py = ((e.clientY - rect.top) / rect.height) * 220;

      const nx = Number(Math.max(0, Math.min(1, (px - 24) / 272)).toFixed(4));
      const minY = overshootPad ? -0.45 : 0;
      const maxY = overshootPad ? 1.45 : 1;
      const ny = Number(Math.max(minY, Math.min(maxY, (yBottom - py) / ySpan)).toFixed(4));

      const next: [number, number, number, number] = [...curveRef.current];
      if (draggingHandle === 1) {
        next[0] = nx;
        next[1] = ny;
      } else {
        next[2] = nx;
        next[3] = ny;
      }
      curveRef.current = next;
      setActiveCurveName('Custom');
      onConfigChange({ curve: next });
    };

    const handlePointerUp = () => {
      setDraggingHandle(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [draggingHandle, overshootPad, yBottom, ySpan, onConfigChange]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handleTogglePlaySound = (item: SoundItem) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (playingAudioId === item.id) {
      setPlayingAudioId(null);
      return;
    }
    const audio = new Audio(item.url);
    audioRef.current = audio;
    setPlayingAudioId(item.id);
    audio.onended = () => setPlayingAudioId(null);
    audio.play().catch(() => setPlayingAudioId(null));
  };

  const handleDownloadSound = async (item: SoundItem) => {
    try {
      const resp = await fetch(item.url);
      const blob = await resp.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = item.downloadName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(objUrl), 1200);
    } catch {
      const a = document.createElement('a');
      a.href = item.url;
      a.download = item.downloadName;
      a.click();
    }
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onConfigChange({ bgImageDataUrl: reader.result, bgImageName: file.name });
      }
    };
    reader.readAsDataURL(file);
  };

  // Curve SVG Coordinates
  const x1 = 24 + config.curve[0] * 272;
  const y1 = yBottom - config.curve[1] * ySpan;
  const x2 = 24 + config.curve[2] * 272;
  const y2 = yBottom - config.curve[3] * ySpan;
  // Midpoint at t=0.5 along cubic bezier
  const midX = 0.125 * 24 + 0.375 * x1 + 0.375 * x2 + 0.125 * 296;
  const midY = 0.125 * yBottom + 0.375 * y1 + 0.375 * y2 + 0.125 * yTop;

  const newLayerTile = (action: string, label: string, icon: React.ReactNode, dotColor?: string) => (
    <button
      key={action}
      type="button"
      onClick={() => onAction(action)}
      className="relative h-[54px] rounded-xl bg-white/[0.11] hover:bg-white/[0.19] border border-white/[0.08] flex flex-col items-center justify-center gap-1.5 text-[10.5px] font-medium text-white/90 transition-colors active:scale-[0.98] cursor-pointer"
    >
      {dotColor && (
        <span
          className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full border border-black/30"
          style={{ backgroundColor: dotColor }}
        />
      )}
      <span className="text-white/95">{icon}</span>
      <span className="leading-none truncate max-w-full px-1">{label}</span>
    </button>
  );

  const glassBtn = (action: string, label: string, icon?: React.ReactNode) => (
    <button
      key={action}
      type="button"
      onClick={() => onAction(action)}
      className="h-8.5 px-2.5 rounded-lg bg-white/[0.11] hover:bg-white/[0.19] border border-white/[0.08] flex items-center gap-2 text-[11px] font-medium text-white/90 whitespace-nowrap overflow-hidden transition-colors active:scale-[0.99] cursor-pointer"
    >
      {icon && <span className="text-white/75 shrink-0">{icon}</span>}
      <span className="truncate">{label}</span>
    </button>
  );

  const renderSoundRow = (item: SoundItem, allowDelete = false) => {
    const isPlaying = playingAudioId === item.id;
    return (
      <div
        key={item.id}
        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.11] border border-white/[0.08]"
      >
        <div className="min-w-0 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0 text-white/85">
            {item.kind === 'sfx' ? <Volume2 className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5" />}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{item.name}</div>
            <div className="text-[10px] font-mono text-white/55 truncate">{item.downloadName}</div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => handleTogglePlaySound(item)}
            className={`h-7 px-2.5 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
              isPlaying
                ? 'bg-emerald-400 text-[#0D1117]'
                : 'bg-white text-[#16151A] hover:bg-white/90'
            }`}
          >
            {isPlaying ? <Square className="w-2.5 h-2.5 fill-current" /> : <Play className="w-2.5 h-2.5 fill-current" />}
            {isPlaying ? 'Stop' : 'Preview'}
          </button>
          <button
            type="button"
            onClick={() => handleDownloadSound(item)}
            title={`Download ${item.downloadName}`}
            className="h-7 px-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-medium flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            Save
          </button>
          <button
            type="button"
            onClick={() => onAction('importAudio', { soundName: item.name })}
            title="Import to Composition"
            className="h-7 px-2 rounded-full bg-white/10 hover:bg-white/20 text-white/85 text-[10px] font-mono cursor-pointer"
          >
            +AE
          </button>
          {allowDelete && (
            <button
              type="button"
              onClick={() => onDeleteSong(item.id)}
              title="Remove song"
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-rose-500/40 text-white/80 flex items-center justify-center cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative rounded-2xl border border-white/15 overflow-hidden shadow-2xl bg-[#18161C] min-h-[660px] flex flex-col">
      {/* Custom Uploaded Background */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105 pointer-events-none transition-all duration-300"
        style={{
          backgroundImage: config.bgImageDataUrl
            ? `url("${config.bgImageDataUrl}")`
            : 'radial-gradient(circle at 22% 18%, rgba(92, 62, 110, 0.45), transparent 55%), radial-gradient(circle at 80% 78%, rgba(45, 110, 180, 0.35), transparent 60%)',
          filter: `blur(${config.bgBlur}px)`,
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none transition-colors"
        style={{ backgroundColor: `rgba(18, 16, 22, ${config.bgDim / 100})` }}
      />

      <div className="relative z-10 flex flex-col flex-1">
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between gap-1.5 px-3 pt-3 pb-2">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'edit', label: 'Edit', icon: <Edit3 className="w-3 h-3" /> },
                { id: 'graph', label: 'Curves', icon: <Activity className="w-3 h-3" /> },
                { id: 'extra', label: 'Extra', icon: <Wand2 className="w-3 h-3" /> },
                { id: 'presets', label: 'Presets', icon: <Bookmark className="w-3 h-3" /> },
                { id: 'utils', label: 'Utils', icon: <Wrench className="w-3 h-3" /> },
                { id: 'sounds', label: 'Sounds', icon: <Volume2 className="w-3 h-3" /> },
              ] as const
            ).map((t) => {
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`h-7.5 px-2.5 rounded-full text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#16151A] shadow-sm'
                      : 'text-white/65 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            title="Background & Settings"
            aria-label="Background & Settings"
            className={`w-7.5 h-7.5 rounded-full flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
              drawerOpen
                ? 'bg-white text-[#16151A] border-white'
                : 'bg-white/10 text-white/80 border-white/10 hover:bg-white/20'
            }`}
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Settings Drawer */}
        {drawerOpen && (
          <div className="mx-3 mb-2 p-3 rounded-xl bg-black/55 backdrop-blur-md border border-white/12 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="h-8 px-3 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                Upload Background
                <input type="file" accept="image/*" onChange={handleBgUpload} className="hidden" />
              </label>
              {config.bgImageDataUrl && (
                <button
                  type="button"
                  onClick={() => onConfigChange({ bgImageDataUrl: null, bgImageName: null })}
                  className="h-8 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white/80 cursor-pointer"
                >
                  Clear BG
                </button>
              )}
              <label className="flex items-center gap-1.5 text-[11px] text-white/80">
                <span>Solid</span>
                <input
                  type="color"
                  value={config.solidHex}
                  onChange={(e) => onConfigChange({ solidHex: e.target.value })}
                  className="w-7 h-7 rounded bg-transparent cursor-pointer"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-white/60">Text / Comp Prefix</span>
                <input
                  type="text"
                  value={config.defaultText}
                  onChange={(e) => onConfigChange({ defaultText: e.target.value })}
                  className="h-7 px-2 rounded bg-black/40 border border-white/15 text-xs text-white focus:outline-none focus:border-white/50"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] text-white/60">
                  Dim ({config.bgDim}%) · Blur ({config.bgBlur}px)
                </span>
                <div className="flex items-center gap-2 h-7">
                  <input
                    type="range"
                    min={25}
                    max={92}
                    value={config.bgDim}
                    onChange={(e) => onConfigChange({ bgDim: Number(e.target.value) })}
                    className="w-full accent-white"
                  />
                  <input
                    type="range"
                    min={0}
                    max={24}
                    value={config.bgBlur}
                    onChange={(e) => onConfigChange({ bgBlur: Number(e.target.value) })}
                    className="w-full accent-white"
                  />
                </div>
              </label>
            </div>
          </div>
        )}

        {/* TAB BODY */}
        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-3 max-h-[590px]">
          {activeTab === 'edit' && (
            <>
              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">NEW LAYERS</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {newLayerTile('addText', 'Text', <Type className="w-4 h-4" />)}
                  {newLayerTile('addAdjustment', 'Adjust', <SlidersHorizontal className="w-4 h-4" />)}
                  {newLayerTile('addSolid', 'Solid', <Square className="w-4 h-4 fill-current" />, config.solidHex)}
                  {newLayerTile('addNull', 'Null', <PlusSquare className="w-4 h-4" />)}
                  {newLayerTile('addRect', 'Shape', <Triangle className="w-4 h-4" />)}
                  {newLayerTile('addEllipse', 'Ellipse', <Circle className="w-4 h-4" />)}
                  {newLayerTile('addCamera', 'Camera', <Camera className="w-4 h-4" />)}
                  {newLayerTile('addLight', 'Light', <Lightbulb className="w-4 h-4" />)}
                  {newLayerTile('parentLast', 'Link', <Link2 className="w-4 h-4" />)}
                  {newLayerTile('addMarker', 'Marker', <Flag className="w-4 h-4" />)}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">LAYERS</div>
                <div className="flex gap-2 items-stretch">
                  <div className="grid grid-cols-3 gap-2.5 p-3 rounded-xl bg-white/[0.11] border border-white/[0.08] place-items-center shrink-0">
                    {ANCHOR_POINTS.map((pt) => {
                      const active = activeAnchor === pt;
                      return (
                        <button
                          key={pt}
                          type="button"
                          onClick={() => {
                            setActiveAnchor(pt);
                            onAction('setAnchor', { anchorPos: pt });
                          }}
                          aria-label={`Anchor ${pt}`}
                          className={`w-2.5 h-2.5 rounded-full transition-transform cursor-pointer ${
                            active ? 'bg-white scale-125' : 'bg-white/30 hover:bg-white/75'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 flex-1 min-w-0">
                    {glassBtn('precompose', 'Precomp', <Layers className="w-3.5 h-3.5" />)}
                    {glassBtn('precompEach', 'Precomp each', <CopyPlus className="w-3.5 h-3.5" />)}
                    {glassBtn('decompose', 'Decomp', <FolderTree className="w-3.5 h-3.5" />)}
                    {glassBtn('duplicate', 'Duplicate', <Copy className="w-3.5 h-3.5" />)}
                    {glassBtn('rename', 'Rename', <PenLine className="w-3.5 h-3.5" />)}
                    {glassBtn('stagger', 'Sequence', <ListOrdered className="w-3.5 h-3.5" />)}
                    {glassBtn('fitComp', 'Fit', <Maximize2 className="w-3.5 h-3.5" />)}
                    {glassBtn('reverseOrder', 'Invert', <ArrowUpDown className="w-3.5 h-3.5" />)}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">TIMING &amp; ALIGN</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {glassBtn('split', 'Split', <Scissors className="w-3.5 h-3.5" />)}
                  {glassBtn('trimIn', 'Trim In')}
                  {glassBtn('trimOut', 'Trim Out')}
                  {glassBtn('snapPlayhead', 'Snap Start')}
                  {glassBtn('autoFade', 'Auto-Fade')}
                  {glassBtn('duplicateOffset', 'Dup + Offset')}
                  {glassBtn('alignCenter', 'Center', <AlignCenter className="w-3.5 h-3.5" />)}
                  {glassBtn('fitWidth', 'Fit Width')}
                  {glassBtn('fitFill', 'Fill Frame')}
                  {glassBtn('distributeX', 'Distribute X')}
                  {glassBtn('distributeY', 'Distribute Y')}
                  {glassBtn('resetTransform', 'Reset Xform')}
                  {glassBtn('parentChain', 'Parent Chain')}
                  {glassBtn('unparent', 'Unparent')}
                  {glassBtn('timeReverse', 'Time Reverse')}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">COPY STYLE &amp; SWITCHES</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {glassBtn('copyStyle', 'Copy fx', <ClipboardCopy className="w-3.5 h-3.5" />)}
                  {glassBtn('pasteStyle', 'Paste fx', <ClipboardPaste className="w-3.5 h-3.5" />)}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {glassBtn('toggle3D', '3D', <Box className="w-3.5 h-3.5" />)}
                  {glassBtn('toggleBlur', 'Blur', <Sparkles className="w-3.5 h-3.5" />)}
                  {glassBtn('toggleShy', 'Shy')}
                  {glassBtn('toggleLock', 'Lock', <Lock className="w-3.5 h-3.5" />)}
                </div>
              </div>
            </>
          )}

          {/* CURVES / GRAPH TAB MATCHING REFERENCE SCREENSHOT */}
          {activeTab === 'graph' && (
            <>
              <div className="rounded-xl bg-[#211E26]/85 border border-white/10 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{activeCurveName}</span>
                    <div className="flex items-center p-0.5 rounded-full bg-black/45 border border-white/10">
                      <button
                        type="button"
                        onClick={() => onConfigChange({ curveMode: 'value' })}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                          config.curveMode === 'value'
                            ? 'bg-white text-[#16151A]'
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        Value
                      </button>
                      <button
                        type="button"
                        onClick={() => onConfigChange({ curveMode: 'speed' })}
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                          config.curveMode === 'speed'
                            ? 'bg-white text-[#16151A]'
                            : 'text-white/60 hover:text-white'
                        }`}
                      >
                        Speed
                      </button>
                    </div>
                  </div>

                  <span className="text-[10.5px] font-mono tabular-nums text-white/75">
                    {config.curve.map((n) => n.toFixed(4)).join(', ')}
                  </span>
                </div>

                {/* SVG Grid Canvas */}
                <div className="relative rounded-lg overflow-hidden border border-white/10 bg-[#141218]">
                  <svg
                    ref={svgRef}
                    viewBox="0 0 320 220"
                    className="w-full h-[210px] block select-none touch-none"
                  >
                    {/* Dark left & right margins matching reference */}
                    <rect x="0" y="0" width="24" height="220" fill="rgba(0,0,0,0.48)" />
                    <rect x="296" y="0" width="24" height="220" fill="rgba(0,0,0,0.48)" />

                    {/* Gridlines */}
                    <g stroke="rgba(255,255,255,0.08)" strokeWidth="1">
                      {[1, 0.75, 0.5, 0.25, 0].map((frac) => {
                        const gy = yBottom - frac * ySpan;
                        return <line key={frac} x1="24" y1={gy} x2="296" y2={gy} />;
                      })}
                      <line x1="92" y1="12" x2="92" y2="204" />
                      <line x1="160" y1="12" x2="160" y2="204" />
                      <line x1="228" y1="12" x2="228" y2="204" />
                    </g>

                    {/* Percentage Labels */}
                    <g fill="rgba(255,255,255,0.42)" fontSize="9" fontFamily="monospace">
                      <text x="5" y={yTop + 3}>100%</text>
                      <text x="9" y={yBottom - 0.75 * ySpan + 3}>75%</text>
                      <text x="9" y={yBottom - 0.5 * ySpan + 3}>50%</text>
                      <text x="9" y={yBottom - 0.25 * ySpan + 3}>25%</text>
                      <text x="13" y={yBottom + 3}>0%</text>
                      <text x="86" y="215">25%</text>
                      <text x="154" y="215">50%</text>
                      <text x="222" y="215">75%</text>
                    </g>

                    {/* Handle Stems */}
                    <line
                      x1="24"
                      y1={yBottom}
                      x2={x1}
                      y2={y1}
                      stroke="rgba(255,255,255,0.42)"
                      strokeWidth="1.2"
                    />
                    <line
                      x1="296"
                      y1={yTop}
                      x2={x2}
                      y2={y2}
                      stroke="rgba(255,255,255,0.42)"
                      strokeWidth="1.2"
                    />

                    {/* Main Bezier Path */}
                    <path
                      d={`M 24 ${yBottom} C ${x1} ${y1}, ${x2} ${y2}, 296 ${yTop}`}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />

                    {/* Midpoint indicator dot */}
                    <circle cx={midX} cy={midY} r="3" fill="#4ADE80" />

                    {/* Endpoints */}
                    <circle cx="24" cy={yBottom} r="3" fill="#9CA3AF" />
                    <circle cx="296" cy={yTop} r="3" fill="#9CA3AF" />

                    {/* Draggable Control Handles (black center, white ring) */}
                    <circle
                      cx={x1}
                      cy={y1}
                      r="7"
                      fill="#0F0E13"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setDraggingHandle(1);
                      }}
                      className="cursor-grab active:cursor-grabbing"
                    />
                    <circle
                      cx={x2}
                      cy={y2}
                      r="7"
                      fill="#0F0E13"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setDraggingHandle(2);
                      }}
                      className="cursor-grab active:cursor-grabbing"
                    />
                  </svg>

                  {/* Bottom floating controls */}
                  <div className="absolute left-2 right-2 bottom-2 flex items-center justify-between pointer-events-none">
                    <div className="pointer-events-auto flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/75 border border-white/15">
                      <button
                        type="button"
                        onClick={() => setOvershootPad(false)}
                        title="Clamp 0-100%"
                        className={`text-xs px-1 cursor-pointer ${!overshootPad ? 'text-white' : 'text-white/50'}`}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setOvershootPad(true)}
                        title="Allow Overshoot Range"
                        className={`text-xs px-1 cursor-pointer ${overshootPad ? 'text-white' : 'text-white/50'}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="pointer-events-auto flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/75 border border-white/15">
                      <button
                        type="button"
                        onClick={() => {
                          const [a, b, c, d] = config.curve;
                          onConfigChange({
                            curve: [
                              Number((1 - c).toFixed(4)),
                              Number((1 - d).toFixed(4)),
                              Number((1 - a).toFixed(4)),
                              Number((1 - b).toFixed(4)),
                            ],
                          });
                        }}
                        title="Flip Curve"
                        className="text-white/80 hover:text-white p-0.5 cursor-pointer"
                      >
                        <ArrowLeftRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCurveName('Easy Ease');
                          onConfigChange({ curve: [0.33, 0, 0.67, 1] });
                        }}
                        title="Reset Curve"
                        className="text-white/80 hover:text-white p-0.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Apply + Read keys + Save */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onAction('applyCurve')}
                  className="flex-1 h-9 rounded-full bg-white text-[#16151A] text-xs font-bold hover:bg-white/90 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5" />
                  Apply
                </button>
                <button
                  type="button"
                  onClick={() => onAction('readKeys')}
                  className="h-9 px-3 rounded-xl bg-white/[0.11] hover:bg-white/[0.19] border border-white/[0.08] text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Read keys
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSavePreset({
                      name: `${activeCurveName} Curve`,
                      curve: [...config.curve],
                      fadeFrames: config.fadeFrames,
                      staggerFrames: config.staggerFrames,
                      scalePop: false,
                      wiggleFreq: config.wiggleFreq,
                      wiggleAmp: config.wiggleAmp,
                      applyWiggle: false,
                      applyBounce: false,
                    });
                  }}
                  title="Save curve as Preset"
                  className="w-9 h-9 rounded-xl bg-white/[0.11] hover:bg-white/[0.19] border border-white/[0.08] text-white flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* 12 Visual Mini Curve Preset Tiles */}
              <div className="grid grid-cols-6 gap-1.5">
                {CURVE_TILES.map((ct) => {
                  const mx1 = 4 + ct.curve[0] * 28;
                  const my1 = 22 - ct.curve[1] * 16;
                  const mx2 = 4 + ct.curve[2] * 28;
                  const my2 = 22 - ct.curve[3] * 16;
                  const isSel = activeCurveName === ct.name;
                  return (
                    <button
                      key={ct.id}
                      type="button"
                      onClick={() => {
                        const needsOvershoot = ct.curve[1] < 0 || ct.curve[1] > 1 || ct.curve[3] < 0 || ct.curve[3] > 1;
                        if (needsOvershoot) setOvershootPad(true);
                        setActiveCurveName(ct.name);
                        onConfigChange({ curve: [...ct.curve] });
                      }}
                      className={`py-1.5 px-1 rounded-lg border flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-white/25 border-white/50 text-white'
                          : 'bg-white/[0.11] hover:bg-white/[0.18] border-white/[0.08] text-white/85'
                      }`}
                    >
                      <svg viewBox="0 0 36 28" className="w-8 h-5">
                        <path
                          d={`M 4 22 C ${mx1} ${my1}, ${mx2} ${my2}, 32 6`}
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="text-[9px] font-medium truncate max-w-full">{ct.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">KEYFRAME &amp; EXPRESSIONS</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {glassBtn('linearKeys', 'Linear')}
                  {glassBtn('holdKeys', 'Hold')}
                  {glassBtn('reverseKeys', 'Reverse')}
                  {glassBtn('wigglePos', 'Wiggle Pos')}
                  {glassBtn('wiggleRot', 'Wiggle Rot')}
                  {glassBtn('loopCycle', 'Loop Cycle')}
                  {glassBtn('loopPingPong', 'PingPong')}
                  {glassBtn('bounce', 'Bounce')}
                  {glassBtn('clearExpr', 'Clear Expr')}
                </div>
              </div>
            </>
          )}

          {/* EXTRA TAB (24 MORE FEATURES) */}
          {activeTab === 'extra' && (
            <>
              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">RIGGING &amp; 3D</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {glassBtn('camOrbitRig', '3D Camera Orbit Rig')}
                  {glassBtn('lightRig3pt', '3-Point Light Rig')}
                  {glassBtn('separateDims', 'Separate XYZ')}
                  {glassBtn('parallaxZ', 'Parallax Z-Space')}
                  {glassBtn('autoOrient', 'Orient Along Path')}
                  {glassBtn('addSlider', 'Add Slider Control')}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">KINETIC TEXT</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {glassBtn('textFadeUp', 'Anim: Fade Up')}
                  {glassBtn('textTracking', 'Anim: Tracking')}
                  {glassBtn('textScalePop', 'Anim: Scale Pop')}
                  {glassBtn('splitTextLines', 'Split Lines')}
                  {glassBtn('dynamicTextBox', 'Dynamic Text Box')}
                  {glassBtn('typewriter', 'Typewriter Expr')}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">MASKS, MATTES &amp; FX</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {glassBtn('compMask', 'Comp Mask')}
                  {glassBtn('vignette', 'Vignette')}
                  {glassBtn('alphaMatte', 'Alpha Matte')}
                  {glassBtn('lumaMatte', 'Luma Matte')}
                  {glassBtn('fxGlowBlur', 'Glow + Blur')}
                  {glassBtn('fxShadow', 'Drop Shadow')}
                  {glassBtn('fxMotionTile', 'Motion Tile')}
                  {glassBtn('fxTint', 'Tint B&W')}
                  {glassBtn('fxPosterize', 'Posterize 12f')}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">PROCEDURAL EXPRESSIONS</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {glassBtn('exprSpin', 'Constant Spin')}
                  {glassBtn('exprPulse', 'Pulse Scale')}
                  {glassBtn('exprFadeIO', 'Fade I/O Expr')}
                </div>
              </div>
            </>
          )}

          {/* PRESETS TAB */}
          {activeTab === 'presets' && (
            <>
              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">SAVE AE INFINITE PRESET</div>
                <div className="p-3 rounded-xl bg-white/[0.11] border border-white/[0.08] space-y-2.5">
                  <input
                    type="text"
                    value={presetName}
                    onChange={(e) => setPresetName(e.target.value)}
                    placeholder="Preset name (e.g. Snappy Title Pop)"
                    className="w-full h-8 px-2.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-white/50"
                  />
                  <div className="flex items-center gap-4 text-xs text-white/85">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={presetScalePop} onChange={(e) => setPresetScalePop(e.target.checked)} className="accent-white" />
                      Pop Scale
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={presetWiggle} onChange={(e) => setPresetWiggle(e.target.checked)} className="accent-white" />
                      Wiggle
                    </label>
                  </div>
                  <div className="text-[10.5px] font-mono text-white/60">
                    Fade {config.fadeFrames}f · Stagger {config.staggerFrames}f · Curve ({config.curve.map((n) => n.toFixed(2)).join(', ')})
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const cleanName = presetName.trim() || `Preset ${presets.length + 1}`;
                      onSavePreset({
                        name: cleanName,
                        curve: [...config.curve],
                        fadeFrames: config.fadeFrames,
                        staggerFrames: config.staggerFrames,
                        scalePop: presetScalePop,
                        wiggleFreq: config.wiggleFreq,
                        wiggleAmp: config.wiggleAmp,
                        applyWiggle: presetWiggle,
                        applyBounce: false,
                      });
                      setPresetName('');
                    }}
                    className="w-full h-8 rounded-full bg-white text-[#16151A] text-xs font-semibold hover:bg-white/90 cursor-pointer"
                  >
                    Save Extension Preset
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">SAVED PRESETS ({presets.length})</div>
                <div className="space-y-1.5">
                  {presets.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.11] border border-white/[0.08]"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{p.name}</div>
                        <div className="text-[10px] font-mono text-white/60 truncate">
                          Fade {p.fadeFrames}f · Stagger {p.staggerFrames}f{p.scalePop ? ' · Pop' : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onAction('applyPreset', { preset: p })}
                          className="h-7 px-2.5 rounded-full bg-white text-[#16151A] text-[11px] font-semibold hover:bg-white/90 cursor-pointer"
                        >
                          Apply
                        </button>
                        {!p.isBuiltIn && (
                          <button
                            type="button"
                            onClick={() => onDeletePreset(p.id)}
                            className="w-7 h-7 rounded-full bg-white/10 hover:bg-red-500/40 text-white/80 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* UTILS TAB */}
          {activeTab === 'utils' && (
            <>
              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">PROJECT &amp; CLEANUP</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {glassBtn('organizeBins', 'Organize Bins')}
                  {glassBtn('purgeUnused', 'Purge Unused')}
                  {glassBtn('deleteDisabled', 'Delete Hidden')}
                  {glassBtn('unlockAll', 'Unlock All')}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">COMPOSITION UTILITIES</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {glassBtn('centerAllAnchors', 'Center All Anchors')}
                  {glassBtn('textToShapes', 'Text to Shapes')}
                  {glassBtn('resize1080p', 'Resize 1080p')}
                  {glassBtn('resizeVertical', 'Resize 9:16')}
                  {glassBtn('trimWorkArea', 'Trim Work Area')}
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-[10px] font-semibold tracking-wider text-white/55">LAYER LABEL COLORS</div>
                <div className="grid grid-cols-8 gap-1.5">
                  {LABEL_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onAction('setLabel', { labelColor: hex })}
                      style={{ backgroundColor: hex }}
                      aria-label={`Label color ${hex}`}
                      className="h-6 rounded-md border border-white/25 hover:scale-105 transition-transform cursor-pointer"
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {/* SOUNDS TAB WITH 2 SUB-TABS (SOUND EFFECTS + SONGS) */}
          {activeTab === 'sounds' && (
            <>
              <div className="flex items-center gap-1 p-1 rounded-full bg-black/40 border border-white/10">
                <button
                  type="button"
                  onClick={() => setSoundsSubTab('sfx')}
                  className={`flex-1 h-7 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    soundsSubTab === 'sfx'
                      ? 'bg-white text-[#16151A]'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  Sound Effects ({sfxItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSoundsSubTab('songs')}
                  className={`flex-1 h-7 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    soundsSubTab === 'songs'
                      ? 'bg-white text-[#16151A]'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  Songs ({songItems.length})
                </button>
              </div>

              {soundsSubTab === 'sfx' && (
                <div className="space-y-1.5">
                  {sfxItems.map((item) => renderSoundRow(item, false))}
                </div>
              )}

              {soundsSubTab === 'songs' && (
                <div className="space-y-2">
                  <label className="w-full h-9 rounded-xl bg-white/[0.11] hover:bg-white/[0.18] border border-dashed border-white/25 flex items-center justify-center gap-2 text-xs font-semibold text-white cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Your Own Song (.mp3 / .wav)
                    <input
                      type="file"
                      accept="audio/*"
                      multiple
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          onUploadSongs(e.target.files);
                          e.target.value = '';
                        }
                      }}
                      className="hidden"
                    />
                  </label>

                  {songItems.length === 0 ? (
                    <div className="p-6 rounded-xl bg-white/[0.06] border border-white/[0.08] text-center space-y-1">
                      <div className="text-xs font-medium text-white/80">No songs uploaded yet</div>
                      <div className="text-[11px] text-white/55">
                        Upload your own audio files above to preview, download, or bundle them into your extension.
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {songItems.map((item) => renderSoundRow(item, true))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Toast */}
        <div
          className={`px-3.5 py-2 text-[11px] bg-black/55 border-t border-white/10 flex items-center justify-between gap-2 ${
            lastStatus ? (lastStatus.ok ? 'text-emerald-300' : 'text-rose-300') : 'text-white/60'
          }`}
        >
          <span className="truncate">
            {lastStatus ? lastStatus.message : 'AE Infinite ready'}
          </span>
          <span className="text-[10px] text-white/40 shrink-0">AE Infinite</span>
        </div>
      </div>
    </div>
  );
};
