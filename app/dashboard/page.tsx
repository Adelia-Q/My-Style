'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface User { id: number; name: string; email: string }

// ── Icons ────────────────────────────────────────────────────────

type IconName = 'home' | 'grid' | 'upload' | 'heart' | 'user' | 'camera' |
                'sparkle' | 'clock' | 'star' | 'arrow-right' | 'log-out' | 'layers'

function Icon({ name, size = 18, color = 'currentColor' }: { name: IconName; size?: number; color?: string }) {
  const d: Record<IconName, React.ReactNode> = {
    home:        <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    grid:        <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
    upload:      <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></>,
    heart:       <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
    user:        <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    camera:      <><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></>,
    sparkle:     <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6L12 2z"/>,
    clock:       <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
    star:        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
    'arrow-right': <><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></>,
    'log-out':   <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    layers:      <><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d[name]}
    </svg>
  )
}

// ── Striped placeholder ──────────────────────────────────────────

function Striped({ angle = 135, height = 150 }: { angle?: number; height?: number }) {
  return (
    <div aria-hidden="true" style={{
      width: '100%', height,
      background: `repeating-linear-gradient(${angle}deg, #F0ECE5 0px, #F0ECE5 5px, #E8E3DB 5px, #E8E3DB 10px)`,
    }} />
  )
}

// ── Data ────────────────────────────────────────────────────────────

const STATS = [
  { value: '24', label: 'Вещей в гардеробе', delta: '+2 за неделю' },
  { value: '8',  label: 'Образов ИИ',         delta: '+3 новых'     },
  { value: '12', label: 'В избранном',         delta: null           },
  { value: '3',  label: 'Загрузок сегодня',    delta: null           },
] as const

const OUTFITS = [
  { name: 'Минимал офис',   items: 'Белая рубашка · Чёрные брюки · Лоферы',      tags: ['офис', 'минимал'],    angle: 108 },
  { name: 'Уикенд эдит',    items: 'Серый трикотаж · Бежевый тренч · Кеды',       tags: ['кэжуал', 'чистый'],   angle: 132 },
  { name: 'Вечерний образ', items: 'Шёлковая блуза · Широкие брюки · Каблуки',    tags: ['вечер', 'элегантно'], angle: 155 },
]

const ACTIONS = [
  { icon: 'camera'  as IconName, label: 'Добавить вещь',  sub: 'Загрузить фото',  href: '/upload'    },
  { icon: 'sparkle' as IconName, label: 'Создать образ',   sub: 'Подбор ИИ',       href: '/outfits'   },
  { icon: 'grid'    as IconName, label: 'Мой гардероб',    sub: '24 вещи',         href: '/wardrobe'  },
  { icon: 'heart'   as IconName, label: 'Избранное',       sub: '12 сохранено',    href: '/favorites' },
]

const ACTIVITY = [
  { icon: 'upload'  as IconName, text: 'Загружена вещь',        sub: 'Белая льняная рубашка',  time: '2 ч назад'   },
  { icon: 'sparkle' as IconName, text: 'ИИ создал образ',        sub: 'Минимал офис',            time: '5 ч назад'   },
  { icon: 'heart'   as IconName, text: 'Добавлено в избранное',  sub: 'Уикенд эдит',             time: 'вчера'       },
  { icon: 'upload'  as IconName, text: 'Загружена вещь',         sub: 'Бежевый тренч',           time: 'вчера'       },
  { icon: 'sparkle' as IconName, text: 'ИИ создал образ',        sub: 'Вечерний образ',          time: '3 дня назад' },
]

const SUGGESTIONS = [
  {
    title: 'Попробуй капсульный гардероб',
    desc:  'У тебя 8 нейтральных базовых вещей — идеальная основа для капсулы. ИИ готов собрать её за тебя.',
    tag: 'Стиль',
    dark: true,
  },
  {
    title: 'Добавь акцентный цвет',
    desc:  'Твой гардероб преимущественно нейтральный. Один яркий акцент освежит любой образ.',
    tag: 'Совет',
    dark: false,
  },
]

const OVERVIEW = [
  { label: 'Основной цвет',        value: 'Нейтральный'      },
  { label: 'Любимая категория',     value: 'Верхняя одежда'   },
  { label: 'Стиль',                 value: 'Минималистичный'  },
  { label: 'Частота обновлений',    value: 'Раз в неделю'     },
]

// ── Helpers ─────────────────────────────────────────────────────────

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Доброе утро'
  if (h < 18) return 'Добрый день'
  return 'Добрый вечер'
}

function getDate() {
  return new Date().toLocaleDateString('ru-RU', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

function initials(name: string) {
  return name.split(' ').map(w => w[0] ?? '').join('').slice(0, 2).toUpperCase()
}

// ── Nav items ────────────────────────────────────────────────────────

const NAV = [
  { icon: 'home'    as IconName, label: 'Главная',   href: '/dashboard' },
  { icon: 'grid'    as IconName, label: 'Гардероб',  href: '/wardrobe'  },
  { icon: 'layers'  as IconName, label: 'Образы',    href: '/outfits'   },
  { icon: 'upload'  as IconName, label: 'Загрузить', href: '/upload'    },
  { icon: 'heart'   as IconName, label: 'Избранное', href: '/favorites' },
]

const BNAV = [
  { icon: 'home'   as IconName, label: 'Главная',   href: '/dashboard' },
  { icon: 'grid'   as IconName, label: 'Гардероб',  href: '/wardrobe'  },
  { icon: 'upload' as IconName, label: 'Загрузить', href: '/upload'    },
  { icon: 'heart'  as IconName, label: 'Избранное', href: '/favorites' },
  { icon: 'user'   as IconName, label: 'Профиль',   href: '/profile'   },
]

// ── Page ─────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser]       = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data?.user) { router.replace('/auth'); return }
        setUser(data.user)
      })
      .finally(() => setLoading(false))
  }, [router])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg)' }}>
      <span style={{ fontSize: 13, color: 'var(--gray-3)', letterSpacing: '0.08em' }}>Загрузка...</span>
    </div>
  )

  const ini      = initials(user?.name ?? '?')
  const firstName = user?.name?.split(' ')[0] ?? ''

  return (
    <div className="app-shell">

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside className="sidebar">
        <a href="/" className="sidebar-logo">MY STYLE</a>

        <nav className="sidebar-nav" aria-label="Навигация">
          {NAV.map(({ icon, label, href }) => (
            <a
              key={href}
              href={href}
              className={`nav-item${href === '/dashboard' ? ' active' : ''}`}
            >
              <Icon name={icon} size={16} />
              {label}
            </a>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button onClick={logout} className="nav-item" style={{ width: '100%' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'var(--beige)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontFamily: 'var(--font-display)',
              color: 'var(--fg)', flexShrink: 0,
            }}>
              {ini}
            </div>
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <div style={{ fontSize: 13, color: 'var(--fg)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: 11, color: 'var(--gray-4)', marginTop: 1 }}>Выйти</div>
            </div>
            <Icon name="log-out" size={13} color="var(--gray-3)" />
          </button>
        </div>
      </aside>

      {/* ── Main ────────────────────────────────────────────────── */}
      <main className="main-content page-in" style={{ padding: '48px' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40 }}>
            <div>
              <p style={{ fontSize: 11, color: 'var(--gray-4)', letterSpacing: '0.08em', marginBottom: 8, textTransform: 'capitalize' }}>
                {getDate()}
              </p>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 44, fontWeight: 300, lineHeight: 1.1 }}>
                {getGreeting()},<br /><em>{firstName}.</em>
              </h1>
            </div>
            <div style={{
              width: 48, height: 48, borderRadius: '50%',
              background: 'var(--beige)', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, fontFamily: 'var(--font-display)', color: 'var(--fg)',
            }}>
              {ini}
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 48 }}>
            {STATS.map(s => (
              <div key={s.label} style={{
                padding: '20px 24px',
                background: 'var(--surface)',
                border: '1px solid var(--gray-2)',
                borderRadius: 4,
              }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 34, fontWeight: 300, lineHeight: 1 }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 11, color: 'var(--gray-4)', marginTop: 5 }}>{s.label}</div>
                {s.delta && (
                  <div style={{ fontSize: 10, color: 'var(--gray-3)', marginTop: 6, letterSpacing: '0.04em' }}>
                    {s.delta}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Outfits */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400 }}>Образы на сегодня</h2>
            <a href="/outfits" style={{ fontSize: 12, color: 'var(--gray-4)', textDecoration: 'none' }}>Все →</a>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 48 }}>
            {OUTFITS.map((o, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--gray-2)',
                  borderRadius: 4,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'box-shadow 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.07)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = '')}
              >
                <Striped angle={o.angle} height={150} />
                <div style={{ padding: '12px 14px' }}>
                  <div style={{ fontWeight: 500, fontSize: 13.5, marginBottom: 3 }}>{o.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-4)', marginBottom: 10 }}>{o.items}</div>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {o.tags.map(t => (
                      <span key={t} style={{
                        fontSize: 10,
                        padding: '2px 7px',
                        border: '1px solid var(--gray-2)',
                        borderRadius: 2,
                        color: 'var(--gray-4)',
                      }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Two-column: quick actions + activity */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 48 }}>

            {/* Quick actions */}
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, marginBottom: 14 }}>
                Быстрые действия
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {ACTIONS.map(a => (
                  <a
                    key={a.label}
                    href={a.href}
                    style={{
                      padding: 16,
                      background: 'var(--surface)',
                      border: '1px solid var(--gray-2)',
                      borderRadius: 4,
                      display: 'flex',
                      gap: 12,
                      alignItems: 'center',
                      textDecoration: 'none',
                      color: 'inherit',
                      transition: 'border-color 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--fg)')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--gray-2)')}
                  >
                    <div style={{
                      width: 36, height: 36,
                      background: 'var(--gray-1)',
                      borderRadius: 2,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <Icon name={a.icon} size={16} color="var(--gray-4)" />
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{a.label}</div>
                      <div style={{ fontSize: 11, color: 'var(--gray-4)', marginTop: 1 }}>{a.sub}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Recent activity */}
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, marginBottom: 14 }}>
                Активность
              </h2>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--gray-2)', borderRadius: 4 }}>
                {ACTIVITY.map((a, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px 16px',
                      borderBottom: i < ACTIVITY.length - 1 ? '1px solid var(--gray-1)' : 'none',
                    }}
                  >
                    <div style={{
                      width: 30, height: 30,
                      background: 'var(--gray-1)',
                      borderRadius: 2,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <Icon name={a.icon} size={13} color="var(--gray-4)" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5 }}>{a.text}</div>
                      <div style={{ fontSize: 11, color: 'var(--gray-4)', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {a.sub}
                      </div>
                    </div>
                    <span style={{ fontSize: 10, color: 'var(--gray-3)', whiteSpace: 'nowrap', flexShrink: 0 }}>
                      {a.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Suggestions */}
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, marginBottom: 14 }}>
            Советы стилиста
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 48 }}>
            {SUGGESTIONS.map((s, i) => (
              <div
                key={i}
                style={{
                  padding: 28,
                  background: s.dark ? 'var(--fg)' : 'var(--surface)',
                  border: '1px solid var(--gray-2)',
                  borderRadius: 4,
                }}
              >
                <span style={{
                  fontSize: 10,
                  padding: '2px 8px',
                  border: `1px solid ${s.dark ? 'rgba(255,255,255,0.18)' : 'var(--gray-2)'}`,
                  borderRadius: 2,
                  color: s.dark ? 'rgba(250,249,247,0.55)' : 'var(--gray-4)',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                }}>
                  {s.tag}
                </span>
                <p style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 18, fontWeight: 300,
                  marginTop: 14, marginBottom: 8,
                  lineHeight: 1.35,
                  color: s.dark ? 'var(--bg)' : 'var(--fg)',
                }}>
                  {s.title}
                </p>
                <p style={{ fontSize: 13, lineHeight: 1.65, color: s.dark ? 'rgba(250,249,247,0.55)' : 'var(--gray-4)' }}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Overview */}
          <div style={{
            padding: '28px 36px',
            background: 'var(--gray-1)',
            border: '1px solid var(--gray-2)',
            borderRadius: 4,
          }}>
            <p style={{ fontSize: 11, letterSpacing: '0.15em', color: 'var(--gray-4)', textTransform: 'uppercase', marginBottom: 20 }}>
              Обзор · Твой стиль
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
              {OVERVIEW.map(item => (
                <div key={item.label}>
                  <div style={{ fontSize: 10, letterSpacing: '0.12em', color: 'var(--gray-4)', textTransform: 'uppercase', marginBottom: 6 }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: 14 }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>

      {/* ── Bottom nav (mobile) ──────────────────────────────────── */}
      <nav className="bottom-nav" aria-label="Мобильная навигация">
        {BNAV.map(({ icon, label, href }) => (
          <a
            key={href}
            href={href}
            className={`bnav-btn${href === '/dashboard' ? ' active' : ''}`}
          >
            <Icon name={icon} size={20} />
            {label}
          </a>
        ))}
      </nav>

    </div>
  )
}
