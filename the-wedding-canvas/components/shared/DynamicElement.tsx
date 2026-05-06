'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CanvasElement, ElementSettings } from '@/types/wedding';
import DynamicForm from '../viewer/DynamicForm'; 
import CommentWall from '../viewer/CommentWall'; 

// 1. Mapping animation variants với Cubic Bezier cho cảm giác mượt mà
const animationVariants = {
  'fade-up': { opacity: 0, y: 40 },
  'fade-down': { opacity: 0, y: -40 },
  'zoom-in': { opacity: 0, scale: 0.5 },
  'none': { opacity: 1, y: 0, scale: 1 }
};

// --- Sub-Component: Văn bản nghệ thuật ---
const TextComponent = ({ settings }: { settings: ElementSettings }) => (
  <div 
    style={{ 
      fontSize: `${settings.fontSize || 2}vw`, 
      color: settings.color || '#ffffff',
      textAlign: settings.textAlign || 'center',
      fontFamily: settings.fontFamily || 'inherit',
      lineHeight: settings.lineHeight || '1.4',
      fontWeight: settings.fontWeight || 'normal',
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale',
    }}
    className="whitespace-pre-wrap drop-shadow-2xl w-full select-none transition-all duration-300"
  >
    {settings.content || 'Nhập nội dung...'}
  </div>
);

// --- Sub-Component: Hình ảnh đơn (Khớp khít 9:16 Canva) ---
const SingleImageRenderer = ({ settings, onImageClick }: { settings: any, onImageClick: (url: string) => void }) => {
  const url = settings?.imageUrl;
  const fit = settings?.objectFit || 'cover';

  if (!url) {
    return (
      <div className="w-full aspect-[9/16] bg-white/5 border border-dashed border-white/20 rounded-2xl flex items-center justify-center">
        <span className="text-[10px] uppercase text-zinc-600 font-black tracking-widest">No Image</span>
      </div>
    );
  }

  return (
    <div 
      className="w-full h-full overflow-hidden rounded-none shadow-2xl group relative cursor-pointer antialiased"
      onClick={() => onImageClick(url)}
      style={{ 
        backfaceVisibility: 'hidden', 
        transform: 'translateZ(0)',
        aspectRatio: '9/16' 
      }}
    >
      <img 
        src={url} 
        alt="wedding design" 
        className="w-full h-full block transition-transform duration-[1500ms] group-hover:scale-105"
        style={{ 
          objectFit: fit,
          imageRendering: 'auto' 
        }}
        loading="lazy"
      />
      <div className="absolute inset-0 ring-1 ring-inset ring-white/5 pointer-events-none" />
    </div>
  );
};

// --- Sub-Component: Album ảnh đa dụng ---
const AlbumRenderer = ({ settings, onImageClick }: { settings: any, onImageClick: (url: string) => void }) => {
  const images = settings?.images || [];
  const layout = settings?.albumLayout || 'grid';

  if (images.length === 0) {
    return (
      <div className="w-full aspect-[4/5] bg-white/5 rounded-[2.5rem] flex flex-col items-center justify-center border border-dashed border-white/20 backdrop-blur-md p-6">
        <p className="text-[9px] uppercase font-black text-zinc-500 tracking-widest">Album trống</p>
      </div>
    );
  }

  const imageClass = "w-full h-full object-cover rounded-2xl cursor-zoom-in transition-all duration-700 hover:scale-105 antialiased";

  return (
    <div className="w-full h-full overflow-visible">
      {layout === 'grid' && (
        <div className="grid grid-cols-2 gap-3 p-1">
          {images.map((img: string, i: number) => (
            <div key={i} className="aspect-[3/4] overflow-hidden rounded-2xl shadow-lg border border-white/5" style={{ backfaceVisibility: 'hidden' }}>
              <img src={img} onClick={() => onImageClick(img)} className={imageClass} alt="album" />
            </div>
          ))}
        </div>
      )}

      {layout === 'carousel' && (
        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar p-2 pb-6">
          {images.map((img: string, i: number) => (
            <div key={i} className="min-w-[85%] aspect-[4/5] snap-center shrink-0 shadow-2xl rounded-3xl overflow-hidden border border-white/10" style={{ backfaceVisibility: 'hidden' }}>
              <img src={img} onClick={() => onImageClick(img)} className={imageClass} alt="album" />
            </div>
          ))}
        </div>
      )}

      {layout === 'tiktok' && (
        <div className="w-full aspect-[9/15] overflow-y-auto snap-y snap-mandatory no-scrollbar rounded-[2.5rem] border border-white/10 bg-black shadow-2xl saturate-150">
          {images.map((img: string, i: number) => (
            <div key={i} className="w-full h-full snap-start relative shrink-0">
              <img src={img} onClick={() => onImageClick(img)} className="w-full h-full object-cover" alt="album" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- Main Component ---
export default function DynamicElement({ 
  element, 
  weddingId, 
  themeColor 
}: { 
  element: CanvasElement, 
  weddingId?: string,
  themeColor?: string 
}) {
  const [fullscreenImg, setFullscreenImg] = useState<string | null>(null);
  
  const { animation } = element.settings;
  const animType = animation?.type || 'none';

  /**
   * FIX QUAN TRỌNG: Loại bỏ absolute/left/top/transform tại đây.
   * Toàn bộ việc định vị đã được lớp cha (CanvasSkeleton) quản lý để tránh lỗi double-positioning.
   */
  const wrapperStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'auto',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
  };

  return (
    <>
      <motion.div 
        style={wrapperStyle}
        initial={animType !== 'none' ? animationVariants[animType] : {}}
        whileInView={{ 
          opacity: 1, 
          y: 0, 
          scale: 1, 
          transition: { 
            duration: animation?.duration || 0.8, 
            delay: animation?.delay || 0,
            ease: [0.22, 1, 0.36, 1] 
          } 
        }}
        viewport={{ once: true, margin: "-50px" }}
      >
        {element.type === 'TEXT' && <TextComponent settings={element.settings} />}
        
        {element.type === 'IMAGE' && (
          <SingleImageRenderer 
            settings={element.settings} 
            onImageClick={(url) => setFullscreenImg(url)} 
          />
        )}
        
        {element.type === 'RSVP_FORM' && (
          <div className="w-full saturate-150">
            <DynamicForm 
              settings={element.settings} 
              weddingId={weddingId || ''} 
              themeColor={themeColor} // Truyền màu chủ đạo
            />
          </div>
        )}
        
        {element.type === 'PHOTO_ALBUM' && (
          <AlbumRenderer 
            settings={element.settings} 
            onImageClick={(url) => setFullscreenImg(url)} 
          />
        )}
        
        {element.type === 'GUESTBOOK' && (
          <div className="w-full h-full saturate-150">
            <CommentWall 
              weddingId={weddingId || ''} 
              settings={element.settings}
              themeColor={themeColor} // Truyền màu chủ đạo
            />
          </div>
        )}

        {element.type === 'MAP' && (
          <div className="w-full aspect-video min-h-[220px] bg-zinc-900 rounded-[2.5rem] border border-white/10 overflow-hidden relative group shadow-2xl antialiased">
             {element.settings?.mapUrl ? (
               <iframe
                 src={element.settings.mapUrl}
                 width="100%"
                 height="100%"
                 style={{ border: 0 }}
                 allowFullScreen={true}
                 loading="lazy"
                 className="grayscale contrast-125 opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000"
               />
             ) : (
               <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                  <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Map Data Missing</span>
               </div>
             )}
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {fullscreenImg && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center p-4 cursor-zoom-out antialiased"
            onClick={() => setFullscreenImg(null)}
          >
            <motion.img 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              src={fullscreenImg} 
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl" 
              alt="fullscreen" 
              style={{ backfaceVisibility: 'hidden' }}
            />
            <button className="mt-8 px-10 py-3 bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-full transition-transform hover:scale-105 active:scale-95">
              Đóng
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}