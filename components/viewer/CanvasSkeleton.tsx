'use client';

import React from 'react';
import { Section, CanvasElement } from '@/types/wedding';
import DynamicElement from '../shared/DynamicElement';

interface Props {
  section: Section;
  hideElements?: boolean;
  themeColor?: string;
  weddingId: string;
}

export default function CanvasSkeleton({ 
  section, 
  hideElements = false, 
  themeColor, 
  weddingId 
}: Props) {
  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-black flex items-center justify-center">
      
      {/* 1. LAYER 0: NỀN (Full Background) */}
      <div className="absolute inset-0 z-0">
        {/* KIỂM TRA ĐIỀU KIỆN BG_TYPE RÕ RÀNG VÀ CHẶN URL RỖNG */}
        {section.bg_type === 'color' ? (
          <div 
            className="w-full h-full opacity-100" 
            style={{ backgroundColor: section.bg_color || '#050505' }} 
          />
        ) : section.bg_type === 'video' && section.bg_url ? (
          <video 
            src={section.bg_url} 
            autoPlay 
            loop 
            muted 
            playsInline 
            className="w-full h-full object-cover opacity-100" 
          />
        ) : section.bg_url ? (
          <img 
            src={section.bg_url} 
            className="w-full h-full object-cover opacity-100" 
            alt="wedding background" 
          />
        ) : null}
        
        <div className="absolute inset-0 bg-black/10 pointer-events-none" />
      </div>

      {/* 2. LAYER 1: KHUNG NỘI DUNG (Safe Zone 9:16) */}
      <div 
        className="relative z-10 w-full h-full flex items-center justify-center pointer-events-none"
        style={{
          aspectRatio: '9/16',
          maxHeight: '100dvh',
          maxWidth: 'calc(100dvh * 9 / 16)', 
        }}
      >
        {/* 3. HIỂN THỊ ELEMENTS */}
        {!hideElements && section.elements && (
          <div className="relative w-full h-full pointer-events-auto">
            {section.elements.map((el: CanvasElement) => (
              <div
                key={el.id}
                className="absolute"
                style={{
                  left: `${el.x}%`,
                  top: `${el.y}%`,
                  width: `${el.settings.width}%`,
                  zIndex: el.zIndex,
                }}
              >
                <DynamicElement 
                  element={el} 
                  weddingId={weddingId} 
                  themeColor={themeColor}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* HIỆU ỨNG GRAIN (Lớp nhiễu Cinematic) */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] z-20" />
    </div>
  );
}