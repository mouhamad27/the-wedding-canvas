'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { 
  Upload, FileVideo, Image as ImageIcon, 
  CheckCircle2, Loader2, Cloud, HardDrive, 
  AlertCircle, Trash2, Filter, Plus
} from 'lucide-react';

// Sử dụng Type từ hệ thống
import { Section } from '@/types/wedding';

interface Asset {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video';
  metadata?: any;
}

interface Props {
  weddingId: string;
  onSelectAsset: (url: string, type: 'image' | 'video') => void;
}

/**
 * Component hiển thị tiêu đề phân đoạn
 */
const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
  <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
    <Icon className="w-3 h-3 text-yellow-500" />
    <label className="text-[9px] uppercase text-zinc-400 font-black tracking-[0.15em]">{title}</label>
  </div>
);

export default function AssetLibrary({ weddingId, onSelectAsset }: Props) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');

  // 1. FETCH ASSETS
  const fetchAssets = useCallback(async () => {
    if (!weddingId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.storage
        .from('wedding-assets')
        .list(`${weddingId}/`, {
          limit: 100,
          sortBy: { column: 'created_at', order: 'desc' },
        });

      if (error) throw error;

      if (data) {
        const assetsWithUrl: Asset[] = data
          .filter(file => file.name !== '.emptyFolderPlaceholder')
          .map((file) => {
            const { data: urlData } = supabase.storage
              .from('wedding-assets')
              .getPublicUrl(`${weddingId}/${file.name}`);
  
            return {
              id: file.id || file.name,
              name: file.name,
              url: urlData.publicUrl,
              type: file.name.match(/\.(mp4|webm|ogg|mov)$/i) ? 'video' : 'image',
              metadata: file.metadata
            };
          });
        setAssets(assetsWithUrl);
      }
    } catch (err) {
      console.error("Lỗi fetch assets:", err);
    } finally {
      setLoading(false);
    }
  }, [weddingId]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  // 2. XỬ LÝ UPLOAD (Giới hạn 20MB)
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !weddingId) return;

    if (file.size > 20 * 1024 * 1024) {
      alert("File quá lớn! Vui lòng chọn file dưới 20MB để tối ưu tốc độ tải thiệp.");
      return;
    }

    try {
      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${weddingId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('wedding-assets')
        .upload(filePath, file);

      if (uploadError) throw uploadError;
      await fetchAssets();
    } catch (error: any) {
      alert('Lỗi upload: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  // 3. XÓA ASSET
  const handleDeleteAsset = async (e: React.MouseEvent, fileName: string) => {
    e.stopPropagation();
    if (!confirm("Bạn muốn xóa vĩnh viễn tệp này khỏi kho lưu trữ?")) return;

    try {
      const { error } = await supabase.storage
        .from('wedding-assets')
        .remove([`${weddingId}/${fileName}`]);

      if (error) throw error;
      setAssets(prev => prev.filter(a => a.name !== fileName));
    } catch (err: any) {
      alert("Lỗi khi xóa: " + err.message);
    }
  };

  const filteredAssets = assets.filter(a => filter === 'all' || a.type === filter);

  return (
    <div className="flex flex-col h-full bg-[#0d0d0f] text-zinc-300">
      
      {/* KHU VỰC ĐIỀU KHIỂN & UPLOAD */}
      <div className="p-5 space-y-6 bg-black/20 border-b border-white/5">
        <div className="flex items-center justify-between">
          <SectionHeader icon={Cloud} title="Media Library" />
          <span className="text-[9px] font-mono text-zinc-600 bg-white/5 px-2 py-0.5 rounded-md">
            {assets.length} Files
          </span>
        </div>

        <label className={`relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl transition-all duration-500 group overflow-hidden 
          ${!weddingId ? 'border-red-500/10 bg-red-500/5 cursor-not-allowed' : 'border-white/5 hover:border-yellow-500/30 hover:bg-yellow-500/[0.02] cursor-pointer'}
          ${uploading ? 'border-yellow-500/50 bg-yellow-500/5' : ''}`}>
          
          <AnimatePresence mode="wait">
            {uploading ? (
              <motion.div 
                key="uploading"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-3"
              >
                <Loader2 className="w-6 h-6 text-yellow-500 animate-spin" />
                <span className="text-[9px] text-yellow-500 font-black uppercase tracking-[0.2em] animate-pulse">Syncing to Cloud...</span>
              </motion.div>
            ) : (
              <motion.div 
                key="idle"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex flex-col items-center p-4 text-center"
              >
                {!weddingId ? (
                  <>
                    <AlertCircle className="w-5 h-5 text-red-500/50 mb-2" />
                    <span className="text-[9px] text-red-500/50 uppercase font-black tracking-widest">Missing Wedding ID</span>
                  </>
                ) : (
                  <>
                    <div className="p-3 rounded-2xl bg-white/5 mb-3 group-hover:scale-110 group-hover:bg-yellow-500 transition-all duration-500">
                      <Plus className="w-5 h-5 text-zinc-400 group-hover:text-black" />
                    </div>
                    <span className="text-[9px] text-zinc-500 uppercase font-black tracking-widest group-hover:text-zinc-200 transition-colors">
                      Thêm hình ảnh / Video cưới
                    </span>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          <input type="file" className="hidden" onChange={handleUpload} disabled={uploading || !weddingId} accept="image/*,video/*" />
        </label>

        {/* BỘ LỌC */}
        <div className="flex p-1 bg-black/40 rounded-xl border border-white/5">
            {(['all', 'image', 'video'] as const).map((t) => (
                <button 
                    key={t}
                    onClick={() => setFilter(t)}
                    className={`flex-1 py-2 text-[8px] uppercase font-black rounded-lg transition-all tracking-widest ${
                      filter === t ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/10' : 'text-zinc-600 hover:text-zinc-400'
                    }`}
                >
                    {t}
                </button>
            ))}
        </div>
      </div>

      {/* LƯỚI HIỂN THỊ ASSETS */}
      <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-[#0a0a0c]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 opacity-20">
            <Loader2 className="w-8 h-8 animate-spin mb-4" />
            <p className="text-[10px] uppercase font-black tracking-[0.3em]">Loading Media...</p>
          </div>
        ) : filteredAssets.length > 0 ? (
          <motion.div 
            layout
            className="grid grid-cols-2 gap-4"
          >
            <AnimatePresence>
              {filteredAssets.map((asset) => (
                <motion.div 
                  key={asset.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  onClick={() => onSelectAsset(asset.url, asset.type)}
                  className="group relative aspect-[9/16] bg-zinc-900 rounded-2xl overflow-hidden cursor-pointer border border-white/5 hover:border-yellow-500/50 transition-all shadow-2xl"
                >
                  {asset.type === 'video' ? (
                    <video src={asset.url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" muted />
                  ) : (
                    <img src={asset.url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" alt="" />
                  )}
                  
                  {/* OVERLAY ACTIONS */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <button 
                      onClick={(e) => handleDeleteAsset(e, asset.name)}
                      className="absolute top-3 right-3 p-2 bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white rounded-xl backdrop-blur-md transition-all border border-red-500/20"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-10 h-10 rounded-full bg-yellow-500 flex items-center justify-center scale-50 opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-all duration-500 shadow-[0_0_20px_rgba(234,179,8,0.4)]">
                        <CheckCircle2 className="w-6 h-6 text-black stroke-[3px]" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 opacity-10 text-center">
            <HardDrive className="w-16 h-16 mb-6" />
            <p className="text-[10px] uppercase font-black tracking-[0.4em]">Storage Empty</p>
          </div>
        )}
      </div>

      {/* FOOTER TIPS */}
      <div className="p-4 bg-black/40 border-t border-white/5">
        <p className="text-[8px] text-zinc-600 font-bold uppercase tracking-widest text-center italic">
          * Khuyên dùng ảnh dọc 9:16 để hiển thị toàn màn hình đẹp nhất.
        </p>
      </div>
    </div>
  );
}