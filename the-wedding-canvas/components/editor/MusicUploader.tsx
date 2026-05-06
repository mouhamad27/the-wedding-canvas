'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { 
  Music, Upload, Trash2, Loader2, Play, 
  Pause, Disc, AlertCircle, CheckCircle2 
} from 'lucide-react';

interface Props {
  weddingId: string;
  currentMusicUrl: string | null | undefined;
  onUpdate: (url: string | null) => void;
}

export default function MusicUploader({ weddingId, currentMusicUrl, onUpdate }: Props) {
  const [uploading, setUploading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Khởi tạo Audio Instance an toàn
  useEffect(() => {
    if (typeof window !== 'undefined') {
      audioRef.current = new Audio();
      const audio = audioRef.current;

      const handleEnded = () => setIsPlaying(false);
      audio.addEventListener('ended', handleEnded);
      
      return () => {
        audio.pause();
        audio.src = "";
        audio.removeEventListener('ended', handleEnded);
      };
    }
  }, []);

  // Tự động tắt thông báo thành công sau 3 giây
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  // 1. Xử lý tải nhạc lên
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !weddingId) return;

    // Validate
    if (!file.type.startsWith('audio/')) {
      setError("Chỉ chấp nhận định dạng âm thanh (MP3, WAV, M4A).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File quá nặng! Vui lòng chọn file dưới 10MB.");
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(false);

    try {
      // Logic xóa file cũ nếu có để tiết kiệm Storage
      if (currentMusicUrl) {
        const oldPath = currentMusicUrl.split('/').pop();
        if (oldPath) {
          await supabase.storage
            .from('wedding-assets')
            .remove([`${weddingId}/music/${oldPath}`]);
        }
      }

      const fileName = `music-${Date.now()}.mp3`;
      const filePath = `${weddingId}/music/${fileName}`;

      // Upload file mới
      const { error: uploadError } = await supabase.storage
        .from('wedding-assets')
        .upload(filePath, file, { cacheControl: '3600', upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('wedding-assets')
        .getPublicUrl(filePath);

      // Cập nhật URL vào bảng weddings
      const { error: dbError } = await supabase
        .from('weddings')
        .update({ music_url: publicUrl })
        .eq('id', weddingId);

      if (dbError) throw dbError;

      onUpdate(publicUrl);
      setSuccess(true);
    } catch (err: any) {
      console.error("Upload Error:", err);
      setError(err.message || "Không thể tải nhạc lên lúc này.");
    } finally {
      setUploading(false);
      // Reset input file
      e.target.value = '';
    }
  };

  // 2. Xóa nhạc
  const handleDelete = async () => {
    if (!confirm("Bạn có chắc chắn muốn gỡ bỏ nhạc nền này?")) return;
    
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }

      const { error: dbError } = await supabase
        .from('weddings')
        .update({ music_url: null })
        .eq('id', weddingId);

      if (dbError) throw dbError;

      onUpdate(null);
      setSuccess(true);
    } catch (err: any) {
      setError("Lỗi khi xóa nhạc.");
    }
  };

  // 3. Điều khiển nghe thử (Preview)
  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !currentMusicUrl) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (audio.src !== currentMusicUrl) {
        audio.src = currentMusicUrl;
      }
      audio.play().catch(() => setError("Trình duyệt chặn tự động phát. Hãy thử lại."));
      setIsPlaying(true);
    }
  };

  return (
    <div className="p-5 bg-white/[0.02] border border-white/5 rounded-[2rem] space-y-5 shadow-2xl backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-yellow-500/10 rounded-xl">
            <Music className="w-4 h-4 text-yellow-500" />
          </div>
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-zinc-100">
            Background Music
          </span>
        </div>
        
        <AnimatePresence>
          {currentMusicUrl && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[8px] text-emerald-500 font-black tracking-widest uppercase">
                Active
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Interaction Area */}
      <div className="relative">
        <AnimatePresence mode="wait">
          {!currentMusicUrl ? (
            <motion.label 
              key="uploader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-[1.5rem] transition-all duration-500 group overflow-hidden relative ${
                uploading ? 'border-yellow-500/40 bg-yellow-500/5' : 'border-white/5 hover:border-yellow-500/20 hover:bg-white/[0.01] cursor-pointer'
              }`}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-7 h-7 text-yellow-500 animate-spin" />
                  <span className="text-[9px] font-black text-yellow-500 uppercase tracking-[0.3em]">
                    Synchronizing...
                  </span>
                </div>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-zinc-900 border border-white/5 flex items-center justify-center mb-3 group-hover:scale-110 group-hover:border-yellow-500/30 transition-all duration-500">
                    <Upload className="w-5 h-5 text-zinc-500 group-hover:text-yellow-500" />
                  </div>
                  <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest group-hover:text-zinc-300 transition-colors">
                    Upload Audio (Max 10MB)
                  </span>
                </>
              )}
              <input type="file" className="hidden" accept="audio/*" onChange={handleUpload} disabled={uploading} />
            </motion.label>
          ) : (
            <motion.div 
              key="player"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-4 p-5 bg-white/[0.03] border border-white/10 rounded-[1.5rem] group relative overflow-hidden"
            >
              {/* Vinyl Disc Animation */}
              <button 
                onClick={togglePlay}
                className="relative w-14 h-14 rounded-full bg-zinc-950 flex items-center justify-center hover:scale-105 transition-all active:scale-95 border-2 border-white/5 shrink-0 overflow-hidden shadow-2xl group/btn"
              >
                <Disc className={`w-full h-full absolute inset-0 text-white/5 p-1 ${isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''}`} />
                <div className="relative z-10">
                  {isPlaying ? (
                    <Pause className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  ) : (
                    <Play className="w-5 h-5 text-white fill-white translate-x-0.5" />
                  )}
                </div>
              </button>

              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-zinc-100 font-black truncate uppercase tracking-widest">
                  Live Preview
                </p>
                <p className="text-[8px] text-zinc-500 truncate mt-1 uppercase font-bold tracking-tighter">
                  {isPlaying ? 'Track is playing...' : 'Click to hear the vibes'}
                </p>
              </div>

              <button 
                onClick={handleDelete}
                className="w-10 h-10 flex items-center justify-center text-zinc-700 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all duration-300"
                title="Remove Track"
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Feedback Bar */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }}
            className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl"
          >
            <AlertCircle className="w-3.5 h-3.5 text-red-500" />
            <span className="text-[9px] text-red-400 font-bold uppercase tracking-tight">{error}</span>
          </motion.div>
        )}
        
        {success && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }}
            className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-tight">Thao tác thành công!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-[8px] text-zinc-600 uppercase italic text-center font-bold tracking-widest opacity-50">
        * Recommended: MP3 @ 128kbps for best load times.
      </p>
    </div>
  );
}