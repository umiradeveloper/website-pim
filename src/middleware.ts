import { NextResponse, type NextRequest } from 'next/server';

const COOKIE = 'cp_admin';

/**
 * Lapisan pertama proteksi admin: tanpa cookie sesi langsung diarahkan ke login.
 * Validasi sesungguhnya (tanda tangan JWT, versi token) tetap dilakukan backend di setiap request.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = Boolean(req.cookies.get(COOKIE)?.value);

  if (pathname === '/admin' || pathname === '/admin/') {
    return NextResponse.redirect(new URL(hasSession ? '/admin/dashboard' : '/admin/login', req.url));
  }
  if (pathname.startsWith('/admin') && pathname !== '/admin/login' && !hasSession) {
    const url = new URL('/admin/login', req.url);
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
