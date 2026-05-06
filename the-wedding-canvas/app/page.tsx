import { supabase } from '@/lib/supabase';

export default async function TestPage() {
  const { data: weddings } = await supabase.from('weddings').select('*');

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold">Kết nối Database: {weddings ? 'Thành công ✅' : 'Thất bại ❌'}</h1>
      <pre>{JSON.stringify(weddings, null, 2)}</pre>
    </div>
  );
}