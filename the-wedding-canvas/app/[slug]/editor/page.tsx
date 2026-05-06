'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { 
  Loader2, Settings2, FolderOpen, Save, ArrowLeft 
} from 'lucide-react';

// Import Types
import { 
  Wedding, Section, CanvasElement, ElementType 
} from '@/types/wedding';

// Import Modules
import SectionManager from '@/components/editor/SectionManager';
import EditorWorkspace from '@/components/editor/EditorWorkspace';
import PropertyPanel from '@/components/editor/PropertyPanel';
import AssetLibrary from '@/components/editor/AssetLibrary';
import MusicUploader from '@/components/editor/MusicUploader';
import EnvelopeArchitect from '@/components/editor/EnvelopeArchitect';

// Helper kiểm tra định dạng video
const isVideoUrl = (url: string) => /\.(mp4|webm|ogg|mov)$/i.test(url);

export default function AdminEditorPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [rightTab, setRightTab] = useState<'properties' | 'assets'>('properties');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(true);

  // Quản lý mục tiêu của Thư viện ảnh
  const [libraryTarget, setLibraryTarget] = useState<'element' | 'section-bg' | 'env-bg' | 'env-seal'>('element');

  // --- 1. FETCH DỮ LIỆU & KIỂM TRA BẢO MẬT ---
  const fetchWeddingData = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    
    try {
      // BƯỚC BẢO MẬT: Kiểm tra xem Admin có đang đăng nhập hợp lệ không
      const { data: { session }, error: authError } = await supabase.auth.getSession();
      
      if (authError || !session) {
        alert("🔒 Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn.");
        router.push('/admin/login');
        return;
      }

      // Kéo dữ liệu dự án nếu xác thực thành công
      const { data, error } = await supabase
        .from('weddings')
        .select('*, sections(*)')
        .eq('slug', slug)
        .order('order_index', { foreignTable: 'sections', ascending: true })
        .single();

      if (error) {
        // Nếu dính lỗi RLS (không có quyền xem) hoặc không tìm thấy slug
        throw error;
      }

      if (data) {
        const weddingData = data as Wedding;
        
        // Bổ sung các giá trị mặc định cho Envelope
        if (!weddingData.envelope_settings) {
          weddingData.envelope_settings = {
            theme_color: '#E14D45',
            invitation_text: 'Kính mời',
            seal_content: '❤️',
            is_enabled: false,
            opening_type: 'envelope',
            button_text: 'Mở thiệp',
            layout_style: 'bottom',
            text_color: '#ffffff',
            groom_name: weddingData.groom_name,
            bride_name: weddingData.bride_name,
            font_family: 'Playfair Display',
          };
        }
        setWedding(weddingData);
        
        if (weddingData.sections?.length > 0 && !activeSectionId) {
          setActiveSectionId(weddingData.sections[0].id);
        }
      }
    } catch (err: any) {
      console.error("Fetch Error:", err);
      alert("⚠️ Không tìm thấy dự án hoặc bạn không có quyền truy cập (Bị chặn bởi RLS)!");
      router.push('/admin/dashboard');
    } finally {
      setLoading(false);
    }
  }, [slug, activeSectionId, router]);

  useEffect(() => {
    fetchWeddingData();
  }, [fetchWeddingData]);

  const masterThemeColor = useMemo(() => 
    wedding?.envelope_settings?.theme_color || '#E14D45', 
    [wedding?.envelope_settings?.theme_color]
  );

  // --- 2. LOGIC SECTION ---
  const handleUpdateSection = useCallback((sectionId: string, updates: Partial<Section>) => {
    setWedding(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        sections: prev.sections.map(s => s.id === sectionId ? { ...s, ...updates } : s)
      };
    });
  }, []);

  const handleReorderSections = (newSections: Section[]) => {
    setWedding(prev => {
      if (!prev) return null;
      const reordered = newSections.map((s, idx) => ({ ...s, order_index: idx }));
      return { ...prev, sections: reordered };
    });
  };

  const handleAddSection = async () => {
    if (!wedding) return;
    setIsSaving(true);
    try {
      const nextOrder = wedding.sections?.length || 0;
      const { data, error } = await supabase
        .from('sections')
        .insert([{
          wedding_id: wedding.id,
          order_index: nextOrder,
          bg_type: 'color', 
          bg_url: '',
          bg_color: '#050505', 
          elements: []
        }])
        .select();

      if (error) throw new Error(error.message);
      if (!data || data.length === 0) throw new Error("Tạo trang thành công nhưng không thể đọc lại dữ liệu. Vui lòng kiểm tra quyền RLS.");

      const newSection = data[0] as Section;
      setWedding(prev => prev ? { ...prev, sections: [...prev.sections, newSection] } : null);
      setActiveSectionId(newSection.id);
    } catch (err: any) {
      alert(`Không thể thêm trang mới:\n${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSection = async (id: string) => {
    if (!wedding || !confirm("Xác nhận xóa trang này?")) return;
    setIsSaving(true);
    try {
      const { error } = await supabase.from('sections').delete().eq('id', id);
      if (error) throw new Error(error.message);
      
      setWedding(prev => {
        if (!prev) return null;
        const filtered = prev.sections.filter(s => s.id !== id);
        if (activeSectionId === id) setActiveSectionId(filtered.length > 0 ? filtered[0].id : null);
        return { ...prev, sections: filtered };
      });
    } catch (err: any) {
      alert(`Không thể xóa trang:\n${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  // --- 3. LOGIC ELEMENT ---
  const handleUpdateElement = useCallback((elementId: string, updates: Partial<CanvasElement>) => {
    setWedding(prev => {
      if (!prev || !activeSectionId) return prev;
      return {
        ...prev,
        sections: prev.sections.map(s => {
          if (s.id !== activeSectionId) return s;
          return {
            ...s,
            elements: s.elements.map(el => {
              if (el.id !== elementId) return el;
              return { 
                ...el, 
                ...updates, 
                settings: updates.settings ? { ...el.settings, ...updates.settings } : el.settings 
              };
            })
          };
        })
      };
    });
  }, [activeSectionId]);

  const handleAssetSelect = (url: string) => {
    if (!wedding) return;

    if (libraryTarget === 'env-bg') {
      setWedding({ ...wedding, envelope_settings: { ...wedding.envelope_settings, bg_image: url } as any });
      setRightTab('properties');
    } 
    else if (libraryTarget === 'env-seal') {
      setWedding({ ...wedding, envelope_settings: { ...wedding.envelope_settings, seal_image: url } as any });
      setRightTab('properties');
    } 
    else if (activeSectionId) {
      const activeSec = wedding.sections.find(s => s.id === activeSectionId);
      const el = activeSec?.elements.find(e => e.id === selectedElementId);

      if (el) {
        if (el.type === 'IMAGE') {
          handleUpdateElement(el.id, { settings: { ...el.settings, imageUrl: url } });
          setRightTab('properties');
        } else if (el.type === 'PHOTO_ALBUM') {
          const currentImages = (el.settings as any).images || [];
          handleUpdateElement(el.id, { settings: { ...el.settings, images: [...currentImages, url] } as any });
        }
      } else {
        const type = isVideoUrl(url) ? 'video' : 'image';
        handleUpdateSection(activeSectionId, { bg_url: url, bg_type: type });
        setRightTab('properties');
      }
    }
  };

  const handleAddElement = (type: ElementType) => {
    if (!activeSectionId || !wedding) return;
    const defaultWidth = type === 'IMAGE' ? 100 : 80;
    const newEl: CanvasElement = {
      id: `el-${Date.now()}`,
      type,
      x: 50,
      y: 50,
      zIndex: 10,
      settings: { 
        width: defaultWidth, 
        animation: { type: 'fade-up', duration: 0.8, delay: 0 },
        ...(type === 'TEXT' ? { content: 'Nhập nội dung...', color: '#ffffff', fontSize: 4 } : {}),
        ...(type === 'IMAGE' ? { imageUrl: '', objectFit: 'cover', videoConfig: { autoPlay: false, muted: true, loop: true, controls: false } } : {}),
        ...(type === 'PHOTO_ALBUM' ? { images: [], albumLayout: 'grid' } : {}),
        ...(type === 'MAP' ? { mapUrl: '' } : {}),
        ...(type === 'RSVP_FORM' ? { buttonText: 'Xác nhận tham dự', questions: [] } : {})
      }
    };
    
    setWedding(prev => prev ? { 
      ...prev, 
      sections: prev.sections.map(s => s.id === activeSectionId ? { ...s, elements: [...s.elements, newEl] } : s) 
    } : null);
    
    setSelectedElementId(newEl.id);
    setRightTab('properties');
  };

  const handleSaveProject = async () => {
    if (!wedding || isSaving) return;
    setIsSaving(true);
    try {
      const { error: wError } = await supabase
        .from('weddings')
        .update({
          music_url: wedding.music_url,
          envelope_settings: wedding.envelope_settings || {}
        })
        .eq('id', wedding.id);
      if (wError) throw new Error(wError.message);

      const sectionPromises = wedding.sections.map(s => 
        supabase.from('sections').update({ 
          elements: s.elements, 
          bg_url: s.bg_url, 
          bg_type: s.bg_type,
          bg_color: s.bg_color,
          order_index: s.order_index
        }).eq('id', s.id)
      );
      await Promise.all(sectionPromises);
      
      alert("🎉 Dự án đã được lưu thành công!");
    } catch (err: any) {
      alert(`Lỗi hệ thống: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const activeSection = useMemo(() => wedding?.sections?.find(s => s.id === activeSectionId), [wedding, activeSectionId]);
  const selectedElement = useMemo(() => activeSection?.elements?.find(el => el.id === selectedElementId) || null, [activeSection, selectedElementId]);

  if (loading) return (
    <div className="h-screen bg-black flex flex-col items-center justify-center gap-4">
      <Loader2 className="animate-spin text-yellow-500 w-10 h-10" />
      <span className="text-[10px] uppercase font-black tracking-widest text-zinc-500">Đang khởi tạo xưởng thiết kế...</span>
    </div>
  );

  if (!wedding) return <div className="h-screen bg-black flex items-center justify-center text-red-500 font-black tracking-widest">Dữ liệu không tồn tại</div>;

  return (
    <div className="h-screen w-full bg-[#050505] flex overflow-hidden antialiased select-none">
      
      {/* SIDEBAR TRÁI */}
      <div className="w-72 border-r border-white/5 flex flex-col bg-[#0a0a0a] z-30">
        <div className="flex-1 overflow-y-auto p-0 custom-scrollbar">
          <SectionManager 
            sections={wedding.sections} 
            activeId={activeSectionId} 
            onSelect={(id) => { setActiveSectionId(id); setSelectedElementId(null); }}
            onAddSection={handleAddSection}
            onDeleteSection={handleDeleteSection}
            onUpdateSection={handleUpdateSection}
            onReorder={handleReorderSections}
          />
          <div className="h-px bg-white/5 mx-2" />
          
          <div className="p-4">
            <EnvelopeArchitect 
              settings={wedding.envelope_settings as any}
              onUpdate={(newSettings) => setWedding({ ...wedding, envelope_settings: newSettings as any })}
              onOpenLibrary={(target) => {
                setLibraryTarget(target);
                setRightTab('assets');
              }}
            />
          </div>
        </div>
      </div>

      {/* TRUNG TÂM: Editor Canvas */}
      <div className="flex-1 flex flex-col relative bg-[#080808]">
        <header className="h-14 border-b border-white/5 flex items-center justify-between px-4 bg-[#0d0d0f]/80 backdrop-blur-md z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.push('/admin/dashboard')}
              className="p-2 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
              title="Quay lại Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex flex-col">
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-yellow-500/50">Wedding Canvas Creator</span>
              <span className="text-white font-serif italic text-sm mt-0.5">{wedding.groom_name} & {wedding.bride_name}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button onClick={() => setShowSafeZone(!showSafeZone)} className={`text-[9px] font-black uppercase px-4 py-2 rounded-xl border transition-all ${showSafeZone ? 'border-yellow-500 text-yellow-500 bg-yellow-500/5' : 'border-zinc-800 text-zinc-600'}`}>Vùng an toàn</button>
            <button onClick={handleSaveProject} disabled={isSaving} className="px-6 py-2.5 bg-yellow-500 hover:bg-yellow-400 disabled:bg-zinc-800 text-black rounded-full text-[10px] font-black uppercase flex items-center gap-2 shadow-lg transition-all active:scale-95">
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} Lưu dự án
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-hidden relative">
          {activeSection ? (
            <EditorWorkspace 
              section={activeSection} 
              selectedElementId={selectedElementId} 
              showSafeZone={showSafeZone} 
              themeColor={masterThemeColor} 
              onReorderElements={(els) => setWedding(prev => prev ? { ...prev, sections: prev.sections.map(s => s.id === activeSectionId ? { ...s, elements: els } : s) } : null)} 
              onAddElement={handleAddElement} 
              onSelectElement={(id) => setSelectedElementId(id)} 
              onUpdateElement={handleUpdateElement} 
              onDeleteElement={(id) => { 
                setWedding(prev => prev ? { ...prev, sections: prev.sections.map(s => s.id === activeSectionId ? { ...s, elements: s.elements.filter(e => e.id !== id) } : s) } : null); 
                setSelectedElementId(null); 
              }} 
            />
          ) : (
            <div className="h-full flex items-center justify-center text-zinc-700 text-[10px] uppercase font-black tracking-[0.3em] animate-pulse">Chọn trang để thiết kế</div>
          )}
        </main>
      </div>

      {/* SIDEBAR PHẢI */}
      <div className="w-80 flex flex-col border-l border-white/5 bg-[#0d0d0f] z-30 shadow-2xl">
        <div className="grid grid-cols-2 h-14 border-b border-white/5 p-1.5 gap-1.5 bg-black/20">
          <button onClick={() => setRightTab('properties')} className={`flex items-center justify-center gap-2 text-[10px] uppercase font-black rounded-xl transition-all ${rightTab === 'properties' ? 'text-yellow-500 bg-white/[0.05]' : 'text-zinc-600'}`}><Settings2 className="w-3.5 h-3.5" /> Thuộc tính</button>
          <button onClick={() => setRightTab('assets')} className={`flex items-center justify-center gap-2 text-[10px] uppercase font-black rounded-xl transition-all ${rightTab === 'assets' ? 'text-yellow-500 bg-white/[0.05]' : 'text-zinc-600'}`}><FolderOpen className="w-3.5 h-3.5" /> Tài nguyên</button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {rightTab === 'properties' ? (
            <PropertyPanel 
              selectedElement={selectedElement} 
              themeColor={masterThemeColor} 
              onUpdate={(updates) => { if (selectedElementId) handleUpdateElement(selectedElementId, updates); }} 
              onDelete={(id) => { 
                setWedding(prev => prev ? { ...prev, sections: prev.sections.map(s => s.id === activeSectionId ? { ...s, elements: s.elements.filter(e => e.id !== id) } : s) } : null); 
                setSelectedElementId(null); 
              }} 
              onAddElement={handleAddElement} 
              onSelectNone={() => setSelectedElementId(null)} 
              onOpenLibrary={() => {
                setLibraryTarget('element');
                setRightTab('assets');
              }} 
            />
          ) : (
            <div className="p-5 space-y-8">
              <MusicUploader weddingId={wedding.id} currentMusicUrl={wedding.music_url} onUpdate={(url) => setWedding({ ...wedding, music_url: url })} />
              <div className="h-px bg-white/5" />
              <AssetLibrary weddingId={wedding.id} onSelectAsset={handleAssetSelect} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}