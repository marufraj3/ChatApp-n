// api/chatbot/init.js
// GET /api/chatbot/init?key=YOUR_PUBLIC_KEY
// Widget config return করে

// ─── আপনার Public Key এখানে সেট করুন ───────────────────────────────────────
// যেকোনো random string হতে পারে, যেমন: 'mothersmm_2024_xyz'
// এই key টাই widget script tag এ data-key="..." দিতে হবে

const WIDGETS = {

  'mothersmm_2024_xyz': {
    botName:         'SMMGEN AI Assistant',
    panelName:       'SMMGEN',
    panelDomain:     'https://mothersmm.com',
    widgetColor:     '#7C3AED',   // Purple — পরিবর্তন করতে পারবেন
    buttonShape:     'circle',    // circle | rounded | bubble
    buttonIcon:      'chat',
    widgetIconUrl:   '',          // Bot avatar URL, খালি রাখলে emoji দেখাবে
    greetingMessage: '👋 Welcome to SMMGEN AI Assistant!\n\nI recommend the best services using performance data, pricing, and insights from SMMGEN\'s order history.\n\n💡 You can ask me things like:\n• Best services for your needs\n• Service suggestion & Recent Order history check\n• Price & quality suggestions\n• General questions — in any language\n\nJust type your question, and I\'ll assist you instantly 🚀',
    greetingSuggestions: [
      { text: 'Hello' },
      { text: 'Best TikTok Likes' },
      { text: 'What is the best Facebook followers?' },
      { text: 'Any other options?' },
    ],
    greetingIntervalHours: 24,
  },

};

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { key } = req.query;
  const widget   = WIDGETS[key];

  if (!widget) {
    return res.status(404).json({ error: 'Invalid public key' });
  }

  return res.status(200).json(widget);
}
