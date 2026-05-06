'use client';

import React, { useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Section, CanvasElement, ElementType } from '@/types/wedding';

// Modules con
import LayerPanel from './LayerPanel';
import DraggableWrapper from './DraggableWrapper';
import SafeZoneOverlay from './SafeZoneOverlay';
import CanvasSkeleton from '../viewer/CanvasSkeleton';
import DynamicElement from '../shared/DynamicElement';

interface Props {
  section: Section;
  selectedElementId: string | null;
  showSafeZone: boolean;
  themeColor: string; 
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<CanvasElement>) => void;
  onDeleteElement: (id: string) => void;
  onReorderElements: (newElements: CanvasElement[]) => void;
  onAddElement: (type: ElementType) => void;
  onOpenLibrary?: () => void;
}

export default function EditorWorkspace({
  section,
  selectedElementId,
  showSafeZone,
  themeColor,
  onSelectElement,
  onUpdateElement,
  onDeleteElement,
  onReorderElements,
}: Props) {
  const containerId = `workspace-container-${section.id}`;

  // 1. Sắp xếp các phần tử theo zIndex để hiển thị lớp đúng
  const sortedElements = useMemo(() => {
    return [...(section.elements || [])].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
  }, [section.elements]);

  // 2. Phím tắt: Delete/Backspace (Đã fix type id)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedElementId) return;
      const target = e.target as HTMLElement;
      const isTyping = target.tagName === 'INPUT' || 
                       target.tagName === 'TEXTAREA' || 
                       target.isContentEditable;

      if ((e.key === 'Delete' || e.key === 'Backspace') && !isTyping) {
        e.preventDefault();
        onDeleteElement(selectedElementId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementId, onDeleteElement]);

  return (
    <div className="flex h-full w-full bg-[#050505] overflow-hidden select-none">
      
      {/* SIDEBAR TRÁI: Quản lý Layer */}
      <aside className="w-64 h-full z-30 border-r border-white/5 bg-zinc-950/50 backdrop-blur-xl shrink-0">
        <LayerPanel 
          elements={section.elements} 
          selectedId={selectedElementId || undefined} 
          onSelect={(id: string) => onSelectElement(id)} // Fix implicit any
          onReorder={onReorderElements} 
        />
      </aside>

      {/* CANVAS CHÍNH */}
      <main 
        className="flex-1 relative flex items-center justify-center p-6 lg:p-10 bg-[#080808] overflow-hidden"
        onClick={(e) => e.target === e.currentTarget && onSelectElement(null)}
      >
        <motion.div 
          id={containerId}
          layoutId={`canvas-${section.id}`}
          className="relative shadow-[0_0_60px_rgba(0,0,0,0.8)] bg-zinc-900 ring-1 ring-white/10"
          style={{ 
            height: '100%', 
            aspectRatio: '9/16',
            maxHeight: 'calc(100vh - 120px)',
            /* 
               QUAN TRỌNG: Để ảnh dài không bị cắt cụt trong Editor, 
               ta dùng overflow-y-auto nếu cần, hoặc để visible để kéo thả thoải mái
            */
            overflow: 'visible' 
          }}
        >
          {/* Lớp nền (Skeleton): Hiển thị màu nền bg_color hoặc Media */}
          <div className="absolute inset-0 z-0 pointer-events-none rounded-sm overflow-hidden">
            <CanvasSkeleton 
              section={section} 
              hideElements={true} 
              weddingId={section.wedding_id}
              themeColor={themeColor}
            />
          </div>

          {/* Vùng an toàn (Safe Zone 9:16) */}
          {showSafeZone && (
            <div className="absolute inset-0 z-0 pointer-events-none">
              <SafeZoneOverlay />
            </div>
          )}

          {/* Khu vực Render các phần tử kéo thả */}
          <div className="absolute inset-0 z-10">
            <AnimatePresence mode="popLayout">
              {sortedElements.map((el) => (
                <DraggableWrapper 
                  key={el.id} 
                  element={el} 
                  containerId={containerId} 
                  isSelected={selectedElementId === el.id} 
                  onSelect={() => onSelectElement(el.id)} 
                  onUpdate={(id: string, updates: Partial<CanvasElement>) => onUpdateElement(id, updates)}
                >
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    style={{ 
                      width: '100%', 
                      height: 'auto', // Đổi thành auto để khung Draggable ôm khít ảnh dài
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      /* 
                         CẬP NHẬT: Thêm transform để đồng bộ tâm (pivot) 
                         với CanvasSkeleton và Viewer
                      */
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`transition-all duration-200 pointer-events-auto ${
                      selectedElementId && selectedElementId !== el.id ? 'opacity-30 blur-[1px]' : 'opacity-100'
                    }`}
                  >
                    <DynamicElement 
                      element={el} 
                      weddingId={section.wedding_id} 
                      themeColor={themeColor}
                    />
                  </motion.div>
                </DraggableWrapper>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </main>
    </div>
  );
}