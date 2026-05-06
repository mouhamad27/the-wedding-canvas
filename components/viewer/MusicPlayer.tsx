'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Music, Pause, Play } from 'lucide-react';

interface Props {
  url: string;
  autoPlayTrigger?: boolean; // Tín hiệu để phát nhạc ngay lập tức
}

export default function MusicPlayer({ url, autoPlayTrigger }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Tự động phát khi autoPlayTrigger thay đổi (khách nhấn mở thiệp)
  useEffect(() => {
    if (autoPlayTrigger && audioRef.current) {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => console.log("Browser blocked autoplay:", err));
    }
  }, [autoPlayTrigger]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="fixed top-6 right-6 z-[100] flex flex-col items-center gap-2 drop-shadow-2xl">
      <audio ref={audioRef} src={url} loop />
      
      <button 
        onClick={togglePlay}
        className="relative group focus:outline-none transition-transform active:scale-90"
      >
        {isPlaying && (
          <div className="absolute inset-0 bg-yellow-500/20 rounded-full animate-ping" />
        )}
        
        <div 
          className={`w-14 h-14 rounded-full border-2 border-white/10 bg-zinc-900 flex items-center justify-center relative overflow-hidden shadow-2xl transition-all duration-700 ${
            isPlaying ? 'animate-[spin_8s_linear_infinite]' : ''
          }`}
        >
          <div className="absolute inset-1 rounded-full border border-white/5 opacity-30" />
          <div className="relative z-10 text-white">
            {isPlaying ? <Pause size={18} className="fill-current" /> : <Play size={18} className="fill-current ml-1" />}
          </div>
          <div className="absolute inset-0 bg-gradient-to-tr from-yellow-500/10 to-transparent" />
        </div>

        {isPlaying && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center border-2 border-black">
                <Music className="w-2.5 h-2.5 text-black" />
            </div>
        )}
      </button>

      <span className="text-[7px] font-black uppercase text-white/40 tracking-[0.2em] bg-black/60 px-2 py-1 rounded-full backdrop-blur-md border border-white/5">
        {isPlaying ? 'Playing' : 'Muted'}
      </span>
    </div>
  );
}