import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Blog posts are read from Markdown files at request time; ship them with the server code.
  outputFileTracingIncludes: {
    '/blog': ['./content/blog/**/*'],
    '/blog/[slug]': ['./content/blog/**/*'],
  },
  images: {
    // 75 is the default; 85/90 keep the Through My Lens photos sharp.
    qualities: [75, 85, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
