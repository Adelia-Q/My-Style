'use client'

import { useState, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  getItems, filterItems, sortItems,
  CATEGORY_LABELS, SEASON_LABELS, SORT_LABELS,
  type Category, type Season, type SortBy, type WardrobeItem,
} from '@/lib/wardrobe'
import {
  getUploadedItems, removeUploadedItem, subscribeToStore,
  type UploadedItem,
} from '@/lib/wardrobeStore'

// ── Types ────────────────────────────────────────────────────────

interface User { id: number; name: string; email: string }

// Unified display type — static items have `angle`, uploaded items have `cutoutUrl`
type DisplayItem = WardrobeItem & {
  cutoutUrl?: string
  imageUrl?:  string
  isUploaded?: boolean
}

function toDisplayItem(u: UploadedItem): DisplayItem {
  return {
    id:        u.id,
    name:      u.name,
    category:  u.category,
    color:     u.color,
    colorName: u.colorName,
    seasons:   u.seasons,
    tags:      u.tags,
    angle:     112,
    addedAt:   u.addedAt,
    cutoutUrl: u.cutoutUrl,
    imageUrl:  u.imageUrl,
    isUploaded: true,
  }
}

// ── Icons ────────────────────────────────────────────────────────

type IName = 'home' | 'grid' | 'upload' | 'heart' | 'heart-fill' | 'user' |
             'layers' | 'log-out' | 'search' | 'eye' | 'trash' | 'plus' |
             'x' | 'sliders' | 'chevron-down'

function Icon({ name, size = 18, color = 'currentColor' }: { name: IName; size?: number; color?: string }) {
  const d: Record<IName, React.ReactNode> = {
    home:          <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    grid:          <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
    upload:        <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></>,
    heart:         <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
    'heart-fill':  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="currentColor"/>,
    user:          <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    layers:        <><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></>,
    'log-out':     <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    search:        <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    eye:           <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    trash:         <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
    plus:          <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    x:             <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    sliders:       <><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></>,
    'chevron-down': <polyline points="6 9 12 15 18 9"/>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d[name]}
    </svg>
  )
}

// ── Striped placeholder ──────────────────────────────────────────

function Striped({ angle, color, height }: { angle: number; color: string; height: number }) {
  return (
    <div aria-hidden="true" style={{
      position: 'absolute', inset: 0,
      background: `repeating-linear-gradient(${angle}deg, ${color}22 0px, ${color}22 5px, ${color}12 5px, ${color}12 10px)`,
    }} />
  )
}

// ── Action button ────────────────────────────────────────────────

function ActionBtn({
  icon, onClick, active, title, danger,
}: {
  icon: IName
  onClick: (e: React.MouseEvent) => void
  active?: boolean
  title: string
  danger?: boolean
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 28, height: 28,
        borderRadius: '50%',
        border: 'none',
        background: 'rgba(250,249,247,0.92)',
        backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer',
        color: danger ? '#B94040' : active ? '#B94040' : 'var(--gray-4)',
        transition: 'color 0.12s, transform 0.12s',
        boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
      }}
      onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.1)')}
      onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
    >
      <Icon name={icon} size={13} color="inherit" />
    </button>
  )
}

// ── Item card ────────────────────────────────────────────────────

function ItemCard({
  item, isFav, onToggleFav, onDelete,
}: {
  item: DisplayItem
  isFav: boolean
  onToggleFav: () => void
  onDelete: () => void
}) {
  return (
    <div
      className="wc-card"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--gray-2)',
        borderRadius: 4,
        overflow: 'hidden',
        cursor: 'default',
      }}
    >
      {/* Image area */}
      <div style={{ position: 'relative', height: 160, background: `${item.color}18` }}>
        {item.cutoutUrl ? (
          // Real cutout image from upload
          <div
            className="checkerboard"
            style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.cutoutUrl}
              alt={item.name}
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
            />
          </div>
        ) : (
          // Striped placeholder for static items
          <>
            <Striped angle={item.angle} color={item.color} height={160} />
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                background: item.color,
                border: '2.5px solid rgba(255,255,255,0.8)',
                boxShadow: '0 2px 10px rgba(0,0,0,0.14)',
              }} />
            </div>
          </>
        )}

        {/* Favorite badge */}
        {isFav && (
          <div style={{
            position: 'absolute', top: 8, left: 8,
            color: '#B94040',
          }}>
            <Icon name="heart-fill" size={14} color="#B94040" />
          </div>
        )}

        {/* Uploaded badge */}
        {item.isUploaded && (
          <div style={{
            position: 'absolute', top: 8, left: isFav ? 28 : 8,
            background: 'rgba(250,249,247,0.9)',
            borderRadius: 2,
            padding: '1px 5px',
            fontSize: 9,
            color: 'var(--gray-4)',
            letterSpacing: '0.06em',
          }}>
            новое
          </div>
        )}

        {/* Hover actions */}
        <div
          className="wc-actions"
          style={{
            position: 'absolute', top: 8, right: 8,
            display: 'flex', gap: 4,
          }}
        >
          <ActionBtn
            icon={isFav ? 'heart-fill' : 'heart'}
            onClick={e => { e.stopPropagation(); onToggleFav() }}
            active={isFav}
            title={isFav ? 'Убрать из избранного' : 'В избранное'}
          />
          <ActionBtn
            icon="trash"
            onClick={e => { e.stopPropagation(); onDelete() }}
            title="Удалить"
            danger
          />
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '10px 12px 12px' }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 3, lineHeight: 1.3 }}>
          {item.name}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
          <span style={{ fontSize: 11, color: 'var(--gray-4)' }}>
            {CATEGORY_LABELS[item.category]}
          </span>
          <span style={{ color: 'var(--gray-2)', fontSize: 11 }}>·</span>
          <span style={{ fontSize: 11, color: 'var(--gray-4)' }}>{item.colorName}</span>
        </div>

        {/* Season badges */}
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 7 }}>
          {item.seasons.map(s => (
            <span key={s} style={{
              fontSize: 9,
              padding: '2px 6px',
              background: 'var(--gray-1)',
              borderRadius: 2,
              color: 'var(--gray-4)',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}>
              {SEASON_LABELS[s]}
            </span>
          ))}
        </div>

        {/* Tags */}
        {item.tags.length > 0 && (
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {item.tags.map(t => (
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
        )}
      </div>
    </div>
  )
}

// ── Empty state ──────────────────────────────────────────────────

function EmptyState({ hasFilters, onClear }: { hasFilters: boolean; onClear: () => void }) {
  return (
    <div style={{
      gridColumn: '1 / -1',
      padding: '80px 20px',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      textAlign: 'center',
    }}>
      <div style={{
        width: 64, height: 64, borderRadius: '50%',
        background: 'var(--gray-1)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 20,
      }}>
        <Icon name="grid" size={24} color="var(--gray-3)" />
      </div>

      <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 300, marginBottom: 8 }}>
        {hasFilters ? 'Ничего не найдено' : 'Гардероб пуст'}
      </p>
      <p style={{ fontSize: 13, color: 'var(--gray-4)', maxWidth: 300, lineHeight: 1.6, marginBottom: 24 }}>
        {hasFilters
          ? 'Попробуй изменить фильтры или поисковый запрос'
          : 'Добавь первую вещь, чтобы начать формировать свой гардероб'}
      </p>

      {hasFilters ? (
        <button
          onClick={onClear}
          style={{
            padding: '9px 20px',
            background: 'none',
            border: '1px solid var(--gray-2)',
            borderRadius: 2,
            fontSize: 13,
            fontFamily: 'var(--font-body)',
            cursor: 'pointer',
            color: 'var(--fg)',
          }}
        >
          Сбросить фильтры
        </button>
      ) : (
        <a
          href="/upload"
          style={{
            padding: '9px 20px',
            background: 'var(--fg)',
            border: 'none',
            borderRadius: 2,
            fontSize: 13,
            fontFamily: 'var(--font-body)',
            cursor: 'pointer',
            color: 'var(--bg)',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <Icon name="plus" size={13} color="var(--bg)" />
          Добавить вещь
        </a>
      )}
    </div>
  )
}

// ── Sidebar (shared pattern) ─────────────────────────────────────

const NAV = [
  { icon: 'home'   as IName, label: 'Главная',   href: '/dashboard' },
  { icon: 'grid'   as IName, label: 'Гардероб',  href: '/wardrobe'  },
  { icon: 'layers' as IName, label: 'Образы',    href: '/outfits'   },
  { icon: 'upload' as IName, label: 'Загрузить', href: '/upload'    },
  { icon: 'heart'  as IName, label: 'Избранное', href: '/favorites' },
]
const BNAV = [
  { icon: 'home'   as IName, label: 'Главная',   href: '/dashboard' },
  { icon: 'grid'   as IName, label: 'Гардероб',  href: '/wardrobe'  },
  { icon: 'upload' as IName, label: 'Загрузить', href: '/upload'    },
  { icon: 'heart'  as IName, label: 'Избранное', href: '/favorites' },
  { icon: 'user'   as IName, label: 'Профиль',   href: '/profile'   },
]

function initials(name: string) {
  return name.split(' ').map(w => w[0] ?? '').join('').slice(0, 2).toUpperCase()
}

// ── Page ─────────────────────────────────────────────────────────

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as Array<Category | 'all'>
const ALL_SEASONS: Array<Season | 'all'> = ['all', 'spring', 'summer', 'autumn', 'winter']
const ALL_SORTS = Object.keys(SORT_LABELS) as SortBy[]

export default function WardrobePage() {
  const router = useRouter()
  const [user, setUser]         = useState<User | null>(null)
  const [loading, setLoading]   = useState(true)

  // Filter state
  const [search,   setSearch]   = useState('')
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [season,   setSeason]   = useState<Season | 'all'>('all')
  const [sortBy,   setSortBy]   = useState<SortBy>('newest')

  // Local interaction state
  const [favorites, setFavorites] = useState<Set<string>>(new Set(['w01', 'w10']))
  const [deleted,   setDeleted]   = useState<Set<string>>(new Set())
  const [showFilters, setShowFilters] = useState(false)
  // Incremented whenever wardrobeStore changes so useMemo re-runs
  const [storeRev, setStoreRev] = useState(0)

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data?.user) { router.replace('/auth'); return }
        setUser(data.user)
      })
      .finally(() => setLoading(false))
  }, [router])

  // Subscribe to uploaded-items store changes
  useEffect(() => {
    return subscribeToStore(() => setStoreRev(n => n + 1))
  }, [])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }

  const allItems = useMemo<DisplayItem[]>(() => {
    const uploaded = getUploadedItems()
      .filter(i => !deleted.has(i.id))
      .map(toDisplayItem)
    const staticItems = getItems()
      .filter(i => !deleted.has(i.id))
      .map(i => ({ ...i, isUploaded: false }) as DisplayItem)
    return [...uploaded, ...staticItems]
  // storeRev triggers re-evaluation when store changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deleted, storeRev])

  const visibleItems = useMemo<DisplayItem[]>(() => {
    const filtered = filterItems(allItems as WardrobeItem[], { search, category, season })
    return sortItems(filtered, sortBy) as DisplayItem[]
  }, [allItems, search, category, season, sortBy])

  const hasFilters = search !== '' || category !== 'all' || season !== 'all'

  function clearFilters() {
    setSearch(''); setCategory('all'); setSeason('all')
  }

  function toggleFav(id: string) {
    setFavorites(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function deleteItem(id: string, isUploaded?: boolean) {
    if (isUploaded) {
      removeUploadedItem(id)   // revokes blob URLs + notifies store
    } else {
      setDeleted(prev => new Set(prev).add(id))
    }
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg)' }}>
      <span style={{ fontSize: 13, color: 'var(--gray-3)', letterSpacing: '0.08em' }}>Загрузка...</span>
    </div>
  )

  const ini = initials(user?.name ?? '?')

  return (
    <div className="app-shell">

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside className="sidebar">
        <a href="/" className="sidebar-logo">MY STYLE</a>
        <nav className="sidebar-nav" aria-label="Навигация">
          {NAV.map(({ icon, label, href }) => (
            <a key={href} href={href} className={`nav-item${href === '/wardrobe' ? ' active' : ''}`}>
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
              fontSize: 12, fontFamily: 'var(--font-display)', color: 'var(--fg)', flexShrink: 0,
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
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>

          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 38, fontWeight: 300, lineHeight: 1.1, marginBottom: 6 }}>
                Мой гардероб
              </h1>
              <p style={{ fontSize: 12, color: 'var(--gray-4)' }}>
                {allItems.length} {allItems.length === 1 ? 'вещь' : 'вещей'} в каталоге
                {visibleItems.length !== allItems.length && ` · показано ${visibleItems.length}`}
              </p>
            </div>
            <a
              href="/upload"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 7,
                padding: '10px 20px',
                background: 'var(--fg)', color: 'var(--bg)',
                border: 'none', borderRadius: 2,
                fontSize: 13, fontFamily: 'var(--font-body)',
                cursor: 'pointer', textDecoration: 'none',
              }}
            >
              <Icon name="plus" size={14} color="var(--bg)" />
              Добавить
            </a>
          </div>

          {/* Toolbar */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1 }}>
              <div style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <Icon name="search" size={14} color="var(--gray-4)" />
              </div>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Поиск вещей, тегов, цветов…"
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 34px',
                  border: '1px solid var(--gray-2)',
                  borderRadius: 2,
                  background: 'var(--surface)',
                  fontSize: 13,
                  fontFamily: 'var(--font-body)',
                  color: 'var(--fg)',
                  outline: 'none',
                  transition: 'border-color 0.15s',
                }}
                onFocus={e  => (e.target.style.borderColor = 'var(--fg)')}
                onBlur={e   => (e.target.style.borderColor = 'var(--gray-2)')}
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  style={{
                    position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-4)',
                    display: 'flex', alignItems: 'center',
                  }}
                >
                  <Icon name="x" size={13} />
                </button>
              )}
            </div>

            {/* Sort */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as SortBy)}
                style={{
                  padding: '9px 32px 9px 12px',
                  border: '1px solid var(--gray-2)',
                  borderRadius: 2,
                  background: 'var(--surface)',
                  fontSize: 12,
                  fontFamily: 'var(--font-body)',
                  color: 'var(--fg)',
                  outline: 'none',
                  cursor: 'pointer',
                  appearance: 'none',
                }}
              >
                {ALL_SORTS.map(s => (
                  <option key={s} value={s}>{SORT_LABELS[s]}</option>
                ))}
              </select>
              <div style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <Icon name="chevron-down" size={13} color="var(--gray-4)" />
              </div>
            </div>

            {/* Filters toggle */}
            <button
              onClick={() => setShowFilters(v => !v)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '9px 14px',
                border: `1px solid ${showFilters ? 'var(--fg)' : 'var(--gray-2)'}`,
                borderRadius: 2,
                background: showFilters ? 'var(--fg)' : 'var(--surface)',
                color: showFilters ? 'var(--bg)' : 'var(--gray-4)',
                fontSize: 12,
                fontFamily: 'var(--font-body)',
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'all 0.14s',
              }}
            >
              <Icon name="sliders" size={13} color="inherit" />
              Фильтры
              {hasFilters && (
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: showFilters ? 'var(--bg)' : '#B94040',
                  flexShrink: 0,
                }} />
              )}
            </button>
          </div>

          {/* Category chips */}
          <div style={{ display: 'flex', gap: 6, marginBottom: showFilters ? 10 : 24, overflowX: 'auto', paddingBottom: 2 }}>
            {ALL_CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`chip${category === cat ? ' active' : ''}`}
              >
                {CATEGORY_LABELS[cat as Category | 'all']}
              </button>
            ))}
          </div>

          {/* Season chips — shown only when filters open */}
          {showFilters && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 24, overflowX: 'auto', paddingBottom: 2 }}>
              {ALL_SEASONS.map(s => (
                <button
                  key={s}
                  onClick={() => setSeason(s)}
                  className={`chip${season === s ? ' active' : ''}`}
                >
                  {s === 'all' ? 'Все сезоны' : SEASON_LABELS[s]}
                </button>
              ))}
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    padding: '6px 12px',
                    border: '1px solid var(--gray-2)',
                    borderRadius: 20,
                    background: 'none',
                    fontSize: 12,
                    fontFamily: 'var(--font-body)',
                    color: '#B94040',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.14s',
                  }}
                >
                  <Icon name="x" size={11} color="#B94040" />
                  Сбросить
                </button>
              )}
            </div>
          )}

          {/* Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
            gap: 12,
          }}>
            {visibleItems.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                isFav={favorites.has(item.id)}
                onToggleFav={() => toggleFav(item.id)}
                onDelete={() => deleteItem(item.id, item.isUploaded)}
              />
            ))}

            {/* Empty state */}
            {visibleItems.length === 0 && (
              <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
            )}

            {/* Add new card — only when items exist */}
            {visibleItems.length > 0 && (
              <a
                href="/upload-photo"
                style={{
                  minHeight: 220,
                  border: '1px dashed var(--gray-3)',
                  borderRadius: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  cursor: 'pointer',
                  color: 'var(--gray-4)',
                  textDecoration: 'none',
                  transition: 'border-color 0.15s, color 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--fg)'; e.currentTarget.style.color = 'var(--fg)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--gray-3)'; e.currentTarget.style.color = 'var(--gray-4)' }}
              >
                <Icon name="plus" size={20} color="inherit" />
                <span style={{ fontSize: 12 }}>Добавить вещь</span>
              </a>
            )}
          </div>

        </div>
      </main>

      {/* ── Bottom nav (mobile) ──────────────────────────────────── */}
      <nav className="bottom-nav" aria-label="Мобильная навигация">
        {BNAV.map(({ icon, label, href }) => (
          <a key={href} href={href} className={`bnav-btn${href === '/wardrobe' ? ' active' : ''}`}>
            <Icon name={icon} size={20} />
            {label}
          </a>
        ))}
      </nav>

    </div>
  )
}
