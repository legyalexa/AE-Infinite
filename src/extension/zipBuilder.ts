import JSZip from 'jszip';
import { ExtensionConfig, ExtensionPreset } from './extensionCatalog';
import { SoundItem } from './soundsCatalog';
import { buildHostJsx } from './hostJsx';
import {
  buildManifestXml,
  buildDebugFile,
  buildCsInterfaceJs,
  buildCepHtml,
  buildCepCss,
  buildCepAppJs,
  buildInstallReadme,
} from './cepClientFiles';
import { buildScriptUiPanel } from './scriptUiFallback';

export interface GeneratedFileEntry {
  path: string;
  language: 'xml' | 'html' | 'css' | 'javascript';
  content: string;
  description: string;
  isBinary?: boolean;
  base64Data?: string;
}

function parseDataUrl(dataUrl: string | null): { ext: string; base64: string } | null {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return null;
  let ext = match[1].toLowerCase();
  if (ext === 'jpeg') ext = 'jpg';
  if (ext === 'svg+xml') ext = 'svg';
  return { ext, base64: match[2] };
}

function parseAudioDataUrl(dataUrl: string): string | null {
  const idx = dataUrl.indexOf('base64,');
  if (idx === -1) return null;
  return dataUrl.slice(idx + 7);
}

export function getAllExtensionFiles(
  config: ExtensionConfig,
  presets: ExtensionPreset[],
  sfxItems: SoundItem[],
  songItems: SoundItem[]
): GeneratedFileEntry[] {
  const safeId = config.bundleId.replace(/[^a-zA-Z0-9._-]/g, '') || 'com.aeinfinite.panel';
  const parsedBg = parseDataUrl(config.bgImageDataUrl);
  const hasBg = Boolean(parsedBg);
  const bgExt = parsedBg?.ext || 'png';

  const entries: GeneratedFileEntry[] = [
    {
      path: `${safeId}/CSXS/manifest.xml`,
      language: 'xml',
      content: buildManifestXml(config),
      description: 'Adobe CEP 7.0 extension manifest targeting After Effects (AEFT 16.0–99.9).',
    },
    {
      path: `${safeId}/.debug`,
      language: 'xml',
      content: buildDebugFile(config),
      description: 'CEF remote debugging configuration.',
    },
    {
      path: `${safeId}/jsx/host.jsx`,
      language: 'javascript',
      content: buildHostJsx(),
      description: 'ES3-safe After Effects ExtendScript engine implementing 78+ tools.',
    },
    {
      path: `${safeId}/client/index.html`,
      language: 'html',
      content: buildCepHtml(config),
      description: 'Frosted panel UI with Edit, Curves, Extra, Presets, Utils, and Sounds tabs.',
    },
    {
      path: `${safeId}/client/style.css`,
      language: 'css',
      content: buildCepCss(config, hasBg, bgExt),
      description: 'Translucent glass styling with custom background image blur & dim controls.',
    },
    {
      path: `${safeId}/client/app.js`,
      language: 'javascript',
      content: buildCepAppJs(config, presets, sfxItems, songItems),
      description: 'Panel controller with Bezier graph editor, saved presets, Extra tools, and Sounds.',
    },
    {
      path: `${safeId}/client/CSInterface.js`,
      language: 'javascript',
      content: buildCsInterfaceJs(),
      description: 'Self-contained Adobe CEP CSInterface runtime bridge.',
    },
    {
      path: `ScriptUI_Panel/AE_Infinite_ScriptUI.jsx`,
      language: 'javascript',
      content: buildScriptUiPanel(config),
      description: 'Zero-config dockable ScriptUI .jsx fallback.',
    },
    {
      path: `INSTALL_README.txt`,
      language: 'html',
      content: buildInstallReadme(config),
      description: 'macOS & Windows install instructions for CEP and ScriptUI.',
    },
  ];

  if (parsedBg) {
    entries.push({
      path: `${safeId}/client/assets/custom-bg.${parsedBg.ext}`,
      language: 'html',
      content: `[Binary image asset: ${config.bgImageName || `custom-bg.${parsedBg.ext}`}]`,
      description: 'Uploaded custom panel background image bundled inside the extension.',
      isBinary: true,
      base64Data: parsedBg.base64,
    });
  }

  for (const s of [...sfxItems, ...songItems]) {
    entries.push({
      path: `${safeId}/client/assets/sounds/${s.downloadName}`,
      language: 'html',
      content: `[Audio MP3 asset: ${s.name}]`,
      description: `Bundled ${s.kind === 'sfx' ? 'sound effect' : 'song'} ready for preview, download, and AE import.`,
    });
  }

  return entries;
}

export async function downloadExtensionZip(
  config: ExtensionConfig,
  presets: ExtensionPreset[],
  sfxItems: SoundItem[],
  songItems: SoundItem[]
): Promise<{ fileName: string; fileCount: number; sizeKb: number }> {
  const zip = new JSZip();
  const safeId = config.bundleId.replace(/[^a-zA-Z0-9._-]/g, '') || 'com.aeinfinite.panel';
  const files = getAllExtensionFiles(config, presets, sfxItems, songItems);

  for (const file of files) {
    if (file.path.includes('/assets/sounds/')) continue;
    if (file.isBinary && file.base64Data) {
      zip.file(file.path, file.base64Data, { base64: true });
    } else {
      zip.file(file.path, file.content);
    }
  }

  // Bundle actual MP3 sound effects & any user-uploaded songs into client/assets/sounds/
  for (const item of [...sfxItems, ...songItems]) {
    const targetPath = `${safeId}/client/assets/sounds/${item.downloadName}`;
    if (item.url.startsWith('data:')) {
      const b64 = parseAudioDataUrl(item.url);
      if (b64) zip.file(targetPath, b64, { base64: true });
    } else {
      try {
        const resp = await fetch(item.url);
        if (resp.ok) {
          const buf = await resp.arrayBuffer();
          zip.file(targetPath, buf);
        }
      } catch {
        // Skip unreachable audio gracefully
      }
    }
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  const safeSlug = (config.extensionName || 'AE_Infinite')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_');
  const fileName = `${safeSlug}_Extension.zip`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);

  return {
    fileName,
    fileCount: files.length,
    sizeKb: Math.max(1, Math.round(blob.size / 1024)),
  };
}
