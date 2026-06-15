import { NextRequest, NextResponse } from 'next/server';

const SECRET = process.env.JWT_SECRET || 'finwise-ar-secret-2026-change-in-production';
const PUBLIC_PATHS = [
  '/auth/login', '/auth/register', '/pricing',
  '/api/auth/login', '/api/auth/register', '/api/seed-demo',
];
const UNAUTHENTICATED_REDIRECT = '/';

// Simple JWT verify using Web Crypto (Edge-compatible, no external deps)
async function verifyJWT(token: string): Promise<boolean> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;

    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(SECRET),
      { name: 'HMAC', hash: 'SHA-256' },
      false, ['verify']
    );

    const signature = Uint8Array.from(atob(parts[2].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const valid = await crypto.subtle.verify('HMAC', key, signature, data);
    if (!valid) return false;

    // Check expiry
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PATHS.some(p => pathname.startsWith(p))) return NextResponse.next();
  if (pathname.startsWith('/_next') || pathname.startsWith('/favicon')) return NextResponse.next();

  const token = req.cookies.get('fw_session')?.value;
  
  if (pathname === '/') {
    // If authenticated and visiting landing page, go to dashboard
    if (token && await verifyJWT(token)) return NextResponse.redirect(new URL('/dashboard', req.url));
    return NextResponse.next(); // Public landing page
  }

  if (!token) return NextResponse.redirect(new URL(UNAUTHENTICATED_REDIRECT, req.url));

  const valid = await verifyJWT(token);
  if (!valid) {
    const res = NextResponse.redirect(new URL(UNAUTHENTICATED_REDIRECT, req.url));
    res.cookies.set({ name: 'fw_session', value: '', maxAge: 0, path: '/' });
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
