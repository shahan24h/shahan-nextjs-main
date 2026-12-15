import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getRateLimitKey, checkRateLimit, RATE_LIMITS } from './lib/rateLimit';

const isDev = process.env.NODE_ENV !== 'production';

export function proxy(request: NextRequest) {
  let response: NextResponse | null = null;

  // Rate limiting for API routes
  if (!isDev && request.nextUrl.pathname.startsWith('/api/')) {
    const path = request.nextUrl.pathname;
    const method = request.method;
    
    // Determine rate limit based on endpoint
    let rateLimitConfig;
    
    if (path === '/api/contact' && method === 'POST') {
      rateLimitConfig = RATE_LIMITS.contact;
    } else if (path.startsWith('/api/write/login')) {
      rateLimitConfig = RATE_LIMITS.auth;
    } else {
      rateLimitConfig = RATE_LIMITS.publicAPI;
    }

    if (rateLimitConfig) {
      const identifier = getRateLimitKey(request);
      const result = checkRateLimit(identifier, rateLimitConfig);
      
      if (!result.allowed) {
        const rateLimitResponse = NextResponse.json(
          { 
            success: false,
            message: 'Too many requests. Please try again later.',
            retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000)
          },
          { status: 429 }
        );
        
        // Add rate limit headers
        rateLimitResponse.headers.set('X-RateLimit-Limit', rateLimitConfig.maxRequests.toString());
        rateLimitResponse.headers.set('X-RateLimit-Remaining', result.remaining.toString());
        rateLimitResponse.headers.set('X-RateLimit-Reset', result.resetTime.toString());
        rateLimitResponse.headers.set('Retry-After', Math.ceil((result.resetTime - Date.now()) / 1000).toString());
        
        return rateLimitResponse;
      }
      
      // Create response with rate limit headers
      response = NextResponse.next();
      response.headers.set('X-RateLimit-Limit', rateLimitConfig.maxRequests.toString());
      response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
      response.headers.set('X-RateLimit-Reset', result.resetTime.toString());
    }
  }

  return response || NextResponse.next();
}

export const config = {
  matcher: [
    '/api/:path*',
  ],
};

