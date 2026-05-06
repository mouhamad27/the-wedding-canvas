'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, Heart, Loader2, 
  Smile, PartyPopper, GlassWater 
} from 'lucide-react';

interface Comment {
  id: string;
  content: string;
  author: string;
  date: string;
  reactions?: Record<string, number>;
}

const REACTION_ICONS = [
  { id: 'heart', icon: Heart, color: 'text-red-500', fill: 'fill-red-500' },
  { id: 'smile', icon: Smile, color: 'text-yellow-500', fill: 'fill-yellow-500' },
  { id: 'party', icon: PartyPopper, color: 'text-emerald-500', fill: 'fill-emerald-500' },
  { id: 'cheers', icon: GlassWater, color: 'text-amber-500', fill: 'fill-amber-500' },
];

export default function CommentWall({ weddingId, settings, themeColor }: any) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  const activeColor = themeColor || '#eab308';
  const layoutType = settings?.layoutType || 'grid';

  // LOGIC: Định dạng dữ liệu thông minh để nhặt đúng Tên và Lời chúc
  const formatResponses = useCallback((data: any[]) => {
    return data.map(res => {
      const answers = res.answers || {};
      const metadata = res.metadata?.questions || [];
      let content = "";
      let author = "";

      // LỚP 1: Dò tìm bằng Metadata Flags (Ưu tiên từ FormBuilder)
      if (metadata.length > 0) {
        metadata.forEach((q: any) => {
          // Kiểm tra cả flag mới (isName) và flag từ FormBuilder (isNameField)
          if (q.isName || q.isNameField) author = answers[q.id] || author;
          if (q.isComment || q.isCommentField) content = answers[q.id] || content;
        });
      }

      // LỚP 2: Quét từ khóa trong Key (Nếu metadata không khớp)
      if (!author || !content) {
        Object.entries(answers).forEach(([key, value]) => {
          const k = key.toLowerCase();
          const v = String(value).trim();
          if (!v) return;

          if (!author && (k.includes('tên') || k.includes('name') || k.includes('danh'))) {
            author = v;
          } else if (!content && (k.includes('chúc') || k.includes('nhắn') || k.includes('lời'))) {
            content = v;
          }
        });
      }

      // LỚP 3: Fallback dựa trên độ dài (Tên ngắn, Lời chúc dài)
      if (!author || !content) {
        Object.values(answers).forEach((val: any) => {
          const s = String(val).trim();
          if (s.length > 20 && !content) content = s;
          else if (s.length > 0 && s.length <= 20 && !author) author = s;
        });
      }

      return {
        id: res.id,
        content: content || "Chúc mừng hạnh phúc hai bạn!",
        author: author || "Khách mời ẩn danh",
        date: res.created_at,
        reactions: res.reactions || {}
      };
    });
  }, []);

  const fetchComments = useCallback(async () => {
    if (!weddingId) return;
    try {
      const { data, error } = await supabase
        .from('responses')
        .select('*')
        .eq('wedding_id', weddingId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setComments(formatResponses(data));
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, [weddingId, formatResponses]);

  useEffect(() => {
    if (!weddingId) return;
    fetchComments();

    // Thiết lập Realtime Atomic: Gán listener TRƯỚC khi subscribe
    const channelName = `gb_${weddingId}_${Math.random().toString(36).substring(7)}`;
    const channel = supabase.channel(channelName)
      .on(
        'postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'responses', 
          filter: `wedding_id=eq.${weddingId}` 
        }, 
        () => fetchComments()
      )
      .subscribe();
      
    return () => { 
      supabase.removeChannel(channel); 
    };
  }, [weddingId, fetchComments]);

  const handleReaction = async (commentId: string, emojiId: string) => {
    const target = comments.find(c => c.id === commentId);
    if (!target) return;

    const newReactions = { 
      ...target.reactions, 
      [emojiId]: (target.reactions?.[emojiId] || 0) + 1 
    };

    setComments(prev => prev.map(c => c.id === commentId ? { ...c, reactions: newReactions } : c));
    await supabase.from('responses').update({ reactions: newReactions }).eq('id', commentId);
  };

  return (
    <div 
      className="w-full h-[450px] backdrop-blur-3xl flex flex-col overflow-hidden shadow-2xl antialiased"
      style={{ 
        borderRadius: '2.5rem',
        border: `1px solid ${activeColor}20`,
        backgroundColor: 'rgba(0,0,0,0.4)',
        transform: 'translateZ(0)'
      }}
    >
      {/* Header */}
      <div className="pt-6 px-6 pb-2 flex justify-between items-end shrink-0">
        <div className="space-y-0.5">
          <p className="text-[6px] uppercase font-black tracking-[0.4em] text-white/30">Guestbook</p>
          <h3 className="text-white text-[11px] font-serif italic tracking-wide">
            {settings?.wallTitle || 'Lời chúc phúc'}
          </h3>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-white/5 rounded-full border border-white/10">
          <Heart size={8} className="text-red-500 fill-red-500" />
          <span className="text-[9px] font-mono text-white/60">{comments.length}</span>
        </div>
      </div>

      <div className="flex-1 px-6 relative overflow-hidden">
        {loading ? (
           <div className="h-full flex items-center justify-center opacity-20">
             <Loader2 className="animate-spin text-white" size={16} />
           </div>
        ) : comments.length === 0 ? (
           <div className="h-full flex items-center justify-center text-[8px] uppercase font-black tracking-widest text-white/20">
             Chưa có lời chúc
           </div>
        ) : (
          <div className="h-full overflow-y-auto no-scrollbar scroll-smooth">
            <style jsx global>{`.no-scrollbar::-webkit-scrollbar { display: none; }`}</style>
            
            {(layoutType === 'bubbles' || layoutType === 'grid') ? (
              <div className="py-6 space-y-6">
                <AnimatePresence mode="popLayout">
                  {comments.map((c) => (
                    <motion.div 
                      key={c.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`pb-4 last:border-0 ${layoutType === 'grid' ? 'border-b border-white/5' : ''}`}
                    >
                      <p className={`text-white/90 text-[12px] leading-relaxed font-serif italic mb-3 ${layoutType === 'bubbles' ? 'bg-white/5 p-3 rounded-2xl rounded-bl-none' : ''}`}>
                        "{c.content}"
                      </p>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full flex items-center justify-center text-[7px] font-black" style={{ backgroundColor: `${activeColor}20`, color: activeColor }}>
                            {c.author.charAt(0)}
                          </div>
                          <span className="text-[8px] uppercase font-black tracking-widest text-white/40">{c.author}</span>
                        </div>
                        <div className="flex gap-2 bg-black/40 rounded-full px-2 py-1 border border-white/5 shadow-lg">
                          {REACTION_ICONS.map(emoji => (
                            <button key={emoji.id} onClick={() => handleReaction(c.id, emoji.id)} className="flex items-center gap-0.5 active:scale-125 transition-transform">
                              <emoji.icon size={10} className={c.reactions?.[emoji.id] ? emoji.color : 'text-white/20'} fill={c.reactions?.[emoji.id] ? emoji.fill : 'none'} />
                              {c.reactions?.[emoji.id] && <span className="text-[7px] text-white/40">{c.reactions[emoji.id]}</span>}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              /* KIỂU 2: THẺ LẬT (STACK) */
              <div className="h-full flex items-center justify-center perspective-1000">
                <AnimatePresence mode="wait">
                  {comments.slice(currentIndex, currentIndex + 1).map((c) => (
                    <motion.div 
                      key={c.id}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      onDragEnd={(_, d) => Math.abs(d.offset.x) > 40 && setCurrentIndex(p => (p + 1) % comments.length)}
                      initial={{ opacity: 0, scale: 0.9, x: 20 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9, x: -20 }}
                      className="w-full h-[260px] p-6 rounded-[2rem] border border-white/10 flex flex-col justify-center text-center backdrop-blur-md bg-white/5 relative"
                    >
                      <p className="text-[14px] italic font-serif leading-relaxed text-white">"{c.content}"</p>
                      <p className="mt-4 mb-6 text-[8px] font-black uppercase tracking-[0.2em] opacity-30">— {c.author}</p>
                      <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex gap-3 bg-zinc-900 px-4 py-2 rounded-full border border-white/10 shadow-2xl">
                        {REACTION_ICONS.map(emoji => (
                          <button key={emoji.id} onClick={() => handleReaction(c.id, emoji.id)} className="flex items-center gap-1 active:scale-150 transition-transform">
                            <emoji.icon size={14} className={c.reactions?.[emoji.id] ? emoji.color : 'text-white/20'} fill={c.reactions?.[emoji.id] ? emoji.fill : 'none'} />
                            {c.reactions?.[emoji.id] && <span className="text-[9px] text-white/60 font-mono">{c.reactions[emoji.id]}</span>}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="h-10 flex items-center justify-center opacity-10 shrink-0 border-t border-white/5">
         <span className="text-[5px] uppercase font-black tracking-[0.6em] text-white">THE WEDDING GALLERY</span>
      </div>
    </div>
  );
}