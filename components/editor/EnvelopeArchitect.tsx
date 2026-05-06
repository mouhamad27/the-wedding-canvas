'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Paintbrush, LayoutTemplate, 
  Loader2, Image as ImageIcon, Fingerprint, Type, Columns2, Sparkles, Users, Maximize, LayoutList, Palette
} from 'lucide-react';
import { EnvelopeSettings } from '@/types/wedding';

interface Props {
  settings: EnvelopeSettings;
  onUpdate: (settings: EnvelopeSettings) => void;
  onOpenLibrary?: (target: 'env-bg' | 'env-seal') => void; 
}

export default function EnvelopeArchitect({ settings, onUpdate, onOpenLibrary }: Props) {
  if (!settings) return <Loader2 className="animate-spin" />;

  const updateField = (newVal: Partial<EnvelopeSettings>) => {
    onUpdate({ ...settings, ...newVal });
  };

  const fontOptions = [
    { value: "'Playfair Display', serif", label: 'Sang trọng' },
    { value: "'Great Vibes', cursive", label: 'Viết tay' },
    { value: "'Dancing Script', cursive", label: 'Mềm mại' },
    { value: "'Cormorant Garamond', serif", label: 'Thanh lịch' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl transition-all">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${settings.is_enabled ? 'bg-yellow-500 text-black' : 'bg-zinc-800'}`}>
            <LayoutTemplate className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[10px] font-black uppercase text-white">Màn hình mở đầu</h3>
          </div>
        </div>
        <button onClick={() => updateField({ is_enabled: !settings.is_enabled })} className={`relative w-11 h-6 rounded-full transition-all ${settings.is_enabled ? 'bg-yellow-500' : 'bg-zinc-700'}`}>
          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.is_enabled ? 'left-6' : 'left-1'}`} />
        </button>
      </div>

      <AnimatePresence>
        {settings.is_enabled && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-8 overflow-hidden">
            
            {/* 1. NỀN & HỌA TIẾT */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                <Paintbrush className="w-3 h-3 text-yellow-500" />
                <label className="text-[9px] uppercase text-zinc-400 font-black">Lớp nền & Họa tiết</label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="color" value={settings.theme_color || '#E14D45'} onChange={(e) => updateField({ theme_color: e.target.value })} className="w-full h-12 bg-black/20 rounded-xl cursor-pointer border-none" />
                <button onClick={() => onOpenLibrary?.('env-bg')} className="border border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center p-2 hover:bg-white/5 transition-all">
                  {settings.bg_image ? <img src={settings.bg_image} className="h-8 object-contain opacity-50" /> : <ImageIcon size={14} className="text-zinc-600" />}
                  <span className="text-[7px] font-black mt-1 uppercase">Họa tiết Canvas</span>
                </button>
              </div>
            </div>

            {/* 2. NHÂN VẬT CHÍNH */}
            <div className="space-y-4 bg-black/20 p-4 rounded-2xl border border-yellow-500/20">
              <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                <Users className="w-3 h-3 text-yellow-500" />
                <label className="text-[9px] uppercase text-zinc-400 font-black">Nhân vật chính</label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[8px] uppercase text-zinc-500 mb-1.5 block font-bold">Tên Chú rể</label>
                  <input type="text" value={settings.groom_name || ''} onChange={(e) => updateField({ groom_name: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-[12px] text-white focus:border-yellow-500 transition-colors" placeholder="VD: Vũ Toản" />
                </div>
                <div>
                  <label className="text-[8px] uppercase text-zinc-500 mb-1.5 block font-bold">Tên Cô dâu</label>
                  <input type="text" value={settings.bride_name || ''} onChange={(e) => updateField({ bride_name: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-[12px] text-white focus:border-yellow-500 transition-colors" placeholder="VD: Thanh Thảo" />
                </div>
              </div>
            </div>

            {/* 3. NỘI DUNG CHỮ */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                <Type className="w-3 h-3 text-yellow-500" />
                <label className="text-[9px] uppercase text-zinc-400 font-black">Nội dung văn bản</label>
              </div>
              <div>
                <label className="text-[8px] uppercase text-zinc-500 mb-1.5 block font-bold">Tiêu đề trên cùng</label>
                <input type="text" value={settings.top_title || ''} onChange={(e) => updateField({ top_title: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-[11px] text-white focus:border-yellow-500" placeholder="VD: THE WEDDING CANVAS" />
              </div>
              <div>
                <label className="text-[8px] uppercase text-zinc-500 mb-1.5 block font-bold">Lời mời / Lời chào</label>
                <textarea value={settings.invitation_text || ''} onChange={(e) => updateField({ invitation_text: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-[11px] text-white h-20 resize-none focus:border-yellow-500" placeholder="VD: Trân trọng kính mời quý khách..." />
              </div>
            </div>

            {/* 4. ĐIỀU KHIỂN TYPOGRAPHY */}
            <div className="space-y-4 bg-black/20 p-4 rounded-2xl border border-white/5">
              <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                <LayoutList className="w-3 h-3 text-yellow-500" />
                <label className="text-[9px] uppercase text-zinc-400 font-black">Định dạng Typography</label>
              </div>
              
              <div className="space-y-5">
                {/* Chọn Font & Màu Sắc */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="text-[8px] uppercase text-zinc-500 mb-2 block font-bold">Kiểu Font chữ Tên</label>
                    <div className="grid grid-cols-2 gap-2">
                      {fontOptions.map((font) => (
                        <button key={font.value} onClick={() => updateField({ font_family: font.value })} className={`py-2 px-1 rounded-lg border text-[9px] transition-all ${ (settings.font_family || "'Playfair Display', serif") === font.value ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400' : 'bg-black/40 border-white/10 text-zinc-500' }`}>
                          {font.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="flex items-center gap-1 text-[8px] uppercase text-zinc-500 mb-2 font-bold">
                      <Palette className="w-3 h-3" /> Màu chữ
                    </label>
                    <input type="color" value={settings.text_color || '#ffffff'} onChange={(e) => updateField({ text_color: e.target.value })} className="w-full h-10 bg-black/40 rounded-xl cursor-pointer border-none" />
                  </div>
                </div>

                {/* 4.2 ĐIỀU KHIỂN KÍCH CỠ CHỮ (SLIDERS) */}
                <div className="space-y-6 mt-4">
                  {/* Cỡ chữ Tên Cô Dâu Chú Rể */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="flex items-center gap-1.5 text-[8px] uppercase text-zinc-500 font-black">
                        <Maximize className="w-3 h-3" /> Cỡ chữ Tên
                      </label>
                      <span className="text-[9px] text-yellow-500 font-bold">{settings.name_font_size || 48}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="24" 
                      max="100" 
                      value={settings.name_font_size || 48} 
                      onChange={(e) => updateField({ name_font_size: Number(e.target.value) })}
                      className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                    />
                  </div>

                  {/* Cỡ chữ Lời mời */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-[8px] uppercase text-zinc-500 font-black">Cỡ chữ Lời mời</label>
                      <span className="text-[9px] text-yellow-500 font-bold">{settings.invitation_size || 16}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="12" 
                      max="32" 
                      value={settings.invitation_size || 16} 
                      onChange={(e) => updateField({ invitation_size: Number(e.target.value) })}
                      className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                    />
                  </div>
                </div>

                {/* Chọn Bố cục Vị trí */}
                <div>
                  <label className="text-[8px] uppercase text-zinc-500 mb-2 block font-bold">Vị trí đặt chữ trên Ảnh</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'split', label: 'Trên & Dưới' },
                      { value: 'top', label: 'Dồn lên trên' },
                      { value: 'bottom', label: 'Dồn xuống đáy' }
                    ].map((layout) => (
                      <button key={layout.value} onClick={() => updateField({ layout_style: layout.value as any })} className={`py-2 rounded-lg border text-[9px] transition-all ${ (settings.layout_style || 'split') === layout.value ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400' : 'bg-black/40 border-white/10 text-zinc-500' }`}>
                        {layout.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 5. TỐC ĐỘ MOTION & CÁNH CỬA */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                  <Sparkles className="w-3 h-3 text-yellow-500" />
                  <label className="text-[9px] uppercase text-zinc-400 font-black">Tốc độ mở</label>
                </div>
                <div className="flex flex-col gap-2">
                  {[ { value: 2.5, label: 'Nhanh' }, { value: 3.5, label: 'Chuẩn' }, { value: 5.0, label: 'Cinematic' } ].map((s) => (
                    <button key={s.value} onClick={() => updateField({ motion_speed: s.value })} className={`py-2 rounded-lg border text-[9px] transition-all ${ (settings.motion_speed || 5.0) === s.value ? 'bg-yellow-500/20 border-yellow-500 text-yellow-500' : 'bg-black/20 border-white/5 text-zinc-500' }`}>{s.label}</button>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                  <Columns2 className="w-3 h-3 text-yellow-500" />
                  <label className="text-[9px] uppercase text-zinc-400 font-black">Kiểu mở</label>
                </div>
                <div className="flex flex-col gap-2">
                  {[ { value: 'envelope', label: 'Bao thư' }, { value: 'door', label: 'Cửa 1 cánh' }, { value: 'double-door', label: 'Cửa 2 cánh' } ].map((t) => (
                    <button key={t.value} onClick={() => updateField({ opening_type: t.value as any })} className={`py-2 rounded-lg border text-[9px] transition-all ${ (settings.opening_type || 'envelope') === t.value ? 'bg-yellow-500/20 border-yellow-500 text-yellow-500' : 'bg-black/20 border-white/5 text-zinc-500' }`}>{t.label}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* 6. CON DẤU & NÚT BẤM */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                <Fingerprint className="w-3 h-3 text-yellow-500" />
                <label className="text-[9px] uppercase text-zinc-400 font-black">Tương tác mở khóa</label>
              </div>
              <div className="flex gap-4 items-center">
                <button onClick={() => onOpenLibrary?.('env-seal')} className="flex-1 py-3 bg-zinc-900 border border-white/10 rounded-xl text-[9px] font-black uppercase text-zinc-400 hover:bg-zinc-800 transition-colors">
                  Đổi dấu sáp PNG
                </button>
                <div className="w-16 h-16 bg-black/40 rounded-full border border-white/10 flex items-center justify-center shadow-2xl relative overflow-hidden">
                  {settings.seal_image ? <img src={settings.seal_image} className="w-12 h-12 object-contain" /> : <span className="text-xl">❤️</span>}
                </div>
              </div>
              <input type="text" value={settings.button_text || ''} onChange={(e) => updateField({ button_text: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-[11px] text-yellow-500 font-black uppercase text-center mt-2 focus:border-yellow-500 transition-colors" placeholder="NÚT BẤM (VD: MỞ THIỆP)" />
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}