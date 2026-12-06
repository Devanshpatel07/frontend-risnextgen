import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

const backendUrl = process.env.NEXT_PUBLIC_API_ORIGIN || 'http://localhost:5000';

export default function nextConfig(phase: string): NextConfig {
  return {
    // Isolate dev cache from production `next build` so concurrent builds never corrupt a running `next dev`.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    outputFileTracingRoot: process.cwd(),
    images: {
      unoptimized: true,
      remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }]
    },
    webpack(config) {
      config.plugins = config.plugins || [];
      config.plugins.push({
        apply(compiler: any) {
          const cleanPath = (p: unknown) =>
            typeof p === 'string' ? p.replace(/\0#/g, '#').replace(/\0/g, '') : p;

          const patchFs = (fsObj: any) => {
            if (!fsObj || fsObj.__risPatched) return;
            fsObj.__risPatched = true;
            for (const method of ['stat', 'lstat', 'readlink', 'readFile', 'readdir']) {
              if (typeof fsObj[method] === 'function') {
                const orig = fsObj[method].bind(fsObj);
                fsObj[method] = (p: unknown, ...rest: unknown[]) => orig(cleanPath(p), ...rest);
              }
            }
          };

          patchFs(compiler.inputFileSystem);
          compiler.hooks.compilation.tap('SanitizeHashFsPlugin', (compilation: any) => {
            patchFs(compilation.inputFileSystem);
          });
        }
      });
      return config;
    },
    async rewrites() {
      return [
        {
          source: '/api/:path*',
          destination: `${backendUrl}/api/:path*`
        }
      ];
    }
  };
}
