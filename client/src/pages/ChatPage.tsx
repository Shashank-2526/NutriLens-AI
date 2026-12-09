import {
  Camera,
  ImagePlus,
  Mic,
  MicOff,
  Pill,
  Send,
  Sprout,
  Stethoscope,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useWorkspace } from '../context/WorkspaceContext'
import {
  analyzeImageWithVoiceAgent,
  askVoiceNutritionAgent,
  sanitizePlainText,
  speakInLanguage,
  type ClinicalGuidance,
  type VoiceLang,
} from '../services/voiceAgentService'
import { cn } from '../utils/cn'

interface AssistantMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  imagePreview?: string
  latencyMs?: number
  language?: VoiceLang
  model?: string
  clinicalGuidance?: ClinicalGuidance
}

const PROMPT_CHIPS = [
  '2 idlis and 1 bowl sambar',
  'Vitamin D is 22 ng/mL — what doctor & supplement?',
  'Low haemoglobin / fatigue — what should I do?',
  'Why did Honey Nut Granola receive 49/100?',
  'Compare these two breakfast cereals.',
  'Acidity & bloating after dinner — advice?',
]

interface BrowserSpeechRecognition {
  lang: string
  interimResults: boolean
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

function CleanMessageContent({ content }: { content: string }) {
  const cleaned = sanitizePlainText(content)
  const sections = cleaned
    .replace(
      /\s*(Possible Specialist:|Suggested Steps:|Food Pairing:|Note:|Disclaimer:)/gi,
      '\n$1',
    )
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  return (
    <div className="space-y-1.5">
      {sections.map((line, idx) => {
        const labelMatch = line.match(
          /^(Possible Specialist|Suggested Steps|Food Pairing|Note|Disclaimer):\s*(.+)$/i,
        )
        if (labelMatch) {
          return (
            <p key={idx}>
              <span className="font-semibold text-green-deep">{labelMatch[1]}:</span>{' '}
              <span>{labelMatch[2]}</span>
            </p>
          )
        }
        return <p key={idx}>{line}</p>
      })}
    </div>
  )
}

export function ChatPage() {
  const [searchParams] = useSearchParams()
  const { profile, labReports, settings, updateSettings } = useWorkspace()
  const firstName = profile.fullName.split(' ')[0] || 'Ananya'

  const [language, setLanguage] = useState<VoiceLang>(settings.voiceLanguage)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [listening, setListening] = useState(false)
  const [liveCamOpen, setLiveCamOpen] = useState(false)
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'nutri-welcome',
      role: 'assistant',
      content: `Hi ${firstName}! I’m Nutri powered by Ollama & NutriVoice. Ask me by voice, text, or live camera photo—and I’ll reply and speak in English, हिंदी, or ಕನ್ನಡ.`,
    },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [allowExternalProcessing, setAllowExternalProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const handledQueryRef = useRef<string | null>(null)

  const labSummary = useMemo(() => {
    const r = labReports[0]
    if (!r) return undefined
    return r.markers
      .map((m) => `${m.name}: ${m.value} ${m.unit} (${m.status})`)
      .join('; ')
  }, [labReports])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function speakReply(text: string, lang: VoiceLang) {
    speakInLanguage(text, lang)
  }

  async function handleImageUpload(file?: File) {
    if (!file || sending) return
    const reader = new FileReader()
    reader.onload = async () => {
      const base64 = String(reader.result || '')
      setMessages((prev) => [
        ...prev,
        {
          id: `user-img-${Date.now()}`,
          role: 'user',
          content: 'Analyze this food / label / lab report image',
          imagePreview: base64,
        },
      ])
      setSending(true)
      const res = await analyzeImageWithVoiceAgent(
        base64,
        'Identify the food, nutrition label, or lab report in this image and give a quick, simple summary.',
        language,
      )
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-img-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          latencyMs: res.latencyMs,
          language: res.language,
          model: res.model,
          clinicalGuidance: res.clinicalGuidance,
        },
      ])
      setSending(false)
      if (settings.voiceAutoSpeak) speakReply(res.reply, res.language)
    }
    reader.readAsDataURL(file)
  }

  async function toggleLiveCam() {
    if (liveCamOpen) {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      setLiveCamOpen(false)
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      setLiveCamOpen(true)
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream
      }, 50)
    } catch {
      fileInputRef.current?.click()
    }
  }

  async function snapAndAnalyze() {
    const video = videoRef.current
    if (!video || sending) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const base64 = canvas.toDataURL('image/jpeg', 0.85)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setLiveCamOpen(false)

    setMessages((prev) => [
      ...prev,
      {
        id: `user-cam-${Date.now()}`,
        role: 'user',
        content: 'Live camera capture',
        imagePreview: base64,
      },
    ])
    setSending(true)
    const res = await analyzeImageWithVoiceAgent(
      base64,
      'Analyze this live camera photo of food, a nutrition label, or a lab report.',
      language,
    )
    setMessages((prev) => [
      ...prev,
      {
        id: `ai-cam-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        latencyMs: res.latencyMs,
        language: res.language,
        model: res.model,
        clinicalGuidance: res.clinicalGuidance,
      },
    ])
    setSending(false)
    if (settings.voiceAutoSpeak) speakReply(res.reply, res.language)
  }

  async function submitPrompt(rawText: string, viaVoice = false) {
    const trimmed = rawText.trim()
    if (!trimmed || sending) return

    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setSending(true)

    const res = await askVoiceNutritionAgent(trimmed, language, labSummary)
    const assistantMsg: AssistantMessage = {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content: res.reply,
      latencyMs: res.latencyMs,
      language: res.language,
      model: res.model,
      clinicalGuidance: res.clinicalGuidance,
    }
    setMessages((prev) => [...prev, assistantMsg])
    setSending(false)

    if ((viaVoice || settings.voiceAutoSpeak) && settings.voiceAutoSpeak) {
      speakReply(res.reply, res.language)
    }
  }

  // Handle ?q=... deep links (e.g. from NutriScan "Ask Nutri" button)
  useEffect(() => {
    const q = searchParams.get('q')
    if (q && handledQueryRef.current !== q) {
      handledQueryRef.current = q
      void submitPrompt(q)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  function toggleMic() {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition
    }
    const SpeechRecognition =
      win.SpeechRecognition || win.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          role: 'assistant',
          content:
            'Voice microphone input requires Chrome or Edge Web Speech API. You can still type below for an instant response!',
        },
      ])
      return
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop()
      setListening(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.lang =
      language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN'
    recognition.interimResults = false
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? ''
      setListening(false)
      if (transcript.trim()) {
        void submitPrompt(transcript, true)

    try {
      const response = await sendChatMessage(
        trimmed,
        sessionId,
        allowExternalProcessing,
      )
      setSessionId(response.sessionId)
      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        sources: response.sources,
        createdAt: new Date().toISOString(),
main
      }
    }
    recognition.onerror = () => setListening(false)
    recognition.onend = () => setListening(false)

    recognitionRef.current = recognition
    setListening(true)
    recognition.start()
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    void submitPrompt(input, false)
  }

  return (
    <div className="space-y-5 pb-6">
      <section className="animate-rise">
        <p className="eyebrow-label">
          <span className="h-1.5 w-1.5 rounded-full bg-green" />
          AI NUTRITION ASSISTANT
        </p>
        <h1 className="font-serif-display mt-1.5 text-[clamp(30px,3vw,42px)] leading-tight tracking-[-0.025em] text-heading">
          Ask Nutri
        </h1>
        <p className="mt-1 text-sm text-muted">
          A friendly place to ask by voice or text—quick, verified nutrition answers in English, Hindi, or Kannada.
        </p>
      </section>

      <div className="animate-rise stagger-1 panel flex h-[68vh] min-h-[480px] flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-bg text-sage-ink">
              <Sprout className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Nutri</p>
              <p className="flex items-center gap-1.5 text-[11px] text-muted">
                <span className="animate-blink inline-block h-1.5 w-1.5 rounded-full bg-green" />
                <span>NutriVoice assistant · instant response</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                updateSettings({ voiceAutoSpeak: !settings.voiceAutoSpeak })
              }
              title={
                settings.voiceAutoSpeak
                  ? 'Auto-speak replies ON'
                  : 'Auto-speak replies OFF'
              }
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors',
                settings.voiceAutoSpeak
                  ? 'border-sage-bg bg-sage-bg text-sage-ink'
                  : 'border-line bg-subtle text-muted',
              )}
            >
              {settings.voiceAutoSpeak ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {settings.voiceAutoSpeak ? 'Voice On' : 'Muted'}
              </span>
            </button>

            <select
              aria-label="Voice assistant language"
              value={language}
              onChange={(e) => {
                const next = e.target.value as VoiceLang
                setLanguage(next)
                updateSettings({ voiceLanguage: next })
              }}
              className="h-8 rounded-lg border border-line bg-subtle px-2.5 text-xs font-medium text-ink outline-none"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
            </select>
          </div>
        </div>

        {/* Live Camera Feed (Gemini Live Style) */}
        {liveCamOpen ? (
          <div className="relative border-b border-line bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="h-56 w-full object-cover"
            />
            <div className="flex items-center justify-center gap-3 bg-black/75 py-2.5">
              <button
                type="button"
                onClick={() => void snapAndAnalyze()}
                className="btn-primary-forest rounded-full px-5 text-xs"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Capture &amp; Analyze</span>
              </button>
              <button
                type="button"
                onClick={() => void toggleLiveCam()}
                className="rounded-full bg-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/30"
              >
                Close Camera
              </button>
            </div>
          </div>
        ) : null}

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'animate-rise-fast flex',
                msg.role === 'user' ? 'justify-end' : 'justify-start',
              )}
            >
              <div
                className={cn(
                  'max-w-[82%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed',
                  msg.role === 'user'
                    ? 'bg-green text-white'
                    : 'border border-line bg-subtle/80 text-ink',
                )}
              >
                {msg.imagePreview ? (
                  <img
                    src={msg.imagePreview}
                    alt="Uploaded food or lab report"
                    className="mb-2 max-h-48 w-full rounded-xl object-cover"
                  />
                ) : null}
                <CleanMessageContent content={msg.content} />
                {msg.clinicalGuidance ? (
                  <div className="mt-3 space-y-2 rounded-xl border border-line bg-surface p-3 text-xs text-ink">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-green-deep">
                        <Stethoscope className="h-3.5 w-3.5 text-green" />
                        Consult: {msg.clinicalGuidance.doctorType}
                      </span>
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                          msg.clinicalGuidance.urgency === 'Prompt'
                            ? 'bg-clay-bg text-clay-ink'
                            : 'bg-sage-bg text-sage-ink',
                        )}
                      >
                        {msg.clinicalGuidance.urgency}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="inline-flex items-center gap-1.5 font-semibold text-ink">
                        <Pill className="h-3.5 w-3.5 text-sand-ink" />
                        <span>Supplement / Medication Options:</span>
                      </p>
                      <ul className="space-y-0.5 pl-5 text-muted">
                        {msg.clinicalGuidance.supplementOptions.map((opt) => (
                          <li key={opt} className="list-disc">
                            {opt}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p className="text-[11px] text-sage-ink">
                      <strong>Food pairing:</strong> {msg.clinicalGuidance.dietaryAction}
                    </p>
                    <p className="border-t border-line pt-1.5 text-[10.5px] text-muted">
                      {msg.clinicalGuidance.disclaimer}
                    </p>
                  </div>
                ) : null}
                {msg.role === 'assistant' ? (
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-muted">
                    <button
                      type="button"
                      onClick={() =>
                        speakReply(msg.content, msg.language ?? language)
                      }
                      className="inline-flex items-center gap-1 font-medium text-sage-ink hover:underline"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Listen</span>
                    </button>
                    {typeof msg.latencyMs === 'number' ? (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Zap className="h-3 w-3 text-green" />
                        {msg.latencyMs} ms
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Prompt Chips */}
        <div className="flex gap-2 overflow-x-auto border-t border-line/60 px-5 py-2.5">
          {PROMPT_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => void submitPrompt(chip)}
              className="shrink-0 rounded-lg border border-line bg-subtle/70 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-green/40 hover:bg-sage-bg/50"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input + Mic + Send */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-line bg-surface px-5 py-3.5"
        >
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleImageUpload(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => void toggleLiveCam()}
              title="Live Camera Analysis (Gemini Live Style)"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-line bg-subtle px-3 text-xs font-semibold text-ink transition-colors hover:bg-sage-bg/60 hover:text-sage-ink"
            >
              <Camera className="h-4 w-4" />
              <span className="hidden sm:inline">Live Cam</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload Food / Lab Image"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-subtle text-ink transition-colors hover:bg-sage-bg/60 hover:text-sage-ink"
            >
              <ImagePlus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
              className={cn(
                'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-all',
                listening
                  ? 'border-clay-ink bg-clay-bg text-clay-ink'
                  : 'border-line bg-subtle text-ink hover:bg-sage-bg/60 hover:text-sage-ink',
              )}
            >
              {listening ? (
                <>
                  <MicOff className="h-4 w-4" />
                  <span className="flex h-3.5 items-end gap-0.5">
                    <span className="voice-bar h-3 w-0.5 rounded-full bg-clay-ink" />
                    <span
                      className="voice-bar h-3 w-0.5 rounded-full bg-clay-ink"
                      style={{ animationDelay: '0.15s' }}
                    />
                    <span
                      className="voice-bar h-3 w-0.5 rounded-full bg-clay-ink"
                      style={{ animationDelay: '0.3s' }}
                    />
                  </span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  <span className="hidden sm:inline">Speak</span>
                </>
              )}
            </button>

          <label className="mb-3 flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
            <input
              type="checkbox"
              checked={allowExternalProcessing}
              onChange={(event) =>
                setAllowExternalProcessing(event.target.checked)
              }
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-brand-green focus:ring-sky-accent"
            />
            <span>
              Allow external AI processing. If enabled and configured, your
              message, recent chat history, dietary preferences, allergies, and
              goals will be sent to the provider (OpenAI by default). The
              provider&apos;s privacy and retention terms apply. Leave
              unchecked for local reference-based replies.
            </span>
          </label>

          <form onSubmit={handleSubmit} className="flex gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about food, labels, or speak your meal..."
              className="h-10 flex-1 rounded-lg border border-line bg-subtle/60 px-3.5 text-sm text-ink outline-none focus:border-green"
            />

            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="btn-primary-forest h-10 w-10 shrink-0 px-0 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-[11px] text-muted">
            Instant nutrition guidance powered by NutriVoice. Chat history stays on this device.
          </p>
        </form>
      </div>
    </div>
  )
}
