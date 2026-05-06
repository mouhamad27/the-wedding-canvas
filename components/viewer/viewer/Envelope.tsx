'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface EnvelopeProps {
  settings?: any;
  onOpen?: () => void;
  groomName?: string;
  brideName?: string;
}

export default function Envelope({ 
  settings, 
  onOpen = () => {}, 
  groomName = 'Vũ Toản', 
  brideName = 'Thanh Thảo' 
}: EnvelopeProps) {
  const type = settings?.opening_type || 'envelope'; 
  const themeColor = settings?.theme_color || '#E14D45'; 
  const bgImage = settings?.bg_image; 
  const sealImage = settings?.seal_image;

  const containerRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const smoothX = useSpring(x, { stiffness: 60, damping: 25 });
  const smoothY = useSpring(y, { stiffness: 60, damping: 25 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    x.set((clientX - rect.left) / rect.width - 0.5);
    y.set((clientY - rect.top) / rect.height - 0.5);
  };

  const transition = { duration: settings?.motion_speed || 5.0, ease: [0.25, 1, 0.35, 1] as const };

  const handleUnlock = () => {
    setIsUnlocking(true);
    setTimeout(() => {
      if (onOpen) onOpen();
    }, 1200);
  };

  const OverlayGradient = () => (
    <div 
      className="absolute inset-0 pointer-events-none" 
      style={{
        background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.6) 100%), linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 20%, transparent 80%, rgba(0,0,0,0.5) 100%)'
      }}
    />
  );

  const FloatingParticles = () => {
    if (!isMounted) return null;
    const particles = Array.from({ length: 25 }).map((_, i) => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      duration: 5 + Math.random() * 5,
      delay: Math.random() * 3,
    }));

    return (
      <div className="absolute inset-0 z-30 pointer-events-none overflow-hidden mix-blend-screen opacity-60" style={{ transform: 'translateZ(30px)' }}>
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 bg-yellow-100/80 rounded-full shadow-[0_0_8px_rgba(255,215,0,0.8)]"
            style={{ left: p.left, top: p.top }}
            animate={{ y: [0, -200], opacity: [0, 1, 0], scale: [0.5, 1.5, 0.5] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>
    );
  };

  const textColor = settings?.text_color || '#ffffff';

  const renderSealButton = () => (
    <div className="flex flex-col items-center gap-6"> {/* Bọc cụm Nút + Chào */}
      <button onClick={handleUnlock} className="pointer-events-auto relative group outline-none">
        <div className="absolute inset-0 rounded-full bg-white/10 blur-[30px] group-hover:bg-white/30 animate-pulse duration-[2000ms]" />
        
        <motion.div animate={isUnlocking ? { scale: [1, 1.3, 0], rotate: [0, 90, 180], opacity: [1, 1, 0] } : {}} transition={{ duration: 1.0, ease: "easeInOut" }} className="relative flex items-center justify-center">
          {sealImage ? (
            <img src={sealImage} className="w-36 h-36 md:w-44 md:h-44 object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,1)] group-hover:scale-105 transition-transform duration-500" alt="Seal" />
          ) : (
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-yellow-500/90 flex items-center justify-center text-5xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] border-[3px] border-white/40 backdrop-blur-md overflow-hidden relative">
              ❤️<div className="absolute inset-0 w-[200%] h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -rotate-45 animate-[shimmer_3s_infinite]" />
            </div>
          )}
        </motion.div>
        
        <motion.div animate={isUnlocking ? { opacity: 0, y: 15 } : { opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-[200px] flex justify-center">
          <div className="px-10 py-3 bg-white/10 backdrop-blur-xl border border-white/30 rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.5)] overflow-hidden relative inline-flex justify-center items-center">
             <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -rotate-45 animate-[shimmer_2s_infinite]" />
            <span className="text-[10px] text-white font-black uppercase tracking-[0.4em] text-center relative z-10">
              {settings?.button_text || 'MỞ THIỆP'}
            </span>
          </div>
        </motion.div>
      </button>

      {/* DÒNG CHỮ XIN CHÀO: Cố định nằm dưới Nút mở thiệp */}
      <motion.div 
        animate={isUnlocking ? { opacity: 0, scale: 0.8 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="mt-16 z-10 pointer-events-none" // mt-16 để đẩy xuống dưới Nút mở thiệp
      >
        <p 
          className={`italic max-w-[280px] mx-auto leading-relaxed drop-shadow-[0_10px_20px_rgba(0,0,0,1)] opacity-90 ${settings?.font_family || 'font-serif'}`}
          style={{ 
            color: textColor,
            fontSize: `${settings?.invitation_size || 16}px`
          }}
        >
          {settings?.invitation_text || 'Trân trọng kính mời quý khách...'}
        </p>
      </motion.div>
    </div>
  );

  const DecorativeElements = () => (
    <>
      <div className="absolute inset-5 border-[0.5px] border-white/20 pointer-events-none rounded-lg" />
      <div className="absolute inset-7 border-[0.5px] border-white/10 pointer-events-none rounded-md" />
      <div className="absolute top-4 left-4 w-16 h-16 border-t-[2.5px] border-l-[2.5px] border-white/80 rounded-tl-lg shadow-[0_0_15px_rgba(255,255,255,0.2)]" />
      <div className="absolute top-4 right-4 w-16 h-16 border-t-[2.5px] border-r-[2.5px] border-white/80 rounded-tr-lg shadow-[0_0_15px_rgba(255,255,255,0.2)]" />
      <div className="absolute bottom-4 left-4 w-16 h-16 border-b-[2.5px] border-l-[2.5px] border-white/80 rounded-bl-lg shadow-[0_0_15px_rgba(255,255,255,0.2)]" />
      <div className="absolute bottom-4 right-4 w-16 h-16 border-b-[2.5px] border-r-[2.5px] border-white/80 rounded-br-lg shadow-[0_0_15px_rgba(255,255,255,0.2)]" />
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-[2.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent" />
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-[2.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent" />
    </>
  );

  // ĐỒNG BỘ BỐ CỤC: Giờ chỉ áp dụng cho phần Tên & Tiêu đề
  const layoutStyle = settings?.layout_style || 'split';
  let layoutClasses = 'justify-between pt-16 pb-12'; 
  if (layoutStyle === 'top') layoutClasses = 'justify-start pt-16 gap-10'; 
  if (layoutStyle === 'bottom') layoutClasses = 'justify-end pb-28 gap-10'; 

  return (
    <motion.div 
      ref={containerRef}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#030303]"
      onMouseMove={handleMove}
      onTouchMove={handleMove}
      exit={{ opacity: 0, transition: { delay: 2.8, duration: 2.0 } }} 
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_100%)] opacity-80" />

      <motion.div 
        style={{ rotateX, rotateY, perspective: '2500px', transformStyle: 'preserve-3d' }}
        className="relative w-full h-[100dvh] md:w-[420px] md:h-[800px] md:shadow-[0_50px_100px_rgba(0,0,0,1)] md:rounded-[2rem]"
      >
        <div className="absolute inset-0 z-20" style={{ transformStyle: 'preserve-3d' }}>
          
          {type === 'double-door' && (
            <div className="flex w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
              <motion.div exit={{ x: '-105%', rotateY: -15, scale: 0.95, opacity: 0 }} transition={transition} className="relative w-1/2 h-full z-20 origin-left" style={{ transformStyle: 'preserve-3d' }}>
                <div className="absolute inset-0 overflow-hidden md:rounded-l-[2rem]">
                  <motion.div animate={{ scale: [1, 1.03] }} transition={{ duration: 15, repeat: Infinity, repeatType: "reverse", ease: "linear" }} className="absolute top-0 left-0 w-[200%] h-full bg-cover bg-center" style={{ backgroundImage: bgImage ? `url(${bgImage})` : 'none', backgroundColor: themeColor }} />
                  <OverlayGradient />
                </div>
                <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 z-50" style={{ transform: 'translateZ(80px)' }}>{renderSealButton()}</div>
              </motion.div>
              <motion.div exit={{ x: '105%', rotateY: 15, scale: 0.95, opacity: 0 }} transition={transition} className="relative w-1/2 h-full z-10 origin-right">
                <div className="absolute inset-0 overflow-hidden md:rounded-r-[2rem]">
                  <motion.div animate={{ scale: [1, 1.03] }} transition={{ duration: 15, repeat: Infinity, repeatType: "reverse", ease: "linear" }} className="absolute top-0 right-0 w-[200%] h-full bg-cover bg-center" style={{ backgroundImage: bgImage ? `url(${bgImage})` : 'none', backgroundColor: themeColor }} />
                  <OverlayGradient />
                </div>
              </motion.div>
            </div>
          )}

          {type === 'door' && (
            <motion.div exit={{ x: '-110%', rotateY: -10, scale: 0.95, opacity: 0 }} transition={transition} className="relative w-full h-full overflow-hidden md:rounded-[2rem] origin-left" style={{ transformStyle: 'preserve-3d' }}>
              <motion.div animate={{ scale: [1, 1.03] }} transition={{ duration: 15, repeat: Infinity, repeatType: "reverse", ease: "linear" }} className="w-full h-full bg-cover bg-center" style={{ backgroundImage: bgImage ? `url(${bgImage})` : 'none', backgroundColor: themeColor }} />
              <OverlayGradient />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50" style={{ transform: 'translateZ(80px)' }}>{renderSealButton()}</div>
            </motion.div>
          )}

          {type === 'envelope' && (
            <motion.div exit={{ scale: 1.8, opacity: 0 }} transition={transition} className="relative w-full h-full overflow-hidden md:rounded-[2rem]" style={{ transformStyle: 'preserve-3d' }}>
              <motion.div animate={{ scale: [1, 1.03] }} transition={{ duration: 15, repeat: Infinity, repeatType: "reverse", ease: "linear" }} className="w-full h-full bg-cover bg-center" style={{ backgroundImage: bgImage ? `url(${bgImage})` : 'none', backgroundColor: themeColor }} />
              <OverlayGradient />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50" style={{ transform: 'translateZ(80px)' }}>{renderSealButton()}</div>
            </motion.div>
          )}

        </div>

        {/* NỘI DUNG Tên & Tiêu Đề */}
        <motion.div 
          exit={{ opacity: 0, scale: 0.95 }} 
          transition={{ duration: 1.5 }} 
          style={{ transform: 'translateZ(50px)' }}
          className={`absolute inset-0 z-40 flex flex-col px-6 text-center pointer-events-none ${layoutClasses}`}
        >
          <DecorativeElements />
          <FloatingParticles />

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.5, delay: 0.5 }} className="w-full z-10 relative">
            <p 
              className="text-[10px] uppercase font-black tracking-[0.6em] md:tracking-[1.2em] mb-4 pl-1 opacity-80"
              style={{ color: textColor }}
            >
              {settings?.top_title || 'THE WEDDING CANVAS'}
            </p>
            
            <h1 
              className={`italic drop-shadow-[0_15px_30px_rgba(0,0,0,1)] ${settings?.font_family || 'font-serif'}`}
              style={{ 
                color: textColor, 
                fontSize: `${settings?.name_font_size || 48}px`,
                lineHeight: '1.1'
              }}
            >
              {settings?.groom_name || groomName} 
              <span className="block my-2 opacity-60 font-sans not-italic tracking-widest" style={{ fontSize: '0.4em' }}>&</span> 
              {settings?.bride_name || brideName}
            </h1>
          </motion.div>
        </motion.div>

      </motion.div>

      <style jsx global>{`
        @keyframes shimmer {
          0% { transform: translateX(-150%); }
          50% { transform: translateX(150%); }
          100% { transform: translateX(150%); }
        }
      `}</style>
    </motion.div>
  );
}