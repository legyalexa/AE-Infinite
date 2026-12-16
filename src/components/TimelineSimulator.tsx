import React from 'react';
import { RotateCcw, Undo2, Box, Eye, Layers, Sparkles } from 'lucide-react';
import { CompState, SimLayer } from '../simulator/compEngine';

interface TimelineSimulatorProps {
  comp: CompState;
  canUndo: boolean;
  onUndo: () => void;
  onReset: () => void;
  onSelectLayer: (id: string, multi: boolean) => void;
  onSelectAll: () => void;
  onScrubFrame: (frame: number) => void;
}

function formatTimecode(frame: number, fps: number): string {
  const sec = Math.floor(frame / fps);
  const rem = frame % fps;
  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  const ff = String(rem).padStart(2, '0');
  return `00:${mm}:${ss}:${ff}`;
}

export const TimelineSimulator: React.FC<TimelineSimulatorProps> = ({
  comp,
  canUndo,
  onUndo,
  onReset,
  onSelectLayer,
  onSelectAll,
  onScrubFrame,
}) => {
  const visibleLayers = [...comp.layers].reverse(); // bottom-to-top rendering order for viewport
  const selSet = new Set(comp.selectedIds);

  const renderViewportLayer = (l: SimLayer, idx: number) => {
    const active = comp.playheadFrame >= l.inFrame && comp.playheadFrame <= l.outFrame;
    if (!active) return null;

    const isSelected = selSet.has(l.id);
    const leftPct = (l.x / comp.width) * 100;
    const topPct = (l.y / comp.height) * 100;
    const wPct = Math.min(100, (l.width / comp.width) * (l.scale / 100) * 100);
    const hPct = Math.min(100, (l.height / comp.height) * (l.scale / 100) * 100);

    const anchorMap: Record<string, string> = {
      tl: '0% 0%',
      tc: '50% 0%',
      tr: '100% 0%',
      ml: '0% 50%',
      mc: '50% 50%',
      mr: '100% 50%',
      bl: '0% 100%',
      bc: '50% 100%',
      br: '100% 100%',
    };

    const baseStyle: React.CSSProperties = {
      left: `${leftPct}%`,
      top: `${topPct}%`,
      width: `${wPct}%`,
      height: `${hPct}%`,
      transform: `translate(-50%, -50%)`,
      opacity: l.opacity / 100,
      zIndex: idx + 1,
    };

    if (l.kind === 'solid') {
      return (
        <div
          key={l.id}
          onClick={(e) => onSelectLayer(l.id, e.shiftKey || e.metaKey || e.ctrlKey)}
          style={{ ...baseStyle, backgroundColor: l.color }}
          className={`absolute cursor-pointer transition-shadow ${
            isSelected ? 'ring-2 ring-[#2D8CEB] ring-inset' : ''
          }`}
        />
      );
    }

    if (l.kind === 'adjustment') {
      return (
        <div
          key={l.id}
          onClick={(e) => onSelectLayer(l.id, e.shiftKey || e.metaKey || e.ctrlKey)}
          style={baseStyle}
          className={`absolute cursor-pointer backdrop-contrast-110 backdrop-saturate-125 bg-white/5 border border-dashed ${
            isSelected ? 'border-[#2D8CEB]' : 'border-white/25'
          }`}
        >
          <span className="absolute top-2 left-2 text-[10px] font-mono text-white/70 bg-black/50 px-1.5 py-0.5 rounded">
            Adjustment
          </span>
        </div>
      );
    }

    if (l.kind === 'text') {
      return (
        <div
          key={l.id}
          onClick={(e) => onSelectLayer(l.id, e.shiftKey || e.metaKey || e.ctrlKey)}
          style={{
            ...baseStyle,
            width: 'auto',
            height: 'auto',
            transformOrigin: anchorMap[l.anchor] || '50% 50%',
          }}
          className={`absolute px-3 py-1 cursor-pointer select-none whitespace-nowrap font-display font-bold tracking-tight text-white ${
            isSelected ? 'outline-1 outline-[#2D8CEB] bg-[#2D8CEB]/10' : ''
          }`}
        >
          <span style={{ fontSize: `${Math.max(14, Math.round((l.fontSize || 80) * 0.28))}px` }}>
            {l.text || l.name}
          </span>
        </div>
      );
    }

    if (l.kind === 'shape-rect' || l.kind === 'shape-ellipse') {
      return (
        <div
          key={l.id}
          onClick={(e) => onSelectLayer(l.id, e.shiftKey || e.metaKey || e.ctrlKey)}
          style={{
            ...baseStyle,
            backgroundColor: l.color,
            borderRadius: l.kind === 'shape-ellipse' ? '9999px' : '12px',
          }}
          className={`absolute cursor-pointer shadow-md ${
            isSelected ? 'ring-2 ring-white/90' : ''
          }`}
        />
      );
    }

    if (l.kind === 'precomp') {
      return (
        <div
          key={l.id}
          onClick={(e) => onSelectLayer(l.id, e.shiftKey || e.metaKey || e.ctrlKey)}
          style={baseStyle}
          className={`absolute cursor-pointer border-2 border-dashed flex items-center justify-center bg-[#A855F7]/15 ${
            isSelected ? 'border-[#C084FC]' : 'border-[#A855F7]/60'
          }`}
        >
          <div className="text-center px-3 py-2 rounded bg-black/60 text-xs font-medium text-[#E9D5FF]">
            {l.name} ({l.nestedLayers?.length || 0} layers)
          </div>
        </div>
      );
    }

    if (l.kind === 'null' || l.kind === 'camera' || l.kind === 'light') {
      return (
        <div
          key={l.id}
          onClick={(e) => onSelectLayer(l.id, e.shiftKey || e.metaKey || e.ctrlKey)}
          style={baseStyle}
          className={`absolute cursor-pointer border border-dashed flex items-center justify-center text-[10px] font-mono ${
            l.kind === 'null'
              ? 'border-rose-400 text-rose-300 bg-rose-500/10'
              : l.kind === 'camera'
              ? 'border-amber-400 text-amber-300 bg-amber-500/10'
              : 'border-yellow-300 text-yellow-200 bg-yellow-400/10'
          } ${isSelected ? 'ring-2 ring-white/80' : ''}`}
        >
          {l.name}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex flex-col rounded-lg border border-[#30363D] bg-[#161B22] overflow-hidden">
      {/* Top Composition Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#1C2128] border-b border-[#30363D]">
        <div className="flex items-center gap-3 text-xs">
          <span className="font-semibold text-[#E6EDF3]">{comp.compName}</span>
          <span className="text-[#6E7681]">·</span>
          <span className="font-mono tabular-nums text-[#8B949E]">
            {comp.width}×{comp.height}
          </span>
          <span className="text-[#6E7681]">·</span>
          <span className="font-mono tabular-nums text-[#8B949E]">{comp.fps} fps</span>
          <span className="text-[#6E7681]">·</span>
          <span className="font-mono tabular-nums text-[#2D8CEB]">
            {formatTimecode(comp.playheadFrame, comp.fps)} (f{comp.playheadFrame})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="h-7 px-2.5 rounded text-xs font-medium text-[#C9D1D9] bg-[#21262D] border border-[#30363D] hover:bg-[#30363D] whitespace-nowrap cursor-pointer"
          >
            {comp.selectedIds.length === comp.layers.length ? 'Deselect All' : 'Select All'}
          </button>
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="h-7 px-2.5 rounded text-xs font-medium text-[#C9D1D9] bg-[#21262D] border border-[#30363D] hover:bg-[#30363D] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={onReset}
            className="h-7 px-2.5 rounded text-xs font-medium text-[#C9D1D9] bg-[#21262D] border border-[#30363D] hover:bg-[#30363D] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Comp
          </button>
        </div>
      </div>

      {/* 16:9 Composition Viewport Canvas */}
      <div className="p-4 bg-[#0D1117] border-b border-[#30363D]">
        <div className="relative w-full aspect-video max-h-[290px] mx-auto bg-[#080B10] border border-[#262C36] rounded overflow-hidden">
          {/* Subtle comp center crosshair */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-20">
            <div className="w-5 h-px bg-[#8B949E]" />
            <div className="h-5 w-px bg-[#8B949E] absolute" />
          </div>

          {visibleLayers.map((l, idx) => renderViewportLayer(l, idx))}

          {comp.layers.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-[#8B949E]">
              Composition empty. Use Add Solid or Add Text in the panel to create layers.
            </div>
          )}
        </div>
      </div>

      {/* Playhead Scrubber & Markers */}
      <div className="px-4 py-2.5 bg-[#1C2128] border-b border-[#30363D]">
        <div className="flex items-center gap-4">
          <span className="text-[11px] font-mono tabular-nums text-[#8B949E] w-16 shrink-0">
            f0 – f{comp.durationFrames}
          </span>
          <div className="relative flex-1 flex items-center">
            <input
              type="range"
              min={0}
              max={comp.durationFrames}
              value={comp.playheadFrame}
              onChange={(e) => onScrubFrame(Number(e.target.value))}
              aria-label="Scrub composition playhead"
              className="w-full accent-[#2D8CEB] cursor-pointer"
            />
            {comp.markers.map((m) => (
              <div
                key={`${m.frame}_${m.label}`}
                title={`${m.label} (f${m.frame})`}
                style={{ left: `${(m.frame / comp.durationFrames) * 100}%` }}
                className="absolute -top-2.5 -translate-x-1/2 pointer-events-none text-[9px] font-mono text-amber-400"
              >
                ▼
              </div>
            ))}
          </div>
          <span className="text-[11px] text-[#8B949E] whitespace-nowrap shrink-0">
            {comp.selectedIds.length} selected
            {comp.projectBinsOrganized ? ' · Bins organized' : ''}
          </span>
        </div>
      </div>

      {/* Interactive Timeline Layer Stack */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#30363D] bg-[#161B22] text-[11px] font-medium text-[#8B949E]">
              <th className="py-2 px-3 w-10 text-right font-mono">#</th>
              <th className="py-2 px-3">Layer Name</th>
              <th className="py-2 px-3 w-24">Parent</th>
              <th className="py-2 px-3 w-24">Switches</th>
              <th className="py-2 px-3 min-w-[200px]">Timeline Span (Click row to select, Shift+Click multi)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#21262D] text-xs">
            {comp.layers.map((layer, index) => {
              const isSel = selSet.has(layer.id);
              const parentObj = layer.parentId
                ? comp.layers.find((p) => p.id === layer.parentId)
                : null;
              const startPct = (layer.inFrame / comp.durationFrames) * 100;
              const widthPct = Math.max(
                2,
                ((layer.outFrame - layer.inFrame) / comp.durationFrames) * 100
              );

              return (
                <tr
                  key={layer.id}
                  onClick={(e) => onSelectLayer(layer.id, e.shiftKey || e.metaKey || e.ctrlKey)}
                  className={`h-10 cursor-pointer transition-colors ${
                    isSel ? 'bg-[#2D8CEB]/15' : 'hover:bg-[#1C2128]'
                  }`}
                >
                  <td className="px-3 text-right font-mono tabular-nums text-[#8B949E]">
                    {index + 1}
                  </td>
                  <td className="px-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: layer.labelColor }}
                      />
                      <span className="font-medium text-[#E6EDF3] truncate">
                        {layer.name}
                      </span>
                      <span className="text-[11px] text-[#8B949E] shrink-0">
                        · {layer.kind}
                      </span>
                      {layer.expressions.length > 0 && (
                        <span className="text-[11px] font-mono text-amber-400 shrink-0" title={layer.expressions.join(', ')}>
                          · expr
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 text-[11px] text-[#8B949E] truncate max-w-[110px]">
                    {parentObj ? parentObj.name : 'None'}
                  </td>
                  <td className="px-3">
                    <div className="flex items-center gap-1.5 text-[#8B949E]">
                      <span title="3D Layer" className={layer.is3D ? 'text-[#2D8CEB]' : 'opacity-25'}>
                        <Box className="w-3.5 h-3.5" />
                      </span>
                      <span title="Motion Blur" className={layer.motionBlur ? 'text-[#2D8CEB]' : 'opacity-25'}>
                        <Sparkles className="w-3.5 h-3.5" />
                      </span>
                      <span title="Shy Switch" className={layer.shy ? 'text-amber-400' : 'opacity-25'}>
                        <Eye className="w-3.5 h-3.5" />
                      </span>
                      <span title="Precomp" className={layer.kind === 'precomp' ? 'text-purple-400' : 'opacity-25'}>
                        <Layers className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </td>
                  <td className="px-3">
                    <div className="relative h-5 bg-[#0D1117] rounded border border-[#262C36] overflow-hidden">
                      {/* Layer duration bar */}
                      <div
                        style={{
                          left: `${startPct}%`,
                          width: `${widthPct}%`,
                          backgroundColor: layer.labelColor,
                        }}
                        className="absolute top-0.5 bottom-0.5 rounded-xs opacity-75"
                      />
                      {/* Keyframe diamonds */}
                      {layer.keyframeFrames.map((kf) => (
                        <div
                          key={kf}
                          title={`Keyframe f${kf}${layer.eased ? ' (Eased)' : ''}`}
                          style={{ left: `${(kf / comp.durationFrames) * 100}%` }}
                          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 rotate-45 ${
                            layer.eased ? 'bg-amber-300' : 'bg-white'
                          }`}
                        />
                      ))}
                      {/* Playhead line */}
                      <div
                        style={{ left: `${(comp.playheadFrame / comp.durationFrames) * 100}%` }}
                        className="absolute top-0 bottom-0 w-px bg-[#2D8CEB]"
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
