// api/chatbot/suggestions.js
// GET /api/chatbot/suggestions?key=PUBLIC_KEY&lang=en

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const lang = (req.query.lang || 'en').slice(0, 2);

  const suggestions = {
    en: [{ text: 'Hello' }, { text: 'Best TikTok Likes' }, { text: 'Best Facebook followers?' }, { text: 'Any other options?' }],
    bn: [{ text: 'হ্যালো' }, { text: 'সেরা TikTok Likes' }, { text: 'সেরা Facebook followers?' }, { text: 'আর কী আছে?' }],
    vi: [{ text: 'Xin chào' }, { text: 'Likes TikTok tốt nhất?' }, { text: 'Followers Facebook tốt?' }, { text: 'Các tùy chọn khác?' }],
    ar: [{ text: 'مرحبا' }, { text: 'أفضل لايكات تيك توك' }, { text: 'أفضل متابعي فيسبوك؟' }, { text: 'خيارات أخرى؟' }],
  };

  return res.status(200).json({ suggestions: suggestions[lang] || suggestions['en'] });
}
