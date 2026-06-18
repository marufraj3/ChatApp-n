/**
 * SMMGEN AI Chatbot Widget
 * Usage: <script src="https://YOUR-VERCEL-URL/public/widget.js" data-key="mothersmm_2024_xyz"></script>
 */
(function () {
  'use strict';

  var script     = document.currentScript;
  var PUBLIC_KEY = script && script.dataset.key;
  if (!PUBLIC_KEY) { console.error('[Chatbot] Missing data-key attribute'); return; }

  // ── আপনার Vercel URL এখানে দিন ──────────────────────────────────────────────
  var API_BASE    = script.src.replace(/\/public\/widget\.js.*$/, '');
  var INIT_URL    = API_BASE + '/api/chatbot/init?key=' + PUBLIC_KEY;
  var MSG_URL     = API_BASE + '/api/chatbot/message';
  var HISTORY_URL = API_BASE + '/api/chatbot/history';
  var SUGG_URL    = API_BASE + '/api/chatbot/suggestions';
  var FB_URL      = API_BASE + '/api/chatbot/feedback';
  var STORE_KEY   = 'smm_chat_' + PUBLIC_KEY;

  // ── State ─────────────────────────────────────────────────────────────────────
  var config      = null;
  var token       = null;
  var isOpen      = false;
  var isExpanded  = false;
  var isLoading   = false;
  var msgs        = [];
  var histLoaded  = false;

  // Restore session
  try {
    var s = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    if (s.token && s.exp > Date.now()) token = s.token;
    else localStorage.removeItem(STORE_KEY);
  } catch (e) {}

  // ── CSS ───────────────────────────────────────────────────────────────────────
  function injectCSS(color) {
    var css = '\
      #smm-wrap * { box-sizing:border-box; margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; }\
      #smm-btn {\
        position:fixed; bottom:24px; right:24px; z-index:99998;\
        width:60px; height:60px; border-radius:50%; border:none; cursor:pointer;\
        background:linear-gradient(135deg,' + color + ',' + color + 'cc);\
        color:#fff; box-shadow:0 4px 20px ' + color + '55;\
        display:flex; align-items:center; justify-content:center;\
        transition:transform .3s,box-shadow .3s;\
      }\
      #smm-btn:hover { transform:scale(1.08); }\
      #smm-btn svg { width:28px; height:28px; }\
      #smm-btn.pulse::before {\
        content:""; position:absolute; inset:-4px; border-radius:50%;\
        border:2px solid ' + color + '55; animation:smm-pulse 2s ease-out infinite;\
      }\
      @keyframes smm-pulse { 0%{transform:scale(1);opacity:1} 100%{transform:scale(1.4);opacity:0} }\
      #smm-greet {\
        position:fixed; bottom:92px; right:24px; z-index:99997;\
        background:#fff; padding:14px 40px 14px 16px; max-width:280px;\
        border-radius:16px 16px 4px 16px; border-left:3px solid ' + color + ';\
        box-shadow:0 8px 30px rgba(0,0,0,.12); font-size:14px; line-height:1.5;\
        cursor:pointer; display:none; color:#1e293b;\
        animation:smm-in .5s cubic-bezier(.34,1.56,.64,1);\
        transition:opacity .3s,transform .3s;\
      }\
      @keyframes smm-in { 0%{opacity:0;transform:translateY(16px) scale(.85)} 100%{opacity:1;transform:translateY(0) scale(1)} }\
      #smm-greet.out { opacity:0; transform:translateY(10px) scale(.9); pointer-events:none; }\
      #smm-greet .gc {\
        position:absolute; top:6px; right:8px; background:none; border:none;\
        cursor:pointer; color:#cbd5e1; font-size:16px; padding:2px 6px; line-height:1;\
      }\
      #smm-win {\
        position:fixed; bottom:96px; right:24px; z-index:99999;\
        width:380px; max-width:calc(100vw - 32px);\
        height:540px; max-height:calc(100vh - 120px);\
        background:#fff; border-radius:20px;\
        box-shadow:0 16px 48px rgba(0,0,0,.15),0 0 0 1px rgba(0,0,0,.04);\
        display:none; flex-direction:column; overflow:hidden;\
        animation:smm-up .3s ease-out;\
      }\
      #smm-win.open { display:flex; }\
      @keyframes smm-up { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }\
      #smm-win.exp {\
        width:700px !important; max-width:calc(100vw - 48px) !important;\
        height:85vh !important; max-height:calc(100vh - 48px) !important;\
        bottom:24px; border-radius:16px;\
      }\
      .smm-head {\
        background:linear-gradient(135deg,' + color + ',' + color + 'dd);\
        color:#fff; padding:18px 20px; display:flex; align-items:center; gap:12px; flex-shrink:0;\
      }\
      .smm-av {\
        width:42px; height:42px; border-radius:50%; background:#fff;\
        display:flex; align-items:center; justify-content:center;\
        font-size:20px; flex-shrink:0; overflow:hidden; box-shadow:0 2px 6px rgba(0,0,0,.1);\
      }\
      .smm-av img { width:100%; height:100%; object-fit:cover; border-radius:50%; }\
      .smm-hi { flex:1; min-width:0; }\
      .smm-hn { font-weight:700; font-size:16px; }\
      .smm-hs { font-size:12px; opacity:.9; margin-top:2px; }\
      .smm-hbtns { display:flex; align-items:center; gap:4px; }\
      .smm-hb {\
        background:rgba(255,255,255,.2); border:none; color:#fff; cursor:pointer;\
        width:30px; height:30px; border-radius:50%;\
        display:flex; align-items:center; justify-content:center;\
        transition:background .2s; font-size:14px; line-height:1;\
      }\
      .smm-hb:hover { background:rgba(255,255,255,.35); }\
      .smm-msgs {\
        flex:1; overflow-y:auto; padding:20px;\
        display:flex; flex-direction:column; gap:12px;\
        background:#f7f8fa; scroll-behavior:smooth;\
      }\
      .smm-msgs::-webkit-scrollbar { width:4px; }\
      .smm-msgs::-webkit-scrollbar-thumb { background:#d1d5db; border-radius:4px; }\
      .smm-msg {\
        max-width:85%; padding:12px 16px; font-size:14px; line-height:1.6;\
        word-wrap:break-word; white-space:pre-wrap;\
        animation:smm-min .2s ease;\
      }\
      @keyframes smm-min { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }\
      .smm-msg.bot {\
        align-self:flex-start; background:#fff; color:#1e293b;\
        border-radius:4px 18px 18px 18px; box-shadow:0 1px 6px rgba(0,0,0,.06);\
      }\
      .smm-msg.bot a { color:#2563eb; font-weight:500; text-decoration:none; border-bottom:1px solid #93c5fd; }\
      .smm-msg.bot strong { font-weight:700; color:#0f172a; }\
      .smm-msg.user {\
        align-self:flex-end;\
        background:linear-gradient(135deg,' + color + ',' + color + 'dd);\
        color:#fff; border-radius:18px 18px 4px 18px;\
      }\
      .smm-msg.sys {\
        align-self:center; background:#f1f5f9; color:#64748b;\
        font-size:12px; font-style:italic; max-width:90%; text-align:center;\
        border-radius:10px; padding:8px 14px;\
      }\
      .smm-typing {\
        align-self:flex-start; background:#fff; padding:12px 18px;\
        border-radius:4px 18px 18px 18px; display:none; gap:5px; align-items:center;\
        box-shadow:0 1px 6px rgba(0,0,0,.06);\
      }\
      .smm-typing.on { display:flex; }\
      .smm-typing span {\
        width:7px; height:7px; background:#94a3b8; border-radius:50%;\
        animation:smm-b 1.4s infinite;\
      }\
      .smm-typing span:nth-child(2) { animation-delay:.2s; }\
      .smm-typing span:nth-child(3) { animation-delay:.4s; }\
      @keyframes smm-b { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-5px)} }\
      .smm-steps {\
        align-self:flex-start; background:#fff; padding:14px 18px;\
        border-radius:4px 18px 18px 18px; display:none; flex-direction:column; gap:6px;\
        box-shadow:0 1px 6px rgba(0,0,0,.06); min-width:200px;\
        animation:smm-min .2s ease;\
      }\
      .smm-steps.on { display:flex; }\
      .smm-step-head { font-size:13px; font-weight:700; color:#1e293b; margin-bottom:2px; }\
      .smm-step { display:flex; align-items:center; gap:8px; font-size:13px; color:#64748b; }\
      .smm-step-ico { width:16px; flex-shrink:0; text-align:center; font-size:12px; }\
      .smm-step.done { color:#94a3b8; }\
      .smm-step.done .smm-step-ico { color:#22c55e; }\
      .smm-step.act { color:#334155; font-weight:500; }\
      .smm-inp-area {\
        padding:16px 20px; background:#fff; border-top:1px solid #f0f0f0;\
        display:flex; gap:12px; align-items:center;\
      }\
      .smm-inp {\
        flex:1; border:1.5px solid #e5e7eb; border-radius:24px; padding:10px 18px;\
        font-size:14px; resize:none; outline:none; min-height:42px; max-height:100px;\
        font-family:inherit; background:#fafafa; transition:border-color .2s,box-shadow .2s;\
      }\
      .smm-inp::placeholder { color:#9ca3af; }\
      .smm-inp:focus { border-color:' + color + '; box-shadow:0 0 0 3px ' + color + '15; background:#fff; }\
      .smm-send {\
        width:40px; height:40px; border-radius:50%; border:none; cursor:pointer;\
        background:' + color + '; color:#fff;\
        display:flex; align-items:center; justify-content:center;\
        transition:transform .15s,opacity .15s; flex-shrink:0;\
      }\
      .smm-send:hover { transform:scale(1.08); }\
      .smm-send:disabled { opacity:.4; cursor:not-allowed; transform:none; }\
      .smm-send svg { width:18px; height:18px; }\
      .smm-pw {\
        padding:8px; text-align:center; font-size:11px; color:#b0b0b0;\
        background:#fafafa; border-top:1px solid #f5f5f5;\
      }\
      .smm-pw a { color:#888; text-decoration:none; font-weight:500; }\
      .smm-pw a:hover { color:' + color + '; }\
      .smm-chips { display:flex; flex-wrap:wrap; gap:8px; padding:8px 20px 12px; }\
      .smm-chip {\
        display:inline-flex; align-items:center; gap:4px; padding:8px 14px;\
        border-radius:20px; font-size:13px; background:#f0f4ff; color:#3b5bdb;\
        border:1px solid #dbe4ff; cursor:pointer; transition:all .2s; font-family:inherit;\
        white-space:nowrap;\
      }\
      .smm-chip:hover { background:#dbe4ff; transform:translateY(-1px); }\
      .smm-chip::before { content:"↗"; font-size:11px; opacity:.6; }\
      .smm-fb { display:flex; align-items:center; gap:8px; margin-top:8px; }\
      .smm-fbb {\
        background:none; border:1px solid #e5e7eb; cursor:pointer;\
        padding:4px 10px; border-radius:16px; font-size:14px;\
        transition:all .2s; color:#6b7280;\
      }\
      .smm-fbb:hover { background:#f9fafb; }\
      .smm-fbb.up   { background:#ecfdf5; border-color:#86efac; color:#16a34a; }\
      .smm-fbb.down { background:#fef2f2; border-color:#fca5a5; color:#dc2626; }\
      @media(max-width:480px) {\
        #smm-win,#smm-win.exp {\
          bottom:0; right:0; left:0; top:0; width:100%; max-width:100%;\
          height:100dvh; max-height:100dvh; border-radius:0;\
          animation:smm-mob .25s ease-out;\
        }\
        @keyframes smm-mob { from{opacity:0;transform:translateY(100%)} to{opacity:1;transform:translateY(0)} }\
        #smm-btn { bottom:16px; right:16px; }\
        #smm-btn.hidden { display:none !important; }\
        #smm-exp-btn { display:none !important; }\
      }\
    ';
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ── SVG Icons ─────────────────────────────────────────────────────────────────
  var I_CHAT  = '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>';
  var I_CLOSE = '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>';
  var I_SEND  = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z"/></svg>';

  function esc(s) { var d = document.createElement('div'); d.textContent = String(s || ''); return d.innerHTML; }

  // ── Build DOM ─────────────────────────────────────────────────────────────────
  function buildUI() {
    var wrap = document.createElement('div');
    wrap.id  = 'smm-wrap';

    // Toggle button
    var btn = document.createElement('button');
    btn.id        = 'smm-btn';
    btn.innerHTML = I_CHAT;
    btn.title     = 'Chat';
    btn.onclick   = toggle;

    // Chat window
    var win = document.createElement('div');
    win.id  = 'smm-win';
    var av  = config.widgetIconUrl
      ? '<img src="' + esc(config.widgetIconUrl) + '" alt="">'
      : '🤖';
    win.innerHTML = '\
      <div class="smm-head">\
        <div class="smm-av">' + av + '</div>\
        <div class="smm-hi">\
          <div class="smm-hn">' + esc(config.botName) + '</div>\
          <div class="smm-hs">● Online</div>\
        </div>\
        <div class="smm-hbtns">\
          <button class="smm-hb" onclick="window._smmNew()" title="New chat">✚</button>\
          <button class="smm-hb" id="smm-exp-btn" onclick="window._smmExp()" title="Expand">⛶</button>\
          <button class="smm-hb" onclick="window._smmToggle()">✕</button>\
        </div>\
      </div>\
      <div class="smm-msgs" id="smm-msgs"></div>\
      <div class="smm-typing" id="smm-typing"><span></span><span></span><span></span></div>\
      <div class="smm-inp-area">\
        <textarea class="smm-inp" id="smm-inp" placeholder="Type a message..." rows="1"></textarea>\
        <button class="smm-send" id="smm-send">' + I_SEND + '</button>\
      </div>\
      <div class="smm-pw">Powered by <a href="' + esc(config.panelDomain || '/') + '" target="_blank" rel="noopener">' + esc(config.panelName || 'AI') + '</a></div>\
    ';

    // Greeting bubble
    var greet = document.createElement('div');
    greet.id  = 'smm-greet';
    var gt    = (config.greetingMessage || '').split('\n')[0].substring(0, 80);
    greet.innerHTML = esc(gt) + '<button class="gc" onclick="event.stopPropagation();_dG()">✕</button>';
    greet.onclick   = toggle;

    wrap.appendChild(win);
    wrap.appendChild(greet);
    wrap.appendChild(btn);
    document.body.appendChild(wrap);

    // Wire up
    win.querySelector('#smm-send').onclick = send;
    var inp = win.querySelector('#smm-inp');
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
    inp.addEventListener('input', function () {
      this.style.height = 'auto';
      this.style.height = Math.min(this.scrollHeight, 100) + 'px';
    });

    // Greeting
    addMsg('bot', config.greetingMessage);
    if (config.greetingSuggestions && config.greetingSuggestions.length) {
      renderChips(config.greetingSuggestions);
    }

    // Auto-show greeting bubble after 1.5s
    setTimeout(function () {
      if (!isOpen) {
        var gk = 'smm_greet_' + PUBLIC_KEY;
        var last = parseInt(localStorage.getItem(gk) || '0');
        if (Date.now() - last > (config.greetingIntervalHours || 24) * 3600000) {
          greet.style.display = 'block';
          localStorage.setItem(gk, Date.now());
          btn.classList.add('pulse');
          setTimeout(function () { _dG(); }, 10000);
        }
      }
    }, 1500);

    // Load history
    if (token) loadHistory();
  }

  window._dG = function () {
    var g = document.getElementById('smm-greet');
    if (g) { g.classList.add('out'); setTimeout(function () { g.style.display = 'none'; }, 300); }
  };

  // ── Toggle ────────────────────────────────────────────────────────────────────
  function toggle() {
    var win = document.getElementById('smm-win');
    var btn = document.getElementById('smm-btn');
    isOpen  = !isOpen;
    if (isOpen) {
      win.classList.add('open');
      btn.innerHTML = I_CLOSE;
      _dG();
      btn.classList.remove('pulse');
      if (window.innerWidth <= 480) btn.classList.add('hidden');
      setTimeout(function () {
        var i = document.getElementById('smm-inp');
        if (i) i.focus();
      }, 300);
      if (!histLoaded && token) { histLoaded = true; loadHistory(); }
    } else {
      win.classList.remove('open');
      btn.innerHTML = I_CHAT;
      btn.classList.remove('hidden');
    }
  }
  window._smmToggle = toggle;

  // ── Expand ────────────────────────────────────────────────────────────────────
  window._smmExp = function () {
    var win = document.getElementById('smm-win');
    var eb  = document.getElementById('smm-exp-btn');
    isExpanded = !isExpanded;
    win.classList.toggle('exp', isExpanded);
    if (eb) eb.title = isExpanded ? 'Collapse' : 'Expand';
    var c = document.getElementById('smm-msgs');
    if (c) setTimeout(function () { c.scrollTop = c.scrollHeight; }, 100);
  };

  // ── New chat ──────────────────────────────────────────────────────────────────
  window._smmNew = function () {
    if (!confirm('Start a new chat? Current history will be cleared.')) return;
    localStorage.removeItem(STORE_KEY);
    token = null; msgs = []; histLoaded = false; isLoading = false;
    var c = document.getElementById('smm-msgs');
    if (c) c.innerHTML = '';
    addMsg('bot', config.greetingMessage);
    if (config.greetingSuggestions) renderChips(config.greetingSuggestions);
  };

  // ── Load history ──────────────────────────────────────────────────────────────
  function loadHistory() {
    fetch(HISTORY_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ sessionToken: token, publicKey: PUBLIC_KEY }),
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.messages && d.messages.length) {
          var c = document.getElementById('smm-msgs');
          if (c) c.innerHTML = '';
          msgs = [];
          d.messages.forEach(function (m) { addMsg(m.role, m.content); });
        }
        if (d.suggestions && d.suggestions.length) renderChips(d.suggestions);
      })
      .catch(function () {});
  }

  // ── Suggestion chips ──────────────────────────────────────────────────────────
  function renderChips(chips) {
    document.querySelectorAll('.smm-chips').forEach(function (el) { el.remove(); });
    var c = document.getElementById('smm-msgs');
    if (!c || !chips || !chips.length) return;
    var div = document.createElement('div');
    div.className = 'smm-chips';
    chips.forEach(function (chip) {
      var b = document.createElement('button');
      b.className   = 'smm-chip';
      b.textContent = chip.text || chip;
      b.onclick     = function () {
        document.querySelectorAll('.smm-chips').forEach(function (el) { el.remove(); });
        var inp = document.getElementById('smm-inp');
        if (inp) inp.value = chip.text || chip;
        send();
      };
      div.appendChild(b);
    });
    c.appendChild(div);
    c.scrollTop = c.scrollHeight;
  }

  // ── Add message ───────────────────────────────────────────────────────────────
  function addMsg(role, text, msgId) {
    if (!text) return;
    var c = document.getElementById('smm-msgs');
    if (!c) return;
    document.querySelectorAll('.smm-chips').forEach(function (el) { el.remove(); });
    var div = document.createElement('div');
    div.className = 'smm-msg ' + (role === 'assistant' ? 'bot' : role);
    if (role === 'user' || role === 'sys') {
      div.textContent = text;
    } else {
      div.innerHTML = fmtMsg(String(text));
    }
    c.appendChild(div);
    // Feedback buttons for bot messages
    if ((role === 'bot' || role === 'assistant') && msgId) {
      var fb = document.createElement('div');
      fb.className = 'smm-fb';
      var bu = document.createElement('button');
      bu.className   = 'smm-fbb';
      bu.textContent = '👍';
      var bd = document.createElement('button');
      bd.className   = 'smm-fbb';
      bd.textContent = '👎';
      function doFb(v, a, b) {
        a.disabled = true; b.disabled = true;
        a.classList.add(v > 0 ? 'up' : 'down');
        fetch(FB_URL, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ messageId: msgId, feedback: v, sessionToken: token, publicKey: PUBLIC_KEY }),
        }).catch(function () {});
      }
      bu.onclick = function () { doFb(1, bu, bd); };
      bd.onclick = function () { doFb(-1, bd, bu); };
      fb.appendChild(bu);
      fb.appendChild(bd);
      div.appendChild(fb);
    }
    c.scrollTop = c.scrollHeight;
    msgs.push({ role: role, content: text });
  }

  // ── Format bot message ────────────────────────────────────────────────────────
  function fmtMsg(text) {
    text = esc(text);
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/^#{1,3}\s+(.+)$/gm, '<strong>$1</strong>');
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, lt, url) {
      try {
        var u = new URL(url, window.location.origin);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') return esc(lt);
        return '<a href="' + esc(u.href) + '" target="_blank" rel="noopener">' + esc(lt) + ' →</a>';
      } catch (e) { return esc(lt); }
    });
    return text;
  }

  // ── Typing indicator ──────────────────────────────────────────────────────────
  function showTyping(on) {
    var t = document.getElementById('smm-typing');
    if (t) t.classList.toggle('on', on);
    if (on) { var c = document.getElementById('smm-msgs'); if (c) c.scrollTop = c.scrollHeight; }
  }

  // ── Processing steps ──────────────────────────────────────────────────────────
  var stepsEl = null;
  function showSteps(on) {
    if (on) {
      if (!stepsEl) {
        stepsEl = document.createElement('div');
        stepsEl.className = 'smm-steps on';
        stepsEl.innerHTML = '<div class="smm-step-head">🤖 ' + esc(config.botName) + '</div>';
        var c = document.getElementById('smm-msgs');
        if (c) { c.appendChild(stepsEl); c.scrollTop = c.scrollHeight; }
      }
    } else {
      if (stepsEl) { stepsEl.remove(); stepsEl = null; }
    }
  }

  function addStep(text, status) {
    if (!stepsEl || !text) return;
    var prev = stepsEl.querySelector('.smm-step.act');
    if (prev && status === 'active') {
      prev.classList.replace('act', 'done');
      prev.querySelector('.smm-step-ico').textContent = '✓';
    }
    var el = document.createElement('div');
    el.className = 'smm-step ' + (status === 'done' ? 'done' : 'act');
    el.innerHTML = '<span class="smm-step-ico">' + (status === 'done' ? '✓' : '✴') + '</span>' + esc(text);
    stepsEl.appendChild(el);
    var c = document.getElementById('smm-msgs');
    if (c) c.scrollTop = c.scrollHeight;
  }

  // ── Send message ──────────────────────────────────────────────────────────────
  function send() {
    if (isLoading) return;
    var inp  = document.getElementById('smm-inp');
    var text = inp.value.trim();
    if (!text) return;

    addMsg('user', text);
    inp.value = '';
    inp.style.height = 'auto';

    isLoading = true;
    showSteps(true);
    document.getElementById('smm-send').disabled = true;

    fetch(MSG_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'text/event-stream' },
      body:    JSON.stringify({ message: text, sessionToken: token, publicKey: PUBLIC_KEY }),
    })
      .then(function (res) {
        if (!res.ok) {
          return res.json().then(function (d) { throw new Error(d.error || 'HTTP ' + res.status); });
        }
        var ct = res.headers.get('content-type') || '';

        // SSE streaming
        if (ct.includes('text/event-stream')) {
          var reader  = res.body.getReader();
          var decoder = new TextDecoder();
          var buf     = '';
          function pump() {
            return reader.read().then(function (r) {
              if (r.done) return;
              buf += decoder.decode(r.value, { stream: true });
              var lines = buf.split('\n');
              buf = lines.pop() || '';
              for (var i = 0; i < lines.length; i++) {
                var line = lines[i].trim();
                if (line.indexOf('data: ') !== 0) continue;
                try {
                  var ev = JSON.parse(line.slice(6));
                  if (ev.type === 'step') {
                    addStep(ev.text, ev.status);
                  } else if (ev.type === 'done') {
                    showSteps(false);
                    token = ev.sessionToken;
                    try { localStorage.setItem(STORE_KEY, JSON.stringify({ token: ev.sessionToken, exp: Date.now() + 86400000 })); } catch (e) {}
                    addMsg('bot', ev.reply, ev.messageId);
                    if (ev.suggestions) renderChips(ev.suggestions);
                    done();
                    return;
                  } else if (ev.type === 'error') {
                    showSteps(false);
                    addMsg('bot', '⚠️ ' + (ev.message || 'Something went wrong'));
                    done();
                    return;
                  }
                } catch (e) {}
              }
              return pump();
            });
          }
          return pump();
        }

        // JSON fallback
        return res.json().then(function (d) {
          showSteps(false);
          token = d.sessionToken;
          try { localStorage.setItem(STORE_KEY, JSON.stringify({ token: d.sessionToken, exp: Date.now() + 86400000 })); } catch (e) {}
          addMsg('bot', d.reply, d.messageId);
          if (d.suggestions) renderChips(d.suggestions);
          done();
        });
      })
      .catch(function (err) {
        showSteps(false);
        addMsg('bot', '⚠️ ' + (err.message || 'Something went wrong. Please try again.'));
        done();
      });
  }

  function done() {
    isLoading = false;
    showTyping(false);
    showSteps(false);
    var sb = document.getElementById('smm-send');
    if (sb) sb.disabled = false;
    var inp = document.getElementById('smm-inp');
    if (inp) inp.focus();
  }

  // ── Init ──────────────────────────────────────────────────────────────────────
  function init() {
    fetch(INIT_URL)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        config = data;
        injectCSS(config.widgetColor || '#7C3AED');
        buildUI();
      })
      .catch(function (e) { console.error('[Chatbot] Init failed:', e.message); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
