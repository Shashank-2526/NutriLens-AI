import {
  Camera,
  ImagePlus,
  MessageCircleQuestion,
  Mic,
  MicOff,
  Send,
  Sprout,
  Stethoscope,
  Volume2,
  X,
} from 'lucide-react'
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { useWorkspace } from '../../context/WorkspaceContext'
import {
  analyzeImageWithVoiceAgent,
  askVoiceNutritionAgent,
  speakInLanguage,
  type ClinicalGuidance,
  type VoiceLang,
} from '../../services/voiceAgentService'
import { cn } from '../../utils/cn'

interface HelpMsg {
  id: string
  role: 'user' | 'assistant'
  content: string
  imagePreview?: string
  clinicalGuidance?: ClinicalGuidance
}

function getContextPrompts(pathname: string): string[] {
  if (pathname.startsWith('/reports')) {
    return [
      'Vitamin D is 22 ng/mL — what doctor & supplement?',
      'Explain my Wellness Blood Panel simply',
    ]
  }
  if (pathname.startsWith('/nutriscan') || pathname.startsWith('/scan')) {
    return [
      'Why did Honey Nut Granola receive 49/100?',
      'Which Indian oats or snacks score best?',
    ]
  }
  if (pathname.startsWith('/planner')) {
    return [
      'Suggest a balanced Indian dinner under 500 kcal',
      '2 idlis and 1 bowl sambar',
    ]
  }
  return [
    '2 idlis and 1 bowl sambar',
    'Low haemoglobin / fatigue — what should I do?',
  ]
}

export function HelpChatbotFab() {
  const { pathname } = useLocation()
  const { labReports, settings, updateSettings } = useWorkspace()
  const [open, setOpen] = useState(false)
  const [language, setLanguage] = useState<VoiceLang>(settings.voiceLanguage)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [listening, setListening] = useState(false)
  const [liveCamOpen, setLiveCamOpen] = useState(false)
  const [messages, setMessages] = useState<HelpMsg[]>([
    {
      id: 'help-init',
      role: 'assistant',
      content:
        'Hi! I’m Nutri Help. Ask any question, upload/snap a food or lab photo (Gemini Live style), or speak in English, हिंदी, or ಕನ್ನಡ.',
    },
  ])

  const fileRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const contextPrompts = useMemo(() => getContextPrompts(pathname), [pathname])
  const labSummary = useMemo(() => {
    const r = labReports[0]
    if (!r) return undefined
    return r.markers
      .map((m) => `${m.name}: ${m.value} ${m.unit} (${m.status})`)
      .join('; ')
  }, [labReports])

  async function sendText(raw: string) {
    const text = raw.trim()
    if (!text || sending) return
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', content: text },
    ])
    setInput('')
    setSending(true)

    const res = await askVoiceNutritionAgent(text, language, labSummary)
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        clinicalGuidance: res.clinicalGuidance,
      },
    ])
    setSending(false)
    if (settings.voiceAutoSpeak) {
      speakInLanguage(res.reply, res.language)
    }
  }

  async function handleImageFile(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = async () => {
      const base64 = String(reader.result || '')
      setMessages((prev) => [
        ...prev,
        {
          id: `u-img-${Date.now()}`,
          role: 'user',
          content: 'Analyze this image',
          imagePreview: base64,
        },
      ])
      setSending(true)
      const res = await analyzeImageWithVoiceAgent(
        base64,
        'Identify the food, nutrition label, or lab report in this image and explain simply.',
        language,
      )
      setMessages((prev) => [
        ...prev,
        {
          id: `a-img-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          clinicalGuidance: res.clinicalGuidance,
        },
      ])
      setSending(false)
      if (settings.voiceAutoSpeak) {
        speakInLanguage(res.reply, res.language)
      }
    }
    reader.readAsDataURL(file)
  }

  async function toggleLiveCamera() {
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
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      }, 50)
    } catch {
      fileRef.current?.click()
    }
  }

  async function captureLiveFrame() {
    const video = videoRef.current
    if (!video) return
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
        id: `u-cam-${Date.now()}`,
        role: 'user',
        content: 'Live camera capture',
        imagePreview: base64,
      },
    ])
    setSending(true)
    const res = await analyzeImageWithVoiceAgent(
      base64,
      'Analyze this live camera capture of my food, nutrition label, or lab report.',
      language,
    )
    setMessages((prev) => [
      ...prev,
      {
        id: `a-cam-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        clinicalGuidance: res.clinicalGuidance,
      },
    ])
    setSending(false)
    if (settings.voiceAutoSpeak) {
      speakInLanguage(res.reply, res.language)
    }
  }

  function toggleVoiceMic() {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string
        interimResults: boolean
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
        onerror: (() => void) | null
        onend: (() => void) | null
        start: () => void
      }
      webkitSpeechRecognition?: new () => {
        lang: string
        interimResults: boolean
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
        onerror: (() => void) | null
        onend: (() => void) | null
        start: () => void
      }
    }
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition
    if (!SR) return
    const rec = new SR()
    rec.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN'
    rec.interimResults = false
    rec.onresult = (e) => {
      const t = e.results[0]?.[0]?.transcript ?? ''
      setListening(false)
      if (t.trim()) void sendText(t)
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    setListening(true)
    rec.start()
  }

  return (
    <div className="fixed right-5 bottom-5 z-40">
      {open ? (
        <div className="animate-rise-fast panel mb-3 flex h-[480px] w-[360px] max-w-[92vw] flex-col overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-line bg-hero-green px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sprout className="h-4 w-4 text-[#9fd0ad]" />
              <div>
                <p className="text-xs font-semibold">Nutri Help &amp; Live Vision</p>
                <p className="text-[10px] text-white/75">
                  Ollama · EN / हिंदी / ಕನ್ನಡ
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Help chatbot language"
                value={language}
                onChange={(e) => {
                  const next = e.target.value as VoiceLang
                  setLanguage(next)
                  updateSettings({ voiceLanguage: next })
                }}
                className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 text-[11px] text-white outline-none"
              >
                <option value="en" className="text-ink">EN</option>
                <option value="hi" className="text-ink">हिंदी</option>
                <option value="kn" className="text-ink">ಕನ್ನಡ</option>
              </select>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close help chatbot"
                className="rounded p-1 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Live Camera Preview */}
          {liveCamOpen ? (
            <div className="relative bg-black">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="h-40 w-full object-cover"
              />
              <div className="flex justify-center gap-2 bg-black/70 py-2">
                <button
                  type="button"
                  onClick={() => void captureLiveFrame()}
                  className="rounded-full bg-green px-3.5 py-1 text-xs font-semibold text-white"
                >
                  Snap &amp; Analyze
                </button>
                <button
                  type="button"
                  onClick={() => void toggleLiveCamera()}
                  className="rounded-full bg-white/20 px-3 py-1 text-xs text-white"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : null}

          {/* Messages */}
          <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  'flex flex-col',
                  m.role === 'user' ? 'items-end' : 'items-start',
                )}
              >
                <div
                  className={cn(
                    'max-w-[88%] rounded-xl px-3 py-2 leading-relaxed',
                    m.role === 'user'
                      ? 'bg-green text-white'
                      : 'border border-line bg-subtle text-ink',
                  )}
                >
                  {m.imagePreview ? (
                    <img
                      src={m.imagePreview}
                      alt="Uploaded food or report"
                      className="mb-1.5 h-24 w-full rounded-lg object-cover"
                    />
                  ) : null}
                  <p>{m.content}</p>
                  {m.clinicalGuidance ? (
                    <div className="mt-2 rounded-lg border border-line bg-surface p-2 text-[11px]">
                      <p className="inline-flex items-center gap-1 font-semibold text-green-deep">
                        <Stethoscope className="h-3 w-3" />
                        {m.clinicalGuidance.doctorType}
                      </p>
                      <p className="mt-0.5 text-muted">
                        {m.clinicalGuidance.supplementOptions[0]}
                      </p>
                    </div>
                  ) : null}
                  {m.role === 'assistant' ? (
                    <button
                      type="button"
                      onClick={() => speakInLanguage(m.content, language)}
                      className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-sage-ink hover:underline"
                    >
                      <Volume2 className="h-3 w-3" />
                      Speak
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
            {sending ? (
              <p className="text-[11px] text-muted">Nutri is analyzing...</p>
            ) : null}
          </div>

          {/* Context Quick Prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-line/60 px-3 py-2">
            {contextPrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => void sendText(p)}
                className="shrink-0 rounded-md border border-line bg-subtle px-2 py-1 text-[10.5px] font-medium text-ink hover:bg-sage-bg/50"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input + Camera + Image + Mic */}
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault()
              void sendText(input)
            }}
            className="flex items-center gap-1.5 border-t border-line bg-surface px-3 py-2.5"
          >
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleImageFile(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => void toggleLiveCamera()}
              title="Live Camera Analysis"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-subtle text-ink hover:bg-sage-bg/50"
            >
              <Camera className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              title="Upload Food / Lab Image"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-subtle text-ink hover:bg-sage-bg/50"
            >
              <ImagePlus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={toggleVoiceMic}
              title="Speak in EN / HI / KN"
              className={cn(
                'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                listening
                  ? 'border-clay-ink bg-clay-bg text-clay-ink'
                  : 'border-line bg-subtle text-ink hover:bg-sage-bg/50',
              )}
            >
              {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="h-8 flex-1 rounded-lg border border-line bg-subtle/60 px-2.5 text-xs text-ink outline-none focus:border-green"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send help question"
              className="btn-primary-forest min-h-8 h-8 w-8 shrink-0 px-0 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="btn-primary-forest ml-auto rounded-full px-4 py-2.5 shadow-lg"
      >
        <MessageCircleQuestion className="h-4.5 w-4.5" />
        <span>{open ? 'Hide Help' : 'Ask Nutri'}</span>
      </button>
    </div>
  )
}
