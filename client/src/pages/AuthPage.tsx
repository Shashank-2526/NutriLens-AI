import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  Loader2,
  Lock,
  Mail,
  Moon,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sprout,
  Sun,
  User,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import berryOatsImg from '../assets/berry-oats.jpg'
import harvestBowlImg from '../assets/harvest-bowl.jpg'
import { BrandLogo } from '../components/ui/BrandLogo'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { cn } from '../utils/cn'

interface LocationState {
  from?: { pathname?: string }
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  )
}

export function AuthPage() {
  const { login, register } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()

  const mode: 'login' | 'register' =
    location.pathname === '/register' ? 'register' : 'login'
  const redirectTo =
    (location.state as LocationState | null)?.from?.pathname || '/dashboard'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const oauthError = params.get('oauth_error')
    if (oauthError) setError(oauthError)
  }, [location.search])

  function switchMode(next: 'login' | 'register') {
    if (next === mode) return
    setError(null)
    navigate(next === 'register' ? '/register' : '/login', {
      replace: true,
      state: location.state,
    })
  }

  async function handleDemoLogin() {
    setError(null)
    setIsSubmitting(true)
    try {
      await login({ email: 'demo@nutrilens.ai', password: 'Password123' })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to start demo session.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const cleanEmail = email.trim()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (mode === 'login') {
      if (!password) {
        setError('Please enter your password.')
        return
      }
      setIsSubmitting(true)
      try {
        await login({ email: cleanEmail, password })
        navigate(redirectTo, { replace: true })
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to sign in. Please check your credentials.',
        )
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsSubmitting(true)
    try {
      await register({ name: name.trim(), email: cleanEmail, password })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create your account. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleGoogleAuth() {
    const baseUrl =
      import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
    window.location.href = `${baseUrl}/auth/google`
  }

  return (
    <div className="min-h-screen bg-bg text-ink">
      {/* Top Bar */}
      <header className="mx-auto flex max-w-[1220px] items-center justify-between px-6 py-4">
        <BrandLogo className="h-14 w-auto object-contain" />

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted hover:bg-subtle hover:text-ink"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </header>

      <main className="mx-auto grid max-w-[1220px] items-center gap-8 px-6 pt-2 pb-12 lg:grid-cols-12">
        {/* Left Editorial Showcase */}
        <section className="animate-rise relative overflow-hidden rounded-[20px] bg-hero-green p-8 text-white shadow-lg lg:col-span-7 lg:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-white/90 uppercase">
            <Sprout className="h-3 w-3 text-[#9fd0ad]" />
            PERSONALIZED NUTRITION INTELLIGENCE
          </span>

          <h1 className="font-serif-display mt-5 text-[clamp(34px,3.6vw,50px)] leading-[1.07] tracking-[-0.03em] text-white">
            Understand your food.
            <br />
            Own your health.
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80">
            Scan packaged food labels, review laboratory markers with specialist guidance, track micronutrients, and talk to NutriVoice in English, Hindi, or Kannada.
          </p>

          <div className="mt-6 flex flex-wrap gap-2.5">
            {[
              { icon: ScanLine, label: 'NutriScan AI' },
              { icon: HeartPulse, label: 'Lab & Doctor Insights' },
              { icon: Sparkles, label: 'NutriVoice Assistant' },
            ].map((pill) => {
              const Icon = pill.icon
              return (
                <span
                  key={pill.label}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-xs"
                >
                  <Icon className="h-3.5 w-3.5 text-[#9fd0ad]" />
                  {pill.label}
                </span>
              )
            })}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="group relative h-44 overflow-hidden rounded-2xl border border-white/15">
              <img
                src={harvestBowlImg}
                alt="Harvest Bowl with roasted sweet potato and chickpeas"
                className="card-img-zoom h-full w-full object-cover"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#182d21]/85 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                • 420 kcal · 18g protein
              </span>
            </div>
            <div className="group relative h-44 overflow-hidden rounded-2xl border border-white/15">
              <img
                src={berryOatsImg}
                alt="Berry & Seed Overnight Oats"
                className="card-img-zoom h-full w-full object-cover"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#182d21]/85 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase">
                • High Fibre · Low GI
              </span>
            </div>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="animate-rise stagger-1 panel p-7 sm:p-8 lg:col-span-5">
          <div className="flex rounded-xl border border-line bg-subtle p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={cn(
                'flex-1 rounded-lg py-2 text-xs font-semibold transition-all',
                mode === 'login'
                  ? 'bg-surface text-ink shadow-2xs'
                  : 'text-muted hover:text-ink',
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={cn(
                'flex-1 rounded-lg py-2 text-xs font-semibold transition-all',
                mode === 'register'
                  ? 'bg-surface text-ink shadow-2xs'
                  : 'text-muted hover:text-ink',
              )}
            >
              Create Account
            </button>
          </div>

          <div className="mt-5">
            <h2 className="font-serif-display text-3xl text-heading">
              {mode === 'login' ? 'Welcome back' : 'Start your wellness space'}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {mode === 'login'
                ? 'Sign in to access your nutrition dashboard, scans, and lab insights.'
                : 'Create a personal workspace for meal analysis and lab tracking.'}
            </p>
          </div>

          {error ? (
            <div className="animate-rise-fast mt-4 flex items-start gap-2 rounded-xl border border-clay-ink/25 bg-danger-bg px-3.5 py-2.5 text-xs text-danger-ink">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === 'register' ? (
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Full name
                </label>
                <div className="relative">
                  <User className="absolute top-3 left-3 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="h-10 w-full rounded-lg border border-line bg-subtle/60 pr-3 pl-9 text-sm text-ink outline-none focus:border-green"
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute top-3 left-3 h-4 w-4 text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="demo@nutrilens.ai"
                  className="h-10 w-full rounded-lg border border-line bg-subtle/60 pr-3 pl-9 text-sm text-ink outline-none focus:border-green"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute top-3 left-3 h-4 w-4 text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 w-full rounded-lg border border-line bg-subtle/60 pr-10 pl-9 text-sm text-ink outline-none focus:border-green"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-2.5 right-2.5 rounded p-0.5 text-muted hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {mode === 'register' ? (
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="absolute top-3 left-3 h-4 w-4 text-muted" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-lg border border-line bg-subtle/60 pr-3 pl-9 text-sm text-ink outline-none focus:border-green"
                  />
                </div>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary-forest w-full"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-4 flex items-center gap-3 text-[11px] text-muted">
            <span className="h-px flex-1 bg-line" />
            <span>OR</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => void handleDemoLogin()}
              disabled={isSubmitting}
              className="btn-secondary-cream w-full justify-center border-sage-bg bg-sage-bg/50 font-semibold text-sage-ink hover:bg-sage-bg"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Continue with Demo Workspace (Ananya)</span>
            </button>

            <button
              type="button"
              onClick={handleGoogleAuth}
              className="btn-secondary-cream w-full justify-center"
            >
              <GoogleGlyph />
              <span>Continue with Google</span>
            </button>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-green" />
            <span>Demo credentials: demo@nutrilens.ai / Password123</span>
          </p>
        </section>
      </main>
    </div>
  )
}
