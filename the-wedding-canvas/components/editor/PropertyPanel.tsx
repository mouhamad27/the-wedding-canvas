'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2, Settings2, Type, FormInput,
  ChevronLeft, ChevronRight, Images, 
  MapPin, MessageSquare, ImagePlus, 
  Move, PlayCircle, ImageIcon as LucideImageIcon,
  Maximize2, Type as FontIcon, LayoutList, Layers, Square,
  VolumeX, Volume2, Play, Pause, Eye
} from 'lucide-react';
import { CanvasElement, ElementSettings, ElementType, AnimationConfig } from '@/types/wedding';

import TextEditor from './TextEditor';
import FormBuilder from './FormBuilder';

// Helper kiểm tra định dạng video
const isVideoUrl = (url: string) => /\.(mp4|webm|ogg|mov)$/i.test(url);

interface ExtendedSettings extends ElementSettings {
  images?: string[];
  albumLayout?: 'grid' | 'carousel' | 'tiktok';
  wallTitle?: string;
  layoutType?: 'grid' | 'bubbles' | 'stack';
  formLayout?: 'classic' | 'glass' | 'minimal' | 'magazine' | 'modern-card';
  theme?: string;
  imageUrl?: string;
  objectFit?: 'cover' | 'contain';
  width: number;
  mapUrl?: string;
  // Bổ sung cấu hình Video
  videoConfig?: {
    autoPlay: boolean;
    muted: boolean;
    loop: boolean;
    controls: boolean;
  };
}

interface Props {
  selectedElement: CanvasElement | null;
  themeColor: string; 
  onUpdate: (updates: Partial<CanvasElement>) => void;
  onDelete: (id: string) => void;
  onSelectNone: () => void;
  onAddElement?: (type: ElementType) => void;
  onOpenLibrary?: () => void;
}

const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
  <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
    <Icon className="w-3 h-3 text-yellow-500" />
    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-[0.15em]">{title}</label>
  </div>
);

// --- Sub-Component: Album Editor ---
const AlbumEditor = ({ 
  selectedElement, 
  onUpdate,
  onOpenLibrary 
}: { 
  selectedElement: CanvasElement, 
  onUpdate: (updates: Partial<CanvasElement>) => void,
  onOpenLibrary?: () => void
}) => {
  const settings = (selectedElement.settings || {}) as ExtendedSettings;
  const images = settings?.images || [];

  const updateImages = (newImages: string[]) => {
    onUpdate({
      settings: { ...settings, images: newImages } as ElementSettings
    });
  };

  const moveImage = (index: number, direction: 'left' | 'right') => {
    const newImages = [...images];
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newImages.length) return;
    [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
    updateImages(newImages);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-[9px] uppercase font-black text-zinc-500">Hình ảnh ({images.length})</label>
        <button 
          onClick={onOpenLibrary}
          className="flex items-center gap-1 text-[9px] font-black uppercase text-yellow-500 hover:text-white transition-colors"
        >
          <ImagePlus className="w-3.5 h-3.5" /> Thêm ảnh
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {images.map((img, idx) => (
          <div key={idx} className="relative group aspect-[3/4] rounded-xl overflow-hidden border border-white/5 bg-black">
            <img src={img} alt="album" className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-x-0 bottom-0 p-2 bg-black/80 backdrop-blur-md flex justify-between translate-y-full group-hover:translate-y-0 transition-transform">
              <div className="flex gap-1">
                <button onClick={() => moveImage(idx, 'left')} className="p-1 hover:bg-white/10 rounded text-white"><ChevronLeft size={12}/></button>
                <button onClick={() => moveImage(idx, 'right')} className="p-1 hover:bg-white/10 rounded text-white"><ChevronRight size={12}/></button>
              </div>
              <button onClick={() => updateImages(images.filter((_, i) => i !== idx))} className="p-1 text-red-500 hover:bg-red-500/20 rounded"><Trash2 size={12}/></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function PropertyPanel({ 
  selectedElement, 
  onUpdate, 
  onDelete, 
  onSelectNone, 
  onAddElement, 
  onOpenLibrary
}: Props) {
  
  if (!selectedElement) {
    return (
       <div className="flex-1 flex flex-col h-full bg-[#0d0d0f]">
         <div className="flex flex-col items-center justify-center p-8 text-center flex-1 border-b border-white/5">
            <Settings2 className="w-6 h-6 text-zinc-700 animate-pulse mb-4" />
            <h4 className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-black">Inspector</h4>
            <p className="text-[9px] text-zinc-600 mt-2 uppercase tracking-widest leading-loose">Chọn hoặc thêm phần tử<br/>để bắt đầu cấu hình</p>
         </div>
         <div className="p-5 space-y-2 overflow-y-auto custom-scrollbar">
            <label className="text-[8px] font-black text-zinc-600 uppercase mb-4 block tracking-widest">Thư viện phần tử</label>
            {[
              { type: 'TEXT', icon: Type, label: 'Văn bản nghệ thuật' },
              { type: 'IMAGE', icon: LucideImageIcon, label: 'Hình ảnh/Video đơn' },
              { type: 'RSVP_FORM', icon: FormInput, label: 'Form xác nhận tham dự' },
              { type: 'PHOTO_ALBUM', icon: Images, label: 'Album ảnh (Grid/Slide)' },
              { type: 'GUESTBOOK', icon: MessageSquare, label: 'Lưu bút lời chúc' },
              { type: 'MAP', icon: MapPin, label: 'Chỉ đường Google Maps' },
            ].map((item) => (
              <button 
                key={item.type}
                onClick={() => onAddElement?.(item.type as ElementType)} 
                className="w-full flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.05] hover:border-white/10 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <item.icon size={14} className="text-zinc-600 group-hover:text-yellow-500 transition-colors" />
                  <span className="text-[10px] font-bold text-zinc-400 group-hover:text-zinc-200">{item.label}</span>
                </div>
                <ChevronRight size={12} className="text-zinc-800" />
              </button>
            ))}
         </div>
       </div>
    );
  }

  const settings = (selectedElement.settings || {}) as ExtendedSettings;

  const handleSettingsChange = (updates: Partial<ExtendedSettings>) => {
    if (!selectedElement) return;
    onUpdate({
      settings: { ...settings, ...updates } as ElementSettings
    });
  };

  const handleAnimationChange = (updates: Partial<AnimationConfig>) => {
    handleSettingsChange({
      animation: { 
        ...(settings.animation || { type: 'none', duration: 0.8, delay: 0 }), 
        ...updates 
      }
    });
  };

  return (
    <motion.div 
      initial={{ x: 20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="flex flex-col h-full bg-[#0d0d0f] border-l border-white/5"
    >
      {/* Header Panel */}
      <div className="p-4 h-14 border-b border-white/5 flex items-center gap-3 bg-black/40 backdrop-blur-md shrink-0">
        <button onClick={onSelectNone} className="p-1.5 hover:bg-white/5 text-zinc-500 rounded-lg transition-colors"><ChevronLeft className="w-4 h-4" /></button>
        <div className="flex-1 min-w-0">
          <p className="text-[8px] text-zinc-500 font-black uppercase tracking-tighter">Đang chỉnh sửa</p>
          <p className="text-[10px] font-bold text-white uppercase truncate tracking-widest">{selectedElement.type}</p>
        </div>
        <button onClick={() => onDelete(selectedElement.id)} className="p-2 text-zinc-700 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={15}/></button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-10 custom-scrollbar pb-32">
        
        {/* SECTION 1: VỊ TRÍ & QUY MÔ */}
        <div className="space-y-6">
          <SectionHeader icon={Move} title="Layout & Transform (%)" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-6">
            <div className="space-y-3">
              <label className="text-[8px] text-zinc-500 uppercase font-black flex justify-between">
                Trục X <span>{selectedElement.x}%</span>
              </label>
              <input type="range" min="0" max="100" className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500" value={selectedElement.x} onChange={(e) => onUpdate({ x: parseInt(e.target.value) || 0 })} />
            </div>
            <div className="space-y-3">
              <label className="text-[8px] text-zinc-500 uppercase font-black flex justify-between">
                Trục Y <span>{selectedElement.y}%</span>
              </label>
              <input type="range" min="0" max="100" className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500" value={selectedElement.y} onChange={(e) => onUpdate({ y: parseInt(e.target.value) || 0 })} />
            </div>
            <div className="space-y-2">
              <label className="text-[8px] text-zinc-500 uppercase font-black flex items-center gap-1"><Maximize2 size={10}/> Rộng (%)</label>
              <input type="number" min="10" max="100" className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-[11px] text-white focus:border-yellow-500/50 outline-none transition-colors" value={settings?.width || 100} onChange={(e) => handleSettingsChange({ width: parseInt(e.target.value) || 100 })} />
            </div>
            <div className="space-y-2">
              <label className="text-[8px] text-zinc-500 uppercase font-black flex items-center gap-1">Lớp (Z)</label>
              <input type="number" className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2.5 text-[11px] text-white focus:border-yellow-500/50 outline-none transition-colors" value={selectedElement.zIndex} onChange={(e) => onUpdate({ zIndex: parseInt(e.target.value) || 0 })} />
            </div>
          </div>
        </div>

        {/* SECTION 2: ANIMATION */}
        <div className="space-y-6">
          <SectionHeader icon={PlayCircle} title="Motion Settings" />
          <div className="space-y-5">
             <div className="grid grid-cols-2 gap-2">
                {['none', 'fade-up', 'fade-down', 'zoom-in'].map((anim) => (
                  <button 
                    key={anim}
                    onClick={() => handleAnimationChange({ type: anim as any })}
                    className={`py-2 rounded-lg border text-[9px] font-black uppercase transition-all ${settings.animation?.type === anim ? 'border-yellow-500 bg-yellow-500/10 text-yellow-500' : 'border-white/5 text-zinc-600 hover:text-zinc-400'}`}
                  >
                    {anim}
                  </button>
                ))}
             </div>
             <div className="flex gap-4">
                <div className="flex-1 space-y-2">
                   <label className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Duration (s)</label>
                   <input type="number" step="0.1" className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2 text-[11px] text-white outline-none" value={settings.animation?.duration || 0.8} onChange={(e) => handleAnimationChange({ duration: parseFloat(e.target.value) || 0.8 })} />
                </div>
                <div className="flex-1 space-y-2">
                   <label className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Delay (s)</label>
                   <input type="number" step="0.1" className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-2 text-[11px] text-white outline-none" value={settings.animation?.delay || 0} onChange={(e) => handleAnimationChange({ delay: parseFloat(e.target.value) || 0 })} />
                </div>
             </div>
          </div>
        </div>

        {/* SECTION 3: EDITORS THEO LOẠI */}
        <div className="pt-4 border-t border-white/5">
          {/* TRƯỜNG HỢP: IMAGE / VIDEO ĐƠN */}
          {selectedElement.type === 'IMAGE' && (
            <div className="space-y-6">
              <SectionHeader icon={LucideImageIcon} title="Media Content" />
              <div className="relative group aspect-video rounded-xl overflow-hidden bg-black border border-white/5 mb-4">
                {settings.imageUrl ? (
                  isVideoUrl(settings.imageUrl) ? (
                    <video src={settings.imageUrl} className="w-full h-full object-cover opacity-60" muted />
                  ) : (
                    <img src={settings.imageUrl} className="w-full h-full object-cover opacity-60" alt="preview" />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-700 text-[10px] uppercase font-black tracking-widest">Chưa chọn ảnh/video</div>
                )}
                <button 
                  onClick={onOpenLibrary}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-all text-white text-[10px] font-black uppercase tracking-widest gap-2"
                >
                  <ImagePlus size={16} /> Thay đổi tài nguyên
                </button>
              </div>

              {/* BỔ SUNG: Cấu hình Video (Chỉ hiện khi là Video) */}
              {settings.imageUrl && isVideoUrl(settings.imageUrl) && (
                <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
                    <span className="text-[8px] uppercase font-black text-yellow-500 tracking-widest">Video Settings</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => handleSettingsChange({ videoConfig: { ...(settings.videoConfig || { autoPlay: false, muted: true, loop: true, controls: false }), autoPlay: !settings.videoConfig?.autoPlay } })}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-[9px] font-bold uppercase ${settings.videoConfig?.autoPlay ? 'border-yellow-500 bg-yellow-500/10 text-yellow-500' : 'border-white/5 text-zinc-500'}`}
                    >
                      {settings.videoConfig?.autoPlay ? <Play size={12} /> : <Pause size={12} />}
                      Tự phát
                    </button>
                    <button 
                      onClick={() => handleSettingsChange({ videoConfig: { ...(settings.videoConfig || { autoPlay: false, muted: true, loop: true, controls: false }), controls: !settings.videoConfig?.controls } })}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-[9px] font-bold uppercase ${settings.videoConfig?.controls ? 'border-yellow-500 bg-yellow-500/10 text-yellow-500' : 'border-white/5 text-zinc-500'}`}
                    >
                      <Eye size={12} /> Điều khiển
                    </button>
                    <button 
                      onClick={() => handleSettingsChange({ videoConfig: { ...(settings.videoConfig || { autoPlay: false, muted: true, loop: true, controls: false }), muted: !settings.videoConfig?.muted } })}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-[9px] font-bold uppercase ${settings.videoConfig?.muted ? 'border-yellow-500 bg-yellow-500/10 text-yellow-500' : 'border-white/5 text-zinc-500'}`}
                    >
                      {settings.videoConfig?.muted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                      Tắt tiếng
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PHOTO_ALBUM, MAP, GUESTBOOK Blocks */}
          {selectedElement.type === 'PHOTO_ALBUM' && (
             <div className="space-y-6">
                <SectionHeader icon={Images} title="Album Configuration" />
                <div className="grid grid-cols-3 gap-2 p-1 bg-black/20 rounded-xl border border-white/5">
                   {['grid', 'carousel', 'tiktok'].map((layout) => (
                      <button key={layout} onClick={() => handleSettingsChange({ albumLayout: layout as any })} className={`py-2 rounded-lg text-[8px] font-black uppercase transition-all ${settings.albumLayout === layout ? 'bg-yellow-500 text-black shadow-lg' : 'text-zinc-600 hover:text-zinc-400'}`}>{layout}</button>
                   ))}
                </div>
                <AlbumEditor selectedElement={selectedElement} onUpdate={onUpdate} onOpenLibrary={onOpenLibrary} />
             </div>
          )}

          {selectedElement.type === 'GUESTBOOK' && (
            <div className="space-y-6">
              <SectionHeader icon={MessageSquare} title="Wall of Love" />
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[8px] text-zinc-500 uppercase font-black">Tiêu đề khu vực</label>
                  <input type="text" className="w-full bg-white/[0.03] border border-white/10 rounded-xl p-3 text-[11px] text-white outline-none focus:border-yellow-500/30 transition-all" value={settings?.wallTitle || ''} onChange={(e) => handleSettingsChange({ wallTitle: e.target.value })} placeholder="Gửi lời chúc đến chúng mình..." />
                </div>
                <div className="space-y-3">
                  <label className="text-[8px] text-zinc-500 uppercase font-black">Kiểu hiển thị lời chúc</label>
                  <div className="grid grid-cols-3 gap-2 p-1 bg-black/20 rounded-xl border border-white/5">
                    {[
                      { id: 'grid', label: 'Lưới', icon: LayoutList },
                      { id: 'bubbles', label: 'Bong bóng', icon: MessageSquare },
                      { id: 'stack', label: 'Thẻ lật', icon: Layers }
                    ].map((layout) => (
                      <button key={layout.id} onClick={() => handleSettingsChange({ layoutType: layout.id as any })} className={`flex flex-col items-center gap-1 py-2.5 rounded-lg text-[7px] font-black uppercase transition-all ${(settings.layoutType === layout.id || (!settings.layoutType && layout.id === 'grid')) ? 'bg-yellow-500 text-black shadow-lg' : 'text-zinc-600 hover:text-zinc-400'}`}>
                        <layout.icon size={12} /> {layout.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedElement.type === 'RSVP_FORM' && (
            <div className="space-y-6">
              <SectionHeader icon={FormInput} title="Form Designer" />
              <div className="space-y-3 mb-6">
                <label className="text-[8px] text-zinc-500 uppercase font-black">Kiểu dáng giao diện Form</label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-black/20 rounded-xl border border-white/5">
                  {[
                    { id: 'classic', label: 'Cổ điển', icon: LayoutList },
                    { id: 'glass', label: 'Trong suốt', icon: Square },
                    { id: 'minimal', label: 'Tối giản', icon: Maximize2 },
                    { id: 'magazine', label: 'Tạp chí', icon: Layers },
                    { id: 'modern-card', label: 'Thẻ hiện đại', icon: LayoutList }
                  ].map((layout) => (
                    <button 
                      key={layout.id} 
                      onClick={() => handleSettingsChange({ formLayout: layout.id as any })}
                      className={`flex items-center justify-center gap-2 py-2 rounded-lg text-[8px] font-black uppercase transition-all ${
                        (settings.formLayout === layout.id || (!settings.formLayout && layout.id === 'classic'))
                        ? 'bg-yellow-500 text-black shadow-lg' 
                        : 'text-zinc-600 hover:text-zinc-400'
                      }`}
                    >
                      <layout.icon size={12} />
                      {layout.label}
                    </button>
                  ))}
                </div>
              </div>
              <FormBuilder selectedElement={selectedElement} onUpdate={onUpdate} />
            </div>
          )}

          {selectedElement.type === 'TEXT' && (
            <div className="space-y-6">
              <SectionHeader icon={FontIcon} title="Typography" />
              <TextEditor selectedElement={selectedElement} onUpdate={onUpdate} />
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-5 bg-black/80 border-t border-white/5 backdrop-blur-xl absolute bottom-0 inset-x-0">
         <button onClick={onSelectNone} className="w-full py-3.5 bg-yellow-500 hover:bg-yellow-400 text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-xl shadow-[0_0_30px_rgba(234,179,8,0.15)] transition-all active:scale-95 flex items-center justify-center gap-2">
           Duyệt chỉnh sửa
         </button>
      </div>
    </motion.div>
  );
}