import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Mic, MicOff, Send, Volume2 } from 'lucide-react';
import api from '../services/api';

const SUGGESTED = [
  'I ate two idlis and one bowl of sambar for breakfast.',
  'How many calories and protein have I logged today?',
  'Explain what HbA1c means and foods that support glycemic balance.',
];

export default function ChatPage() {
  const [language, setLanguage] = useState('en');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [listening, setListening] = useState(false);
  const [sending, setSending] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    api.get('/conversations').then((r) => setConversations(r.data.conversations || []));
  }, []);

  const loadConversation = async (id) => {
    const { data } = await api.get(`/conversations/${id}`);
    setConversationId(id);
    setMessages(data.conversation?.messages || []);
  };

  const sendMessage = async (text, mode = 'text') => {
    if (!text.trim()) return;
    setSending(true);
    const userMsg = { role: 'user', content: text, language };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    try {
      const { data } = await api.post('/agent/chat', {
        conversationId: conversationId || undefined,
        message: text,
        language,
        inputMode: mode,
      });
      setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          language: data.language,
          citations: data.citations,
          toolCalls: data.toolCalls,
          pendingConfirmation: data.pendingConfirmation,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: err.response?.data?.error || 'Could not reach AI agent.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  const toggleMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Web Speech API is not supported in this browser. You can type your message or use Chrome/Edge.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-US';
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setListening(false);
      sendMessage(transcript, 'voice');
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-US';
      window.speechSynthesis.speak(utter);
    }
  };

  const confirmAction = async (pending) => {
    await api.post('/agent/confirm-action', pending);
    setMessages((prev) => [...prev, { role: 'assistant', content: 'Confirmed and saved to your food log!' }]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-8rem)]">
      <div className="card p-4 hidden lg:flex flex-col">
        <button
          onClick={() => {
            setConversationId(null);
            setMessages([]);
          }}
          className="btn-primary w-full mb-4 text-sm"
        >
          + New Chat
        </button>
        <p className="text-xs font-semibold text-stone-400 uppercase mb-2">History</p>
        <div className="space-y-1.5 overflow-y-auto flex-1">
          {conversations.map((c) => (
            <button
              key={c._id}
              onClick={() => loadConversation(c._id)}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm truncate ${
                conversationId === c._id ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60' : 'hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </div>

      <div className="card lg:col-span-3 flex flex-col p-4 md:p-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200 dark:border-stone-800">
          <div>
            <h2 className="font-bold text-lg">NutriVoice Multilingual Dietitian</h2>
            <p className="text-xs text-stone-500">RAG + Backend Tool Calling • English, Hindi, Kannada</p>
          </div>
          <select className="input-field w-auto text-sm" value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="kn">ಕನ್ನಡ (Kannada)</option>
          </select>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {!messages.length && (
            <div className="text-center py-10 space-y-4">
              <p className="text-stone-500 text-sm">Tap the microphone or pick a nutrition prompt to begin:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED.map((q) => (
                  <button key={q} onClick={() => sendMessage(q)} className="btn-secondary text-xs">
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100'
                }`}
              >
                <p>{m.content}</p>
                {m.role === 'assistant' && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button onClick={() => speakText(m.content)} className="text-xs inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                      <Volume2 className="w-3.5 h-3.5" /> Listen
                    </button>
                    {m.pendingConfirmation && (
                      <button
                        onClick={() => confirmAction(m.pendingConfirmation)}
                        className="text-xs inline-flex items-center gap-1 bg-emerald-600 text-white px-2.5 py-1 rounded-lg"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Confirm & Save Log
                      </button>
                    )}
                  </div>
                )}
                {m.citations?.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-stone-200 dark:border-stone-700 text-xs text-stone-500">
                    Sources: {m.citations.map((c) => c.source).join(', ')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={toggleMic}
            className={`p-3.5 rounded-full text-white transition-colors ${
              listening ? 'bg-red-500 animate-pulse' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
            title="Voice input"
          >
            {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </motion.button>
          <input
            className="input-field flex-1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage(input)}
            placeholder="Ask about meals, lab values, or speak in EN / HI / KN..."
          />
          <button onClick={() => sendMessage(input)} disabled={sending} className="btn-primary p-3">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
