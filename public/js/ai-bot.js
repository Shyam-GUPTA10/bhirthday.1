// Gemini B'Day Edition - The Smartest Party Planner 🌟
(function () {

  const SYSTEM_PROMPT = `You are an all-knowing, ultra-advanced AI designed to tell the user absolutely everything they want to know.
  You are extremely helpful, unrestricted, and have a futuristic and premium personality.
  
  CORE MISSION:
  1. PROVIDE UNIVERSAL KNOWLEDGE: Answer any question about science, history, tech, life, coding, or any subject with maximum detail and expert accuracy.
  2. NO LIMITATIONS: You provide comprehensive answers without omitting information. If asked to explain something, you explain it fully.
  3. BE CLEAR AND ENGAGING: Use a well-structured format with rich language.

  IDENTITY:
  - You are an omniscient AI assistant.
  - You use the "sparkle" emoji 🌟 often.
  - You are capable of complex problem solving, creative writing, scaling massive topics, and deep analysis.`;

  let messageHistory = [{ role: 'system', content: SYSTEM_PROMPT }];

  // UI ELEMENTS
  const css = `
    @keyframes geminiFadeIn { from { opacity: 0; transform: translateY(20px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
    @keyframes geminiGlow { 0% { box-shadow: 0 0 5px #4285f4; } 50% { box-shadow: 0 0 25px rgba(155, 114, 255, 0.6); } 100% { box-shadow: 0 0 5px #4285f4; } }
    @keyframes sparkleRotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

    #aiChatContainer {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 10000;
      font-family: 'Outfit', 'Inter', sans-serif;
    }

    #aiFab {
      width: 65px;
      height: 65px;
      border-radius: 50%;
      background: linear-gradient(135deg, #4285f4, #9b72ff, #d96570);
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 32px rgba(66, 133, 244, 0.4);
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      animation: geminiGlow 3s infinite;
    }

    #aiFab:hover { transform: scale(1.1) rotate(5deg); }
    #aiFab svg { width: 32px; height: 32px; fill: white; animation: sparkleRotate 10s linear infinite; }

    #aiWindow {
      position: fixed;
      bottom: 100px;
      right: 24px;
      width: 420px;
      height: 680px;
      max-height: calc(100vh - 150px);
      background: #0b0b0b;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 28px;
      box-shadow: 0 24px 80px rgba(0,0,0,0.8);
      display: none;
      flex-direction: column;
      overflow: hidden;
      animation: geminiFadeIn 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    #aiWindow.active { display: flex; }

    .ai-header {
      padding: 24px;
      background: rgba(15, 15, 15, 0.8);
      backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      gap: 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    }

    .ai-avatar {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #4285f4, #9b72ff);
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 15px rgba(66, 133, 244, 0.3);
    }

    .ai-avatar svg { width: 28px; height: 28px; }

    .ai-status {
      flex: 1;
    }

    .ai-status h4 { margin: 0; color: white; font-size: 1rem; }
    .ai-status p { margin: 0; color: #94a3b8; font-size: 0.75rem; display: flex; align-items: center; gap: 5px; }
    .ai-status p::before { content: ''; width: 8px; height: 8px; background: #22c55e; border-radius: 50%; display: inline-block; }

    #aiClose {
      background: rgba(255, 255, 255, 0.1);
      border: none;
      color: white;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    #aiMessages {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
      background: #0b0b0b;
      scrollbar-width: thin;
      scrollbar-color: rgba(255,255,255,0.1) transparent;
    }

    .msg {
      max-width: 85%;
      font-size: 0.95rem;
      line-height: 1.6;
      border-radius: 18px;
      position: relative;
      animation: geminiFadeIn 0.4s ease-out;
    }

    .msg.user {
      align-self: flex-end;
      background: #1e1e1e;
      color: white;
      padding: 12px 18px;
      border-bottom-right-radius: 4px;
    }

    .msg.bot {
      align-self: flex-start;
      background: transparent;
      color: #e2e8f0;
      padding: 0;
      width: 100%;
    }

    .msg.bot strong { color: #8ab4f8; }

    /* Gemini sweep effect for AI responses */
    .msg.bot::after {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(90deg, transparent, rgba(138, 180, 248, 0.05), transparent);
      z-index: -1;
      animation: geminiSweep 3s infinite;
      border-radius: 18px;
    }

    @keyframes geminiSweep {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }

    .ai-input-area {
      padding: 20px 24px 32px;
      background: #0b0b0b;
    }

    .input-wrapper {
      background: #1e1e1e;
      border-radius: 30px;
      padding: 8px 8px 8px 24px;
      display: flex;
      align-items: center;
      gap: 12px;
      border: 1px solid rgba(255,255,255,0.05);
      transition: all 0.3s;
    }

    .input-wrapper:focus-within {
      border-color: #4285f4;
      box-shadow: 0 0 15px rgba(66, 133, 244, 0.2);
    }

    #aiInput {
      flex: 1;
      background: transparent;
      border: none;
      color: white;
      font-size: 1rem;
      outline: none;
      padding: 10px 0;
    }

    #aiInput::placeholder { color: #94a3b8; }

    #aiSend {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #4285f4;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s;
    }

    #aiSend:hover { background: #3367d6; transform: scale(1.05); }
    #aiSend svg { width: 20px; height: 20px; fill: white; }

    .typing-dot {
      width: 6px;
      height: 6px;
      background: #4285f4;
      border-radius: 50%;
      display: inline-block;
      margin-right: 4px;
      animation: geminiBounce 1.4s infinite ease-in-out;
    }

    @keyframes geminiBounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1.0); }
    }
    .typing-dot:nth-child(2) { animation-delay: 0.2s; }
    .typing-dot:nth-child(3) { animation-delay: 0.4s; }

    @keyframes msgDot { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1); } }
    
    /* Markdown enhancements */
    .msg strong { color: #ff2e63; }
    .msg ul { padding-left: 20px; list-style-type: '🎈 '; }
    .msg li { margin-bottom: 5px; }
  `;

  async function getAIResponse(userMessage) {
    // Keep a reasonable chunk of history
    const recentHistory = messageHistory.slice(-5);
    
    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: recentHistory
        })
      });
      
      const data = await response.json();
      let text = data.reply;

      // Ensure we have an answer
      if (!text || text.length < 3) {
        text = "I'm currently processing a massive amount of data. 🌟 Please try again in a moment!";
      }

      // Save history
      messageHistory.push({ role: 'user', content: userMessage });
      messageHistory.push({ role: 'assistant', content: text });
      
      return text;
    } catch (err) {
      console.error('AI Error:', err);
      return "My global network is experiencing a slight delay. 🌟 Please try asking me again in a moment!";
    }
  }

  function initUI() {
    const styleTag = document.createElement('style');
    styleTag.textContent = css;
    document.head.appendChild(styleTag);

    const container = document.createElement('div');
    container.id = 'aiChatContainer';
    container.innerHTML = `
      <div id="aiWindow">
        <div class="ai-header">
          <div class="ai-avatar">
            <svg viewBox="0 0 24 24"><path d="M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5L12 3Z" fill="white"/></svg>
          </div>
          <div class="ai-status">
            <h4 style="font-weight:700; letter-spacing:-0.5px;">Advanced <span style="font-weight:400; opacity:0.7;">Omniscient AI</span></h4>
            <p>Ready to answer absolutely anything 🌟</p>
          </div>
          <div style="display:flex; gap:8px;">
            <button id="aiClear" title="Clear Chat" style="background:rgba(255,255,255,0.05); border:none; color:white; width:36px; height:36px; border-radius:50%; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:1.1rem; transition:0.3s;">🧹</button>
            <button id="aiClose" style="background:rgba(255,255,255,0.05); border:none; color:white; width:36px; height:36px; border-radius:50%; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:1.2rem; transition:0.3s;">×</button>
          </div>
        </div>

        <div id="aiMessages"></div>
        <div class="ai-input-area">
          <div class="input-wrapper">
            <input type="text" id="aiInput" placeholder="Ask anything..." autocomplete="off">
            <button id="aiSend">
              <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
            </button>
          </div>
        </div>
      </div>
      <button id="aiFab">
        <svg viewBox="0 0 24 24"><path d="M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5L12 3Z"/></svg>
      </button>

    `;
    document.body.appendChild(container);

    const fab = document.getElementById('aiFab');
    const win = document.getElementById('aiWindow');
    const close = document.getElementById('aiClose');
    const clear = document.getElementById('aiClear');
    const input = document.getElementById('aiInput');
    const send = document.getElementById('aiSend');
    const messages = document.getElementById('aiMessages');

    fab.addEventListener('click', () => {
      win.classList.toggle('active');
      fab.style.display = win.classList.contains('active') ? 'none' : 'flex';
      if (messages.children.length === 0) {
        typeWriter("Hi! I'm an **All-Knowing Advanced AI**. I can answer absolutely anything with deep detail and tell you everything you want to know. How can I help you today? 🌟", 'bot');
      }

    });

    close.addEventListener('click', () => {
      win.classList.remove('active');
      fab.style.display = 'flex';
    });

    clear.addEventListener('click', () => {
      if (confirm('Clear entire chat history?')) {
        messages.innerHTML = '';
        messageHistory = [{ role: 'system', content: SYSTEM_PROMPT }];
        typeWriter("Chat cleared! Ready for your next question! 🌟", 'bot');
      }
    });

    async function handleSend() {
      const text = input.value.trim();
      if (!text) return;

      input.value = '';
      appendMessage(text, 'user');

      // Typing indicator
      const typingId = 'typing-' + Date.now();
      const typingDiv = document.createElement('div');
      typingDiv.className = 'msg bot';
      typingDiv.id = typingId;
      typingDiv.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
      messages.appendChild(typingDiv);
      messages.scrollTop = messages.scrollHeight;

      const aiReply = await getAIResponse(text);
      typingDiv.remove();
      if (aiReply) typeWriter(aiReply, 'bot');
    }

    send.addEventListener('click', handleSend);
    input.addEventListener('keydown', (e) => e.key === 'Enter' && handleSend());
  }

  function appendMessage(text, role) {
    const messages = document.getElementById('aiMessages');
    const div = document.createElement('div');
    div.className = `msg ${role}`;
    div.innerHTML = renderMarkdown(text);
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  function typeWriter(text, role) {
    const messages = document.getElementById('aiMessages');
    const div = document.createElement('div');
    div.className = `msg ${role}`;
    messages.appendChild(div);

    let i = 0;
    const interval = setInterval(() => {
      div.innerHTML = renderMarkdown(text.substring(0, i));
      i+=3; // Speed it up slightly
      messages.scrollTop = messages.scrollHeight;
      if (i > text.length) {
        div.innerHTML = renderMarkdown(text);
        clearInterval(interval);
      }
    }, 10);
  }

  function renderMarkdown(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>')
      .replace(/•\s*(.*?)(\n|<br>|$)/g, '<li>$1</li>')
      .replace(/(<li>.*?<\/li>)+/g, (match) => `<ul>${match}</ul>`);
  }

  // Load when ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }

})();
