'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Khởi tạo Supabase Client chuẩn SSR (để tự động lưu Cookie cho Middleware)
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ 
      email, 
      password 
    });

    if (error) {
      alert("Đăng nhập thất bại: " + error.message);
      setIsLoading(false);
    } else {
      // RẤT QUAN TRỌNG: Cập nhật lại router để Middleware nhận diện Cookie mới
      router.refresh(); 
      router.push('/admin/dashboard');
    }
  };

  return (
    <div className="h-screen bg-black flex items-center justify-center">
      <form 
        onSubmit={handleLogin} 
        className="bg-[#111] p-8 rounded-xl flex flex-col gap-4 w-96 border border-white/10 shadow-2xl"
      >
        <div className="mb-2 flex flex-col">
          <h2 className="text-white text-2xl font-bold">Admin Login</h2>
          <span className="text-zinc-500 text-sm mt-1">Wedding Canvas Creator</span>
        </div>
        
        <input 
          type="email" 
          placeholder="Email" 
          required
          className="p-3 bg-[#222] text-white rounded-lg outline-none focus:ring-1 focus:ring-yellow-500 transition-all border border-transparent focus:border-yellow-500" 
          onChange={e => setEmail(e.target.value)} 
        />
        <input 
          type="password" 
          placeholder="Password" 
          required
          className="p-3 bg-[#222] text-white rounded-lg outline-none focus:ring-1 focus:ring-yellow-500 transition-all border border-transparent focus:border-yellow-500" 
          onChange={e => setPassword(e.target.value)} 
        />
        
        <button 
          type="submit" 
          disabled={isLoading}
          className="bg-yellow-500 py-3 px-4 text-black font-black uppercase tracking-wider rounded-lg mt-4 hover:bg-yellow-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? 'Đang xác thực...' : 'Đăng nhập'}
        </button>
      </form>
    </div>
  );
}