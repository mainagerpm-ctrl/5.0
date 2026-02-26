/**
 * Mainager Chat Widget
 * Embed on any website with:
 *   <script src="https://YOUR-APP.vercel.app/widget.js" async></script>
 *
 * Optionally configure before the script tag:
 *   <script>window.MainagerConfig = { position: 'bottom-left' };</script>
 */
(function () {
  'use strict';

  // Prevent double-loading
  if (window.__mainagerLoaded) return;
  window.__mainagerLoaded = true;

  // Detect the script's own origin so API calls go to the right place
  const scripts = document.querySelectorAll('script[src*="widget.js"]');
  const scriptSrc = scripts[scripts.length - 1]?.src || '';
  const ORIGIN = scriptSrc ? new URL(scriptSrc).origin : window.location.origin;

  const userConfig = window.MainagerConfig || {};

  // ── Session ID ─────────────────────────────────────────────────────────────
  function getSessionId() {
    try {
      let id = localStorage.getItem('_mainager_sid');
      if (!id) {
        id = 'sess_' + Math.random().toString(36).slice(2) + '_' + Date.now();
        localStorage.setItem('_mainager_sid', id);
      }
      return id;
    } catch {
      return 'sess_' + Math.random().toString(36).slice(2);
    }
  }
  const SESSION_ID = getSessionId();

  // ── Fetch config from server ───────────────────────────────────────────────
  async function loadConfig() {
    try {
      const res = await fetch(`${ORIGIN}/api/widget-config`);
      if (!res.ok) throw new Error();
      return res.json();
    } catch {
      return {
        assistantName: 'Assistant',
        welcomeMessage: 'Hi! How can I help you today?',
        widgetColor: '#6366f1',
        widgetPosition: userConfig.position || 'bottom-right',
        avatarEmoji: '🤖',
        avatarUrl: '',
        autoOpenDelay: 0,
        enabled: true,
      };
    }
  }

  // ── Inject CSS ─────────────────────────────────────────────────────────────
  function injectCSS(color, position) {
    const pos = {};
    if (position === 'bottom-right') { pos.bottom = '20px'; pos.right = '20px'; }
    else if (position === 'bottom-left') { pos.bottom = '20px'; pos.left = '20px'; }
    else if (position === 'top-right') { pos.top = '20px'; pos.right = '20px'; }
    else if (position === 'top-left') { pos.top = '20px'; pos.left = '20px'; }
    else { pos.bottom = '20px'; pos.right = '20px'; }

    const panelLeft = position?.includes('left') ? 'left:0;' : 'right:0;';
    const panelPos = position?.includes('top') ? 'top:72px;' : 'bottom:72px;';

    const style = document.createElement('style');
    style.id = '__mainager-styles';
    style.textContent = `
      #__mainager{position:fixed;z-index:2147483647;font-family:'Segoe UI',system-ui,-apple-system,sans-serif;font-size:14px;line-height:1.5;color:#111;}
      #__mainager *{box-sizing:border-box;margin:0;padding:0;}
      #__mg-toggle{position:fixed;${Object.entries(pos).map(([k,v])=>`${k}:${v}`).join(';')};z-index:2147483647;width:60px;height:60px;border-radius:50%;background:${color};border:none;cursor:pointer;box-shadow:0 4px 20px rgba(0,0,0,0.2);display:flex;align-items:center;justify-content:center;transition:transform .2s,box-shadow .2s;outline:none;}
      #__mg-toggle:hover{transform:scale(1.08);box-shadow:0 6px 24px rgba(0,0,0,0.25);}
      #__mg-toggle:active{transform:scale(0.95);}
      #__mg-toggle svg{width:26px;height:26px;fill:white;transition:all .25s;}
      #__mg-toggle .mg-ico-close{display:none;}
      #__mainager.mg-open #__mg-toggle .mg-ico-chat{display:none;}
      #__mainager.mg-open #__mg-toggle .mg-ico-close{display:block;}
      #__mg-badge{position:absolute;top:-4px;right:-4px;background:#ef4444;color:#fff;border-radius:50%;width:20px;height:20px;font-size:11px;font-weight:700;display:none;align-items:center;justify-content:center;animation:mg-pulse 2s infinite;}
      #__mg-badge.mg-show{display:flex;}
      @keyframes mg-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
      #__mg-panel{position:fixed;${Object.entries(pos).map(([k,v])=>`${k}:${v}`).join(';')};${panelPos}${panelLeft}width:380px;height:560px;background:#fff;border-radius:18px;box-shadow:0 16px 56px rgba(0,0,0,0.16);display:flex;flex-direction:column;overflow:hidden;opacity:0;pointer-events:none;transform:translateY(18px) scale(0.95);transition:opacity .28s,transform .28s cubic-bezier(.34,1.56,.64,1);margin-bottom:${position?.includes('bottom') ? '72px':'0'};margin-top:${position?.includes('top') ? '72px':'0'};}
      #__mainager.mg-open #__mg-panel{opacity:1;pointer-events:all;transform:none;}
      #__mg-header{background:${color};color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px;flex-shrink:0;}
      #__mg-avatar{width:44px;height:44px;border-radius:10px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:22px;overflow:hidden;flex-shrink:0;}
      #__mg-avatar img{width:100%;height:100%;object-fit:cover;}
      #__mg-hinfo{flex:1;min-width:0;}
      #__mg-hname{font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
      #__mg-hstatus{font-size:12px;opacity:.85;display:flex;align-items:center;gap:5px;margin-top:2px;}
      #__mg-hstatus::before{content:'';width:7px;height:7px;background:#4ade80;border-radius:50%;animation:mg-blink 2s infinite;}
      @keyframes mg-blink{0%,100%{opacity:1}50%{opacity:.3}}
      #__mg-hclose{background:rgba(255,255,255,.2);border:none;color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s;flex-shrink:0;}
      #__mg-hclose:hover{background:rgba(255,255,255,.35);}
      #__mg-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;scroll-behavior:smooth;}
      #__mg-msgs::-webkit-scrollbar{width:4px;}
      #__mg-msgs::-webkit-scrollbar-thumb{background:#ddd;border-radius:4px;}
      .mg-msg{display:flex;gap:8px;max-width:86%;animation:mg-up .2s ease;}
      @keyframes mg-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
      .mg-msg.mg-user{align-self:flex-end;flex-direction:row-reverse;}
      .mg-msg.mg-ai{align-self:flex-start;}
      .mg-msg .mg-av{width:30px;height:30px;border-radius:50%;background:#e8e8e8;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:14px;}
      .mg-msg.mg-user .mg-av{background:${color};font-size:11px;color:#fff;font-weight:700;}
      .mg-bubble{padding:10px 14px;border-radius:14px;line-height:1.55;font-size:14px;max-width:100%;word-break:break-word;}
      .mg-msg.mg-ai .mg-bubble{background:#f3f4f6;color:#111;border-radius:14px 14px 14px 4px;}
      .mg-msg.mg-user .mg-bubble{background:${color};color:#fff;border-radius:14px 14px 4px 14px;}
      .mg-msg.mg-error .mg-bubble{background:#fef2f2;color:#dc2626;border:1px solid #fecaca;}
      #__mg-typing-row{display:none;align-items:flex-start;gap:8px;}
      #__mg-typing-row.mg-show{display:flex;}
      #__mg-typing{display:flex;gap:5px;padding:12px 14px;background:#f3f4f6;border-radius:14px 14px 14px 4px;align-items:center;}
      #__mg-typing span{width:7px;height:7px;border-radius:50%;background:${color};animation:mg-bounce 1.2s infinite;}
      #__mg-typing span:nth-child(2){animation-delay:.2s;}
      #__mg-typing span:nth-child(3){animation-delay:.4s;}
      @keyframes mg-bounce{0%,60%,100%{transform:none;opacity:.4}30%{transform:translateY(-6px);opacity:1}}
      #__mg-input-area{padding:12px 14px 10px;border-top:1px solid #f0f0f0;background:#fff;flex-shrink:0;}
      #__mg-row{display:flex;gap:8px;align-items:flex-end;}
      #__mg-input{flex:1;padding:10px 14px;border:1.5px solid #e0e0e0;border-radius:22px;resize:none;outline:none;font-size:14px;font-family:inherit;line-height:1.5;max-height:100px;overflow-y:auto;transition:border-color .2s;background:#fafafa;}
      #__mg-input:focus{border-color:${color};background:#fff;}
      #__mg-input::placeholder{color:#aaa;}
      #__mg-send{width:40px;height:40px;border-radius:50%;flex-shrink:0;background:${color};border:none;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:filter .15s,transform .15s;}
      #__mg-send:hover{filter:brightness(.9);transform:scale(1.05);}
      #__mg-send:disabled{opacity:.45;cursor:not-allowed;transform:none;}
      #__mg-footer{text-align:center;font-size:11px;color:#ccc;padding:0 14px 10px;}
      #__mg-footer a{color:#bbb;text-decoration:none;}
      @media(max-width:480px){#__mg-panel{width:calc(100vw - 24px) !important;right:12px !important;left:12px !important;}}
    `;
    document.head.appendChild(style);
  }

  // ── Build DOM ──────────────────────────────────────────────────────────────
  function buildWidget(cfg) {
    const avatarInner = cfg.avatarUrl
      ? `<img src="${cfg.avatarUrl}" alt="${cfg.assistantName}">`
      : cfg.avatarEmoji || '🤖';

    const root = document.createElement('div');
    root.id = '__mainager';

    // Toggle button (fixed position, outside panel)
    const toggle = document.createElement('button');
    toggle.id = '__mg-toggle';
    toggle.setAttribute('aria-label', 'Open chat');
    toggle.innerHTML = `
      <svg class="mg-ico-chat" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
      <svg class="mg-ico-close" viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
      <span id="__mg-badge"></span>`;

    // Chat panel
    const panel = document.createElement('div');
    panel.id = '__mg-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', cfg.assistantName + ' chat');
    panel.innerHTML = `
      <div id="__mg-header">
        <div id="__mg-avatar">${avatarInner}</div>
        <div id="__mg-hinfo">
          <div id="__mg-hname">${cfg.assistantName}</div>
          <div id="__mg-hstatus">Online — ready to help</div>
        </div>
        <button id="__mg-hclose" aria-label="Close chat">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="white"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>
      </div>
      <div id="__mg-msgs" role="log" aria-live="polite"></div>
      <div id="__mg-input-area">
        <div id="__mg-row">
          <textarea id="__mg-input" placeholder="Type a message…" rows="1" aria-label="Your message"></textarea>
          <button id="__mg-send" aria-label="Send">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="white"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
          </button>
        </div>
      </div>
      <div id="__mg-footer">Powered by <a href="https://mainager.io" target="_blank" rel="noopener">Mainager AI</a></div>`;

    document.body.appendChild(toggle);
    document.body.appendChild(panel);

    return {
      root, toggle, panel,
      msgs: panel.querySelector('#__mg-msgs'),
      input: panel.querySelector('#__mg-input'),
      send: panel.querySelector('#__mg-send'),
      badge: toggle.querySelector('#__mg-badge'),
      hclose: panel.querySelector('#__mg-hclose'),
    };
  }

  // ── Widget class ───────────────────────────────────────────────────────────
  class MainagerWidget {
    constructor(cfg, els) {
      this.cfg = cfg;
      this.els = els;
      this.isOpen = false;
      this.disabled = false;

      // Add typing row
      const row = document.createElement('div');
      row.id = '__mg-typing-row';
      const av = document.createElement('div');
      av.className = 'mg-msg mg-ai';
      av.style.maxWidth = '100%';
      av.innerHTML = `<div class="mg-av">${cfg.avatarEmoji || '🤖'}</div><div id="__mg-typing"><span></span><span></span><span></span></div>`;
      els.msgs.appendChild(av);
      this.typingEl = av;

      this.bind();
      this.loadHistory();

      if (cfg.autoOpenDelay > 0) {
        setTimeout(() => this.open(), cfg.autoOpenDelay);
      }
    }

    bind() {
      this.els.toggle.addEventListener('click', () => this.toggle());
      this.els.hclose.addEventListener('click', () => this.close());
      this.els.send.addEventListener('click', () => this.send());
      this.els.input.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.send(); }
      });
      this.els.input.addEventListener('input', () => {
        this.els.input.style.height = 'auto';
        this.els.input.style.height = Math.min(this.els.input.scrollHeight, 100) + 'px';
      });
    }

    toggle() { this.isOpen ? this.close() : this.open(); }

    open() {
      this.isOpen = true;
      document.getElementById('__mainager') && document.getElementById('__mainager').classList.add('mg-open');
      // Since toggle and panel are outside #__mainager, add class to body instead
      document.body.setAttribute('data-mg-open', 'true');
      // Apply open class via toggle reference
      this.applyOpenState(true);
      this.els.badge.classList.remove('mg-show');
      this.scrollBottom();
      setTimeout(() => this.els.input.focus(), 300);
    }

    close() {
      this.isOpen = false;
      this.applyOpenState(false);
    }

    applyOpenState(open) {
      // We have a single root element approach - use a wrapper
      if (!this._wrapper) {
        this._wrapper = document.createElement('div');
        this._wrapper.id = '__mainager';
        this._wrapper.style.display = 'none'; // invisible wrapper for class state
        document.body.appendChild(this._wrapper);
      }
      if (open) {
        this._wrapper.classList.add('mg-open');
        document.getElementById('__mg-panel').style.opacity = '1';
        document.getElementById('__mg-panel').style.pointerEvents = 'all';
        document.getElementById('__mg-panel').style.transform = 'none';
        document.getElementById('__mg-toggle').querySelector('.mg-ico-chat').style.display = 'none';
        document.getElementById('__mg-toggle').querySelector('.mg-ico-close').style.display = 'block';
      } else {
        this._wrapper.classList.remove('mg-open');
        document.getElementById('__mg-panel').style.opacity = '0';
        document.getElementById('__mg-panel').style.pointerEvents = 'none';
        document.getElementById('__mg-panel').style.transform = 'translateY(18px) scale(0.95)';
        document.getElementById('__mg-toggle').querySelector('.mg-ico-chat').style.display = 'block';
        document.getElementById('__mg-toggle').querySelector('.mg-ico-close').style.display = 'none';
      }
    }

    addMsg(content, type = 'ai', prepend = false) {
      const isUser = type === 'user';
      const isError = type === 'error';
      const div = document.createElement('div');
      div.className = `mg-msg ${isUser ? 'mg-user' : isError ? 'mg-error mg-ai' : 'mg-ai'}`;
      const avContent = isUser ? 'You' : (this.cfg.avatarEmoji || '🤖');
      div.innerHTML = `
        <div class="mg-av">${avContent}</div>
        <div class="mg-bubble">${this.sanitize(content)}</div>`;
      if (prepend) {
        this.els.msgs.insertBefore(div, this.els.msgs.firstChild);
      } else {
        this.els.msgs.insertBefore(div, this.typingEl);
      }
      this.scrollBottom();
      if (!this.isOpen) {
        this.els.badge.textContent = '!';
        this.els.badge.classList.add('mg-show');
      }
    }

    sanitize(text) {
      const esc = text
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return esc
        .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;">$1</a>')
        .replace(/\n/g, '<br>');
    }

    showTyping() { this.typingEl.style.display = 'flex'; this.scrollBottom(); }
    hideTyping() { this.typingEl.style.display = 'none'; }
    scrollBottom() { setTimeout(() => { this.els.msgs.scrollTop = this.els.msgs.scrollHeight; }, 40); }

    async send() {
      const text = this.els.input.value.trim();
      if (!text || this.disabled) return;
      this.els.input.value = '';
      this.els.input.style.height = 'auto';
      this.els.send.disabled = true;
      this.disabled = true;
      this.addMsg(text, 'user');
      this.showTyping();
      try {
        const res = await fetch(`${ORIGIN}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, sessionId: SESSION_ID }),
        });
        const data = await res.json();
        this.hideTyping();
        if (data.reply) this.addMsg(data.reply, 'ai');
        else this.addMsg(data.error || 'Something went wrong.', 'error');
      } catch {
        this.hideTyping();
        this.addMsg('Connection error. Please try again.', 'error');
      } finally {
        this.els.send.disabled = false;
        this.disabled = false;
        this.els.input.focus();
      }
    }

    async loadHistory() {
      try {
        const res = await fetch(`${ORIGIN}/api/history?sessionId=${encodeURIComponent(SESSION_ID)}`);
        const data = await res.json();
        if (data.messages?.length) {
          data.messages.slice(-30).forEach(m => {
            this.addMsg(m.content, m.role === 'user' ? 'user' : 'ai');
          });
        } else {
          this.addMsg(this.cfg.welcomeMessage || 'Hi! How can I help you today?', 'ai');
        }
      } catch {
        this.addMsg(this.cfg.welcomeMessage || 'Hi! How can I help you today?', 'ai');
      }
    }
  }

  // ── Bootstrap ──────────────────────────────────────────────────────────────
  async function init() {
    const cfg = await loadConfig();
    if (!cfg.enabled) return;
    injectCSS(cfg.widgetColor, cfg.widgetPosition);
    const els = buildWidget(cfg);
    new MainagerWidget(cfg, els);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
