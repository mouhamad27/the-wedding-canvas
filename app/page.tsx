import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { ExternalLink, Edit3, Heart, Database } from 'lucide-react';

export default async function HomePage() {
  // Lấy danh sách thiệp từ Database
  const { data: weddings, error } = await supabase
    .from('weddings')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans p-10">
      {/* Header trạng thái kết nối */}
      <div className="max-w-6xl mx-auto flex justify-between items-center mb-12 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter">WEDDING DIRECTORY</h1>
          <p className="text-zinc-500 mt-1 italic">Hệ thống quản lý thiệp cưới trực tuyến</p>
        </div>
        
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${weddings ? 'border-green-500/20 bg-green-500/5 text-green-500' : 'border-red-500/20 bg-red-500/5 text-red-500'}`}>
          <Database size={16} />
          <span className="text-xs font-bold uppercase tracking-widest">
            Database: {weddings ? 'Connected' : 'Error'}
          </span>
        </div>
      </div>

      {/* Danh sách các thiệp đã tạo */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {weddings?.map((wedding) => (
          <div 
            key={wedding.id} 
            className="group bg-[#0f0f0f] border border-white/5 rounded-2xl p-6 hover:border-yellow-500/40 transition-all duration-500 shadow-2xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <Heart size={20} className="text-yellow-500" />
              </div>
              <h2 className="text-xl font-serif text-zinc-200 group-hover:text-yellow-500 transition-colors">
                {wedding.couple_names || `${wedding.groom_name} & ${wedding.bride_name}`}
              </h2>
            </div>

            <div className="space-y-3">
              {/* Nút Xem thiệp (Dành cho khách) */}
              <Link 
                href={`/${wedding.slug}`}
                className="flex items-center justify-between w-full bg-white/5 hover:bg-white/10 px-4 py-3 rounded-xl text-sm transition-all border border-white/5"
              >
                <span className="flex items-center gap-2">
                  <ExternalLink size={14} className="text-blue-400" />
                  Trang xem thiệp
                </span>
                <span className="text-zinc-600 text-xs font-mono">/{wedding.slug}</span>
              </Link>

              {/* Nút Chỉnh sửa (Dành cho Admin) */}
              <Link 
                href={`/${wedding.slug}/editor`}
                className="flex items-center justify-between w-full bg-yellow-500/5 hover:bg-yellow-500/10 px-4 py-3 rounded-xl text-sm transition-all border border-yellow-500/10"
              >
                <span className="flex items-center gap-2 text-yellow-500">
                  <Edit3 size={14} />
                  Xưởng thiết kế
                </span>
                <span className="text-yellow-500/40 text-xs font-mono">/editor</span>
              </Link>
            </div>
          </div>
        ))}

        {/* Nếu chưa có dữ liệu */}
        {(!weddings || weddings.length === 0) && (
          <div className="col-span-full py-20 text-center border border-dashed border-white/10 rounded-3xl">
            <p className="text-zinc-500">Chưa có thiệp nào được khởi tạo.</p>
            <Link href="/dashboard" className="text-yellow-500 underline mt-2 inline-block">
              Đến trang quản lý để tạo thiệp ngay
            </Link>
          </div>
        )}
      </div>

      {/* Footer nhỏ */}
      <footer className="max-w-6xl mx-auto mt-20 text-center text-zinc-700 text-[10px] tracking-[0.2em] uppercase">
        © 2026 Wedding Platform | Secure Connection Enabled
      </footer>
    </div>
  );
}