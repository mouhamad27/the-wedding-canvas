'use client';

import React, { useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Check, Loader2, Send, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  settings: any;
  weddingId: string;
  themeColor?: string;
}

export default function DynamicForm({ settings, weddingId, themeColor }: Props) {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- CẤU HÌNH TỪ SETTINGS ---
  const questions = settings?.questions || [];
  const layout = settings?.formLayout || 'classic';
  
  const activeColor = themeColor || '#eab308';
  const textColor = settings?.formTextColor || (layout === 'magazine' ? '#000000' : layout === 'modern-card' ? '#E14D45' : '#ffffff');
  const opacity = (settings?.formOpacity ?? 15) / 100;
  const blur = settings?.formBlur ?? 12;
  const buttonBg = settings?.buttonBg || themeColor || '#eab308';

  // --- LOGIC XỬ LÝ STYLE THEO LAYOUT ---
  const getLayoutStyles = () => {
    switch (layout) {
      case 'modern-card':
        return {
          container: "bg-white p-10 rounded-[3.5rem] shadow-2xl border-none",
          label: "text-[#E14D45] text-[11px] font-black uppercase tracking-[0.15em] mb-3 block",
          input: "bg-[#D9D9D9] border-none rounded-[1.5rem] text-zinc-800 placeholder:text-zinc-400 focus:bg-[#cecece] focus:ring-2 focus:ring-[#FBBF24]/50",
          button: "bg-[#FBBF24] text-black rounded-full font-black shadow-lg",
          divider: "" 
        };
      case 'glass':
        return {
          container: "backdrop-blur-2xl bg-white/10 border border-white/20 p-10 rounded-[3rem]",
          label: "text-white text-[9px] uppercase font-black tracking-[0.2em] opacity-70",
          input: "bg-white/5 border border-white/10 text-white focus:border-white/40 focus:bg-white/10",
          button: "bg-white text-black rounded-full hover:bg-zinc-200",
          divider: "border-b border-white/10 pb-6 last:border-0" 
        };
      case 'minimal':
        return {
          container: "bg-transparent p-0 border-none shadow-none",
          label: "text-white text-[9px] uppercase font-black tracking-[0.2em]",
          input: "bg-transparent border-t-0 border-x-0 border-b border-white/20 rounded-none px-0 text-white focus:border-b-white",
          button: "rounded-none border border-white bg-transparent text-white hover:bg-white hover:text-black",
          divider: "pb-4"
        };
      case 'magazine':
        return {
          container: "bg-white p-10 rounded-none shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] border-2 border-black",
          label: "text-black text-[10px] font-black uppercase",
          input: "bg-zinc-100 border-2 border-black rounded-none text-black focus:bg-white",
          button: "bg-black text-white rounded-none border-2 border-black hover:bg-zinc-800",
          divider: "border-b-2 border-black pb-8 last:border-0"
        };
      default: // classic
        return {
          container: "p-8 rounded-[2.5rem] border border-white/20 shadow-2xl",
          label: "text-white text-[9px] uppercase font-black tracking-[0.2em]",
          input: "bg-black/30 border border-white/10 rounded-xl text-white focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/20",
          button: "rounded-full text-black shadow-lg",
          divider: ""
        };
    }
  };

  const styles = getLayoutStyles();

  const handleChange = useCallback((questionId: string, value: any, type: string) => {
    let finalValue = value;
    if (type === 'number') finalValue = parseInt(value) || 0;
    setFormData(prev => ({ ...prev, [questionId]: finalValue }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weddingId) return;

    setLoading(true);
    setError(null);

    try {
      // ĐỒNG BỘ LOGIC: Sử dụng isNameField và isCommentField từ FormBuilder
      const safeMetadata = {
        questions: (questions || []).map((q: any) => ({
          id: q.id,
          label: q.label || 'Câu hỏi',
          isName: !!q.isNameField,
          isComment: !!q.isCommentField
        }))
      };

      const { error: submitError } = await supabase
        .from('responses')
        .insert([{ 
          wedding_id: weddingId, 
          answers: formData, 
          metadata: safeMetadata,
          created_at: new Date().toISOString()
        }]);

      if (submitError) throw submitError;
      setSubmitted(true);
    } catch (err: any) {
      setError(`Lỗi: ${err.message || "Vui lòng thử lại"}`);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        style={layout === 'classic' || layout === 'glass' ? { 
          backgroundColor: layout === 'glass' ? `rgba(255, 255, 255, 0.1)` : `rgba(255, 255, 255, ${opacity})`,
          backdropFilter: `blur(${blur}px)`,
          WebkitBackdropFilter: `blur(${blur}px)`
        } : {}}
        className={`${styles.container} w-full text-center antialiased pointer-events-auto`}
      >
        <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
          <Check className="w-8 h-8 text-black stroke-[3px]" />
        </div>
        <h3 style={layout === 'modern-card' ? {} : { color: textColor }} className="text-xl font-black uppercase tracking-widest mb-3">Cảm ơn bạn!</h3>
        <p style={layout === 'modern-card' ? { color: '#666' } : { color: textColor }} className="text-[10px] opacity-70 uppercase tracking-widest leading-loose">
          Thông tin đã được gửi đến<br/>cô dâu & chú rể.
        </p>
      </motion.div>
    );
  }

  return (
    <form 
      onSubmit={handleSubmit}
      style={layout === 'classic' || layout === 'glass' ? { 
        backgroundColor: layout === 'glass' ? `rgba(255, 255, 255, 0.05)` : `rgba(255, 255, 255, ${opacity})`,
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
        transform: 'translateZ(0)'
      } : {}}
      className={`${styles.container} w-full space-y-6 pointer-events-auto transition-all duration-500 antialiased`}
    >
      <div className="space-y-6">
        {questions.map((q: any) => (
          <div key={q.id} className={`${styles.divider} space-y-3 text-left`}>
            <label 
              style={layout === 'modern-card' ? {} : { color: textColor }}
              className={`${styles.label} ml-2 flex justify-between items-center`}
            >
              <span>{q.label}</span>
              {q.required && <span className="text-[7px] opacity-30 italic font-medium tracking-normal">Bắt buộc</span>}
            </label>

            <div className="relative group">
              {q.type === 'textarea' ? (
                <textarea
                  required={q.required}
                  onChange={(e) => handleChange(q.id, e.target.value, q.type)}
                  className={`${styles.input} w-full px-5 py-4 text-sm outline-none transition-all min-h-[120px] placeholder:text-white/5 resize-none custom-scrollbar`}
                  placeholder="Nhập nội dung..."
                />
              ) : q.type === 'radio' || q.type === 'select' ? (
                <div className="relative">
                  <select
                    required={q.required}
                    onChange={(e) => handleChange(q.id, e.target.value, q.type)}
                    className={`${styles.input} w-full px-5 py-4 text-sm outline-none appearance-none cursor-pointer`}
                  >
                    <option value="" className="bg-zinc-900">Chọn một lựa chọn...</option>
                    {q.options?.map((opt: string) => (
                      <option key={opt} value={opt} className="bg-zinc-900 text-white">{opt}</option>
                    ))}
                  </select>
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                    <Check className="w-3 h-3 rotate-90" />
                  </div>
                </div>
              ) : (
                <input
                  type={q.type === 'number' ? 'number' : 'text'}
                  required={q.required}
                  onChange={(e) => handleChange(q.id, e.target.value, q.type)}
                  className={`${styles.input} w-full px-5 py-4 text-sm outline-none transition-all placeholder:text-white/5`}
                  placeholder={`Nhập ${q.label?.toLowerCase() || 'thông tin'}...`}
                />
              )}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-red-400 bg-red-500/5 p-4 rounded-2xl border border-red-500/20">
            <AlertCircle className="w-4 h-4" />
            <p className="text-[10px] uppercase font-bold tracking-widest text-center">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <button 
        type="submit"
        disabled={loading}
        style={layout === 'classic' || layout === 'modern-card' ? { backgroundColor: layout === 'modern-card' ? '#FBBF24' : buttonBg } : {}}
        className={`${styles.button} w-full py-4.5 text-[11px] font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 disabled:opacity-50 group`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <Send className="w-3.5 h-3.5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            {settings.buttonText || 'Xác nhận tham dự'}
          </>
        )}
      </button>
    </form>
  );
}