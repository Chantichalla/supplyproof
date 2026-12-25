import { agents } from '../agents.mjs';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'GET') return res.writeHead(405).end(JSON.stringify({ error: 'Method not allowed' }));
  try {
    return res.writeHead(200).end(JSON.stringify(await agents('voice-agent')));
  } catch {
    return res.writeHead(503).end(JSON.stringify({ error: 'Voice session unavailable' }));
  }
}
