import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Serves the Vercel functions in /api during `npm run dev` / `npm run preview`,
 * so checkout works locally. On Vercel the same files run as Functions.
 */
function apiFunctions() {
  const handle = (server, load) => async (req, res, next) => {
    const url = new URL(req.url, 'http://localhost');
    if (!url.pathname.startsWith('/api/')) return next();
    try {
      const mod = await load(`/api${url.pathname.slice(4).replace(/\/$/, '')}.js`);
      const fn = mod[req.method];
      if (!fn) {
        res.statusCode = 405;
        return res.end();
      }
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const request = new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body });
      const response = await fn(request);
      res.statusCode = response.status;
      response.headers.forEach((v, k) => res.setHeader(k, v));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (e) {
      if (e?.code === 'ERR_LOAD_URL' || /Failed to load url/.test(e?.message)) return next();
      server.config.logger.error(e?.stack || String(e));
      res.statusCode = 500;
      res.end(JSON.stringify({ error: 'Server error' }));
    }
  };
  return {
    name: 'api-functions',
    configureServer(server) {
      server.middlewares.use(handle(server, (p) => server.ssrLoadModule(p)));
    },
  };
}

export default defineConfig(({ mode }) => {
  // Make server-side variables from .env.local available to the /api functions in dev.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''), process.env);
  // NEXT_PUBLIC_ is the prefix the Vercel Supabase integration uses for browser-safe values.
  return { envPrefix: ['VITE_', 'NEXT_PUBLIC_'], plugins: [react(), apiFunctions()] };
});
