import React, { useCallback, useState } from 'react';
import { Upload, FileType, Image as ImageIcon } from 'lucide-react';

interface DropzoneProps {
  onFilesDropped: (files: File[]) => void;
  isProcessing: boolean;
  variant?: 'hero' | 'sidebar';
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFilesDropped, isProcessing, variant = 'hero' }) => {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesDropped(Array.from(e.dataTransfer.files));
    }
  }, [onFilesDropped]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesDropped(Array.from(e.target.files));
    }
  }, [onFilesDropped]);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        group cursor-pointer
        transition-all duration-300 ease-out
        flex flex-col items-center text-center
        ${variant === 'sidebar'
          ? 'h-full w-full justify-center bg-[#0F1115] hover:bg-[#141518]' 
          : 'relative border border-dashed rounded-xl px-6 py-12 min-h-[300px] justify-center border-[#FFFFFF]/10 bg-[#141518]/50 hover:border-2 hover:border-[#5E6AD2]/50 hover:bg-[#141518]'
        }
        ${isDragActive 
          ? 'border-[#5E6AD2] bg-[#5E6AD2]/5' 
          : ''
        }
        ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
      `}
    >
      <input
        type="file"
        multiple
        accept=".pdf,.psd,.png,.jpg,.jpeg,.webp,.ai"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={handleFileInput}
        disabled={isProcessing}
      />
      
      {variant === 'hero' && (
        <div className={`transition-transform duration-300 ${isDragActive ? 'scale-110' : 'group-hover:scale-105'}`}>
          <div className={`
            w-16 h-16 rounded-full flex items-center justify-center mb-6 shadow-sm border
            ${isDragActive 
              ? 'bg-[#5E6AD2]/10 border-[#5E6AD2]/20' 
              : 'bg-[#1C1D21] border-[#FFFFFF]/5 group-hover:border-[#5E6AD2]/20'
            }
          `}>
            <Upload className={`w-8 h-8 ${isDragActive ? 'text-[#5E6AD2]' : 'text-[#8A8F98] group-hover:text-[#E8E8E8]'}`} />
          </div>
        </div>
      )}

      {variant === 'sidebar' ? (
         <div className="flex flex-col items-center gap-4 px-4">
            <div className={`
              w-12 h-12 rounded-full flex items-center justify-center shadow-sm border
              ${isDragActive 
                ? 'bg-[#5E6AD2]/10 border-[#5E6AD2]/20' 
                : 'bg-[#1C1D21] border-[#FFFFFF]/5 group-hover:border-[#5E6AD2]/20'
              }
            `}>
               <Upload className={`w-6 h-6 ${isDragActive ? 'text-[#5E6AD2]' : 'text-[#8A8F98] group-hover:text-[#E8E8E8]'}`} />
            </div>
            <div>
               <h3 className="font-sans font-medium text-sm text-[#E8E8E8] mb-1">
                  {isDragActive ? 'Drop files' : 'Add files'}
               </h3>
               <p className="text-[#8A8F98] text-xs">or click to browse</p>
            </div>
         </div>
      ) : (
        <>
          <h3 className="font-sans font-medium text-xl text-[#E8E8E8] mb-2">
            {isDragActive ? 'Drop to import' : 'Import Designs'}
          </h3>
          
          <p className="text-[#8A8F98] max-w-sm text-sm leading-relaxed mb-8">
            Drag & drop files to convert or resize.
          </p>

          <div className="flex gap-4 text-xs font-medium text-[#8A8F98]/60 uppercase tracking-wider">
            <span className="flex items-center gap-1"><FileType className="w-3 h-3" /> PDF · AI</span>
            <span className="flex items-center gap-1"><FileType className="w-3 h-3" /> PSD</span>
            <span className="flex items-center gap-1"><ImageIcon className="w-3 h-3" /> PNG · JPG · WebP</span>
          </div>
        </>
      )}
    </div>
  );
};
