import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'My Style — ИИ-стилист',
  description: 'Загрузи гардероб. ИИ изучит твой стиль и подберёт образы, которые звучат как you.',
  openGraph: {
    title: 'My Style — ИИ-стилист',
    description: 'Загрузи гардероб. ИИ изучит твой стиль и подберёт образы.',
    type: 'website',
  },
}

// ── SVG icons ────────────────────────────────────────────────────

function IconArrowRight({ size = 15, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke={color} strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}

// ── Striped placeholder ──────────────────────────────────────────

function Striped({ angle = 135, label }: { angle?: number; label?: string }) {
  return (
    <div
      aria-hidden="true"
      style={{
        width: '100%',
        height: '100%',
        background: `repeating-linear-gradient(
          ${angle}deg,
          #F0ECE5 0px, #F0ECE5 5px,
          #E8E3DB 5px, #E8E3DB 10px
        )`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {label && (
        <span style={{
          fontFamily: 'monospace',
          fontSize: 10,
          color: '#A09890',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          textAlign: 'center',
          padding: '0 8px',
          userSelect: 'none',
        }}>
          {label}
        </span>
      )}
    </div>
  )
}

// ── Button ───────────────────────────────────────────────────────

type BtnVariant = 'primary' | 'outline' | 'ghost'
type BtnSize    = 'sm' | 'md' | 'lg'

function Btn({
  children, href, variant = 'primary', size = 'md', style, disabled,
}: {
  children: React.ReactNode
  href?: string
  variant?: BtnVariant
  size?: BtnSize
  style?: React.CSSProperties
  disabled?: boolean
}) {
  const sizes: Record<BtnSize, React.CSSProperties> = {
    sm: { padding: '7px 16px',  fontSize: 12   },
    md: { padding: '11px 24px', fontSize: 13.5 },
    lg: { padding: '15px 36px', fontSize: 14.5 },
  }
  const variants: Record<BtnVariant, React.CSSProperties> = {
    primary: { background: 'var(--fg)', color: 'var(--bg)', border: '1px solid var(--fg)' },
    outline: { background: 'transparent', color: 'var(--fg)', border: '1px solid var(--gray-3)' },
    ghost:   { background: 'transparent', color: 'var(--gray-4)', border: '1px solid transparent' },
  }
  const base: React.CSSProperties = {
    ...sizes[size],
    ...variants[variant],
    borderRadius: 2,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    fontFamily: 'var(--font-body)',
    fontWeight: 400,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 7,
    textDecoration: 'none',
    transition: 'all 0.15s',
    ...style,
  }
  const cls = `ms-btn-${variant}`

  if (href) {
    return <a href={href} style={base} className={cls}>{children}</a>
  }
  return (
    <button style={base} className={cls} disabled={disabled}>
      {children}
    </button>
  )
}

// ── Data ──────────────────────────────────────────────────────────

const STEPS = [
  {
    n: '01', t: 'Загрузи',
    d: 'Сфотографируй одежду. ИИ мгновенно сегментирует и определит каждую вещь с точностью 98%.',
  },
  {
    n: '02', t: 'Анализ',
    d: 'Система создаёт твой стилевой профиль — цвета, принты, силуэты, поводы.',
  },
  {
    n: '03', t: 'Открой',
    d: 'Получай готовые образы из своего гардероба, подобранные персонально.',
  },
]

const HERO_TILES = [
  { label: 'outfit flatlay',  angle: 118 },
  { label: 'style board',     angle: 152 },
  { label: 'wardrobe item',   angle: 103 },
  { label: 'look of the day', angle: 167 },
]

const STATS = [
  ['2.4k+', 'пользователей'],
  ['98%',   'точность ИИ'],
  ['3 min', 'на настройку'],
] as const

// ── Page ──────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>

      {/* ── Navbar ─────────────────────────────────────────────── */}
      <header>
        <nav
          aria-label="Основная навигация"
          className="px-5 md:px-12"
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0,
            zIndex: 50,
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(250,249,247,0.92)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderBottom: '1px solid var(--gray-2)',
          }}
        >
          {/* Logo — ссылка на главную */}
          <a
            href="/"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 20,
              fontWeight: 500,
              letterSpacing: '0.1em',
              color: 'var(--fg)',
              textDecoration: 'none',
            }}
          >
            MY STYLE
          </a>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {/* "Войти" — скрыт на мобильных (< 768px), как !isMobile в дизайне */}
            <a
              href="/auth"
              className="hidden md:inline-flex ms-nav-ghost"
              style={{
                padding: '7px 16px',
                fontSize: 12,
                color: 'var(--gray-4)',
                fontFamily: 'var(--font-body)',
                fontWeight: 400,
                textDecoration: 'none',
                alignItems: 'center',
                transition: 'color 0.15s',
                borderRadius: 2,
              }}
            >
              Войти
            </a>
            <Btn href="/auth" size="sm">
              Начать <IconArrowRight size={13} color="var(--bg)" />
            </Btn>
          </div>
        </nav>
      </header>

      {/* ── Main content ───────────────────────────────────────── */}
      <main>

        {/* ── Hero ─────────────────────────────────────────────── */}
        <section
          aria-label="Главный экран"
          className="grid grid-cols-1 md:grid-cols-2"
          style={{ paddingTop: 64, minHeight: '100vh' }}
        >
          {/* Left — padding: mobile 60/24/40, desktop 80/64 */}
          <div className="flex flex-col justify-center pt-[60px] pb-10 px-6 md:py-20 md:px-16">

            <p style={{
              fontSize: 11,
              letterSpacing: '0.25em',
              color: 'var(--gray-4)',
              marginBottom: 24,
              textTransform: 'uppercase',
            }}>
              ИИ-стилист · 2026
            </p>

            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(58px, 5.5vw, 86px)',
              fontWeight: 300,
              lineHeight: 1.05,
              letterSpacing: '-0.01em',
              marginBottom: 28,
            }}>
              Одевайся<br />
              <em>осознанно.</em>
            </h1>

            <p style={{
              fontSize: 15,
              lineHeight: 1.75,
              color: 'var(--gray-4)',
              maxWidth: 380,
              marginBottom: 40,
            }}>
              Загрузи гардероб. ИИ изучит твой стиль и подберёт образы,
              которые звучат как <em>you</em>.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Btn href="/auth" size="lg">
                Начать бесплатно <IconArrowRight size={15} color="var(--bg)" />
              </Btn>
              <Btn href="/dashboard" size="lg" variant="outline">
                Открыть приложение
              </Btn>
            </div>

            {/* Stats */}
            <div style={{
              marginTop: 56,
              display: 'flex',
              gap: 36,
              paddingTop: 32,
              borderTop: '1px solid var(--gray-2)',
            }}>
              {STATS.map(([v, l]) => (
                <div key={l}>
                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 28,
                    fontWeight: 300,
                  }}>
                    {v}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--gray-4)', marginTop: 2 }}>
                    {l}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 2×2 grid — desktop only */}
          <div
            aria-hidden="true"
            className="hidden md:grid"
            style={{
              gridTemplateColumns: '1fr 1fr',
              gridTemplateRows: '1fr 1fr',
              gap: 2,
            }}
          >
            {HERO_TILES.map((p) => (
              <Striped key={p.label} angle={p.angle} label={p.label} />
            ))}
          </div>

          {/* Mobile: 3 stripes */}
          <div
            aria-hidden="true"
            className="grid md:hidden"
            style={{
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 2,
              height: 180,
            }}
          >
            {[118, 140, 160].map((angle, i) => (
              <Striped key={i} angle={angle} />
            ))}
          </div>
        </section>

        {/* ── How it works ─────────────────────────────────────── */}
        <section
          aria-labelledby="how-it-works-title"
          className="px-6 md:px-16 py-20 md:py-[100px]"
          style={{ borderTop: '1px solid var(--gray-2)' }}
        >
          <div style={{ maxWidth: 960, margin: '0 auto' }}>
            <p style={{
              fontSize: 11,
              letterSpacing: '0.2em',
              color: 'var(--gray-4)',
              marginBottom: 16,
              textAlign: 'center',
              textTransform: 'uppercase',
            }}>
              Как это работает
            </p>

            <h2
              id="how-it-works-title"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(36px, 4vw, 48px)',
                fontWeight: 300,
                marginBottom: 64,
                textAlign: 'center',
              }}
            >
              Три простых шага
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
              {STEPS.map((f) => (
                <div key={f.n}>
                  <div
                    aria-hidden="true"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 72,
                      fontWeight: 300,
                      color: 'var(--gray-2)',
                      lineHeight: 0.9,
                      marginBottom: 24,
                    }}
                  >
                    {f.n}
                  </div>
                  <h3 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 24,
                    fontWeight: 400,
                    marginBottom: 10,
                  }}>
                    {f.t}
                  </h3>
                  <p style={{ fontSize: 14, color: 'var(--gray-4)', lineHeight: 1.75 }}>
                    {f.d}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Dark CTA ─────────────────────────────────────────── */}
        <section
          aria-labelledby="cta-title"
          className="px-6 md:px-16 py-[72px] md:py-20 flex flex-col items-center text-center"
          style={{ background: 'var(--fg)', color: 'var(--bg)' }}
        >
          <h2
            id="cta-title"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(36px, 4vw, 52px)',
              fontWeight: 300,
              marginBottom: 32,
            }}
          >
            Готова открыть<br />
            <em>свой стиль?</em>
          </h2>

          <Btn
            href="/auth"
            size="lg"
            style={{ background: 'var(--bg)', color: 'var(--fg)', border: 'none' }}
          >
            Создать аккаунт бесплатно
            <IconArrowRight size={15} color="var(--fg)" />
          </Btn>
        </section>

      </main>
    </div>
  )
}
