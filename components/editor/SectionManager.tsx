'use client';

import React from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { 
  Plus, Image as ImageIcon, Trash2, GripVertical, 
  Layers, Film, AlertCircle, CheckCircle2, Palette,
  ChevronRight, MousePointer2
} from 'lucide-react';
import { Section } from '@/types/wedding';

interface Props {
  sections: Section[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onAddSection: () => void;
  onDeleteSection: (id: string) => void;
  onUpdateSection: (id: string, updates: Partial<Section>) => void;
  onReorder: (newOrder: Section[]) => void; // Thêm tính năng đổi thứ tự
}

export default function SectionManager({ 
  sections = [], 
  activeId, 
  onSelect, 
  onAddSection, 
  onDeleteSection,
  onUpdateSection,
  onReorder
}: Props) {

  const MAX_SECTIONS = 15;
  const isLimitReached = sections.length >= MAX_SECTIONS;

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Hành động này sẽ xóa vĩnh viễn trang này và các thành phần bên trong. Tiếp tục?')) {
      onDeleteSection(id);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#08080a] border-r border-white/5 z-30 select-none shadow-2xl">
      
      {/* HEADER: Cao cấp hơn với hiệu ứng Glow */}
      <div className="p-5 h-20 border-b border-white/5 flex items-center justify-between bg-black/40 backdrop-blur-xl shrink-0">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-yellow-500/10 rounded-lg">
              <Layers className="w-4 h-4 text-yellow-500" />
            </div>
            <h3 className="text-[11px] uppercase text-white font-black tracking-[0.2em]">
              Storyboard
            </h3>
          </div>
          <span className="text-[9px] text-zinc-500 uppercase mt-1.5 font-bold tracking-widest flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-yellow-500 animate-pulse" />
            {sections.length} / {MAX_SECTIONS} Pages
          </span>
        </div>

        <motion.button 
          whileHover={!isLimitReached ? { scale: 1.05, boxShadow: "0 0 15px rgba(234, 179, 8, 0.3)" } : {}}
          whileTap={!isLimitReached ? { scale: 0.95 } : {}}
          onClick={onAddSection}
          disabled={isLimitReached}
          className={`group flex items-center justify-center w-10 h-10 rounded-xl transition-all ${
            isLimitReached 
            ? 'bg-zinc-900 text-zinc-700 cursor-not-allowed border border-white/5' 
            : 'bg-yellow-500 text-black hover:bg-yellow-400 shadow-lg'
          }`}
        >
          <Plus className="w-5 h-5 stroke-[3px]" />
        </motion.button>
      </div>

      {/* SECTION LIST: Hỗ trợ Kéo thả mượt mà */}
      <div className="flex-1 overflow-y-auto custom-scrollbar bg-gradient-to-b from-transparent to-black/30">
        <Reorder.Group 
          axis="y" 
          values={sections} 
          onReorder={onReorder}
          className="p-4 space-y-4"
        >
          <AnimatePresence mode="popLayout">
            {sections.map((section, index) => {
              const isActive = activeId === section.id;
              const isColorBg = section.bg_type === 'color' || !section.bg_url;
              
              return (
                <Reorder.Item
                  key={section.id}
                  value={section}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  onClick={() => onSelect(section.id)}
                  className={`group relative rounded-2xl border transition-all duration-500 cursor-pointer overflow-hidden ${
                    isActive 
                      ? 'border-yellow-500/60 bg-yellow-500/[0.04] ring-1 ring-yellow-500/20' 
                      : 'border-white/5 hover:border-white/20 bg-[#0c0c0e]'
                  }`}
                >
                  {/* Thumbnail Preview */}
                  <div className="relative aspect-[9/11] overflow-hidden">
                    <div 
                      className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
                      style={isColorBg ? { backgroundColor: section.bg_color || '#050505' } : {}}
                    >
                      {section.bg_url && section.bg_type !== 'color' ? (
                        <div className="w-full h-full relative">
                          {section.bg_type === 'video' ? (
                            <video src={section.bg_url} className="w-full h-full object-cover opacity-40 blur-[1px]" muted />
                          ) : (
                            <img src={section.bg_url} alt="" className="w-full h-full object-cover opacity-40 blur-[1px]" />
                          )}
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 opacity-10">
                           <Palette className="w-8 h-8 text-white" />
                        </div>
                      )}
                    </div>
                    
                    {/* UI Overlay Content */}
                    <div className="absolute inset-0 p-3.5 flex flex-col justify-between bg-gradient-to-t from-black via-black/20 to-transparent">
                      <div className="flex justify-between items-start">
                         <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black border backdrop-blur-md transition-all ${
                           isActive 
                            ? 'bg-yellow-500 text-black border-yellow-500' 
                            : 'bg-black/60 text-zinc-400 border-white/10 group-hover:border-white/30'
                         }`}>
                           {index + 1 < 10 ? `0${index + 1}` : index + 1}
                         </div>
                         
                         <div className="flex items-center gap-1.5">
                            <button 
                              onClick={(e) => handleDelete(e, section.id)}
                              className="p-2 bg-black/60 hover:bg-red-500 text-white/40 hover:text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all border border-white/5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <div className="p-2 cursor-grab active:cursor-grabbing text-white/20 group-hover:text-white/60 transition-colors">
                              <GripVertical className="w-4 h-4" />
                            </div>
                         </div>
                      </div>

                      {/* Footer Thumbnail: Type & Color Picker */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                           <span className={`text-[8px] font-black uppercase tracking-widest ${isActive ? 'text-yellow-500' : 'text-zinc-500'}`}>
                             {section.bg_type === 'video' ? 'Motion' : isColorBg ? 'Layout 0' : 'Static'}
                           </span>
                        </div>

                        <div className="relative w-6 h-6 rounded-full border-2 border-white/20 overflow-hidden shadow-inner group/color transition-transform group-hover:scale-110">
                           <div 
                             className="w-full h-full"
                             style={{ backgroundColor: section.bg_color || '#050505' }}
                           />
                           <input 
                              type="color" 
                              className="absolute inset-0 opacity-0 cursor-pointer scale-150"
                              value={section.bg_color || '#050505'}
                              onChange={(e) => {
                                e.stopPropagation();
                                onUpdateSection(section.id, { 
                                  bg_color: e.target.value,
                                  bg_type: 'color' 
                                });
                              }}
                            />
                        </div>
                      </div>
                    </div>

                    {/* Active Gradient Border (Bottom) */}
                    {isActive && (
                      <motion.div 
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-600 shadow-[0_-5px_15px_rgba(234,179,8,0.5)]" 
                      />
                    )}
                  </div>
                </Reorder.Item>
              );
            })}
          </AnimatePresence>
        </Reorder.Group>
      </div>

      {/* FOOTER: Monitor Hiệu năng & Hướng dẫn */}
      <div className="p-5 bg-[#0a0a0c] border-t border-white/5 space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${sections.length >= 12 ? "bg-red-500 animate-ping" : "bg-emerald-500"}`} />
            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Sức tải hệ thống</span>
          </div>
          <span className={`text-[10px] font-mono font-bold ${sections.length >= 12 ? "text-red-500" : "text-white"}`}>
            {Math.round((sections.length / MAX_SECTIONS) * 100)}%
          </span>
        </div>

        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden p-[2px]">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${(sections.length / MAX_SECTIONS) * 100}%` }}
            className={`h-full rounded-full shadow-[0_0_10px] transition-all duration-500 ${
              sections.length >= 12 
                ? "bg-red-500 shadow-red-500/40" 
                : "bg-yellow-500 shadow-yellow-500/40"
            }`}
          />
        </div>

        <div className="flex items-center gap-3 p-3 bg-white/[0.02] rounded-xl border border-white/5 group hover:bg-white/[0.04] transition-colors">
            <MousePointer2 className="w-4 h-4 text-zinc-600 group-hover:text-yellow-500 transition-colors" />
            <p className="text-[8px] text-zinc-500 font-bold leading-relaxed uppercase">
              Mẹo: Nhấn giữ <span className="text-zinc-300">Grip</span> để kéo trang thay đổi hành trình khách mời.
            </p>
        </div>
      </div>
    </div>
  );
}