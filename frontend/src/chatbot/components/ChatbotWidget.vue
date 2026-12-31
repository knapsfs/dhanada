<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import "@site/chatbot/assets/style.css";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { faCommentDots } from "@fortawesome/free-solid-svg-icons";
import { Chatbot } from "@site/chatbot/logic/chatbot.js";
import { saveChatMessage } from "@site/chatbot/logic/conversationPersistence.js";
const chatbotInstance = new Chatbot();
const STORAGE_KEYS = {
  sessionId: 'dhanada_session_id',
  conversationId: 'dhanada_conversation_id',
  history: 'dhanada_chat_history',
  state: 'dhanada_chat_state',
  widgetOpen: 'dhanada_widget_open'
};
const DEFAULT_SUGGESTIONS = ['What is SIP?', 'Compare Horizon Bluechip and Cedar Balanced Advantage', 'Show sample market news', 'Suggest a fund for 5 years'];
const WELCOME_MESSAGE = 'Hello! I am Riddhi, your investment assistant. How can I help you today?';
const ChatbotWidget = defineComponent({
  name: "ChatbotWidget",
  inheritAttrs: false,
  setup() {
    const isOpen = shallowRef((() => localStorage.getItem(STORAGE_KEYS.widgetOpen) === 'true')());
    const setIsOpen = updater(isOpen);
    const sessionId = shallowRef((() => {
      let id = localStorage.getItem(STORAGE_KEYS.sessionId);
      if (!id) {
        id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'sess-' + Math.random().toString(36).substring(2, 15);
        localStorage.setItem(STORAGE_KEYS.sessionId, id);
      }
      return id;
    })());
    const setSessionId = updater(sessionId);
    const conversationId = shallowRef((() => {
      return localStorage.getItem(STORAGE_KEYS.conversationId) || null;
    })());
    const setConversationId = updater(conversationId);
    const messages = shallowRef((() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEYS.history);
        if (stored) return JSON.parse(stored);
      } catch (e) {}
      return [{
        role: 'bot',
        text: WELCOME_MESSAGE
      }];
    })());
    const setMessages = updater(messages);
    const chatState = shallowRef((() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEYS.state);
        if (stored) return JSON.parse(stored);
      } catch (e) {}
      return {};
    })());
    const setChatState = updater(chatState);
    const suggestions = shallowRef(DEFAULT_SUGGESTIONS);
    const setSuggestions = updater(suggestions);
    const inputText = shallowRef('');
    const setInputText = updater(inputText);
    const isTyping = shallowRef(false);
    const setIsTyping = updater(isTyping);
    const isBusy = shallowRef(false);
    const setIsBusy = updater(isBusy);
    const healthStatus = shallowRef('Connecting...');
    const setHealthStatus = updater(healthStatus);
    const healthOk = shallowRef(false);
    const setHealthOk = updater(healthOk);
    const isInverted = shallowRef(false);
    const setIsInverted = updater(isInverted);
    const inputRef = shallowRef(null);
    const historyRef = shallowRef(null);
    const lastMessageRef = shallowRef(null);
    const launcherRef = shallowRef(null);
    const isInvertedRef = shallowRef(false);
    onDependencies(() => {
      console.log("ChatbotWidget Mounted");
    }, () => []);
    onDependencies(() => {
      let ticking = false;
      const updateIconColor = () => {
        const launcher = document.getElementById('widgetLauncher');
        if (!launcher) return;
        const rect = launcher.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const prevPointerEvents = launcher.style.pointerEvents;
        launcher.style.pointerEvents = 'none';
        const elements = document.elementsFromPoint(x, y);
        launcher.style.pointerEvents = prevPointerEvents;
        let isDarkBackground = false;
        for (const el of elements) {
          if (el.closest('.widget-launcher') || el.closest('.chat-widget')) continue;
          const computedStyle = window.getComputedStyle(el);
          const bgColor = computedStyle.backgroundColor;
          const bgImage = computedStyle.backgroundImage;
          if (bgImage && bgImage.includes('gradient')) {
            isDarkBackground = true;
            break;
          }
          if (bgColor !== 'transparent' && bgColor !== 'rgba(0, 0, 0, 0)') {
            const rgbMatch = bgColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
            if (rgbMatch) {
              const r = parseInt(rgbMatch[1], 10);
              const g = parseInt(rgbMatch[2], 10);
              const b = parseInt(rgbMatch[3], 10);
              const isWhiteOrLight = r > 240 && g > 240 && b > 240;
              if (!isWhiteOrLight) {
                isDarkBackground = true;
              }
              break;
            }
          }
        }
        if (isDarkBackground !== isInvertedRef.value) {
          isInvertedRef.value = isDarkBackground;
          setIsInverted(isDarkBackground);
        }
      };
      const onScroll = () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            updateIconColor();
            ticking = false;
          });
          ticking = true;
        }
      };
      setTimeout(updateIconColor, 100);
      window.addEventListener('scroll', onScroll, {
        passive: true
      });
      window.addEventListener('resize', onScroll, {
        passive: true
      });
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      };
    }, () => []);
    onDependencies(() => {
      localStorage.setItem(STORAGE_KEYS.widgetOpen, String(isOpen.value));
      if (isOpen.value && inputRef.value) {
        setTimeout(() => inputRef.value.focus(), 120);
      }
    }, () => [isOpen.value]);
    onDependencies(() => {
      if (historyRef.value && lastMessageRef.value) {
        const container = historyRef.value;
        const lastMsg = lastMessageRef.value;
        const childRect = lastMsg.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        const relativeTop = childRect.top - containerRect.top + container.scrollTop;
        const targetScrollTop = relativeTop - 20; // 20px padding

        container.scrollTo({
          top: targetScrollTop,
          behavior: 'smooth'
        });
      }
    }, () => [messages.value, isTyping.value, suggestions.value]);
    onDependencies(() => {
      // Local chatbot is always online
      setHealthOk(true);
      setHealthStatus('Online');
    }, () => []);
    const pushMessage = (role, text, quickReplies = []) => {
      setMessages(prev => {
        const clearedPrev = prev.map(msg => ({
          ...msg,
          quickReplies: []
        }));
        const updated = [...clearedPrev, {
          role,
          text,
          quickReplies
        }];
        localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(updated));
        return updated;
      });
    };
    const updateStateAndSuggestions = (newState, quickReplies) => {
      setChatState(newState);
      localStorage.setItem(STORAGE_KEYS.state, JSON.stringify(newState));
      setSuggestions(quickReplies || []);
    };
    const handleSend = async text => {
      if (!text.trim() || isBusy.value) return;
      setSuggestions([]);
      setIsOpen(true);
      setIsBusy(true);
      pushMessage('user', text);
      setInputText('');
      if (inputRef.value) {
        inputRef.value.style.height = 'auto';
      }
      setIsTyping(true);
      let activeConvId = conversationId.value;

      // 1. Persist user message to Dhanada backend
      try {
        let userPersistRes = await saveChatMessage({
          conversationId: activeConvId,
          visitorId: sessionId.value,
          role: 'user',
          message: text
        });

        // Handle stale/invalid conversation ID (404/403) by clearing and retrying
        if (!userPersistRes?.success && (userPersistRes?.status === 404 || userPersistRes?.status === 403 || userPersistRes?.error?.includes('404') || userPersistRes?.error?.includes('403'))) {
          localStorage.removeItem(STORAGE_KEYS.conversationId);
          activeConvId = null;
          userPersistRes = await saveChatMessage({
            conversationId: null,
            visitorId: sessionId.value,
            role: 'user',
            message: text
          });
        }
        if (userPersistRes?.success && userPersistRes.conversation_id) {
          activeConvId = userPersistRes.conversation_id;
          if (activeConvId !== conversationId.value) {
            setConversationId(activeConvId);
            localStorage.setItem(STORAGE_KEYS.conversationId, activeConvId);
          }
        }
      } catch (persistErr) {
        console.warn("Failed to persist user message:", persistErr);
      }
      try {
        // 2. Generate response via Riddhi logic
        const data = await chatbotInstance.processMessage(sessionId.value, text, {
          conversationId: activeConvId
        });
        pushMessage('bot', data.reply, data.quickReplies);
        updateStateAndSuggestions(data.state, data.quickReplies);

        // 3. Persist assistant response to Dhanada backend
        try {
          const userCollected = data.state?.collected || {};
          const chatSummary = data.summary || data.state?.summary || "";
          let botPersistRes = await saveChatMessage({
            conversationId: activeConvId,
            visitorId: sessionId.value,
            role: 'assistant',
            message: data.reply,
            chatContext: chatSummary || undefined,
            userName: userCollected.name || undefined,
            email: userCollected.email || undefined,
            phone: userCollected.phone || undefined
          });

          // Handle stale/invalid conversation ID fallback
          if (!botPersistRes?.success && (botPersistRes?.status === 404 || botPersistRes?.status === 403 || botPersistRes?.error?.includes('404') || botPersistRes?.error?.includes('403'))) {
            localStorage.removeItem(STORAGE_KEYS.conversationId);
            botPersistRes = await saveChatMessage({
              conversationId: null,
              visitorId: sessionId.value,
              role: 'assistant',
              message: data.reply,
              chatContext: chatSummary || undefined,
              userName: userCollected.name || undefined,
              email: userCollected.email || undefined,
              phone: userCollected.phone || undefined
            });
          }
          if (botPersistRes?.success && botPersistRes.conversation_id && botPersistRes.conversation_id !== activeConvId) {
            activeConvId = botPersistRes.conversation_id;
            setConversationId(activeConvId);
            localStorage.setItem(STORAGE_KEYS.conversationId, activeConvId);
          }
        } catch (botPersistErr) {
          console.warn("Failed to persist assistant message:", botPersistErr);
        }
      } catch (error) {
        console.error(error);
        if (error?.status === 429 || error?.isRateLimited) {
          pushMessage('bot', "You're sending requests a little too quickly. Please wait about a minute and try again.");
        } else {
          pushMessage('bot', 'Sorry, I am having trouble connecting right now. Please try again later.');
        }
      } finally {
        setIsTyping(false);
        setIsBusy(false);
        setTimeout(() => {
          if (inputRef.value) inputRef.value.focus();
        }, 50);
      }
    };
    const handleFormSubmit = e => {
      e.preventDefault();
      handleSend(inputText.value);
    };
    const handleKeyDown = e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend(inputText.value);
      }
    };
    const handleInput = e => {
      setInputText(e.target.value);
      if (inputRef.value) {
        inputRef.value.style.height = 'auto';
        inputRef.value.style.height = inputRef.value.scrollHeight + 'px';
      }
    };
    const handleNewChat = () => {
      const newId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'sess-' + Math.random().toString(36).substring(2, 15);
      setSessionId(newId);
      localStorage.setItem(STORAGE_KEYS.sessionId, newId);
      setConversationId(null);
      localStorage.removeItem(STORAGE_KEYS.conversationId);
      const initialMsgs = [{
        role: 'bot',
        text: WELCOME_MESSAGE
      }];
      setMessages(initialMsgs);
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(initialMsgs));
      setChatState({});
      localStorage.removeItem(STORAGE_KEYS.state);
      setSuggestions(DEFAULT_SUGGESTIONS);
      setInputText('');
      setIsOpen(true);
    };
    onDependencies(() => {
      const handleGlobalKeyDown = e => {
        if (e.key === 'Escape' && isOpen.value) {
          setIsOpen(false);
        }
      };
      document.addEventListener('keydown', handleGlobalKeyDown);
      return () => document.removeEventListener('keydown', handleGlobalKeyDown);
    }, () => [isOpen.value]);
    return () => {
      return <>
      {/* Interactive WhatsApp Floating Button */}
      <a href="https://wa.me/919990243143?text=Hii%2C%20I%20would%20like%20to%20invest." target="_blank" rel="noopener noreferrer" id="whatsappLauncher" class={`whatsapp-launcher ${isOpen.value ? 'is-open' : ''}`} aria-label="Chat with us on WhatsApp">
        <span class="whatsapp-pulse-ring" aria-hidden="true" />
        <FontAwesomeIcon icon={faWhatsapp} class="whatsapp-icon" />
        <span class="whatsapp-online-dot" aria-hidden="true" />
        <span class="whatsapp-tooltip" role="tooltip">
          <span class="whatsapp-tooltip-dot" aria-hidden="true" />
          Chat on WhatsApp
        </span>
      </a>

      <button id="widgetLauncher" class={`widget-launcher ${isOpen.value ? 'is-open' : ''} ${isInverted.value ? 'inverted' : ''}`} type="button" aria-controls="chatWidget" aria-expanded={isOpen.value} aria-label="Open Riddhi Chat" onClick={() => setIsOpen(true)}>
        <FontAwesomeIcon icon={faCommentDots} class="chat-launcher-icon" />
      </button>

      <section id="chatWidget" class={`chat-widget ${isOpen.value ? 'is-open' : ''}`} aria-hidden={!isOpen.value}>
        <header class="chat-widget-header">
          <div class="widget-brand">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="Knaps bot icon" class="widget-brand-icon" />
            <div>
              <p class="widget-brand-kicker">Knaps</p>
              <h2>Assistant</h2>
            </div>
          </div>

          <div class="widget-header-actions">
            <div class="status-pill">
              <span class={`status-dot ${healthOk.value ? 'ok' : 'error'}`}></span>
              <span id="healthText">{healthStatus.value}</span>
            </div>
            <button id="newChatButton" class="icon-button" type="button" aria-label="Start new chat" onClick={handleNewChat}>↺</button>
            <button id="closeWidgetButton" class="icon-button" type="button" aria-label="Close chat" onClick={() => setIsOpen(false)}>✕</button>
          </div>
        </header>

        {/* <div className="widget-intro">
          <p>Ask about SIP, funds, tax, NAV, risk, KYC, and recommendations.</p>
         </div> */}

        <div id="suggestionBar" class="suggestion-bar" aria-label="Quick prompts">
          {suggestions.value.map((s, idx) => <button key={idx} type="button" class="suggestion-chip" onClick={() => handleSend(s)} disabled={isBusy.value}>
              {s}
            </button>)}
        </div>

        <div id="chatHistory" class="chat-history" aria-live="polite" ref={historyRef}>
          {messages.value.map((msg, idx) => {
              const isLastMessage = idx === messages.value.length - 1 && !isTyping.value;
              return <div key={idx} class={`message-row ${msg.role}`} ref={isLastMessage ? lastMessageRef : null}>
                <div class={`message ${msg.role}`}>
                  {msg.role === 'bot' && <div class="message-meta">
                      <span class="message-avatar">R</span>
                      <span>Riddhi</span>
                    </div>}
                  <div>{msg.text}</div>
                  {msg.quickReplies && msg.quickReplies.length > 0 && <div class="quick-replies-container">
                      {msg.quickReplies.map((qr, qrIdx) => <button key={qrIdx} type="button" class="quick-reply-btn" onClick={() => handleSend(qr)} disabled={isBusy.value}>
                          {qr}
                        </button>)}
                    </div>}
                </div>
              </div>;
            })}
          {isTyping.value && <div class="message-row bot" ref={lastMessageRef}>
                <div class="message bot">
                  <div class="message-meta">
                    <span class="message-avatar">R</span>
                    <span>Riddhi</span>
                  </div>
                  <div class="typing-dots">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              </div>}
        </div>

        <form id="composer" class="composer" onSubmit={handleFormSubmit}>
          <label class="sr-only" for="messageInput">Type your message</label>
          <textarea id="messageInput" ref={inputRef} rows="1" maxLength="1000" placeholder="Type your question..." value={inputText.value} onInput={handleInput} onKeydown={handleKeyDown} disabled={isBusy.value}></textarea>
          <button id="sendButton" type="submit" disabled={!inputText.value.trim() || isBusy.value}>Send</button>
        </form>
      </section>
    </>;
    };
  }
});
export default ChatbotWidget;
</script>
