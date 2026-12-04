import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, Send, Sparkles, Volume2, VolumeX, Waves } from 'lucide-react';
import api from './services/api';

const LANGUAGES = [
  { code: 'kn', label: 'ಕನ್ನಡ', sub: 'Kannada (kn-IN-SapnaNeural)', speechCode: 'kn-IN' },
  { code: 'hi', label: 'हिंदी', sub: 'Hindi (hi-IN-SwaraNeural)', speechCode: 'hi-IN' },
  { code: 'en', label: 'English', sub: 'English (en-IN-NeerjaNeural)', speechCode: 'en-US' },
];

const QUICK_PROMPTS = {
  hi: [
    'मैंने दो इडली और एक कटोरी सांभर खाया',
    '100 ग्राम पनीर में कितना प्रोटीन होता है?',
    'एक कटोरी दाल और दो रोटी की कैलोरी बताओ',
  ],
  kn: [
    'ನಾನು ಎರಡು ಇಡ್ಲಿ ಮತ್ತು ಒಂದು ಬೌಲ್ ಸಾಂಬಾರ್ ತಿಂದೆ',
    'ರಾಗಿ ಮುದ್ದೆಯಲ್ಲಿ ಎಷ್ಟು ಕ್ಯಾಲೋರಿ ಇದೆ?',
    'ಒಂದು ಬೌಲ್ ಮೊಸರು ಮತ್ತು ಬಾಳೆಹಣ್ಣಿನ ಪೋಷಕಾಂಶ ತಿಳಿಸಿ',
  ],
  en: [
    'I ate two idlis and one bowl of sambar',
    'How much protein is in 100g paneer and 2 rotis?',
    'Calories in 1 bowl poha and 10 almonds',
  ],
};

export default function App() {
  const [language, setLanguage] = useState('kn');
  const [agentState, setAgentState] = useState('idle'); // idle | listening | thinking | speaking
  const [micMode, setMicMode] = useState('webspeech'); // webspeech | whisper
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [inputText, setInputText] = useState('');
  const [health, setHealth] = useState(null);
  const [history, setHistory] = useState([]);
  const [latestReply, setLatestReply] = useState('');
  const [latestUserText, setLatestUserText] = useState('');
  const [nutritionCards, setNutritionCards] = useState([]);
  const [totals, setTotals] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioPlayerRef = useRef(null);

  useEffect(() => {
    api
      .get('/health')
      .then((r) => setHealth(r.data))
      .catch(() => setHealth(null));
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      window.speechSynthesis?.cancel();
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (agentState === 'speaking') {
      setAgentState('idle');
    }
  };

  const speakResponse = async (text, langCode) => {
    if (voiceMuted || !text) {
      setAgentState('idle');
      return;
    }

    stopSpeaking();

    try {
      const response = await api.post(
        '/voice/speak',
        { text, language: langCode },
        { responseType: 'blob' }
      );
      const url = URL.createObjectURL(response.data);
      const audio = new Audio(url);
      audioPlayerRef.current = audio;
      audio.onplay = () => setAgentState('speaking');
      audio.onended = () => {
        URL.revokeObjectURL(url);
        audioPlayerRef.current = null;
        setAgentState('idle');
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        audioPlayerRef.current = null;
        setAgentState('idle');
      };
      setAgentState('speaking');
      await audio.play();
      return;
    } catch {
      // Fallback to browser Web Speech synthesis
    }

    if (!('speechSynthesis' in window)) {
      setAgentState('idle');
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const targetLang = LANGUAGES.find((l) => l.code === langCode)?.speechCode || 'hi-IN';
    utter.lang = targetLang;
    utter.rate = 0.98;
    utter.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langCode));
    if (matchedVoice) {
      utter.voice = matchedVoice;
    }

    utter.onstart = () => setAgentState('speaking');
    utter.onend = () => setAgentState('idle');
    utter.onerror = () => setAgentState('idle');

    setAgentState('speaking');
    window.speechSynthesis.speak(utter);
  };

  const askAgent = async (text) => {
    const clean = text.trim();
    if (!clean) return;
    setErrorMsg('');
    setLatestUserText(clean);
    setAgentState('thinking');

    try {
      const { data } = await api.post('/agent/chat', {
        message: clean,
        language,
        history: history.slice(-6),
      });

      setLatestReply(data.reply);
      setNutritionCards(data.nutritionCards || []);
      setTotals(data.totals || null);
      setHistory((prev) => [
        ...prev.slice(-8),
        { role: 'user', content: clean },
        { role: 'assistant', content: data.reply },
      ]);

      speakResponse(data.reply, data.language || language);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Could not connect to NutriVoice backend.');
      setAgentState('idle');
    }
  };

  const startWebSpeech = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicMode('whisper');
      startWhisperRecording();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = LANGUAGES.find((l) => l.code === language)?.speechCode || 'hi-IN';
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalTranscript = '';
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscript += t;
        else interim += t;
      }
      setLatestUserText(finalTranscript || interim);
    };

    recognition.onend = () => {
      if (finalTranscript.trim()) {
        askAgent(finalTranscript.trim());
      } else {
        setAgentState('idle');
      }
    };

    recognition.onerror = (e) => {
      if (e.error === 'not-allowed') {
        setErrorMsg('Microphone permission denied. Please allow mic access.');
      }
      setAgentState('idle');
    };

    recognitionRef.current = recognition;
    setAgentState('listening');
    recognition.start();
  };

  const startWhisperRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const formData = new FormData();
        formData.append('audio', blob, 'voice.webm');
        formData.append('language', language);
        setAgentState('thinking');
        try {
          const { data } = await api.post('/voice/transcribe', formData);
          if (data.text) {
            await askAgent(data.text);
          } else {
            setAgentState('idle');
          }
        } catch (err) {
          setErrorMsg(err.response?.data?.error || 'Whisper transcription failed.');
          setAgentState('idle');
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setAgentState('listening');
    } catch {
      setErrorMsg('Could not access microphone.');
      setAgentState('idle');
    }
  };

  const handleOrbClick = () => {
    setErrorMsg('');
    if (agentState === 'speaking') {
      stopSpeaking();
      return;
    }
    if (agentState === 'listening') {
      if (micMode === 'webspeech' && recognitionRef.current) {
        recognitionRef.current.stop();
      } else if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      return;
    }
    if (agentState === 'thinking') return;

    if (micMode === 'whisper') startWhisperRecording();
    else startWebSpeech();
  };

  return (
    <div className="min-h-screen bg-stone-950 text-white flex flex-col justify-between relative overflow-hidden">
      {/* Ambient Siri / Gemini Live Aurora Backdrop */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[420px] rounded-full bg-emerald-500/15 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 w-[480px] h-[320px] rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      {/* Top Bar */}
      <header className="relative z-10 max-w-5xl w-full mx-auto px-5 py-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-400 via-teal-400 to-cyan-400 flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <Sparkles className="w-4 h-4 text-stone-950" />
          </div>
          <div>
            <h1 className="font-semibold text-base tracking-tight">NutriVoice Live</h1>
            <p className="text-[11px] text-stone-400">
              {health?.llmModel ? `${health.llmProvider} • ${health.llmModel}` : 'Connecting to AI...'}
            </p>
          </div>
        </div>

        {/* Hindi / Kannada / English Selector */}
        <div className="flex items-center gap-1.5 bg-white/5 border border-white/10 p-1 rounded-full backdrop-blur-md">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              onClick={() => setLanguage(l.code)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                language === l.code
                  ? 'bg-emerald-500 text-stone-950 shadow-md shadow-emerald-500/30'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMicMode((m) => (m === 'webspeech' ? 'whisper' : 'webspeech'))}
            className="px-3 py-1.5 rounded-full text-xs bg-white/5 border border-white/10 text-stone-300 hover:bg-white/10 inline-flex items-center gap-1.5"
            title="Switch speech recognition engine"
          >
            <Waves className="w-3.5 h-3.5 text-emerald-400" />
            {micMode === 'webspeech' ? 'Live Mic' : 'Whisper Mic'}
          </button>
          <button
            onClick={() => {
              if (!voiceMuted) stopSpeaking();
              setVoiceMuted((m) => !m);
            }}
            className="p-2 rounded-full bg-white/5 border border-white/10 text-stone-300 hover:bg-white/10"
            title={voiceMuted ? 'Unmute voice' : 'Mute voice'}
          >
            {voiceMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>
        </div>
      </header>

      {/* Center Gemini Live / Siri Orb & Captions */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-4 max-w-3xl w-full mx-auto text-center">
        {/* Interactive Orb */}
        <div className="relative flex items-center justify-center my-6">
          {/* Outer Pulse Rings */}
          <motion.div
            animate={
              agentState === 'listening'
                ? { scale: [1, 1.45, 1], opacity: [0.5, 0.1, 0.5] }
                : agentState === 'speaking'
                ? { scale: [1, 1.3, 1], opacity: [0.45, 0.15, 0.45] }
                : { scale: [1, 1.12, 1], opacity: [0.25, 0.1, 0.25] }
            }
            transition={{ repeat: Infinity, duration: agentState === 'listening' ? 1.4 : 2.6, ease: 'easeInOut' }}
            className="absolute w-56 h-56 rounded-full bg-gradient-to-r from-emerald-500/30 via-cyan-400/25 to-violet-500/30 blur-xl"
          />

          <motion.button
            onClick={handleOrbClick}
            whileTap={{ scale: 0.94 }}
            animate={
              agentState === 'thinking'
                ? { rotate: 360, scale: [1, 1.06, 1] }
                : agentState === 'listening'
                ? { scale: [1, 1.08, 1] }
                : agentState === 'speaking'
                ? { scale: [1, 1.1, 0.98, 1.08, 1] }
                : { scale: [1, 1.03, 1] }
            }
            transition={{
              repeat: Infinity,
              duration: agentState === 'thinking' ? 2.2 : agentState === 'speaking' ? 1.1 : 2.8,
              ease: 'easeInOut',
            }}
            className="relative w-40 h-40 rounded-full p-[3px] bg-gradient-to-tr from-emerald-400 via-cyan-400 to-violet-500 shadow-[0_0_60px_rgba(16,185,129,0.45)] focus:outline-none"
          >
            <div className="w-full h-full rounded-full bg-stone-950/90 backdrop-blur-xl flex flex-col items-center justify-center gap-2">
              {agentState === 'listening' ? (
                <div className="flex items-center gap-1 h-8">
                  {[0, 1, 2, 3, 4].map((bar) => (
                    <motion.span
                      key={bar}
                      animate={{ height: ['8px', '28px', '10px'] }}
                      transition={{ repeat: Infinity, duration: 0.65, delay: bar * 0.1 }}
                      className="w-1.5 rounded-full bg-emerald-400"
                    />
                  ))}
                </div>
              ) : agentState === 'speaking' ? (
                <Volume2 className="w-9 h-9 text-cyan-300 animate-pulse" />
              ) : agentState === 'thinking' ? (
                <Sparkles className="w-9 h-9 text-violet-300 animate-spin" />
              ) : (
                <Mic className="w-9 h-9 text-emerald-400" />
              )}
              <span className="text-[11px] uppercase tracking-widest text-stone-300 font-medium">
                {agentState === 'listening'
                  ? 'Listening'
                  : agentState === 'thinking'
                  ? 'Thinking'
                  : agentState === 'speaking'
                  ? 'Tap to Stop'
                  : 'Tap to Speak'}
              </span>
            </div>
          </motion.button>
        </div>

        {/* Live Transcript & AI Response */}
        <div className="w-full space-y-4 mt-2">
          {latestUserText && (
            <p className="text-sm text-stone-400 italic">&ldquo;{latestUserText}&rdquo;</p>
          )}

          <AnimatePresence mode="wait">
            {latestReply && (
              <motion.div
                key={latestReply}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-2 max-w-2xl mx-auto"
              >
                <p className="text-lg md:text-xl font-medium leading-relaxed text-stone-100">
                  {latestReply}
                </p>
                <button
                  type="button"
                  onClick={() => speakResponse(latestReply, language)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Play Voice ({LANGUAGES.find((l) => l.code === language)?.label})
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

          {/* Verified Nutrition Breakdown Cards */}
          {nutritionCards.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid sm:grid-cols-2 gap-3 pt-3 text-left"
            >
              {nutritionCards.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md"
                >
                  <div className="flex justify-between items-start gap-2">
                    <p className="font-semibold text-sm text-emerald-300">
                      {item.quantity}x {item.name}
                    </p>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                      {item.nutrition.calories} kcal
                    </span>
                  </div>
                  <p className="text-xs text-stone-300 mt-2">
                    Protein: <b>{item.nutrition.proteinG}g</b> • Carbs: <b>{item.nutrition.carbsG}g</b> • Fat:{' '}
                    <b>{item.nutrition.fatG}g</b> • Fiber: <b>{item.nutrition.fiberG}g</b>
                  </p>
                  <p className="text-[10px] text-stone-500 mt-1.5">
                    {item.weightG}g • {item.source}
                  </p>
                </div>
              ))}
              {totals && nutritionCards.length > 1 && (
                <div className="sm:col-span-2 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap justify-between items-center text-xs">
                  <span className="font-semibold text-emerald-300">Verified Meal Total</span>
                  <span>
                    <b>{totals.calories} kcal</b> • P {totals.proteinG}g • C {totals.carbsG}g • F {totals.fatG}g • Fiber {totals.fiberG}g
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </main>

      {/* Bottom Quick Prompts + Text Input */}
      <footer className="relative z-10 max-w-3xl w-full mx-auto px-5 pb-6 space-y-3">
        <div className="flex flex-wrap justify-center gap-2">
          {(QUICK_PROMPTS[language] || QUICK_PROMPTS.hi).map((q) => (
            <button
              key={q}
              onClick={() => askAgent(q)}
              className="px-3 py-1.5 rounded-full text-xs bg-white/5 hover:bg-white/10 border border-white/10 text-stone-300 transition-colors"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askAgent(inputText);
            setInputText('');
          }}
          className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full p-1.5 backdrop-blur-xl"
        >
          <input
            className="flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder-stone-400 focus:outline-none"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'हिंदी, ಕನ್ನಡ या English में पूछें...'
                : language === 'kn'
                ? 'ಕನ್ನಡ, हिंदी ಅಥವಾ English ನಲ್ಲಿ ಕೇಳಿ...'
                : 'Ask about any food in Hindi, Kannada, or English...'
            }
          />
          <button
            type="button"
            onClick={handleOrbClick}
            className={`p-2.5 rounded-full transition-colors ${
              agentState === 'listening' ? 'bg-rose-500 text-white' : 'bg-white/10 text-emerald-400 hover:bg-white/20'
            }`}
          >
            {agentState === 'listening' ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            type="submit"
            disabled={!inputText.trim() || agentState === 'thinking'}
            className="p-2.5 rounded-full bg-emerald-500 text-stone-950 hover:bg-emerald-400 disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </footer>
    </div>
  );
}
