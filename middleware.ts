import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

// Middleware de protection des routes : toute route sous /dashboard,
// /trading, /history, /settings nécessite une session valide.
// /admin nécessite en plus le rôle ADMIN.
export default withAuth(
  function middleware(req) {
    const isAdminRoute = req.nextUrl.pathname.startsWith('/admin');
    const role = (req.nextauth.token as { role?: string } | null)?.role;

    if (isAdminRoute && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
    if (req.nextUrl.pathname.startsWith('/members') && role !== 'MANAGER' && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ['/dashboard/:path*', '/trading/:path*', '/history/:path*', '/settings/:path*', '/admin/:path*', '/members/:path*'],
};
