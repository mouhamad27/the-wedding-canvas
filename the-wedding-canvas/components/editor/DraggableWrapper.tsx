'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
// @ts-ignore
import Draggable, { DraggableData, DraggableEvent } from 'react-draggable';
import { motion, AnimatePresence } from 'framer-motion';
import { CanvasElement } from '@/types/wedding';

interface Props {
  element: CanvasElement;
  containerId: string;
  onUpdate: (id: string, updates: Partial<CanvasElement>) => void;
  onSelect: () => void;
  isSelected: boolean;
  children: React.ReactNode;
}

export default function DraggableWrapper({ 
  element, 
  onUpdate, 
  onSelect, 
  isSelected, 
  children 
}: Props) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [parentSize, setParentSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateSize = () => {
      if (nodeRef.current?.parentElement) {
        const { width, height } = nodeRef.current.parentElement.getBoundingClientRect();
        setParentSize({ width, height });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    if (nodeRef.current?.parentElement) {
      observer.observe(nodeRef.current.parentElement);
    }

    return () => observer.disconnect();
  }, []);

  const handleStop = useCallback((e: DraggableEvent, data: DraggableData) => {
    if (parentSize.width === 0 || parentSize.height === 0) return;

    const newX = Number(((data.x / parentSize.width) * 100).toFixed(2));
    const newY = Number(((data.y / parentSize.height) * 100).toFixed(2));
    
    if (Math.abs(newX - element.x) > 0.01 || Math.abs(newY - element.y) > 0.01) {
      onUpdate(element.id, { x: newX, y: newY });
    }
  }, [element.id, element.x, element.y, parentSize, onUpdate]);

  const position = {
    x: (element.x / 100) * parentSize.width,
    y: (element.y / 100) * parentSize.height
  };

  // Tính toán chiều cao dựa trên loại phần tử
  const getElementStyle = () => {
    const style: React.CSSProperties = {
      width: `${element.settings.width || 80}%`,
      zIndex: element.zIndex,
      touchAction: 'none',
      willChange: 'transform',
      position: 'absolute'
    };

    // QUAN TRỌNG: Nếu là IMAGE hoặc PHOTO_ALBUM, cần có chiều cao hoặc aspect-ratio
    if (element.type === 'IMAGE' || element.type === 'PHOTO_ALBUM') {
      style.aspectRatio = 'auto'; // Cho phép ảnh tự định dạng theo content
      style.minHeight = '50px'; // Đảm bảo không bị xẹp về 0px
    }

    return style;
  };

  return (
    <Draggable
      nodeRef={nodeRef}
      bounds="parent"
      position={position}
      onStart={() => onSelect()}
      onStop={handleStop}
      handle=".drag-handle"
      cancel=".no-drag"
      enableUserSelectHack={false}
    >
      <div 
        ref={nodeRef}
        className={`drag-handle cursor-move group select-none transition-all ${
          isSelected 
            ? 'z-50 ring-2 ring-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.3)]' 
            : 'z-20 hover:ring-1 hover:ring-white/20'
        }`}
        style={getElementStyle()}
      >
        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 pointer-events-none"
            >
              <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-yellow-500" />
              <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-yellow-500" />
              <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-yellow-500" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-yellow-500" />
              
              <motion.div 
                initial={{ y: 5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="absolute -top-8 left-0 bg-yellow-500 text-black text-[9px] px-2 py-1 font-black uppercase tracking-[0.1em] shadow-2xl flex items-center gap-2 whitespace-nowrap z-[60]"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
                {element.type.replace('_', ' ')}
                <span className="opacity-50 text-[8px] border-l border-black/20 pl-2">
                  {element.x}% : {element.y}%
                </span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Container cho nội dung thực tế */}
        <div className="w-full h-full relative overflow-visible pointer-events-none">
          {children}
        </div>

        {!isSelected && (
           <div className="absolute inset-0 bg-transparent group-hover:bg-yellow-500/5 transition-colors pointer-events-none" />
        )}
      </div>
    </Draggable>
  );
}