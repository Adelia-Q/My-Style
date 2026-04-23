'use client'

import { useState, useEffect, useId } from 'react'
import { useRouter } from 'next/navigation'

type Mode   = 'login' | 'register'
type Errors = { name?: string; email?: string; password?: string; confirm?: string; server?: string }

// ── Striped decoration ───────────────────────────────────────────

function StripedDark() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        opacity: 0.13,
        background: `repeating-linear-gradient(
          125deg,
          rgba(240,236,229,1) 0px, rgba(240,236,229,1) 1px,
          transparent 1px, transparent 12px
        )`,
      }}
    />
  )
}

// ── Field ────────────────────────────────────────────────────────

function Field({
  label, value, onChange, type = 'text', error, placeholder, autoComplete,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  error?: string
  placeholder?: string
  autoComplete?: string
}) {
  const id = useId()
  const [focused, setFocused] = useState(false)
  const borderColor = error ? 'var(--error)' : focused ? 'var(--fg)' : 'var(--gray-2)'

  return (
    <div>
      <label
        htmlFor={id}
        style={{
          display: 'block',
          fontSize: 10,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: error ? 'var(--error)' : 'var(--gray-4)',
          marginBottom: 6,
          transition: 'color 0.15s',
        }}
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: '12px 0',
          border: 'none',
          borderBottom: `1.5px solid ${borderColor}`,
          background: 'transparent',
          fontSize: 14,
          color: 'var(--fg)',
          fontFamily: 'var(--font-body)',
          outline: 'none',
          transition: 'border-color 0.2s',
        }}
      />
      {error && (
        <p style={{ marginTop: 5, fontSize: 12, color: 'var(--error)', lineHeight: 1.4 }}>
          {error}
        </p>
      )}
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────

export default function AuthPage() {
  const router  = useRouter()
  const [mode, setMode]       = useState<Mode>('login')
  const [name, setName]       = useState('')
  const [email, setEmail]     = useState('')
  const [password, setPass]   = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors]   = useState<Errors>({})
  const [loading, setLoading] = useState(false)

  // Redirect if already authenticated
  useEffect(() => {
    fetch('/api/auth/me').then(r => { if (r.ok) router.replace('/dashboard') })
  }, [router])

  function validate(): Errors {
    const e: Errors = {}
    if (mode === 'register') {
      if (!name.trim() || name.trim().length < 2) e.name = 'Введите имя (минимум 2 символа)'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Некорректный email'
    if (password.length < 8) e.password = 'Минимум 8 символов'
    if (mode === 'register' && password !== confirm) e.confirm = 'Пароли не совпадают'
    return e
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    setErrors({})
    try {
      const url  = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const body = mode === 'login' ? { email, password } : { name, email, password }
      const res  = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) { setErrors({ server: data.error }); return }
      router.push('/dashboard')
    } catch {
      setErrors({ server: 'Ошибка сети. Попробуйте ещё раз.' })
    } finally {
      setLoading(false)
    }
  }

  function switchMode(m: Mode) {
    setMode(m)
    setErrors({})
    setName(''); setEmail(''); setPass(''); setConfirm('')
  }

  return (
    <>
      {/* Inject --error token once */}
      <style>{`:root { --error: #B94040; }`}</style>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '100vh' }}>

        {/* ── Left — dark panel ─────────────────────────────────── */}
        <div
          aria-hidden="true"
          className="hidden md:block"
          style={{ background: 'var(--fg)', position: 'relative', overflow: 'hidden' }}
        >
          <StripedDark />

          {/* Bottom content */}
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            padding: 64,
          }}>
            <a
              href="/"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 22,
                letterSpacing: '0.12em',
                color: 'var(--bg)',
                textDecoration: 'none',
                marginBottom: 20,
                display: 'block',
              }}
            >
              MY STYLE
            </a>

            <p style={{
              fontFamily: 'var(--font-display)',
              fontSize: 34,
              fontWeight: 300,
              color: 'rgba(250,249,247,0.6)',
              lineHeight: 1.35,
              maxWidth: 300,
            }}>
              Твой гардероб,<br />
              <em>умно</em><br />
              подобранный.
            </p>
          </div>
        </div>

        {/* ── Right — form ──────────────────────────────────────── */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          padding: '40px 24px',
          background: 'var(--bg)',
        }}>
          {/* Mobile logo */}
          <a
            href="/"
            className="md:hidden"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 20,
              letterSpacing: '0.1em',
              color: 'var(--fg)',
              textDecoration: 'none',
              marginBottom: 40,
            }}
          >
            MY STYLE
          </a>

          <div style={{ width: '100%', maxWidth: 380 }}>

            {/* Title */}
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 38,
              fontWeight: 300,
              lineHeight: 1.1,
              marginBottom: 6,
            }}>
              {mode === 'login' ? 'С возвращением' : 'Создать аккаунт'}
            </h1>
            <p style={{ fontSize: 13, color: 'var(--gray-4)', marginBottom: 36 }}>
              {mode === 'login' ? 'Войдите в свой аккаунт' : 'Зарегистрируйтесь бесплатно'}
            </p>

            {/* Tabs */}
            <div style={{
              display: 'flex',
              marginBottom: 36,
              borderBottom: '1px solid var(--gray-2)',
            }}>
              {(['login', 'register'] as Mode[]).map(m => (
                <button
                  key={m}
                  onClick={() => switchMode(m)}
                  style={{
                    padding: '10px 0',
                    marginRight: 28,
                    marginBottom: -1,
                    fontSize: 13,
                    background: 'none',
                    border: 'none',
                    borderBottom: mode === m ? '2px solid var(--fg)' : '2px solid transparent',
                    cursor: 'pointer',
                    color: mode === m ? 'var(--fg)' : 'var(--gray-3)',
                    fontFamily: 'var(--font-body)',
                    fontWeight: mode === m ? 400 : 300,
                    transition: 'color 0.15s, border-color 0.15s',
                  }}
                >
                  {m === 'login' ? 'Войти' : 'Зарегистрироваться'}
                </button>
              ))}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              {mode === 'register' && (
                <Field
                  label="Имя"
                  value={name}
                  onChange={setName}
                  error={errors.name}
                  placeholder="Анна"
                  autoComplete="name"
                />
              )}
              <Field
                label="Email"
                value={email}
                onChange={setEmail}
                type="email"
                error={errors.email}
                placeholder="anna@example.com"
                autoComplete="email"
              />
              <Field
                label="Пароль"
                value={password}
                onChange={setPass}
                type="password"
                error={errors.password}
                placeholder="Минимум 8 символов"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              {mode === 'register' && (
                <Field
                  label="Повторите пароль"
                  value={confirm}
                  onChange={setConfirm}
                  type="password"
                  error={errors.confirm}
                  autoComplete="new-password"
                />
              )}

              {/* Server error */}
              {errors.server && (
                <div style={{
                  padding: '12px 16px',
                  background: '#FDF0F0',
                  border: '1px solid #E8CCCC',
                  borderRadius: 4,
                  fontSize: 13,
                  color: 'var(--error)',
                  lineHeight: 1.5,
                }}>
                  {errors.server}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="ms-btn-primary"
                style={{
                  marginTop: 4,
                  width: '100%',
                  padding: '14px',
                  background: 'var(--fg)',
                  color: 'var(--bg)',
                  border: 'none',
                  borderRadius: 2,
                  fontSize: 14,
                  fontFamily: 'var(--font-body)',
                  fontWeight: 400,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  transition: 'opacity 0.15s',
                  letterSpacing: '0.02em',
                }}
              >
                {loading
                  ? '...'
                  : mode === 'login' ? 'Войти' : 'Создать аккаунт'}
              </button>
            </form>

            {/* Toggle link */}
            <p style={{ marginTop: 28, fontSize: 13, color: 'var(--gray-4)', textAlign: 'center' }}>
              {mode === 'login' ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
              <button
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--fg)',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontFamily: 'var(--font-body)',
                  textDecoration: 'underline',
                  textUnderlineOffset: 3,
                }}
              >
                {mode === 'login' ? 'Зарегистрироваться' : 'Войти'}
              </button>
            </p>

          </div>
        </div>

      </div>
    </>
  )
}
