'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';

// Import Types
import { Wedding } from '@/types/wedding';

// Import Components
import CanvasSkeleton from '@/components/viewer/CanvasSkeleton';
import MusicPlayer from '@/components/viewer/MusicPlayer';
// LƯU Ý: Đã sửa lại đường dẫn import này cho chuẩn, nếu bạn để là viewer/viewer/ thì thêm lại nhé
import Envelope from '@/components/viewer/viewer/Envelope'; 

export default function WeddingPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOpened, setIsOpened] = useState(false); 

  const fetchData = useCallback(async () => {
    if (!slug) return;
    try {
      const { data, error } = await supabase
        .from('weddings')
        .select('*, sections(*)')
        .eq('slug', slug)
        .order('order_index', { foreignTable: 'sections', ascending: true })
        .single();

      if (error) throw error;
      
      if (data) {
        setWedding(data as Wedding);
      }
    } catch (err: any) {
      console.error("Fetch Data Error:", err.message);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // 1. Trạng thái Đang tải
  if (loading) {
    return (
      <div className="h-[100dvh] bg-black flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
        <p className="text-[9px] uppercase font-black text-zinc-500 tracking-[0.3em]">
          Đang chuẩn bị lời mời...
        </p>
      </div>
    );
  }

  // 2. Không tìm thấy dữ liệu (Chuyển hướng trang 404)
  if (!wedding) {
    notFound();
    return null;
  }

  const masterThemeColor = wedding.envelope_settings?.theme_color || '#eab308';
  const intro = wedding.envelope_settings;

  return (
    <main className="fixed inset-0 bg-black overflow-hidden select-none antialiased">
      <AnimatePresence mode="wait">
        {intro?.is_enabled && !isOpened ? (
          <Envelope 
            key="gate"
            settings={intro} 
            groomName={wedding.groom_name}
            brideName={wedding.bride_name}
            onOpen={() => setIsOpened(true)} 
          />
        ) : (
          <motion.div 
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="h-full flex flex-col overflow-y-scroll snap-y snap-mandatory scroll-smooth no-scrollbar bg-black"
          >
            {wedding.sections?.map((section, index) => (
              <div 
                key={section.id} 
                className={`snap-start h-[100dvh] w-full relative shrink-0 overflow-hidden ${index > 0 ? '-mt-[1px]' : ''}`}
              >
                <CanvasSkeleton 
                  section={section} 
                  themeColor={masterThemeColor}
                  weddingId={wedding.id} 
                />
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Music Player */}
      {wedding.music_url && (isOpened || !intro?.is_enabled) && (
        <MusicPlayer url={wedding.music_url} autoPlayTrigger={isOpened} />
      )}

      {/* Lớp nhiễu (Grain) phủ toàn cục - Đảm bảo đồng nhất chất liệu cho tất cả các phần */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] z-50" />
    </main>
  );
}