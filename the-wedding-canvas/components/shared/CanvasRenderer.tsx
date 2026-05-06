'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CanvasElement } from '@/types/wedding';
import DynamicElement from '../shared/DynamicElement';

interface Props {
  elements: CanvasElement[];
  weddingId: string;
}

export default function CanvasRenderer({ elements, weddingId }: Props) {
  // 1. Tối ưu hiệu năng: Chỉ sắp xếp lại mảng khi elements thay đổi
  const sortedElements = useMemo(() => {
    return [...elements].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
  }, [elements]);

  return (
    <div className="relative w-full h-full overflow-hidden pointer-events-none antialiased">
      {sortedElements.map((element) => (
        <div
          key={element.id}
          className="absolute pointer-events-auto"
          style={{
            /* 
              Sử dụng tọa độ % và translate để căn giữa phần tử 
              khớp hoàn toàn với logic thiết kế trên Canva
            */
            left: `${element.x}%`,
            top: `${element.y}%`,
            width: `${element.settings.width}%`,
            
            // Tự động ép tỉ lệ 9:16 cho các file thiết kế hình ảnh
            aspectRatio: element.type === 'IMAGE' ? '9/16' : 'auto',
            
            zIndex: element.zIndex,
            transform: 'translate(-50%, -50%)',
            
            // Ép GPU render để hình ảnh không bị mờ khi di chuyển hoặc xem trên mobile
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <DynamicElement 
            element={element} 
            weddingId={weddingId} 
          />
        </div>
      ))}
    </div>
  );
}