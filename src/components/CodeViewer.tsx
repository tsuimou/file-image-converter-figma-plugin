import React, { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface CodeViewerProps {
  isOpen: boolean;
  onClose: () => void;
}

const MANIFEST_CODE = `{
  "name": "File Porter",
  "id": "file-porter",
  "api": "1.0.0",
  "main": "code.js",
  "ui": "ui.html",
  "editorType": [
    "figma"
  ]
}`;

const UI_CODE = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; padding: 20px; text-align: center; }
    .dropzone { 
      border: 2px dashed #ccc; 
      padding: 40px; 
      border-radius: 8px;
      color: #666;
    }
  </style>
</head>
<body>
  <h2>Import Files</h2>
  <div class="dropzone" id="dropzone">
    Drag & Drop files here
  </div>

  <script>
    const dropzone = document.getElementById('dropzone');
    
    dropzone.ondragover = (e) => e.preventDefault();
    dropzone.ondrop = (e) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files);
      // In a real plugin, you'd process these files similarly 
      // to the web app and postMessage to the plugin code.
      parent.postMessage({ pluginMessage: { type: 'import-files', count: files.length } }, '*');
    };
  </script>
</body>
</html>`;

const CODE_TS = `figma.showUI(__html__, { width: 400, height: 600, themeColors: true });

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'create-image') {
    const { data, width, height, x, y } = msg;
    
    // Create rectangle to hold image
    const rect = figma.createRectangle();
    rect.resize(width, height);
    rect.x = x;
    rect.y = y;
    
    // Create image paint
    const image = figma.createImage(new Uint8Array(data));
    rect.fills = [{
      type: 'IMAGE',
      imageHash: image.hash,
      scaleMode: 'FILL'
    }];
    
    figma.viewport.scrollAndZoomIntoView([rect]);
  }
  
  // figma.closePlugin();
};`;

export const CodeViewer: React.FC<CodeViewerProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'manifest' | 'ui' | 'code'>('manifest');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const getCode = () => {
    switch (activeTab) {
      case 'manifest': return MANIFEST_CODE;
      case 'ui': return UI_CODE;
      case 'code': return CODE_TS;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCode());
    setCopied(true);
    toast.success('Code copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#141518] w-full max-w-3xl rounded-xl shadow-2xl border border-[#FFFFFF]/10 overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#FFFFFF]/5 bg-[#141518]">
          <div className="flex items-center gap-3">
             {/* Sketch Icon */}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[#5E6AD2]">
              <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 2H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
              <path d="M2 14h20" />
            </svg>
            <h3 className="font-sans text-lg font-medium text-[#E8E8E8]">Plugin Source Code</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-[#FFFFFF]/5 rounded-full transition-colors">
            <X className="w-5 h-5 text-[#8A8F98]" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#FFFFFF]/5 bg-[#0F1115]">
          {(['manifest', 'ui', 'code'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`
                px-6 py-3 text-xs font-medium transition-colors relative uppercase tracking-wider
                ${activeTab === tab ? 'text-[#E8E8E8]' : 'text-[#8A8F98] hover:text-[#E8E8E8]'}
              `}
            >
              {tab === 'manifest' ? 'manifest.json' : tab === 'ui' ? 'ui.html' : 'code.ts'}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#5E6AD2]" />
              )}
            </button>
          ))}
        </div>

        {/* Code Area */}
        <div className="flex-1 overflow-auto bg-[#0B0C0E] p-6 text-sm font-mono text-[#E8E8E8] relative group">
          <button
            onClick={handleCopy}
            className="absolute top-4 right-4 p-2 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 rounded-md transition-colors text-white opacity-0 group-hover:opacity-100"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
          <pre className="whitespace-pre-wrap leading-relaxed opacity-90">{getCode()}</pre>
        </div>
      </div>
    </div>
  );
};
