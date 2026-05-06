'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function SafeZoneOverlay() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 pointer-events-none z-20 overflow-hidden"
    >
      {/* 1. ĐƯỜNG KẺ TÂM (Center Guides) - Căn chỉnh chính xác 50% */}
      <div className="absolute top-1/2 left-0 w-full border-t border-yellow-500/10" />
      <div className="absolute left-1/2 top-0 h-full border-l border-yellow-500/10" />

      {/* 2. VÙNG NGUY HIỂM PHÍA TRÊN (Top Dead Zone - Notch/Dynamic Island) */}
      {/* Sử dụng 8% chiều cao để mô phỏng Notch trên iPhone */}
      <div className="absolute top-0 left-0 right-0 h-[8%] bg-red-500/[0.04] border-b border-red-500/20">
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2">
          <span className="text-[7px] text-red-500/40 uppercase font-black tracking-[0.2em]">Notch / System UI</span>
        </div>
      </div>

      {/* 3. VÙNG NGUY HIỂM PHÍA DƯỚI (Bottom Dead Zone - Home Bar/Swipe Indicator) */}
      {/* Sử dụng 10% chiều cao cho vùng điều hướng hệ thống */}
      <div className="absolute bottom-0 left-0 right-0 h-[10%] bg-red-500/[0.04] border-t border-red-500/20">
        <div className="absolute top-1 left-1/2 -translate-x-1/2">
          <span className="text-[7px] text-red-500/40 uppercase font-black tracking-[0.2em]">Home Indicator Zone</span>
        </div>
      </div>

      {/* 4. KHUNG AN TOÀN CHÍNH (Core Safe Content Area) */}
      {/* Giới hạn nội dung quan trọng trong khoảng an toàn 84% chiều ngang và 82% chiều dọc */}
      <div className="absolute top-[8%] bottom-[10%] left-[8%] right-[8%] border border-dashed border-white/10 rounded-[2.5rem]">
        {/* Label Safe Area định vị theo % */}
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#0d0d0f] px-4">
          <span className="text-[8px] text-zinc-600 uppercase font-black tracking-[0.4em]">Safe Zone Area</span>
        </div>

        {/* Các góc Viewfinder (Corner Brackets) - Tạo cảm giác Studio chuyên nghiệp */}
        <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-white/30 rounded-tl-2xl -translate-x-px -translate-y-px" />
        <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-white/30 rounded-tr-2xl translate-x-px -translate-y-px" />
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-white/30 rounded-bl-2xl -translate-x-px translate-y-px" />
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-white/30 rounded-br-2xl translate-x-px translate-y-px" />
      </div>

      {/* 5. CÁC ĐƯỜNG KẺ TỈ LỆ 1/3 (Rule of Thirds) - Bố cục nhiếp ảnh chuẩn */}
      <div className="absolute top-[33.33%] left-0 w-full border-t border-white/[0.03]" />
      <div className="absolute top-[66.66%] left-0 w-full border-t border-white/[0.03]" />
      <div className="absolute left-[33.33%] top-0 h-full border-l border-white/[0.03]" />
      <div className="absolute left-[66.66%] top-0 h-full border-l border-white/[0.03]" />
      
      {/* 6. CẢNH BÁO CẠNH (Edge Padding Warning) */}
      <div className="absolute inset-y-0 left-0 w-[8%] bg-gradient-to-r from-red-500/[0.03] to-transparent" />
      <div className="absolute inset-y-0 right-0 w-[8%] bg-gradient-to-l from-red-500/[0.03] to-transparent" />

      {/* 7. THÔNG SỐ TỈ LỆ KHUNG HÌNH (Aspect Ratio Label) */}
      <div className="absolute bottom-4 right-4 opacity-30">
        <p className="text-[7px] text-white font-black tracking-widest uppercase rotate-90 origin-bottom-right">
          Aspect Ratio 9:16
        </p>
      </div>
    </motion.div>
  );
}