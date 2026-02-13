import React from 'react';
import { ArrowUpRight, Maximize2, Loader2, Download } from 'lucide-react';

interface ToolbarProps {
  hasPdf: boolean;
  hasOversized: boolean;
  isProcessing: boolean;
  canImport: boolean;
  pdfScale: number;
  setPdfScale: (scale: number) => void;
  onResizeAll: () => void;
  onImport: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  hasPdf,
  hasOversized,
  isProcessing,
  canImport,
  pdfScale,
  setPdfScale,
  onResizeAll,
  onImport
}) => {
  return (
      <button
        onClick={onImport}
        disabled={!canImport || isProcessing}
        className={`
          flex items-center gap-2.5 px-8 py-3 rounded-xl text-[15px] font-semibold transition-all shadow-2xl shadow-black/50
          ${canImport && !isProcessing
            ? 'bg-[#5E6AD2] text-white hover:bg-[#4C56B5] shadow-[#5E6AD2]/20 hover:shadow-[#5E6AD2]/40 cursor-pointer transform hover:-translate-y-0.5' 
            : 'bg-[#2C2D31] text-[#8A8F98] cursor-not-allowed border border-[#FFFFFF]/5'
          }
        `}
      >
        {isProcessing ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5"
          >
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
            <polyline points="14 2 14 8 20 8" />
            <path d="M9 15h6" />
            <path d="m12 12 3 3-3 3" />
          </svg>
        )}
        Convert
      </button>
  );
};
