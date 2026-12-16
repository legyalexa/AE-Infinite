import React, { useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { GeneratedFileEntry } from '../extension/zipBuilder';

interface SourceCodeInspectorProps {
  files: GeneratedFileEntry[];
}

export const SourceCodeInspector: React.FC<SourceCodeInspectorProps> = ({ files }) => {
  const [activePath, setActivePath] = useState(files[2]?.path || files[0]?.path || '');
  const [copied, setCopied] = useState(false);

  const selectedFile = files.find((f) => f.path === activePath) || files[0];

  const handleCopy = async () => {
    if (!selectedFile) return;
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 rounded-lg border border-[#30363D] bg-[#161B22] overflow-hidden">
      {/* File Tree Sidebar */}
      <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#30363D] bg-[#12161C] p-3 space-y-1">
        <div className="px-2 py-1.5 text-xs font-medium text-[#8B949E]">
          ZIP Archive Contents ({files.length} files)
        </div>
        {files.map((file) => {
          const active = file.path === selectedFile?.path;
          return (
            <button
              key={file.path}
              type="button"
              onClick={() => setActivePath(file.path)}
              className={`w-full text-left px-2.5 py-2 rounded text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#2D8CEB]/15 text-white border border-[#2D8CEB]/40'
                  : 'text-[#C9D1D9] hover:bg-[#1C2128] border border-transparent'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5 text-[#8B949E] shrink-0" />
              <span className="font-mono text-[11px] truncate">{file.path}</span>
            </button>
          );
        })}
      </div>

      {/* Code Viewer */}
      <div className="lg:col-span-8 flex flex-col min-w-0">
        {selectedFile && (
          <>
            <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-[#1C2128] border-b border-[#30363D]">
              <div className="min-w-0">
                <div className="text-xs font-mono text-[#E6EDF3] truncate">
                  {selectedFile.path}
                </div>
                <div className="text-[11px] text-[#8B949E] truncate">
                  {selectedFile.description}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="h-8 px-3 rounded text-xs font-medium bg-[#21262D] border border-[#30363D] text-[#E6EDF3] hover:bg-[#30363D] flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy File'}
              </button>
            </div>
            <pre className="p-4 text-[12px] leading-relaxed font-mono text-[#C9D1D9] bg-[#0D1117] overflow-auto max-h-[440px]">
              <code>{selectedFile.content}</code>
            </pre>
          </>
        )}
      </div>
    </div>
  );
};
