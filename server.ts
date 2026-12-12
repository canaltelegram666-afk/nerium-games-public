import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPSTREAM_API_BASE = (
  process.env.COOKIE_DEFENSE_API_URL || 'https://cookie-defense-api.canaltelegram666.workers.dev'
).replace(/\/+$/, '');

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'guardianes-del-polo-app' });
  });

  // Server-side proxy to Cookie Defense Cloudflare Worker (avoids cross-origin blocks)
  app.use('/api', async (req, res) => {
    try {
      const targetUrl = `${UPSTREAM_API_BASE}/api${req.url}`;
      const headers: Record<string, string> = {
        Accept: 'application/json',
        Origin: 'https://canaltelegram666-afk.github.io',
      };

      const authHeader = req.headers.authorization;
      if (typeof authHeader === 'string' && authHeader.length > 0) {
        headers['Authorization'] = authHeader;
      }

      const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
      if (hasBody) {
        headers['Content-Type'] = 'application/json';
      }

      const upstreamRes = await fetch(targetUrl, {
        method: req.method,
        headers,
        body: hasBody && req.body !== undefined ? JSON.stringify(req.body) : undefined,
      });

      const contentType = upstreamRes.headers.get('content-type') || 'application/json; charset=utf-8';
      const bodyText = await upstreamRes.text();

      res.status(upstreamRes.status);
      res.setHeader('Content-Type', contentType);
      res.send(bodyText);
    } catch (error) {
      console.error('API proxy error:', error);
      res.status(502).json({
        error: 'No se pudo conectar con el servicio de cuentas y clasificación.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Guardianes del Polo running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
