import React from 'react';
import { Check, FileText, Layers, Image as ImageIcon } from 'lucide-react';
import { ProcessedFile } from '../utils/fileHelpers';

interface PreviewGridProps {
  items: ProcessedFile[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
}

export const PreviewGrid: React.FC<PreviewGridProps> = ({ items, selectedIds, onToggleSelect }) => {
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-4 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      {items.map((item) => {
        const isSelected = selectedIds.has(item.id);

        return (
          <div
            key={item.id}
            onClick={() => onToggleSelect(item.id)}
            className={`
              relative group rounded-lg overflow-hidden cursor-pointer transition-all duration-200
              border shadow-sm hover:shadow-lg hover:-translate-y-0.5
              ${isSelected 
                ? 'ring-1 ring-[#5E6AD2] border-[#5E6AD2] bg-[#1C1D21]' 
                : 'border-[#FFFFFF]/5 bg-[#141518] hover:border-[#FFFFFF]/10'
              }
            `}
          >
            {/* Selection Checkbox */}
            <div className={`
              absolute top-3 left-3 z-20 w-5 h-5 rounded border transition-colors duration-200 flex items-center justify-center
              ${isSelected 
                ? 'bg-[#5E6AD2] border-[#5E6AD2]' 
                : 'bg-[#141518]/80 backdrop-blur-sm border-[#FFFFFF]/20 group-hover:border-[#FFFFFF]/40'
              }
            `}>
              {isSelected && <Check className="w-3 h-3 text-white" />}
            </div>

            {/* Image Preview */}
            <div className="aspect-square w-full relative bg-[#0F1115] overflow-hidden">
              {/* Checkerboard pattern for transparency */}
              <div className="absolute inset-0 opacity-10" 
                style={{ backgroundImage: 'linear-gradient(45deg, #333 25%, transparent 25%), linear-gradient(-45deg, #333 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #333 75%), linear-gradient(-45deg, transparent 75%, #333 75%)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px' }} 
              />
              
              <img
                src={item.src}
                alt={item.name}
                className="w-full h-full object-contain p-4 relative z-10 transition-transform duration-500 group-hover:scale-105"
              />
              
              {/* Type Badge */}
              <div className="absolute bottom-2 left-2 bg-[#141518]/90 backdrop-blur-md px-2 py-1 rounded border border-[#FFFFFF]/5 text-[10px] font-medium text-[#8A8F98] uppercase tracking-wide flex items-center gap-1 shadow-sm">
                {(item.type === 'pdf' || item.type === 'ai') && <FileText className="w-3 h-3" />}
                {item.type === 'psd' && <Layers className="w-3 h-3" />}
                {item.type === 'image' && <ImageIcon className="w-3 h-3" />}
                {item.type.toUpperCase()}
                {item.pageNumber && ` · P${item.pageNumber}`}
              </div>
            </div>

            {/* Metadata Footer */}
            <div className="p-3 border-t border-[#FFFFFF]/5">
              <p className="text-sm font-medium text-[#E8E8E8] truncate mb-1">{item.name}</p>
              <div className="flex justify-between items-center text-xs text-[#8A8F98]">
                <span className="font-mono opacity-80">{Math.round(item.width)} × {Math.round(item.height)}</span>
                {item.wasResized ? (
                  <span className="text-[#5E6AD2] flex items-center gap-1 font-medium">
                    Auto-Resized
                  </span>
                ) : (
                  <span className="text-[#8A8F98] flex items-center gap-1">
                    Ready
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
