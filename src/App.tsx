import React, { useState, useCallback, useMemo } from 'react';
import { Toaster, toast } from 'sonner@2.0.3';
import { Dropzone } from './components/Dropzone';
import { PreviewGrid } from './components/PreviewGrid';
import { Toolbar } from './components/Toolbar';
import { CodeViewer } from './components/CodeViewer';
import { ProcessedFile, processPDF, processPSD, processImage, resizeImage } from './utils/fileHelpers';
import { Code } from 'lucide-react';

export default function App() {
  const [items, setItems] = useState<ProcessedFile[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [pdfScale, setPdfScale] = useState(3); // Default to best resolution (3x)
  const [isCodeOpen, setIsCodeOpen] = useState(false);

  const processFiles = async (files: File[], scale: number = 1) => {
    setIsProcessing(true);
    const newItems: ProcessedFile[] = [];

    for (const file of files) {
      try {
        const fileType = file.name.split('.').pop()?.toLowerCase();
        let result: ProcessedFile[] = [];

        if (fileType === 'pdf') {
          toast.info(`Processing PDF: ${file.name}...`);
          result = await processPDF(file, scale);
        } else if (fileType === 'ai') {
          toast.info(`Processing AI: ${file.name}...`);
          const pdfResult = await processPDF(file, scale);
          // Remap type to 'ai'
          result = pdfResult.map(item => ({ ...item, type: 'ai' }));
        } else if (fileType === 'psd') {
          toast.info(`Parsing PSD: ${file.name}...`);
          result = await processPSD(file);
        } else if (['png', 'jpg', 'jpeg', 'webp'].includes(fileType || '')) {
          result = await processImage(file);
        }

        // Auto-resize if oversized
        for (let i = 0; i < result.length; i++) {
          if (result[i].width > 4096 || result[i].height > 4096) {
            try {
              const newSrc = await resizeImage(result[i].src, 4096, 4096);
              const img = new Image();
              img.src = newSrc;
              await new Promise(r => img.onload = r);
              
              result[i] = {
                ...result[i],
                src: newSrc,
                width: img.width,
                height: img.height,
                wasResized: true
              };
              toast.info(`Auto-resized ${result[i].name} to fit Figma limits`);
            } catch (e) {
              console.error("Auto-resize failed", e);
            }
          }
        }

        newItems.push(...result);
      } catch (error) {
        console.error(error);
        toast.error(`Failed to process ${file.name}`);
      }
    }

    setItems(prev => [...prev, ...newItems]);
    setIsProcessing(false);
    
    if (newItems.length > 0) {
      toast.success(`Processed ${newItems.length} assets`);
      // Select new items by default
      const newIds = new Set(selectedIds);
      newItems.forEach(i => newIds.add(i.id));
      setSelectedIds(newIds);
    }
  };

  const handleFilesDropped = useCallback((files: File[]) => {
    processFiles(files, pdfScale);
  }, [pdfScale]);

  const handlePdfScaleChange = async (newScale: number) => {
    setPdfScale(newScale);
    
    // Find existing PDFs to re-process
    const pdfItems = items.filter(i => i.type === 'pdf' || i.type === 'ai');
    if (pdfItems.length === 0) return;

    const uniqueFiles = new Map<string, File>();
    pdfItems.forEach(item => {
      // Use name + size as a rough unique key for the file object since we don't have a file ID
      const key = `${item.originalFile.name}-${item.originalFile.size}`;
      if (!uniqueFiles.has(key)) {
        uniqueFiles.set(key, item.originalFile);
      }
    });

    // Remove old PDFs
    setItems(prev => prev.filter(i => i.type !== 'pdf' && i.type !== 'ai'));
    
    // Re-process
    await processFiles(Array.from(uniqueFiles.values()), newScale);
  };

  const handleToggleSelect = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleImport = () => {
    // Simulate sending to Figma
    console.log("Importing to Figma:", items.filter(i => selectedIds.has(i.id)));
    toast.success("Assets imported to Figma!");
    
    // In a real plugin, we would postMessage here
    // parent.postMessage({ pluginMessage: { type: 'import', items: ... } }, '*')
  };

  const hasPdf = useMemo(() => items.some(i => i.type === 'pdf' || i.type === 'ai'), [items]);
  
  const selectedItems = items.filter(i => selectedIds.has(i.id));
  const canImport = selectedItems.length > 0;
  const isPopulated = items.length > 0;

  return (
    <div className="min-h-screen bg-neutral-900 flex items-center justify-center font-sans p-8">
      {/* Plugin Window Simulator */}
      <div className={`
        bg-[#0F1115] text-[#E8E8E8] relative shadow-2xl rounded-lg border border-white/10 flex flex-col overflow-hidden ring-1 ring-black/50
        transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]
        ${isPopulated ? 'w-[800px] h-[600px]' : 'w-[400px] h-[600px]'}
      `}>
        <Toaster position="bottom-center" theme="dark" />
        
        {/* Header */}
        <header className="bg-[#0F1115]/80 backdrop-blur-md border-b border-[#FFFFFF]/5 py-4 px-4 flex items-center justify-center shrink-0 z-30">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="font-sans text-sm font-semibold tracking-tight text-[#E8E8E8] text-[20px]">File & Image Converter</h1>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex overflow-hidden">
          
          {!isPopulated ? (
            <div className="w-full h-full flex flex-col justify-center px-4 pb-12">
              <Dropzone onFilesDropped={handleFilesDropped} isProcessing={isProcessing} variant="hero" />
            </div>
          ) : (
            <>
              {/* Left Panel: Preview & Actions */}
              <div className="flex-1 flex flex-col relative bg-[#0F1115]">
                <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent pb-32">
                  <PreviewGrid
                    items={items}
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                  />
                </div>
                
                {/* Toolbar - Positioned within Left Panel */}
                <div className="absolute bottom-6 left-0 right-0 flex justify-center z-40 pointer-events-none">
                  <div className="pointer-events-auto shadow-2xl">
                    <Toolbar
                      hasPdf={hasPdf}
                      hasOversized={false}
                      isProcessing={isProcessing}
                      canImport={canImport}
                      pdfScale={pdfScale}
                      setPdfScale={handlePdfScaleChange}
                      onResizeAll={() => {}}
                      onImport={handleImport}
                    />
                  </div>
                </div>
              </div>

              {/* Right Panel: Upload Sidebar */}
              <div className="w-[240px] border-l border-[#FFFFFF]/5 bg-[#0F1115] relative z-20">
                 <Dropzone onFilesDropped={handleFilesDropped} isProcessing={isProcessing} variant="sidebar" />
              </div>
            </>
          )}
        </main>
        
        <CodeViewer isOpen={isCodeOpen} onClose={() => setIsCodeOpen(false)} />
      </div>
    </div>
  );
}
