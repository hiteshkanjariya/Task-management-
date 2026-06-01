import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Direct root access redirect
    if (path === '/') {
      if (!token) {
        return NextResponse.redirect(new URL('/login', req.url));
      }
      if (token.role === 'admin') {
        return NextResponse.redirect(new URL('/admin/dashboard', req.url));
      }
      return NextResponse.redirect(new URL('/employee/dashboard', req.url));
    }

    // Role verification
    if (path.startsWith('/admin') && token?.role !== 'admin') {
      return NextResponse.redirect(new URL('/employee/dashboard', req.url));
    }

    if (path.startsWith('/employee') && token?.role !== 'employee') {
      return NextResponse.redirect(new URL('/admin/dashboard', req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

// Matching paths
export const config = {
  matcher: ['/', '/admin/:path*', '/employee/:path*', '/profile/:path*'],
};
