// api/chatbot/history.js
// POST /api/chatbot/history

import { kv } from '@vercel/kv';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const { sessionToken } = req.body || {};
  if (!sessionToken) return res.status(200).json({ messages: [], mode: 'bot' });

  try {
    const session = await kv.get(`chat:${sessionToken}`);
    if (!session) return res.status(200).json({ messages: [], mode: 'bot' });

    const messages = (session.messages || []).map(m => ({
      role:    m.role === 'assistant' ? 'bot' : m.role,
      content: m.content,
    }));

    return res.status(200).json({ messages, mode: 'bot' });
  } catch (err) {
    return res.status(200).json({ messages: [], mode: 'bot' });
  }
}
