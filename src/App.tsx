import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FolderArchive, ImagePlus, Trash2 } from 'lucide-react';
import {
  DEFAULT_CONFIG,
  DEFAULT_PRESETS,
  EXTENSION_FEATURES,
  ExtensionConfig,
  ExtensionPreset,
  FeatureTab,
  TAB_LABELS,
} from './extension/extensionCatalog';
import { SoundItem, USER_SFX_LIST } from './extension/soundsCatalog';
import { downloadExtensionZip, getAllExtensionFiles } from './extension/zipBuilder';
import {
  CompState,
  createInitialCompState,
  executeSimulatedAction,
} from './simulator/compEngine';
import { ExtensionPanelPreview } from './components/ExtensionPanelPreview';
import { TimelineSimulator } from './components/TimelineSimulator';
import { SourceCodeInspector } from './components/SourceCodeInspector';

const STUDIO_PRESETS_KEY = 'aeinfinite_studio_presets_v1';

export default function App() {
  const [config, setConfig] = useState<ExtensionConfig>(DEFAULT_CONFIG);
  const [presets, setPresets] = useState<ExtensionPreset[]>(() => {
    try {
      const raw = localStorage.getItem(STUDIO_PRESETS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage error
    }
    return DEFAULT_PRESETS;
  });
  const [songItems, setSongItems] = useState<SoundItem[]>([]);
  const [compHistory, setCompHistory] = useState<CompState[]>([createInitialCompState()]);
  const [lastStatus, setLastStatus] = useState<{ message: string; ok: boolean } | null>(null);
  const [tabFilter, setTabFilter] = useState<'all' | FeatureTab>('all');
  const [downloadSummary, setDownloadSummary] = useState<{
    fileName: string;
    fileCount: number;
    sizeKb: number;
  } | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STUDIO_PRESETS_KEY, JSON.stringify(presets));
    } catch {
      // Ignore storage error
    }
  }, [presets]);

  const currentComp = compHistory[compHistory.length - 1];

  const extensionFiles = useMemo(
    () => getAllExtensionFiles(config, presets, USER_SFX_LIST, songItems),
    [config, presets, songItems]
  );

  const filteredFeatures = useMemo(() => {
    if (tabFilter === 'all') return EXTENSION_FEATURES;
    return EXTENSION_FEATURES.filter((f) => f.tab === tabFilter);
  }, [tabFilter]);

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const result = await downloadExtensionZip(config, presets, USER_SFX_LIST, songItems);
      setDownloadSummary(result);
    } finally {
      setIsZipping(false);
    }
  };

  const handleUploadBgFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setConfig((prev) => ({
          ...prev,
          bgImageDataUrl: reader.result as string,
          bgImageName: file.name,
        }));
        setLastStatus({ message: `Loaded background: ${file.name}`, ok: true });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSongs = (files: FileList) => {
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const cleanName = file.name.replace(/\.[^.]+$/, '');
          setSongItems((prev) => [
            ...prev,
            {
              id: `song_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              name: cleanName,
              downloadName: file.name,
              url: reader.result as string,
              kind: 'song',
              isUserUpload: true,
            },
          ]);
          setLastStatus({ message: `Added song: ${cleanName}`, ok: true });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDeleteSong = (id: string) => {
    setSongItems((prev) => prev.filter((s) => s.id !== id));
    setLastStatus({ message: 'Removed song', ok: true });
  };

  const handlePanelAction = (
    action: string,
    extra?: {
      anchorPos?: string;
      labelColor?: string;
      preset?: ExtensionPreset;
      soundName?: string;
    }
  ) => {
    const result = executeSimulatedAction(
      currentComp,
      action,
      {
        color: config.solidHex,
        text: config.defaultText,
        fontSize: config.defaultFontSize,
        staggerFrames: config.staggerFrames,
        fadeFrames: config.fadeFrames,
        wiggleFreq: config.wiggleFreq,
        wiggleAmp: config.wiggleAmp,
        curve: config.curve,
      },
      extra
    );
    setLastStatus({ message: result.message, ok: result.ok });
    if (result.ok) {
      setCompHistory((prev) => [...prev.slice(-24), result.next]);
    }
  };

  const handleSavePreset = (presetData: Omit<ExtensionPreset, 'id'>) => {
    const newPreset: ExtensionPreset = {
      ...presetData,
      id: `usr_${Date.now()}`,
      isBuiltIn: false,
    };
    setPresets((prev) => [newPreset, ...prev]);
    setLastStatus({ message: `Saved AE Infinite preset: ${newPreset.name}`, ok: true });
  };

  const handleDeletePreset = (id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
    setLastStatus({ message: 'Removed saved preset', ok: true });
  };

  const handleSelectLayer = (id: string, multi: boolean) => {
    const nextIds = multi
      ? currentComp.selectedIds.includes(id)
        ? currentComp.selectedIds.filter((x) => x !== id)
        : [...currentComp.selectedIds, id]
      : [id];
    setCompHistory((prev) => [
      ...prev.slice(0, -1),
      { ...currentComp, selectedIds: nextIds },
    ]);
  };

  const handleSelectAll = () => {
    const allSelected = currentComp.selectedIds.length === currentComp.layers.length;
    setCompHistory((prev) => [
      ...prev.slice(0, -1),
      {
        ...currentComp,
        selectedIds: allSelected ? [] : currentComp.layers.map((l) => l.id),
      },
    ]);
  };

  const handleScrubFrame = (frame: number) => {
    setCompHistory((prev) => [
      ...prev.slice(0, -1),
      { ...currentComp, playheadFrame: frame },
    ]);
  };

  const handleUndo = () => {
    if (compHistory.length <= 1) return;
    setCompHistory((prev) => prev.slice(0, -1));
    setLastStatus({ message: 'Undid last simulator action', ok: true });
  };

  const handleResetComp = () => {
    setCompHistory([createInitialCompState()]);
    setLastStatus({ message: 'Reset demo composition', ok: true });
  };

  const copyCommand = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(id);
      setTimeout(() => setCopiedCmd(null), 1600);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const macDebugCmd = `defaults write com.adobe.CSXS.9 PlayerDebugMode 1 && defaults write com.adobe.CSXS.10 PlayerDebugMode 1 && defaults write com.adobe.CSXS.11 PlayerDebugMode 1 && defaults write com.adobe.CSXS.12 PlayerDebugMode 1`;

  return (
    <div className="min-h-screen bg-[#0D1117] text-[#E6EDF3] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#0D1117]/95 backdrop-blur border-b border-[#21262D]">
        <div className="max-w-[1380px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            AE Infinite
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#8B949E]">
            <a
              href="#simulator"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Simulator
            </a>
            <a
              href="#features"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#source"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Source Files
            </a>
            <a
              href="#install"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Install Guide
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="h-9 px-4 rounded-md text-xs font-semibold text-white bg-[#2D8CEB] hover:bg-[#3B97F3] active:translate-y-px transition-all flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              {isZipping ? 'Packaging ZIP...' : 'Download Extension (.zip)'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1380px] w-full mx-auto px-6 py-10 space-y-14">
        {/* Hero & Extension Configurator */}
        <section className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="text-xs text-[#8B949E] flex items-center gap-2">
                <span>Adobe After Effects CC 2019–2026</span>
                <span aria-hidden="true">·</span>
                <span>Edit, Curves, Extra, Presets, Utils &amp; Sounds</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{EXTENSION_FEATURES.length} Features</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-white [text-wrap:balance]">
                Customize AE Infinite and download the ready-to-install extension ZIP
              </h1>
              <p className="text-[15px] leading-relaxed text-[#8B949E]">
                Upload a custom panel background, shape Value or Speed curves in the graph editor, preview and download your sound effects, save extension presets, and export everything in one ZIP package.
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={isZipping}
                className="h-11 px-5 rounded-md text-sm font-semibold text-white bg-[#2D8CEB] hover:bg-[#3B97F3] transition-colors flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer"
              >
                <FolderArchive className="w-4 h-4" />
                Download {(config.extensionName || 'AE_Infinite').replace(/\s+/g, '_')}_Extension.zip
              </button>
              {downloadSummary ? (
                <div className="text-xs text-[#4ADE80] font-mono tabular-nums">
                  Downloaded {downloadSummary.fileName} ({downloadSummary.fileCount} files · {downloadSummary.sizeKb} KB)
                </div>
              ) : (
                <div className="text-xs text-[#8B949E]">
                  Includes CEP panel, ES3 host.jsx, ScriptUI .jsx, custom background, and audio MP3s
                </div>
              )}
            </div>
          </div>

          {/* Extension Customization & Background Upload Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 p-4 rounded-lg border border-[#30363D] bg-[#161B22]">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#8B949E]">Extension Name</span>
              <input
                type="text"
                value={config.extensionName}
                onChange={(e) => setConfig({ ...config, extensionName: e.target.value })}
                className="h-9 px-3 rounded bg-[#0D1117] border border-[#30363D] text-sm text-white focus:outline-none focus:border-[#2D8CEB]"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#8B949E]">Panel Background Image</span>
              <div className="flex items-center gap-2">
                <label className="flex-1 h-9 px-3 rounded bg-[#0D1117] border border-[#30363D] hover:border-[#2D8CEB] text-xs font-medium text-white flex items-center gap-2 cursor-pointer truncate">
                  <ImagePlus className="w-3.5 h-3.5 shrink-0 text-[#8B949E]" />
                  <span className="truncate">
                    {config.bgImageName ? config.bgImageName : 'Upload Image...'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadBgFile}
                    className="hidden"
                  />
                </label>
                {config.bgImageDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setConfig({ ...config, bgImageDataUrl: null, bgImageName: null })
                    }
                    title="Remove background image"
                    className="w-9 h-9 rounded bg-[#0D1117] border border-[#30363D] hover:border-rose-400 text-[#8B949E] hover:text-rose-300 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#8B949E]">
                Background Blur ({config.bgBlur}px)
              </span>
              <div className="h-9 flex items-center px-1">
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={config.bgBlur}
                  onChange={(e) => setConfig({ ...config, bgBlur: Number(e.target.value) })}
                  className="w-full accent-[#2D8CEB] cursor-pointer"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#8B949E]">
                Overlay Dim ({config.bgDim}%)
              </span>
              <div className="h-9 flex items-center px-1">
                <input
                  type="range"
                  min={25}
                  max={92}
                  value={config.bgDim}
                  onChange={(e) => setConfig({ ...config, bgDim: Number(e.target.value) })}
                  className="w-full accent-[#2D8CEB] cursor-pointer"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#8B949E]">Default Stagger / Fade (f)</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={config.staggerFrames}
                  onChange={(e) =>
                    setConfig({ ...config, staggerFrames: Number(e.target.value) || 5 })
                  }
                  className="w-full h-9 px-2.5 rounded bg-[#0D1117] border border-[#30363D] text-sm font-mono tabular-nums text-white focus:outline-none focus:border-[#2D8CEB]"
                />
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={config.fadeFrames}
                  onChange={(e) =>
                    setConfig({ ...config, fadeFrames: Number(e.target.value) || 12 })
                  }
                  className="w-full h-9 px-2.5 rounded bg-[#0D1117] border border-[#30363D] text-sm font-mono tabular-nums text-white focus:outline-none focus:border-[#2D8CEB]"
                />
              </div>
            </label>
          </div>
        </section>

        {/* Interactive Panel + Composition Simulator */}
        <section id="simulator" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h2 className="text-xl font-display font-semibold text-white">
                01. AE Infinite Panel &amp; Timeline Simulator
              </h2>
              <p className="text-sm text-[#8B949E]">
                Explore Edit, Curves, Extra, Presets, Utils, and Sounds inside the frosted panel and watch changes live in the timeline.
              </p>
            </div>
            <div className="text-xs text-[#8B949E] font-mono tabular-nums">
              {currentComp.layers.length} layer(s) · {presets.length} preset(s) · {USER_SFX_LIST.length} SFX
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 xl:col-span-4">
              <ExtensionPanelPreview
                config={config}
                presets={presets}
                sfxItems={USER_SFX_LIST}
                songItems={songItems}
                onUploadSongs={handleUploadSongs}
                onDeleteSong={handleDeleteSong}
                onSavePreset={handleSavePreset}
                onDeletePreset={handleDeletePreset}
                onAction={handlePanelAction}
                lastStatus={lastStatus}
                onConfigChange={(patch) => setConfig((prev) => ({ ...prev, ...patch }))}
              />
            </div>

            <div className="lg:col-span-7 xl:col-span-8 min-w-0">
              <TimelineSimulator
                comp={currentComp}
                canUndo={compHistory.length > 1}
                onUndo={handleUndo}
                onReset={handleResetComp}
                onSelectLayer={handleSelectLayer}
                onSelectAll={handleSelectAll}
                onScrubFrame={handleScrubFrame}
              />
            </div>
          </div>
        </section>

        {/* Complete 78+ Feature Catalog */}
        <section id="features" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-display font-semibold text-white">
                02. Included Features ({EXTENSION_FEATURES.length} Tools Across 6 Tabs)
              </h2>
              <p className="text-sm text-[#8B949E]">
                Every ExtendScript operation wraps in an After Effects Undo Group for single-step Undo.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#161B22] border border-[#30363D]">
              <button
                type="button"
                onClick={() => setTabFilter('all')}
                className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  tabFilter === 'all'
                    ? 'bg-[#2D8CEB] text-white'
                    : 'text-[#8B949E] hover:text-white'
                }`}
              >
                All ({EXTENSION_FEATURES.length})
              </button>
              {(Object.keys(TAB_LABELS) as FeatureTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTabFilter(tab)}
                  className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    tabFilter === tab
                      ? 'bg-[#2D8CEB] text-white'
                      : 'text-[#8B949E] hover:text-white'
                  }`}
                >
                  {TAB_LABELS[tab]}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[#30363D] bg-[#161B22] overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#30363D] text-xs font-medium text-[#8B949E]">
                  <th className="py-2.5 px-4 w-12 font-mono text-right">#</th>
                  <th className="py-2.5 px-4 w-48">Tool Name</th>
                  <th className="py-2.5 px-4 w-40">Tab · Group</th>
                  <th className="py-2.5 px-4 w-64">ExtendScript Call</th>
                  <th className="py-2.5 px-4">Behavior</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#21262D] text-xs">
                {filteredFeatures.map((feat, idx) => (
                  <tr key={feat.id} className="hover:bg-[#1C2128] transition-colors">
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#6E7681]">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-white whitespace-nowrap">
                      {feat.name}
                    </td>
                    <td className="py-2.5 px-4 text-[#8B949E] whitespace-nowrap">
                      {TAB_LABELS[feat.tab]} · {feat.group}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[#79C0FF] whitespace-nowrap">
                      {feat.jsxCall}
                    </td>
                    <td className="py-2.5 px-4 text-[#C9D1D9]">{feat.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Source File Inspector */}
        <section id="source" className="space-y-4">
          <div>
            <h2 className="text-xl font-display font-semibold text-white">
              03. Extension Source Code Inspector
            </h2>
            <p className="text-sm text-[#8B949E]">
              Inspect every file packaged in your ZIP, including bundled sound effects, uploaded background, and saved presets.
            </p>
          </div>
          <SourceCodeInspector files={extensionFiles} />
        </section>

        {/* Installation Guide */}
        <section id="install" className="space-y-4 pb-6">
          <div>
            <h2 className="text-xl font-display font-semibold text-white">
              04. How to Install in Adobe After Effects
            </h2>
            <p className="text-sm text-[#8B949E]">
              Install the full frosted CEP panel or drop the ScriptUI `.jsx` fallback directly into After Effects.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-lg border border-[#30363D] bg-[#161B22] space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-display font-semibold text-white">
                  Option A: Full CEP Extension Panel
                </h3>
                <p className="text-xs text-[#8B949E]">
                  Unzip and copy the <code className="font-mono text-[#E6EDF3]">{config.bundleId}</code> folder into your system CEP extensions directory.
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="text-[#8B949E] font-medium">Windows Path</div>
                <div className="p-2.5 rounded bg-[#0D1117] border border-[#30363D] font-mono text-[11px] text-[#C9D1D9] break-all">
                  C:\Program Files (x86)\Common Files\Adobe\CEP\extensions\{config.bundleId}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="text-[#8B949E] font-medium">macOS Path</div>
                <div className="p-2.5 rounded bg-[#0D1117] border border-[#30363D] font-mono text-[11px] text-[#C9D1D9] break-all">
                  /Library/Application Support/Adobe/CEP/extensions/{config.bundleId}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#8B949E] font-medium">
                    Enable Unsigned Extensions (macOS Terminal)
                  </span>
                  <button
                    type="button"
                    onClick={() => copyCommand('mac', macDebugCmd)}
                    className="text-xs text-[#2D8CEB] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {copiedCmd === 'mac' ? (
                      <>
                        <Check className="w-3 h-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy Command
                      </>
                    )}
                  </button>
                </div>
                <div className="p-2.5 rounded bg-[#0D1117] border border-[#30363D] font-mono text-[11px] text-[#79C0FF] break-all">
                  {macDebugCmd}
                </div>
                <p className="text-[11px] text-[#8B949E]">
                  Windows: add String Value <code className="font-mono text-[#E6EDF3]">PlayerDebugMode = 1</code> under <code className="font-mono text-[#E6EDF3]">HKEY_CURRENT_USER\Software\Adobe\CSXS.9</code> through <code className="font-mono text-[#E6EDF3]">CSXS.12</code>, then open <strong className="text-white">Window &gt; Extensions &gt; {config.extensionName || 'AE Infinite'}</strong>.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-lg border border-[#30363D] bg-[#161B22] space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-display font-semibold text-white">
                  Option B: Zero-Config ScriptUI Panel (.jsx)
                </h3>
                <p className="text-xs text-[#8B949E]">
                  Works immediately in every version of After Effects without editing registry keys or Terminal debug flags.
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="text-[#8B949E] font-medium">
                  1. Copy <code className="font-mono text-[#E6EDF3]">ScriptUI_Panel/AE_Infinite_ScriptUI.jsx</code> to:
                </div>
                <div className="p-2.5 rounded bg-[#0D1117] border border-[#30363D] font-mono text-[11px] text-[#C9D1D9] space-y-1.5 break-all">
                  <div>
                    Windows: C:\Program Files\Adobe\Adobe After Effects &lt;Year&gt;\Support Files\Scripts\ScriptUI Panels\
                  </div>
                  <div>
                    macOS: /Applications/Adobe After Effects &lt;Year&gt;/Scripts/ScriptUI Panels/
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-[#C9D1D9]">
                <div>2. Enable <strong className="text-white">Allow Scripts to Write Files and Access Network</strong> in After Effects Preferences &gt; Scripting &amp; Expressions.</div>
                <div>3. Restart After Effects and launch <strong className="text-white">Window &gt; AE_Infinite_ScriptUI.jsx</strong> to dock the panel anywhere in your workspace.</div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
