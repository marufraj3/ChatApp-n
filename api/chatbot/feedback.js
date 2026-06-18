// api/chatbot/feedback.js
// POST /api/chatbot/feedback

import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const { messageId, feedback, sessionToken, publicKey } = req.body || {};
  if (!messageId) return res.status(400).json({ error: 'messageId required' });

  try {
    await kv.set(`fb:${messageId}`, {
      feedback, sessionToken, publicKey,
      at: new Date().toISOString(),
    }, { ex: 30 * 24 * 3600 });
    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
