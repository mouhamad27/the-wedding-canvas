import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  // Tạo response mặc định
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Lấy thông tin user hiện tại (và tự động refresh token nếu cần)
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const pathname = request.nextUrl.pathname;

  // KIỂM TRA ĐƯỜNG DẪN BẢO MẬT:
  // 1. Bắt đầu bằng /admin (ví dụ: /admin/dashboard)
  // 2. KẾT THÚC bằng /editor (ví dụ: /duc-linh-wedding/editor)
  const isProtectedRoute = pathname.startsWith('/admin') || pathname.endsWith('/editor/');
  
  const isLoginPage = pathname.includes('/login');

  if (isProtectedRoute && !isLoginPage) {
    if (!session) {
      // Nếu chưa đăng nhập -> Đá về trang login
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // (Tuỳ chọn) Nếu đã đăng nhập mà cố vào lại trang /login -> Đá vào /dashboard
  if (isLoginPage && session) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match tất cả các request paths ngoại trừ:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images, fonts...
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};