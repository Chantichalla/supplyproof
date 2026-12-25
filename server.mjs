import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { reconcile } from './reconcile.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');
const routes = {
  document: ['analysis', 'analyze'], vision: ['analysis', 'analyze'],
  match: ['analysis', 'analyze'], prism: ['analysis', 'analyze'],
  saaras: ['voice', 'voice'], dictate: ['voice', 'voice'], translate: ['voice', 'voice'],
  bulbul: ['voice', 'voice'], studio: ['voice', 'voice'],
  'voice-agent': ['agents', 'agents'], mcp: ['agents', 'agents']
};
const page = readFileSync(new URL('./index.html', import.meta.url));
export async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const send = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  };
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(page);
  }
  const url = new URL(req.url, 'http://localhost');
  const internalAction = url.pathname === '/api/index' ? url.searchParams.get('action') : null;
  if (req.method === 'GET' && (url.pathname === '/api/voice-client' || internalAction === 'voice-client')) {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
    return res.end(readFileSync(new URL('./voice-bundle.js', import.meta.url)));
  }
  if (req.method === 'GET' && (url.pathname === '/api/voice-session' || url.pathname.startsWith('/api/voice-proxy/') || url.searchParams.get('action') === 'voice-proxy')) {
    try {
      const { agents } = await import('./agents.mjs');
      return send(200, await agents('voice-agent'));
    } catch {
      return send(503, { error: 'Voice session unavailable' });
    }
  }
  const action = url.pathname === '/api/index' ? url.searchParams.get('action') : url.pathname.split('/')[2];
  if (action === 'mcp' && req.method === 'GET') {
    res.setHeader('Allow', 'POST');
    return send(405, { error: 'This endpoint supports JSON-RPC over POST.' });
  }
  if (req.method !== 'POST' || !['/api/index', '/api/' + action].includes(url.pathname) || !(Object.hasOwn(routes, action) || action === 'check')) return send(404, { error: 'Unknown route' });
  if (!req.headers['content-type']?.startsWith('application/json')) return send(415, { error: 'Expected JSON' });
  try {
    let raw = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 12_000_000) return send(413, { error: 'File too large' });
    }
    const body = JSON.parse(raw);
    if (action === 'check') return send(200, reconcile(body));
    if (action === 'mcp') {
      const { handleMcp } = await import('./agents.mjs');
      const reply = handleMcp(body);
      if (reply === null) {
        res.writeHead(202);
        return res.end();
      }
      return send(200, reply);
    }
    const key = process.env.SARVAM_API_KEY;
    if (!key && action !== 'voice-agent') return send(503, { error: 'Set SARVAM_API_KEY in .env and restart the server.' });
    const [moduleName, method] = routes[action];
    const service = await import('./' + moduleName + '.mjs');
    const start = performance.now();
    const result = await service[method](action, body, key);
    send(200, { result, elapsedMs: Math.round(performance.now() - start) });
  } catch (error) {
    const message = action === 'check' ? error.message : 'Request failed. Check the input, service configuration and API access.';
    send(400, { error: message });
  }
}
export default handler;
if (!process.env.VERCEL && process.argv[1]?.endsWith('server.mjs')) {
  createServer(handler).listen(Number(process.env.PORT || 3000), '127.0.0.1');
}
