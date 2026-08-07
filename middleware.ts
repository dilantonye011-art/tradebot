import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

// Middleware de protection des routes : toute route sous /dashboard,
// /trading, /history, /settings nécessite une session valide.
export default withAuth(
  function middleware() {
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ['/dashboard/:path*', '/trading/:path*', '/history/:path*', '/settings/:path*'],
};
