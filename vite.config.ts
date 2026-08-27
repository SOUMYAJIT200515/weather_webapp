import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'

function vercelApiMock(): Plugin {
  return {
    name: 'vercel-api-mock',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          return next();
        }
        
        const originalEnd = res.end.bind(res);
        (res as any).status = (code: number) => {
          res.statusCode = code;
          return res;
        };
        (res as any).json = (data: any) => {
          res.setHeader('Content-Type', 'application/json');
          originalEnd(JSON.stringify(data));
        };
        (res as any).send = (data: any) => {
          originalEnd(data);
        };
        
        try {
          const urlObj = new URL(req.url, `http://${req.headers.host}`);
          (req as any).query = Object.fromEntries(urlObj.searchParams);
          
          let handler;
          if (urlObj.pathname === '/api/weather') {
            handler = (await server.ssrLoadModule('/api/weather.ts')).default;
          } else if (urlObj.pathname === '/api/location') {
            handler = (await server.ssrLoadModule('/api/location.ts')).default;
          } else if (urlObj.pathname.startsWith('/api/tiles/')) {
            const parts = urlObj.pathname.split('/');
            if (parts.length === 7) {
              (req as any).query = { ...((req as any).query), layer: parts[3], z: parts[4], x: parts[5], y: parts[6].replace('.png', '') };
              handler = (await server.ssrLoadModule('/api/tiles/[layer]/[z]/[x]/[y].ts')).default;
            }
          }
          
          if (handler) {
            await handler(req, res);
          } else {
            res.statusCode = 404;
            originalEnd('Not found');
          }
        } catch (e) {
          console.error('API Error in dev server:', e);
          res.statusCode = 500;
          originalEnd(JSON.stringify({ error: 'Server error' }));
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), vercelApiMock()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: 'all'
  }
})
