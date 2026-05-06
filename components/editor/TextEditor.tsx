'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Type, Move, ALargeSmall, AlignLeft, AlignCenter, AlignRight, 
  Layers, Maximize2 
} from 'lucide-react';
import { CanvasElement, ElementSettings } from '@/types/wedding';

// File: TextEditor.tsx

interface Props {
  selectedElement: CanvasElement;
  // SỬA TẠI ĐÂY: Bỏ tham số id: string
  onUpdate: (updates: Partial<CanvasElement>) => void; 
}

const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
  <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
    <Icon className="w-3.5 h-3.5 text-yellow-500" />
    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-[0.15em]">{title}</label>
  </div>
);

export default function TextEditor({ selectedElement, onUpdate }: Props) {
  if (!selectedElement) return null;

  // Helper cập nhật settings (Đảm bảo giữ width bắt buộc)
  const updateSettings = (newSettings: Partial<ElementSettings>) => {
    onUpdate( {
      settings: { 
        ...selectedElement.settings, 
        ...newSettings 
      } as ElementSettings
    });
  };

  // Helper cập nhật tọa độ gốc (x, y, zIndex)
  const handleRootChange = (key: 'x' | 'y' | 'zIndex', value: number) => {
    onUpdate( { [key]: value });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-8 pb-16"
    >
      {/* SECTION 1: NỘI DUNG VĂN BẢN */}
      <div className="space-y-3">
        <SectionHeader icon={Type} title="Nội dung hiển thị" />
        <textarea 
          value={selectedElement.settings?.content || ''}
          onChange={(e) => updateSettings({ content: e.target.value })}
          className="w-full h-32 bg-white/[0.02] border border-white/10 rounded-2xl p-4 text-[12px] text-zinc-200 outline-none focus:border-yellow-500/40 transition-all resize-none shadow-inner custom-scrollbar leading-relaxed"
          placeholder="Viết lời nhắn gửi của bạn..."
        />
      </div>

      {/* SECTION 2: TYPOGRAPHY (% SCALE) */}
      <div className="space-y-6 pt-2">
        <SectionHeader icon={ALargeSmall} title="Thiết kế Typography" />
        
        <div className="grid grid-cols-2 gap-5">
          <div className="space-y-3">
            <label className="text-[8px] text-zinc-500 uppercase font-black flex justify-between">
              Cỡ chữ <span>{selectedElement.settings?.fontSize}%</span>
            </label>
            <input 
              type="range" 
              min="0.5" max="15" step="0.1"
              className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
              value={selectedElement.settings?.fontSize || 2.5}
              onChange={(e) => updateSettings({ fontSize: parseFloat(e.target.value) })} 
            />
          </div>

          <div className="space-y-3">
            <label className="text-[8px] text-zinc-500 uppercase font-black">Màu chữ</label>
            <div className="flex items-center gap-3 bg-white/[0.03] p-1.5 rounded-xl border border-white/5">
              <input 
                type="color" 
                value={selectedElement.settings?.color || '#ffffff'}
                onChange={(e) => updateSettings({ color: e.target.value })}
                className="w-6 h-6 bg-transparent cursor-pointer rounded-md border-none overflow-hidden"
              />
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-tighter">
                {selectedElement.settings?.color || '#FFFFFF'}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Phông chữ nghệ thuật</label>
          <select 
            value={selectedElement.settings?.fontFamily || 'Inter'}
            onChange={(e) => updateSettings({ fontFamily: e.target.value })}
            className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3.5 text-[11px] text-zinc-300 outline-none focus:border-yellow-500/50 appearance-none cursor-pointer"
          >
            <option value="Playfair Display">Playfair Display (Sang trọng)</option>
            <option value="Dancing Script">Dancing Script (Mềm mại)</option>
            <option value="Montserrat">Montserrat (Hiện đại)</option>
            <option value="Inter">Inter (Cơ bản)</option>
            <option value="Quicksand">Quicksand (Trẻ trung)</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <div className="space-y-3">
            <label className="text-[8px] text-zinc-500 uppercase font-black">Giãn dòng</label>
            <input 
              type="number" step="0.1" min="0.5" max="3"
              className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3 text-[11px] text-white focus:border-yellow-500 outline-none transition-all"
              value={selectedElement.settings?.lineHeight || 1.4}
              onChange={(e) => updateSettings({ lineHeight: parseFloat(e.target.value) })}
            />
          </div>
          <div className="space-y-3">
            <label className="text-[8px] text-zinc-500 uppercase font-black text-center block">Căn lề</label>
            <div className="flex bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden p-1 gap-1">
              {[
                { val: 'left', icon: AlignLeft },
                { val: 'center', icon: AlignCenter },
                { val: 'right', icon: AlignRight }
              ].map((item) => (
                <button
                  key={item.val}
                  onClick={() => updateSettings({ textAlign: item.val as any })}
                  className={`flex-1 flex justify-center py-2 rounded-lg transition-all ${
                    selectedElement.settings?.textAlign === item.val 
                    ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20' 
                    : 'text-zinc-600 hover:bg-white/5'
                  }`}
                >
                  <item.icon size={14} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: LAYOUT & POSITION (% UNITS) */}
      <div className="space-y-6 pt-2">
        <SectionHeader icon={Move} title="Bố cục & Tọa độ (%)" />
        <div className="grid grid-cols-2 gap-x-5 gap-y-6">
          <div className="space-y-2">
            <label className="text-[8px] text-zinc-500 uppercase font-black flex items-center gap-1.5">
              <Move size={10} className="text-zinc-700"/> Tọa độ X
            </label>
            <input 
              type="number" min="0" max="100"
              className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3 text-[11px] text-white focus:border-yellow-500/50 outline-none"
              value={selectedElement.x}
              onChange={(e) => handleRootChange('x', Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[8px] text-zinc-500 uppercase font-black flex items-center gap-1.5">
              <Move size={10} className="text-zinc-700 rotate-90"/> Tọa độ Y
            </label>
            <input 
              type="number" min="0" max="100"
              className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3 text-[11px] text-white focus:border-yellow-500/50 outline-none"
              value={selectedElement.y}
              onChange={(e) => handleRootChange('y', Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
            />
          </div>
          <div className="space-y-2">
             <label className="text-[8px] text-zinc-500 uppercase font-black flex items-center gap-1.5">
               <Maximize2 size={10} className="text-zinc-700"/> Độ rộng
             </label>
             <input 
              type="number" min="10" max="100"
              className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3 text-[11px] text-white focus:border-yellow-500 outline-none"
              value={selectedElement.settings?.width || 80}
              onChange={(e) => updateSettings({ width: Math.min(100, Math.max(10, parseInt(e.target.value) || 10)) })}
            />
          </div>
          <div className="space-y-2">
             <label className="text-[8px] text-zinc-500 uppercase font-black flex items-center gap-1.5">
               <Layers size={10} className="text-zinc-700"/> Thứ tự lớp
             </label>
             <input 
              type="number" min="1"
              className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3 text-[11px] text-white focus:border-yellow-500 outline-none"
              value={selectedElement.zIndex || 1}
              onChange={(e) => handleRootChange('zIndex', parseInt(e.target.value) || 1)}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}