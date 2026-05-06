'use client';

import React, { useMemo } from 'react';
import { Reorder, useDragControls, AnimatePresence, motion } from 'framer-motion';
import { CanvasElement, ElementType } from '@/types/wedding';
import { 
  Type, 
  Image as ImageIcon, 
  MapPin, 
  BookOpen, 
  Send, 
  GripVertical,
  Layers,
  MousePointer2
} from 'lucide-react';

interface LayerPanelProps {
  elements: CanvasElement[];
  onReorder: (newElements: CanvasElement[]) => void;
  selectedId?: string | null;
  onSelect: (id: string) => void;
}

// Map Icon dựa trên ElementType
const ICON_MAP: Record<ElementType, React.ElementType> = {
  TEXT: Type,
  IMAGE: ImageIcon,
  MAP: MapPin,
  PHOTO_ALBUM: Layers,
  GUESTBOOK: BookOpen,
  RSVP_FORM: Send,
};

export default function LayerPanel({ 
  elements, 
  onReorder, 
  selectedId, 
  onSelect 
}: LayerPanelProps) {

  /**
   * LOGIC XỬ LÝ Z-INDEX:
   * - Trong DB/Canvas: zIndex càng cao phần tử càng nằm trên.
   * - Trong Layer Panel: Phần tử trên cùng danh sách là phần tử "nằm trên cùng" (zIndex cao nhất).
   * -> Ta cần đảo ngược mảng để hiển thị và đảo ngược lại khi lưu.
   */
  const displayElements = useMemo(() => 
    [...elements].sort((a, b) => b.zIndex - a.zIndex),
    [elements]
  );

  const handleReorder = (reorderedList: CanvasElement[]) => {
    // Cập nhật lại zIndex dựa trên vị trí mới (phần tử đầu list có zIndex cao nhất)
    const newElements = reorderedList.map((el, index) => ({
      ...el,
      zIndex: reorderedList.length - index
    }));
    
    // Sắp xếp lại theo zIndex tăng dần trước khi trả về state tổng để đồng bộ DB
    onReorder([...newElements].sort((a, b) => a.zIndex - b.zIndex));
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0c] border-l border-white/5 w-64 select-none">
      {/* Header */}
      <div className="p-4 h-14 border-b border-white/5 flex items-center justify-between bg-black/20 shrink-0">
        <div className="flex items-center gap-2">
          <Layers className="text-yellow-500" size={16} />
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-100">
            Layers Panel
          </h3>
        </div>
        <span className="text-[9px] font-mono font-bold bg-white/5 text-zinc-500 px-2 py-0.5 rounded-md border border-white/5">
          {elements.length}
        </span>
      </div>

      {/* Layer List Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
        <AnimatePresence mode="popLayout">
          {elements.length > 0 ? (
            <Reorder.Group 
              axis="y" 
              values={displayElements} 
              onReorder={handleReorder}
              className="space-y-2"
            >
              {displayElements.map((item) => (
                <LayerItem 
                  key={item.id} 
                  item={item} 
                  isSelected={selectedId === item.id}
                  onSelect={() => onSelect(item.id)}
                />
              ))}
            </Reorder.Group>
          ) : (
            <div className="h-full flex flex-col items-center justify-center opacity-20 py-20">
              <MousePointer2 size={32} className="mb-4 text-zinc-600" />
              <p className="text-[10px] uppercase font-black tracking-widest text-center">
                Chưa có lớp dữ liệu
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer / Context Guide */}
      <div className="p-4 bg-black/40 border-t border-white/5">
        <div className="flex items-center gap-2 text-zinc-600">
          <GripVertical size={12} />
          <p className="text-[8px] uppercase font-bold tracking-tighter">
            Kéo để thay đổi thứ tự ưu tiên hiển thị
          </p>
        </div>
      </div>
    </div>
  );
}

// Sub-component cho từng Layer Item
function LayerItem({ 
  item, 
  isSelected, 
  onSelect 
}: { 
  item: CanvasElement; 
  isSelected: boolean; 
  onSelect: () => void;
}) {
  const controls = useDragControls();
  const Icon = ICON_MAP[item.type] || Type;

  // Rút gọn text nội dung để hiển thị layer name
  const layerLabel = useMemo(() => {
    if (item.settings.content) return item.settings.content;
    if (item.type === 'IMAGE') return 'Untitled Image';
    return `${item.type.replace('_', ' ')} Layer`;
  }, [item.type, item.settings.content]);

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`
        group relative flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all duration-200
        border ${isSelected 
          ? 'bg-yellow-500/10 border-yellow-500/40 shadow-lg shadow-yellow-500/5' 
          : 'bg-white/[0.02] border-white/5 hover:border-white/10 hover:bg-white/[0.04]'}
      `}
      onClick={onSelect}
    >
      {/* Handle Kéo thả */}
      <div 
        onPointerDown={(e) => controls.start(e)}
        className={`cursor-grab active:cursor-grabbing p-1 transition-colors ${
          isSelected ? 'text-yellow-500/60' : 'text-zinc-700 group-hover:text-zinc-500'
        }`}
      >
        <GripVertical size={14} />
      </div>

      {/* Thumbnail/Icon representation */}
      <div className={`
        w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors
        ${isSelected ? 'bg-yellow-500 text-black shadow-inner' : 'bg-zinc-900 text-zinc-500'}
      `}>
        <Icon size={14} strokeWidth={2.5} />
      </div>

      {/* Layer Meta Info */}
      <div className="flex flex-col flex-1 min-w-0">
        <span className={`text-[10px] font-black truncate uppercase tracking-tight ${
          isSelected ? 'text-white' : 'text-zinc-400'
        }`}>
          {layerLabel}
        </span>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[8px] text-zinc-600 font-mono font-bold">
            Z:{item.zIndex}
          </span>
          <span className="text-zinc-800 text-[8px]">|</span>
          <span className="text-[8px] text-zinc-600 font-mono font-bold uppercase">
             W:{item.settings.width}%
          </span>
        </div>
      </div>

      {/* Active Indicator Bar */}
      {isSelected && (
        <motion.div 
          layoutId="active-indicator"
          className="absolute right-0 top-1/4 bottom-1/4 w-1 bg-yellow-500 rounded-l-full"
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      )}
    </Reorder.Item>
  );
}