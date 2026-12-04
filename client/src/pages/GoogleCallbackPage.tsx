import { Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import type { AuthUser } from '../types/api'

export function GoogleCallbackPage() {
  const { completeOAuthLogin } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const rawHash = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash
    const params = new URLSearchParams(rawHash)
    const token = params.get('token')
    const userRaw = params.get('user')
    const redirect = params.get('redirect') || '/dashboard'

    if (!token || !userRaw) {
      setError('Invalid Google OAuth response. Redirecting to login...')
      const timer = setTimeout(() => navigate('/login', { replace: true }), 1500)
      return () => clearTimeout(timer)
    }

    try {
      const user = JSON.parse(userRaw) as AuthUser
      if (!user.id || !user.email) {
        throw new Error('Malformed user payload')
      }
      completeOAuthLogin(user, token)
      navigate(redirect.startsWith('/') ? redirect : '/dashboard', {
        replace: true,
      })
    } catch {
      setError('Could not complete Google Sign-In. Redirecting to login...')
      const timer = setTimeout(() => navigate('/login', { replace: true }), 1500)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [completeOAuthLogin, navigate])

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f6fcfa] text-[#0f2942] dark:bg-[#071422] dark:text-slate-100">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <p className="text-sm font-medium">
          {error ?? 'Completing Google Sign-In...'}
        </p>
      </div>
    </div>
  )
}
