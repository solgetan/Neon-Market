export { default } from 'next-auth/middleware';

// Защита роутов по ролям. NextAuth middleware проверяет наличие токена;
// более тонкую проверку ролей делаем в самих страницах через requireRole.
export const config = {
  matcher: [
    // Защищённые зоны (требуют логина)
    '/profile/:path*',
    '/cart',
    '/checkout',
    '/manager/:path*',
    '/admin/:path*',
    // Защищённые API
    '/api/favorites/:path*',
    '/api/ratings/:path*',
    '/api/cart/:path*',
    '/api/checkout',
    '/api/downloads/:path*',
    '/api/balance/:path*',
    '/api/upload',
    '/api/manager/:path*',
    '/api/admin/:path*',
  ],
};
