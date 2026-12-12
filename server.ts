import 'dotenv/config';
import http from 'http';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './server/api.ts';
import { getPersistenceMode } from './src/db/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  // Trust only local/internal reverse proxy hops (loopback, Cloud Run internal proxies); never trust arbitrary public IPs
  app.set('trust proxy', ['loopback', 'linklocal', 'uniquelocal']);
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  const distPath = path.resolve(__dirname, 'dist');
  const hasDist = fs.existsSync(path.join(distPath, 'index.html'));
  const isProd = process.env.NODE_ENV === 'production' && hasDist;

  app.use(
    express.json({
      limit: '10mb',
      verify: (req, _res, buf) => {
        (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
      },
    })
  );
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Basic Healthcheck for Cloud Run probes (no eager DB startup probe)
  app.get(['/healthz', '/api/health'], (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'MoviLog',
      persistenceMode: getPersistenceMode(),
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  });

  // API Routes
  app.use('/api', apiRouter);
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint de API não encontrado.' });
  });

  // Vite integration in dev, or static files if production build exists
  if (!isProd) {
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      plugins: isHmrDisabled
        ? [
            {
              name: 'movilog-disable-vite-hmr-client-ws',
              enforce: 'post',
              transform(code, id) {
                const normalizedId = id.replace(/\\/g, '/');
                if (
                  (normalizedId.includes('vite/dist/client/client.mjs') ||
                    normalizedId.includes('/@vite/client')) &&
                  code.includes('transport.connect(createHMRHandler(handleMessage))')
                ) {
                  return {
                    code: code.replace(
                      'transport.connect(createHMRHandler(handleMessage))',
                      'void 0 /* HMR WebSocket disabled via DISABLE_HMR=true */'
                    ),
                    map: null,
                  };
                }
                return null;
              },
            },
          ]
        : [],
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: isHmrDisabled ? false : { server: httpServer },
        ws: isHmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Centralized JSON error handling middleware (malformed JSON 400 & sanitized 500)
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }

    const httpErr = err as { type?: string; status?: number; statusCode?: number; message?: string };
    const isMalformedJson =
      httpErr?.type === 'entity.parse.failed' ||
      (err instanceof SyntaxError && (httpErr?.status === 400 || httpErr?.statusCode === 400) && 'body' in err);

    if (isMalformedJson) {
      res.status(400).json({ error: 'Payload JSON inválido ou malformado.' });
      return;
    }

    console.error(`[MoviLog Error] ${req.method} ${req.originalUrl}:`, err);
    const status =
      typeof err?.statusCode === 'number' && err.statusCode >= 400 && err.statusCode < 500
        ? err.statusCode
        : 500;
    res.status(status).json({
      error:
        status < 500 && typeof err?.message === 'string' && err.message.trim()
          ? err.message
          : 'Erro interno no processamento da requisição.',
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`MoviLog iniciado na porta ${PORT} (persistência: ${getPersistenceMode()})`);
    if (!(process.env.MASTER_RECOVERY_KEY || '').trim()) {
      console.warn(
        '[MoviLog Auth] Aviso: MASTER_RECOVERY_KEY não configurada no ambiente; configure a variável secreta no servidor e reinicie para habilitar POST /api/auth/master-recovery.'
      );
    }
  });

  const gracefulShutdown = async () => {
    httpServer.close(async () => {
      if (global._movilogPostgresPool) {
        try {
          await global._movilogPostgresPool.end();
        } catch {
          // ignore shutdown pool close errors
        }
      }
      process.exit(0);
    });
  };

  process.once('SIGTERM', gracefulShutdown);
  process.once('SIGINT', gracefulShutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

