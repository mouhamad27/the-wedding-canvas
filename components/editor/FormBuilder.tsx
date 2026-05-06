'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Trash2, ListChecks, 
  Save, Palette, User, MessageSquare, Sparkles, 
  Settings2, Move, Type, GripVertical
} from 'lucide-react';
import { CanvasElement, ElementSettings, AnimationConfig } from '@/types/wedding';

// Mở rộng settings để chứa các thuộc tính style đặc thù của Form
interface ExtendedFormSettings extends ElementSettings {
  buttonBg?: string;
  formTextColor?: string;
  formOpacity?: number;
  formBlur?: number;
  borderRadius?: number;
}

interface Props {
  selectedElement: CanvasElement;
  onUpdate: (updates: Partial<CanvasElement>) => void;
}

const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
  <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
    <Icon className="w-3 h-3 text-yellow-500" />
    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-[0.15em]">{title}</label>
  </div>
);

export default function FormBuilder({ selectedElement, onUpdate }: Props) {
  // Đồng bộ state local với element đang chọn
  const [localSettings, setLocalSettings] = useState<ExtendedFormSettings>(
    selectedElement.settings as ExtendedFormSettings
  );

  useEffect(() => {
    setLocalSettings(selectedElement.settings as ExtendedFormSettings);
  }, [selectedElement.id, selectedElement.settings]);

  // Hàm đẩy dữ liệu lên cha (Supabase sync)
  const handleApply = () => {
    onUpdate({
      settings: { ...localSettings } as ElementSettings
    });
    alert("Đã áp dụng thay đổi cho Form!");
  };

  const updateQuestions = (newQs: any[]) => {
    setLocalSettings({ ...localSettings, questions: newQs });
  };

  const addQuestion = () => {
    const newQ = { 
      id: `q-${Date.now()}`, 
      label: "Câu hỏi mới", 
      type: "text" as const,
      required: false,
      options: []
    };
    updateQuestions([...(localSettings.questions || []), newQ]);
  };

  const setSpecialField = (index: number, fieldType: 'name' | 'comment') => {
    const newQs = (localSettings.questions || []).map((q: any, i: number) => {
      if (fieldType === 'name') {
        return { ...q, isNameField: i === index, isCommentField: i === index ? false : q.isCommentField };
      } else {
        return { ...q, isCommentField: i === index, isNameField: i === index ? false : q.isNameField };
      }
    });
    updateQuestions(newQs);
  };

  return (
    <div className="space-y-10 pb-32 animate-in fade-in duration-500">
      
      {/* SECTION 1: LAYOUT & WIDTH (%) */}
      <div className="space-y-6">
        <SectionHeader icon={Move} title="Kích thước Form (%)" />
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-[8px] font-black uppercase text-zinc-500">
              <span>Độ rộng khung hình 9:16</span>
              <span className="text-yellow-500">{localSettings.width}%</span>
            </div>
            <input 
              type="range" min="50" max="100" 
              value={localSettings.width} 
              onChange={(e) => setLocalSettings({...localSettings, width: parseInt(e.target.value)})}
              className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500" 
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: GIAO DIỆN NÚT BẤM */}
      <div className="space-y-6">
        <SectionHeader icon={Palette} title="Nút & Màu sắc" />
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Nội dung nút bấm</label>
            <input 
              type="text"
              value={localSettings.buttonText || ''}
              onChange={(e) => setLocalSettings({...localSettings, buttonText: e.target.value})}
              className="w-full bg-white/[0.02] border border-white/10 rounded-xl p-3.5 text-[11px] text-white focus:border-yellow-500/50 outline-none transition-all"
              placeholder="Xác nhận tham dự"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[8px] text-zinc-500 uppercase font-black">Màu nền nút</label>
              <div className="flex items-center gap-3 bg-black/20 p-2 rounded-xl border border-white/5">
                <input type="color" value={localSettings.buttonBg || '#eab308'} onChange={(e) => setLocalSettings({...localSettings, buttonBg: e.target.value})} className="w-6 h-6 bg-transparent cursor-pointer rounded-lg border-none" />
                <span className="text-[9px] font-mono text-zinc-500 uppercase">{localSettings.buttonBg || '#EAB308'}</span>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[8px] text-zinc-500 uppercase font-black">Màu chữ Form</label>
              <div className="flex items-center gap-3 bg-black/20 p-2 rounded-xl border border-white/5">
                <input type="color" value={localSettings.formTextColor || '#ffffff'} onChange={(e) => setLocalSettings({...localSettings, formTextColor: e.target.value})} className="w-6 h-6 bg-transparent cursor-pointer rounded-lg border-none" />
                <span className="text-[9px] font-mono text-zinc-500 uppercase">{localSettings.formTextColor || '#FFFFFF'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: HIỆU ỨNG GLASSMORPHISM */}
      <div className="space-y-6">
        <SectionHeader icon={Sparkles} title="Hiệu ứng Glassmorphism" />
        <div className="grid gap-6">
          <div className="space-y-3">
            <div className="flex justify-between text-[8px] font-black uppercase text-zinc-500">
               <span>Độ mờ nền (Opacity)</span>
               <span className="text-yellow-500">{localSettings.formOpacity || 10}%</span>
            </div>
            <input type="range" min="0" max="100" value={localSettings.formOpacity || 10} onChange={(e) => setLocalSettings({...localSettings, formOpacity: parseInt(e.target.value)})} className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500" />
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between text-[8px] font-black uppercase text-zinc-500">
               <span>Độ nhòe (Blur)</span>
               <span className="text-yellow-500">{localSettings.formBlur || 20}px</span>
            </div>
            <input type="range" min="0" max="40" value={localSettings.formBlur || 20} onChange={(e) => setLocalSettings({...localSettings, formBlur: parseInt(e.target.value)})} className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-yellow-500" />
          </div>
        </div>
      </div>

      {/* SECTION 4: CẤU TRÚC CÂU HỎI (RSVP FIELDS) */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-6">
          <div className="flex items-center gap-2">
            <ListChecks className="w-3.5 h-3.5 text-yellow-500" />
            <label className="text-[9px] uppercase text-zinc-400 font-black tracking-[0.15em]">Trường thông tin</label>
          </div>
          <button 
            onClick={addQuestion}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-black rounded-lg text-[8px] font-black uppercase transition-all border border-yellow-500/20"
          >
            <Plus size={12} /> Thêm câu hỏi
          </button>
        </div>

        <div className="space-y-4">
          <AnimatePresence>
            {localSettings.questions?.map((q: any, i: number) => (
              <motion.div 
                key={q.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group bg-[#111113] border border-white/5 rounded-2xl p-5 space-y-4 hover:border-yellow-500/30 transition-all shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-3 h-3 text-zinc-800 cursor-grab" />
                    <span className="text-[10px] font-black text-zinc-600 tracking-tighter">FIELD #{i + 1}</span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setSpecialField(i, 'name')} 
                      className={`p-2 rounded-xl border transition-all ${q.isNameField ? 'bg-blue-500 border-blue-400 text-white shadow-lg shadow-blue-500/20' : 'bg-black border-white/5 text-zinc-700 hover:text-zinc-400'}`}
                      title="Sử dụng làm Tên khách mời (Sync Guestbook)"
                    >
                      <User size={13} />
                    </button>
                    <button 
                      onClick={() => setSpecialField(i, 'comment')} 
                      className={`p-2 rounded-xl border transition-all ${q.isCommentField ? 'bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/20' : 'bg-black border-white/5 text-zinc-700 hover:text-zinc-400'}`}
                      title="Sử dụng làm Lời chúc (Sync Guestbook)"
                    >
                      <MessageSquare size={13} />
                    </button>
                    <button 
                      onClick={() => updateQuestions(localSettings.questions!.filter((item: any) => item.id !== q.id))}
                      className="p-2 text-zinc-800 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                    >
                      <Trash2 size={13}/>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <input 
                    value={q.label}
                    onChange={(e) => {
                      const newQs = [...localSettings.questions!];
                      newQs[i].label = e.target.value;
                      updateQuestions(newQs);
                    }}
                    className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-[11px] text-zinc-200 focus:text-white outline-none focus:border-white/20 transition-all"
                    placeholder="Nhãn câu hỏi (Ví dụ: Bạn đi cùng ai?)"
                  />

                  <div className="flex gap-3">
                    <select 
                      value={q.type} 
                      onChange={(e) => {
                        const newQs = [...localSettings.questions!];
                        newQs[i].type = e.target.value as any;
                        updateQuestions(newQs);
                      }}
                      className="flex-1 bg-black border border-white/10 rounded-xl px-3 py-2 text-[9px] text-zinc-400 font-bold uppercase tracking-wider outline-none cursor-pointer"
                    >
                      <option value="text">Input ngắn</option>
                      <option value="textarea">Văn bản dài</option>
                      <option value="radio">Trắc nghiệm</option>
                    </select>
                    
                    <button 
                      onClick={() => {
                        const newQs = [...localSettings.questions!];
                        newQs[i].required = !newQs[i].required;
                        updateQuestions(newQs);
                      }}
                      className={`px-4 py-2 text-[8px] font-black rounded-xl border transition-all ${q.required ? 'border-yellow-500/50 text-yellow-500 bg-yellow-500/5' : 'border-white/5 text-zinc-700'}`}
                    >
                       {q.required ? 'BẮT BUỘC' : 'TÙY CHỌN'}
                    </button>
                  </div>

                  {q.type === 'radio' && (
                    <div className="pt-2 space-y-2">
                       <label className="text-[7px] text-zinc-600 font-black uppercase tracking-[0.2em]">Các lựa chọn (cách nhau bởi dấu phẩy)</label>
                       <input 
                        type="text"
                        placeholder="Ví dụ: Tham dự, Không tham dự"
                        className="w-full bg-black/60 border border-white/5 rounded-lg px-3 py-2 text-[10px] text-zinc-400"
                        value={q.options?.join(', ') || ''}
                        onChange={(e) => {
                          const newQs = [...localSettings.questions!];
                          newQs[i].options = e.target.value.split(',').map(s => s.trim());
                          updateQuestions(newQs);
                        }}
                       />
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* FIXED FOOTER ACTION */}
      <div className="p-5 bg-black/90 border-t border-white/10 backdrop-blur-2xl fixed bottom-0 right-0 w-80 z-[60] shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <button 
          onClick={handleApply}
          className="w-full py-4 bg-yellow-500 hover:bg-yellow-400 text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all shadow-[0_0_30px_rgba(234,179,8,0.3)] active:scale-95 group"
        >
          <Save size={15} className="group-hover:scale-110 transition-transform" /> 
          Cập nhật cấu hình Form
        </button>
      </div>
    </div>
  );
}