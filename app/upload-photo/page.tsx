'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { addUploadedItem, type UploadedItem } from '@/lib/wardrobeStore'
import {
  CATEGORY_LABELS,
  type Category, type Season,
} from '@/lib/wardrobe'

// ── Types ─────────────────────────────────────────────────────────

type Stage = 'idle' | 'ready' | 'processing' | 'done' | 'added'
type FileErr = string | null

interface User { id: number; name: string; email: string }

// ── Constants ─────────────────────────────────────────────────────

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const MAX_BYTES      = 10 * 1024 * 1024

const CATEGORIES = Object.entries(CATEGORY_LABELS)
  .filter(([k]) => k !== 'all') as [Category, string][]

const TIPS = [
  'Хорошее естественное освещение',
  'Разложите или повесьте вещь',
  'Нейтральный фон предпочтителен',
  'Целый образ или одна вещь — оба варианта работают',
]

// ── Icons ─────────────────────────────────────────────────────────

type IName =
  | 'home' | 'grid' | 'upload' | 'heart' | 'user' | 'layers' | 'log-out'
  | 'image' | 'x' | 'check' | 'plus' | 'sparkle' | 'rotate-ccw' | 'trash'
  | 'scissors' | 'arrow-right' | 'chevron-down'

function Icon({
  name, size = 18, color = 'currentColor', strokeWidth = 1.5,
}: {
  name: IName; size?: number; color?: string; strokeWidth?: number
}) {
  const p: Record<IName, React.ReactNode> = {
    home:           <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    grid:           <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
    upload:         <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></>,
    heart:          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
    user:           <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    layers:         <><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></>,
    'log-out':      <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    image:          <><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></>,
    x:              <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    check:          <polyline points="20 6 9 17 4 12"/>,
    plus:           <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    sparkle:        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6L12 2z"/>,
    'rotate-ccw':   <><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.75"/></>,
    trash:          <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
    scissors:       <><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></>,
    'arrow-right':  <><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></>,
    'chevron-down': <polyline points="6 9 12 15 18 9"/>,
  }
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke={color}
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true"
    >
      {p[name]}
    </svg>
  )
}

// ── Nav config ────────────────────────────────────────────────────

const NAV = [
  { icon: 'home'   as IName, label: 'Главная',   href: '/dashboard'    },
  { icon: 'grid'   as IName, label: 'Гардероб',  href: '/wardrobe'     },
  { icon: 'layers' as IName, label: 'Образы',    href: '/outfits'      },
  { icon: 'upload' as IName, label: 'Загрузить', href: '/upload-photo' },
  { icon: 'heart'  as IName, label: 'Избранное', href: '/favorites'    },
]

const BNAV = [
  { icon: 'home'   as IName, label: 'Главная',   href: '/dashboard'    },
  { icon: 'grid'   as IName, label: 'Гардероб',  href: '/wardrobe'     },
  { icon: 'upload' as IName, label: 'Загрузить', href: '/upload-photo' },
  { icon: 'heart'  as IName, label: 'Избранное', href: '/favorites'    },
  { icon: 'user'   as IName, label: 'Профиль',   href: '/profile'      },
]

function initials(name: string) {
  return name.split(' ').map(w => w[0] ?? '').join('').slice(0, 2).toUpperCase()
}

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} КБ`
    : `${(bytes / 1024 / 1024).toFixed(1)} МБ`
}

// ── Color detection from transparent PNG ─────────────────────────

async function detectDominantColor(
  blob: Blob,
): Promise<{ hex: string; name: string }> {
  const url = URL.createObjectURL(blob)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = reject
      el.src = url
    })
    const S = 80
    const canvas = document.createElement('canvas')
    canvas.width = S; canvas.height = S
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0, S, S)
    const data = ctx.getImageData(0, 0, S, S).data
    let r = 0, g = 0, b = 0, n = 0
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 128) { r += data[i]; g += data[i + 1]; b += data[i + 2]; n++ }
    }
    if (n === 0) return { hex: '#8A8275', name: 'Нейтральный' }
    r = Math.round(r / n); g = Math.round(g / n); b = Math.round(b / n)
    const hex = `#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`
    return { hex, name: rgbToColorName(r, g, b) }
  } finally {
    URL.revokeObjectURL(url)
  }
}

function rgbToColorName(r: number, g: number, b: number): string {
  const rf = r / 255, gf = g / 255, bf = b / 255
  const max = Math.max(rf, gf, bf), min = Math.min(rf, gf, bf)
  const l = (max + min) / 2
  if (l < 0.12) return 'Чёрный'
  if (l > 0.90) return 'Белый'
  if (max - min < 0.08) {
    if (l < 0.35) return 'Тёмно-серый'
    if (l < 0.65) return 'Серый'
    return 'Светло-серый'
  }
  let h = 0
  if (max === rf)      h = (gf - bf) / (max - min)
  else if (max === gf) h = 2 + (bf - rf) / (max - min)
  else                 h = 4 + (rf - gf) / (max - min)
  h = ((h * 60) + 360) % 360
  // Muted / beige range
  if (r > 180 && g > 150 && b > 120 && max - min < 0.2) return 'Бежевый'
  if (h < 22)  return 'Красный'
  if (h < 45)  return 'Оранжевый'
  if (h < 70)  return 'Жёлтый'
  if (h < 160) return 'Зелёный'
  if (h < 220) return 'Голубой'
  if (h < 265) return 'Синий'
  if (h < 300) return 'Фиолетовый'
  if (h < 340) return 'Розовый'
  return 'Красный'
}

// ── Spinner ───────────────────────────────────────────────────────

function Spinner({
  size = 36,
  borderColor = 'var(--gray-2)',
  topColor = 'var(--fg)',
}: {
  size?: number; borderColor?: string; topColor?: string
}) {
  return (
    <div style={{
      width: size, height: size,
      border: `2px solid ${borderColor}`,
      borderTopColor: topColor,
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
      flexShrink: 0,
    }} />
  )
}

// ── DropZone ──────────────────────────────────────────────────────

function DropZone({
  stage, isDragging, previewUrl, fileName, fileSize, fileErr,
  onDragEnter, onDragLeave, onDrop, onBrowse, onRemove,
}: {
  stage:       Stage
  isDragging:  boolean
  previewUrl:  string | null
  fileName:    string
  fileSize:    number
  fileErr:     FileErr
  onDragEnter: (e: React.DragEvent) => void
  onDragLeave: (e: React.DragEvent) => void
  onDrop:      (e: React.DragEvent) => void
  onBrowse:    () => void
  onRemove:    () => void
}) {
  const hasPreview = stage === 'ready' && !!previewUrl
  const locked     = stage === 'processing'
  const showIdle   = stage === 'idle' && !isDragging && !fileErr
  const showErr    = !!fileErr && stage === 'idle'

  const border = isDragging ? 'var(--fg)'
    : fileErr               ? '#B94040'
    : hasPreview            ? '#5A9A5A'
    : 'var(--gray-3)'

  const bg = isDragging ? 'var(--gray-1)'
    : fileErr           ? '#FDF0F0'
    : hasPreview        ? '#F4FAF4'
    : 'var(--surface)'

  return (
    <div
      onDragEnter={onDragEnter}
      onDragOver={e => e.preventDefault()}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={!hasPreview && !locked && !isDragging ? onBrowse : undefined}
      style={{
        border: `2px dashed ${border}`,
        borderRadius: 8,
        minHeight: 280,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 14,
        cursor: !hasPreview && !locked && !isDragging ? 'pointer' : 'default',
        transition: 'border-color 0.2s, background 0.2s',
        background: bg,
        textAlign: 'center',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Idle prompt */}
      {showIdle && !isDragging && (
        <>
          <div style={{
            width: 52, height: 52, background: 'var(--gray-1)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="image" size={22} color="var(--gray-4)" />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 500 }}>Перетащите фото сюда</div>
            <div style={{ fontSize: 13, color: 'var(--gray-4)', marginTop: 4 }}>
              или нажмите для выбора файла
            </div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--gray-3)', letterSpacing: '0.05em' }}>
            JPG · PNG · WEBP · до 10 МБ
          </div>
          <button
            onClick={e => { e.stopPropagation(); onBrowse() }}
            style={{
              padding: '8px 20px',
              border: '1px solid var(--gray-2)', borderRadius: 2,
              background: 'var(--surface)', fontSize: 13,
              fontFamily: 'var(--font-body)', cursor: 'pointer', color: 'var(--fg)',
              marginTop: 4, transition: 'border-color 0.14s',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--fg)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--gray-2)')}
          >
            Выбрать файл
          </button>
        </>
      )}

      {/* Dragover */}
      {isDragging && (
        <>
          <div style={{
            width: 60, height: 60, background: 'rgba(17,17,16,0.07)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="upload" size={26} color="var(--fg)" />
          </div>
          <div style={{ fontSize: 16, fontWeight: 500 }}>Отпустите для загрузки</div>
        </>
      )}

      {/* File error */}
      {showErr && !isDragging && (
        <>
          <div style={{
            width: 52, height: 52, background: '#FDE8E8', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="x" size={22} color="#B94040" strokeWidth={2} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#B94040' }}>Не удалось загрузить</div>
            <div style={{ fontSize: 12, color: 'var(--gray-4)', marginTop: 4, maxWidth: 300 }}>{fileErr}</div>
          </div>
          <button
            onClick={e => { e.stopPropagation(); onBrowse() }}
            style={{
              padding: '8px 20px',
              border: '1px solid var(--gray-2)', borderRadius: 2,
              background: 'var(--surface)', fontSize: 13,
              fontFamily: 'var(--font-body)', cursor: 'pointer', color: 'var(--fg)',
            }}
          >
            Выбрать другой файл
          </button>
        </>
      )}

      {/* File preview (ready state) */}
      {hasPreview && !isDragging && (
        <>
          <div style={{ position: 'relative', width: '100%' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl!}
              alt="Предпросмотр"
              style={{ width: '100%', maxHeight: 300, objectFit: 'contain', display: 'block' }}
            />
            <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 6 }}>
              <button
                onClick={e => { e.stopPropagation(); onBrowse() }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '5px 11px',
                  background: 'rgba(250,249,247,0.94)', backdropFilter: 'blur(8px)',
                  border: '1px solid var(--gray-2)', borderRadius: 2,
                  cursor: 'pointer', fontSize: 11, fontFamily: 'var(--font-body)', color: 'var(--fg)',
                }}
              >
                <Icon name="rotate-ccw" size={10} />
                Заменить
              </button>
              <button
                onClick={e => { e.stopPropagation(); onRemove() }}
                style={{
                  display: 'flex', alignItems: 'center', padding: '5px 9px',
                  background: 'rgba(250,249,247,0.94)', backdropFilter: 'blur(8px)',
                  border: '1px solid var(--gray-2)', borderRadius: 2, cursor: 'pointer',
                }}
              >
                <Icon name="trash" size={11} color="#B94040" />
              </button>
            </div>
          </div>
          <div style={{
            padding: '10px 18px', background: 'var(--gray-1)',
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--fg)' }}>{fileName}</div>
              <div style={{ fontSize: 11, color: 'var(--gray-4)', marginTop: 1 }}>{formatBytes(fileSize)}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#5A9A5A' }}>
              <Icon name="check" size={12} color="#5A9A5A" strokeWidth={2.5} />
              Готово
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ── Processing panel ──────────────────────────────────────────────

function ProcessingPanel({
  previewUrl, label, pct,
}: {
  previewUrl: string; label: string; pct: number
}) {
  return (
    <div style={{
      border: '1px solid var(--gray-2)', borderRadius: 8,
      overflow: 'hidden', background: 'var(--surface)',
    }}>
      <div style={{ position: 'relative' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewUrl}
          alt=""
          style={{ width: '100%', maxHeight: 300, objectFit: 'contain', display: 'block', opacity: 0.4 }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', gap: 14,
        }}>
          <Spinner size={44} />
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--fg)' }}>{label}</div>
        </div>
      </div>
      {/* Progress bar */}
      <div style={{ height: 2, background: 'var(--gray-2)' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: 'var(--fg)',
          transition: 'width 0.3s ease',
        }} />
      </div>
    </div>
  )
}

// ── Result panel ──────────────────────────────────────────────────

function ResultPanel({
  previewUrl, cutoutUrl, name, category, color, colorName,
  onChangeName, onChangeCategory, onAdd, onReset,
}: {
  previewUrl:  string
  cutoutUrl:   string
  name:        string
  category:    Category
  color:       string
  colorName:   string
  onChangeName: (v: string) => void
  onChangeCategory: (v: Category) => void
  onAdd:    () => void
  onReset:  () => void
}) {
  return (
    <div style={{
      border: '1px solid var(--gray-2)', borderRadius: 4,
      overflow: 'hidden', background: 'var(--surface)',
      animation: 'pageIn 0.28s cubic-bezier(0.25,0.46,0.45,0.94) both',
    }}>
      {/* Header */}
      <div style={{
        padding: '13px 18px',
        borderBottom: '1px solid var(--gray-1)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Icon name="scissors" size={14} color="var(--gray-4)" />
          <span style={{
            fontSize: 11, letterSpacing: '0.12em',
            textTransform: 'uppercase', color: 'var(--gray-4)',
          }}>
            Фон удалён
          </span>
        </div>
        <span style={{
          fontSize: 10, padding: '2px 8px',
          background: '#F0F7F0', border: '1px solid #C8E6C8',
          borderRadius: 2, color: '#5A9A5A', letterSpacing: '0.06em',
        }}>
          Готово к добавлению
        </span>
      </div>

      {/* Image comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
        {/* Original */}
        <div>
          <div style={{
            fontSize: 10, color: 'var(--gray-4)',
            letterSpacing: '0.1em', textTransform: 'uppercase',
            padding: '8px 14px', borderBottom: '1px solid var(--gray-1)',
            borderRight: '1px solid var(--gray-1)',
          }}>
            Оригинал
          </div>
          <div style={{
            height: 220, background: 'var(--gray-1)',
            borderRight: '1px solid var(--gray-1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Оригинал"
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
            />
          </div>
        </div>
        {/* Cutout */}
        <div>
          <div style={{
            fontSize: 10, color: 'var(--gray-4)',
            letterSpacing: '0.1em', textTransform: 'uppercase',
            padding: '8px 14px', borderBottom: '1px solid var(--gray-1)',
          }}>
            Без фона
          </div>
          <div
            className="checkerboard"
            style={{
              height: 220,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cutoutUrl}
              alt="Без фона"
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
            />
          </div>
        </div>
      </div>

      {/* Form */}
      <div style={{ padding: '20px 18px 22px', borderTop: '1px solid var(--gray-1)' }}>
        {/* Detected color */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18,
        }}>
          <div style={{
            width: 20, height: 20, borderRadius: '50%',
            background: color, border: '1.5px solid var(--gray-2)',
          }} />
          <span style={{ fontSize: 12, color: 'var(--gray-4)' }}>
            Определённый цвет: <strong style={{ color: 'var(--fg)' }}>{colorName}</strong>
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          {/* Name input */}
          <div>
            <label style={{
              display: 'block', fontSize: 11, color: 'var(--gray-4)',
              letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6,
            }}>
              Название вещи
            </label>
            <input
              value={name}
              onChange={e => onChangeName(e.target.value)}
              placeholder="Белая рубашка…"
              maxLength={60}
              style={{
                width: '100%', padding: '9px 11px',
                border: '1px solid var(--gray-2)', borderRadius: 2,
                background: 'var(--surface)', fontSize: 13,
                fontFamily: 'var(--font-body)', color: 'var(--fg)', outline: 'none',
                transition: 'border-color 0.14s',
              }}
              onFocus={e  => (e.target.style.borderColor = 'var(--fg)')}
              onBlur={e   => (e.target.style.borderColor = 'var(--gray-2)')}
            />
          </div>

          {/* Category select */}
          <div>
            <label style={{
              display: 'block', fontSize: 11, color: 'var(--gray-4)',
              letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6,
            }}>
              Категория
            </label>
            <div style={{ position: 'relative' }}>
              <select
                value={category}
                onChange={e => onChangeCategory(e.target.value as Category)}
                style={{
                  width: '100%', padding: '9px 30px 9px 11px',
                  border: '1px solid var(--gray-2)', borderRadius: 2,
                  background: 'var(--surface)', fontSize: 13,
                  fontFamily: 'var(--font-body)', color: 'var(--fg)',
                  outline: 'none', cursor: 'pointer', appearance: 'none',
                }}
              >
                {CATEGORIES.map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
              <div style={{
                position: 'absolute', right: 9, top: '50%',
                transform: 'translateY(-50%)', pointerEvents: 'none',
              }}>
                <Icon name="chevron-down" size={13} color="var(--gray-4)" />
              </div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={onAdd}
            disabled={!name.trim()}
            style={{
              flex: 1, padding: '11px 16px',
              background: name.trim() ? 'var(--fg)' : 'var(--gray-2)',
              color: name.trim() ? 'var(--bg)' : 'var(--gray-4)',
              border: 'none', borderRadius: 2,
              fontSize: 13, fontFamily: 'var(--font-body)',
              cursor: name.trim() ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              transition: 'background 0.15s, color 0.15s',
            }}
          >
            <Icon name="plus" size={13} color={name.trim() ? 'var(--bg)' : 'var(--gray-4)'} />
            В гардероб
          </button>
          <button
            onClick={onReset}
            style={{
              padding: '11px 16px',
              background: 'none', border: '1px solid var(--gray-2)', borderRadius: 2,
              fontSize: 13, fontFamily: 'var(--font-body)',
              cursor: 'pointer', color: 'var(--fg)',
              transition: 'border-color 0.14s',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--fg)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--gray-2)')}
          >
            Сначала
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Success card ──────────────────────────────────────────────────

function SuccessCard({
  cutoutUrl, name, category,
  onUploadAnother,
}: {
  cutoutUrl: string; name: string; category: Category
  onUploadAnother: () => void
}) {
  const router = useRouter()
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--gray-2)', borderRadius: 4,
      padding: '28px 24px',
      animation: 'pageIn 0.28s cubic-bezier(0.25,0.46,0.45,0.94) both',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22 }}>
        <div
          className="checkerboard"
          style={{
            width: 64, height: 64, borderRadius: 4, overflow: 'hidden', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cutoutUrl} alt={name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
            <div style={{
              width: 20, height: 20, borderRadius: '50%',
              background: '#5A9A5A',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon name="check" size={11} color="white" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: 12, color: '#5A9A5A' }}>Добавлено в гардероб</span>
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 300 }}>{name}</div>
          <div style={{ fontSize: 12, color: 'var(--gray-4)', marginTop: 2 }}>
            {CATEGORY_LABELS[category]}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={() => router.push('/wardrobe')}
          style={{
            flex: 1, padding: '10px 16px',
            background: 'var(--fg)', color: 'var(--bg)',
            border: 'none', borderRadius: 2,
            fontSize: 13, fontFamily: 'var(--font-body)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
          }}
        >
          <Icon name="grid" size={13} color="var(--bg)" />
          Открыть гардероб
        </button>
        <button
          onClick={onUploadAnother}
          style={{
            padding: '10px 16px',
            background: 'none', border: '1px solid var(--gray-2)', borderRadius: 2,
            fontSize: 13, fontFamily: 'var(--font-body)', cursor: 'pointer', color: 'var(--fg)',
          }}
        >
          Загрузить ещё
        </button>
      </div>
    </div>
  )
}

// ── Tips block ────────────────────────────────────────────────────

function TipsBlock() {
  return (
    <div style={{ marginTop: 36 }}>
      <p style={{
        fontSize: 11, color: 'var(--gray-4)',
        letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14,
      }}>
        Советы для лучшего результата
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {TIPS.map((tip, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{
              width: 18, height: 18, background: 'var(--gray-1)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <Icon name="check" size={10} color="var(--gray-4)" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: 13, color: 'var(--fg)', lineHeight: 1.5 }}>{tip}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Process error panel ───────────────────────────────────────────

function ProcessErrorPanel({ msg, onRetry }: { msg: string; onRetry: () => void }) {
  return (
    <div style={{
      border: '1px solid #F0C0C0', borderRadius: 4,
      background: '#FDF5F5', padding: '20px 18px',
      display: 'flex', alignItems: 'flex-start', gap: 12,
    }}>
      <div style={{
        width: 32, height: 32, background: '#FDE8E8', borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon name="x" size={15} color="#B94040" strokeWidth={2} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: '#B94040', marginBottom: 4 }}>
          Ошибка обработки
        </div>
        <div style={{ fontSize: 12, color: 'var(--gray-4)', lineHeight: 1.55, marginBottom: 12 }}>
          {msg}
        </div>
        <button
          onClick={onRetry}
          style={{
            padding: '7px 16px',
            background: 'none', border: '1px solid var(--gray-2)', borderRadius: 2,
            fontSize: 12, fontFamily: 'var(--font-body)', cursor: 'pointer', color: 'var(--fg)',
          }}
        >
          Попробовать снова
        </button>
      </div>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────

export default function UploadPhotoPage() {
  const router = useRouter()

  // Auth
  const [user, setUser]           = useState<User | null>(null)
  const [pageLoading, setPageLoading] = useState(true)

  // Upload
  const [stage, setStage]         = useState<Stage>('idle')
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile]           = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [fileErr, setFileErr]     = useState<FileErr>(null)

  // Processing
  const [processLabel, setProcessLabel] = useState('')
  const [processPct, setProcessPct]     = useState(0)
  const [processErr, setProcessErr]     = useState<string | null>(null)

  // Result
  const [cutoutUrl, setCutoutUrl]     = useState<string | null>(null)
  const [detectedColor, setDetectedColor] = useState({ hex: '#8A8275', name: 'Нейтральный' })

  // Form
  const [itemName, setItemName]       = useState('')
  const [itemCategory, setItemCategory] = useState<Category>('tops')

  const inputRef    = useRef<HTMLInputElement>(null)
  const dragCounter = useRef(0)
  const blobUrls    = useRef<string[]>([])

  // Auth check
  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data?.user) { router.replace('/auth'); return }
        setUser(data.user)
      })
      .finally(() => setPageLoading(false))
  }, [router])

  // Cleanup all blob URLs on unmount
  useEffect(() => {
    return () => {
      blobUrls.current.forEach(u => { try { URL.revokeObjectURL(u) } catch {} })
    }
  }, [])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }

  // ── File handling ─────────────────────────────────────────────

  function validateFile(f: File): string | null {
    if (!ACCEPTED_TYPES.includes(f.type)) return 'Поддерживаются только JPG, PNG и WEBP'
    if (f.size > MAX_BYTES) return `Файл слишком большой (${formatBytes(f.size)}). Максимум — 10 МБ`
    return null
  }

  function trackBlob(url: string) {
    blobUrls.current.push(url)
    return url
  }

  function applyFile(f: File) {
    const err = validateFile(f)
    if (err) {
      setFileErr(err)
      setStage('idle')
      setIsDragging(false)
      dragCounter.current = 0
      return
    }
    // Revoke previous preview URL
    if (previewUrl) { try { URL.revokeObjectURL(previewUrl) } catch {} }
    const url = trackBlob(URL.createObjectURL(f))
    setFile(f)
    setPreviewUrl(url)
    setFileErr(null)
    setStage('ready')
    setIsDragging(false)
    setProcessErr(null)
    setCutoutUrl(null)
    dragCounter.current = 0
    // Pre-fill name from filename
    const base = f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ')
    setItemName(base.charAt(0).toUpperCase() + base.slice(1))
  }

  function removeFile() {
    if (previewUrl) { try { URL.revokeObjectURL(previewUrl) } catch {} }
    setFile(null)
    setPreviewUrl(null)
    setFileErr(null)
    setStage('idle')
    setProcessErr(null)
    setCutoutUrl(null)
    dragCounter.current = 0
    if (inputRef.current) inputRef.current.value = ''
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) applyFile(f)
    e.target.value = ''
  }

  // ── Drag handlers ────────────────────────────────────────────

  function onDragEnter(e: React.DragEvent) {
    e.preventDefault()
    dragCounter.current++
    if (stage !== 'processing' && stage !== 'done' && stage !== 'added') setIsDragging(true)
  }

  function onDragLeave(e: React.DragEvent) {
    e.preventDefault()
    dragCounter.current = Math.max(0, dragCounter.current - 1)
    if (dragCounter.current === 0) setIsDragging(false)
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    dragCounter.current = 0
    setIsDragging(false)
    const f = e.dataTransfer.files?.[0]
    if (f) applyFile(f)
  }

  // ── Background removal ───────────────────────────────────────

  async function runBackgroundRemoval() {
    if (!file || stage !== 'ready') return
    setStage('processing')
    setProcessErr(null)
    setProcessLabel('Подготовка…')
    setProcessPct(0)

    try {
      // Dynamic import avoids SSR issues and defers the heavy bundle
      const { removeBackground } = await import('@imgly/background-removal')

      const resultBlob = await removeBackground(file, {
        progress: (key: string, current: number, total: number) => {
          if (key.includes('fetch') || key.includes('load')) {
            const pct = total > 0 ? Math.round((current / total) * 100) : 0
            setProcessLabel(`Загрузка модели… ${pct}%`)
            setProcessPct(Math.round(pct * 0.8))  // model download = 0–80%
          } else {
            setProcessLabel('Обработка изображения…')
            setProcessPct(90)
          }
        },
      })

      setProcessPct(100)

      // Create a blob URL for the cutout (transparent PNG)
      const cutout = trackBlob(URL.createObjectURL(resultBlob))
      setCutoutUrl(cutout)

      // Detect dominant color from the cutout
      const colorInfo = await detectDominantColor(resultBlob)
      setDetectedColor(colorInfo)

      setStage('done')
    } catch (err) {
      console.error('Background removal failed:', err)
      setProcessErr(
        'Не удалось удалить фон. Проверьте интернет-соединение и попробуйте снова.'
      )
      setStage('ready')
    }
  }

  // ── Add to wardrobe ──────────────────────────────────────────

  function addToWardrobe() {
    if (!file || !previewUrl || !cutoutUrl || !itemName.trim()) return

    const item: UploadedItem = {
      id:        `upload-${Date.now()}`,
      name:      itemName.trim(),
      category:  itemCategory,
      color:     detectedColor.hex,
      colorName: detectedColor.name,
      seasons:   ['all'],
      tags:      [],
      imageUrl:  previewUrl,
      cutoutUrl: cutoutUrl,
      addedAt:   new Date().toISOString(),
    }

    addUploadedItem(item)
    setStage('added')
  }

  function reset() {
    removeFile()
    setProcessErr(null)
    setCutoutUrl(null)
    setDetectedColor({ hex: '#8A8275', name: 'Нейтральный' })
    setItemName('')
    setItemCategory('tops')
  }

  // ── Derived ──────────────────────────────────────────────────

  const ini         = initials(user?.name ?? '?')
  const showDropZone = stage === 'idle' || stage === 'ready'
  const showProcess  = stage === 'processing' && !!previewUrl

  if (pageLoading) return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'var(--bg)',
    }}>
      <span style={{ fontSize: 13, color: 'var(--gray-3)', letterSpacing: '0.08em' }}>Загрузка...</span>
    </div>
  )

  return (
    <div className="app-shell">

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        onChange={onInputChange}
        style={{ display: 'none' }}
        aria-hidden="true"
      />

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside className="sidebar">
        <a href="/" className="sidebar-logo">MY STYLE</a>
        <nav className="sidebar-nav" aria-label="Навигация">
          {NAV.map(({ icon, label, href }) => (
            <a key={href} href={href}
              className={`nav-item${href === '/upload-photo' ? ' active' : ''}`}>
              <Icon name={icon} size={16} />
              {label}
            </a>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button onClick={logout} className="nav-item" style={{ width: '100%' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', background: 'var(--beige)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontFamily: 'var(--font-display)', color: 'var(--fg)', flexShrink: 0,
            }}>
              {ini}
            </div>
            <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
              <div style={{
                fontSize: 13, color: 'var(--fg)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {user?.name}
              </div>
              <div style={{ fontSize: 11, color: 'var(--gray-4)', marginTop: 1 }}>Выйти</div>
            </div>
            <Icon name="log-out" size={13} color="var(--gray-3)" />
          </button>
        </div>
      </aside>

      {/* ── Main ────────────────────────────────────────────────── */}
      <main className="main-content page-in">
        <div style={{ padding: '48px' }}>
          <div style={{ maxWidth: 680, margin: '0 auto' }}>

            {/* Page header */}
            <div style={{ marginBottom: 36 }}>
              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 38, fontWeight: 300, lineHeight: 1.1, marginBottom: 6,
              }}>
                Загрузить фото
              </h1>
              <p style={{ fontSize: 13, color: 'var(--gray-4)' }}>
                ИИ удалит фон и сохранит вещь в ваш гардероб.
              </p>
            </div>

            {/* Drop zone (idle + ready) */}
            {showDropZone && (
              <DropZone
                stage={stage}
                isDragging={isDragging}
                previewUrl={previewUrl}
                fileName={file?.name ?? ''}
                fileSize={file?.size ?? 0}
                fileErr={fileErr}
                onDragEnter={onDragEnter}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onBrowse={() => inputRef.current?.click()}
                onRemove={removeFile}
              />
            )}

            {/* Remove background button */}
            {stage === 'ready' && (
              <div style={{ marginTop: 14 }}>
                <button
                  onClick={runBackgroundRemoval}
                  style={{
                    width: '100%', padding: '13px 20px',
                    background: 'var(--fg)', color: 'var(--bg)',
                    border: 'none', borderRadius: 2,
                    fontSize: 14, fontFamily: 'var(--font-body)',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                >
                  <Icon name="scissors" size={15} color="var(--bg)" />
                  Удалить фон
                </button>
              </div>
            )}

            {/* Processing */}
            {showProcess && (
              <div style={{ marginTop: 0 }}>
                <ProcessingPanel
                  previewUrl={previewUrl!}
                  label={processLabel}
                  pct={processPct}
                />
                <div style={{
                  marginTop: 10, fontSize: 11, color: 'var(--gray-4)',
                  textAlign: 'center', lineHeight: 1.6,
                }}>
                  Первый запуск загружает модель ИИ (~90 МБ) — занимает 30–60 сек.<br />
                  Повторные запуски мгновенны благодаря кэшу браузера.
                </div>
              </div>
            )}

            {/* Process error */}
            {processErr && stage === 'ready' && (
              <div style={{ marginTop: 14 }}>
                <ProcessErrorPanel
                  msg={processErr}
                  onRetry={runBackgroundRemoval}
                />
              </div>
            )}

            {/* Result card */}
            {stage === 'done' && previewUrl && cutoutUrl && (
              <ResultPanel
                previewUrl={previewUrl}
                cutoutUrl={cutoutUrl}
                name={itemName}
                category={itemCategory}
                color={detectedColor.hex}
                colorName={detectedColor.name}
                onChangeName={setItemName}
                onChangeCategory={setItemCategory}
                onAdd={addToWardrobe}
                onReset={reset}
              />
            )}

            {/* Success */}
            {stage === 'added' && cutoutUrl && (
              <SuccessCard
                cutoutUrl={cutoutUrl}
                name={itemName}
                category={itemCategory}
                onUploadAnother={reset}
              />
            )}

            {/* Tips */}
            {(stage === 'idle' || stage === 'ready') && <TipsBlock />}

          </div>
        </div>
      </main>

      {/* ── Bottom nav ───────────────────────────────────────────── */}
      <nav className="bottom-nav" aria-label="Мобильная навигация">
        {BNAV.map(({ icon, label, href }) => (
          <a key={href} href={href}
            className={`bnav-btn${href === '/upload-photo' ? ' active' : ''}`}>
            <Icon name={icon} size={20} />
            {label}
          </a>
        ))}
      </nav>

    </div>
  )
}
