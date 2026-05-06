'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Wedding } from '@/types/wedding';
import { Plus, Edit, Trash2, ExternalLink, X, Lock, Globe } from 'lucide-react';

export default function Dashboard() {
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState({
    groom_name: '',
    bride_name: ''
  });

  useEffect(() => {
    fetchWeddings();
  }, []);

  const fetchWeddings = async () => {
    const { data } = await supabase.from('weddings').select('*').order('created_at', { ascending: false });
    if (data) setWeddings(data as Wedding[]);
  };

  const convertToSlug = (text: string) => {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/([^0-9a-z-\s])/g, '')
      .replace(/(\s+)/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleCreateWedding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.groom_name || !formData.bride_name) {
      alert("Vui lòng nhập tên Cô dâu & Chú rể!");
      return;
    }

    setLoading(true);

    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const nameSlug = convertToSlug(`${formData.groom_name}-${formData.bride_name}`);
    const autoSlug = `${nameSlug}-${randomSuffix}`;

    const defaultData = {
      slug: autoSlug,
      groom_name: formData.groom_name,
      bride_name: formData.bride_name,
      couple_names: `${formData.groom_name} & ${formData.bride_name}`,
      envelope_settings: {
        theme_color: '#E14D45',
        invitation_text: 'Kính mời',
        seal_content: '❤️',
        is_enabled: true,
        opening_type: 'envelope',
        layout_style: 'bottom',
        text_color: '#ffffff',
        font_family: 'Playfair Display'
      }
    };

    const { data, error } = await supabase.from('weddings').insert([defaultData]).select();
    
    if (error) {
      alert("Lỗi tạo thiệp: " + error.message);
      setLoading(false);
      return;
    }
    
    setIsModalOpen(false);
    if (data && data.length > 0) {
      // CẬP NHẬT: Điều hướng thẳng tới /[slug]/editor
      router.push(`/${data[0].slug}/editor`);
    }
  };

  const deleteWedding = async (id: string) => {
    if(!confirm("Bạn có chắc chắn muốn xóa thiệp này?")) return;
    await supabase.from('weddings').delete().eq('id', id);
    fetchWeddings();
  }

  return (
    <div className="min-h-screen bg-[#050505] p-10 text-white font-sans">
      <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-2xl font-bold">Quản lý thiệp cưới</h1>
          <p className="text-zinc-500 text-sm">Hệ thống tạo thiệp bảo mật</p>
        </div>
        <button 
          onClick={() => {
            setFormData({ groom_name: '', bride_name: '' });
            setIsModalOpen(true);
          }} 
          className="flex items-center gap-2 bg-yellow-500 text-black px-5 py-2.5 rounded-xl font-bold hover:bg-yellow-400 transition-all shadow-lg shadow-yellow-500/10"
        >
          <Plus size={18} /> Tạo thiệp mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {weddings.map((w) => (
          <div key={w.id} className="group bg-[#111] p-6 rounded-2xl border border-white/10 flex flex-col gap-5 hover:border-yellow-500/50 transition-all">
            <div>
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-serif text-yellow-500">{w.groom_name} & {w.bride_name}</h3>
                <span className="bg-white/5 p-1.5 rounded-lg text-zinc-500">
                  <Lock size={14} />
                </span>
              </div>
              
              {/* Hiển thị trực quan đường dẫn */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 bg-black/40 p-2 rounded border border-white/5">
                  <Globe size={12} className="text-blue-400" />
                  <span className="truncate">/{w.slug}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-zinc-500 bg-black/40 p-2 rounded border border-white/5">
                  <Edit size={12} className="text-yellow-500" />
                  <span className="truncate">/{w.slug}/editor</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2 mt-auto">
              {/* NÚT THIẾT KẾ: /[slug]/editor */}
              <button 
                onClick={() => router.push(`/${w.slug}/editor`)} 
                className="flex-1 bg-white/5 hover:bg-white/10 py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors border border-white/10"
              >
                <Edit size={14} /> Thiết kế
              </button>

              {/* NÚT XEM: /[slug] */}
              <button 
                onClick={() => window.open(`/${w.slug}`, '_blank')} 
                className="flex-1 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors"
              >
                <ExternalLink size={14} /> Xem thiệp
              </button>

              <button 
                onClick={() => deleteWedding(w.id)} 
                className="w-11 bg-red-500/10 text-red-500 hover:bg-red-500/20 py-2.5 rounded-lg flex items-center justify-center transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal giữ nguyên logic tạo tự động */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0f0f0f] border border-white/10 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/2">
              <div>
                <h2 className="text-xl font-bold text-white">Khởi tạo thiệp</h2>
                <p className="text-xs text-zinc-500 mt-1">Hệ thống tự động tạo URL bảo mật</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="bg-white/5 p-2 rounded-full text-zinc-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreateWedding} className="p-8 flex flex-col gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-zinc-500 font-bold mb-2">Tên Chú Rể</label>
                  <input 
                    type="text"
                    required
                    placeholder="Ví dụ: Anh Quân"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-yellow-500 outline-none transition-all text-white"
                    value={formData.groom_name}
                    onChange={(e) => setFormData({...formData, groom_name: e.target.value})}
                  />
                </div>
                <div className="flex justify-center text-yellow-500/20 text-xl">❤</div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-zinc-500 font-bold mb-2">Tên Cô Dâu</label>
                  <input 
                    type="text"
                    required
                    placeholder="Ví dụ: Bảo Thy"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-yellow-500 outline-none transition-all text-white"
                    value={formData.bride_name}
                    onChange={(e) => setFormData({...formData, bride_name: e.target.value})}
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-yellow-500 text-black font-black py-4 rounded-xl shadow-xl shadow-yellow-500/20 hover:bg-yellow-400 hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all uppercase tracking-widest"
              >
                {loading ? 'Đang tạo URL bảo mật...' : 'Xác nhận & Chỉnh sửa'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}