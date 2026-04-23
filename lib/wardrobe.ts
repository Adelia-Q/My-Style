export type Category = 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'shoes' | 'accessories'
export type Season   = 'spring' | 'summer' | 'autumn' | 'winter' | 'all'
export type SortBy   = 'newest' | 'oldest' | 'name' | 'category'

export interface WardrobeItem {
  id:        string
  name:      string
  category:  Category
  color:     string    // hex
  colorName: string
  seasons:   Season[]
  tags:      string[]
  angle:     number    // stripe angle for placeholder
  addedAt:   string    // ISO date string
}

export const CATEGORY_LABELS: Record<Category | 'all', string> = {
  all:         'Все',
  tops:        'Верх',
  bottoms:     'Низ',
  dresses:     'Платья',
  outerwear:   'Верхняя одежда',
  shoes:       'Обувь',
  accessories: 'Аксессуары',
}

export const SEASON_LABELS: Record<Season, string> = {
  spring: 'Весна',
  summer: 'Лето',
  autumn: 'Осень',
  winter: 'Зима',
  all:    'Всесезонная',
}

export const SORT_LABELS: Record<SortBy, string> = {
  newest:   'Сначала новые',
  oldest:   'Сначала старые',
  name:     'По названию',
  category: 'По категории',
}

const ITEMS: WardrobeItem[] = [
  // Tops
  {
    id: 'w01', name: 'Белая льняная рубашка', category: 'tops',
    color: '#F5F2EC', colorName: 'Молочный',
    seasons: ['spring', 'summer', 'all'], tags: ['базовая', 'офис', 'бренд'],
    angle: 108, addedAt: '2026-04-20',
  },
  {
    id: 'w02', name: 'Серый свитер из мериноса', category: 'tops',
    color: '#B8B4AE', colorName: 'Серый',
    seasons: ['autumn', 'winter'], tags: ['уют', 'базовая'],
    angle: 114, addedAt: '2026-04-18',
  },
  {
    id: 'w03', name: 'Рибана майка', category: 'tops',
    color: '#E8E4DC', colorName: 'Кремовый',
    seasons: ['spring', 'summer'], tags: ['базовая', 'повседневная'],
    angle: 143, addedAt: '2026-04-15',
  },
  {
    id: 'w04', name: 'Шёлковая блуза', category: 'tops',
    color: '#D4B0A8', colorName: 'Пудровый',
    seasons: ['spring', 'summer'], tags: ['нарядная', 'офис'],
    angle: 122, addedAt: '2026-04-10',
  },

  // Bottoms
  {
    id: 'w05', name: 'Чёрные зауженные брюки', category: 'bottoms',
    color: '#1A1A18', colorName: 'Чёрный',
    seasons: ['all'], tags: ['базовые', 'офис'],
    angle: 140, addedAt: '2026-04-12',
  },
  {
    id: 'w06', name: 'Широкие льняные брюки', category: 'bottoms',
    color: '#E0D8CC', colorName: 'Песочный',
    seasons: ['spring', 'summer'], tags: ['расслабленный', 'прогулка'],
    angle: 105, addedAt: '2026-04-08',
  },
  {
    id: 'w07', name: 'Шёлковая юбка миди', category: 'bottoms',
    color: '#E8D5C4', colorName: 'Абрикосовый',
    seasons: ['spring', 'summer', 'all'], tags: ['нарядная', 'элегантная'],
    angle: 148, addedAt: '2026-04-05',
  },

  // Dresses
  {
    id: 'w08', name: 'Минималистичное платье-миди', category: 'dresses',
    color: '#2A2A28', colorName: 'Чёрный',
    seasons: ['autumn', 'winter', 'all'], tags: ['вечернее', 'элегантное'],
    angle: 130, addedAt: '2026-03-28',
  },
  {
    id: 'w09', name: 'Льняное платье с поясом', category: 'dresses',
    color: '#D4C8B8', colorName: 'Бежевый',
    seasons: ['spring', 'summer'], tags: ['повседневное', 'прогулка'],
    angle: 117, addedAt: '2026-03-20',
  },

  // Outerwear
  {
    id: 'w10', name: 'Бежевый тренч', category: 'outerwear',
    color: '#C8B89A', colorName: 'Бежевый',
    seasons: ['spring', 'autumn'], tags: ['классика', 'офис'],
    angle: 118, addedAt: '2026-04-01',
  },
  {
    id: 'w11', name: 'Тёмно-синий блейзер', category: 'outerwear',
    color: '#1B2540', colorName: 'Тёмно-синий',
    seasons: ['all'], tags: ['офис', 'деловой'],
    angle: 155, addedAt: '2026-03-15',
  },
  {
    id: 'w12', name: 'Кашемировое пальто', category: 'outerwear',
    color: '#8B7355', colorName: 'Кэмел',
    seasons: ['autumn', 'winter'], tags: ['роскошь', 'классика'],
    angle: 137, addedAt: '2026-03-10',
  },

  // Shoes
  {
    id: 'w13', name: 'Белые кеды', category: 'shoes',
    color: '#F0EDE8', colorName: 'Белый',
    seasons: ['spring', 'summer'], tags: ['повседневная', 'спорт'],
    angle: 100, addedAt: '2026-04-17',
  },
  {
    id: 'w14', name: 'Чёрные мюли на каблуке', category: 'shoes',
    color: '#222220', colorName: 'Чёрный',
    seasons: ['all'], tags: ['нарядная', 'офис'],
    angle: 128, addedAt: '2026-04-03',
  },
  {
    id: 'w15', name: 'Бежевые лоферы', category: 'shoes',
    color: '#C4A882', colorName: 'Бежевый',
    seasons: ['spring', 'autumn'], tags: ['офис', 'прогулка'],
    angle: 112, addedAt: '2026-03-25',
  },

  // Accessories
  {
    id: 'w16', name: 'Кожаная сумка кросс-боди', category: 'accessories',
    color: '#8B6914', colorName: 'Карамельный',
    seasons: ['all'], tags: ['повседневная'],
    angle: 136, addedAt: '2026-04-14',
  },
  {
    id: 'w17', name: 'Золотые серьги-кольца', category: 'accessories',
    color: '#D4A843', colorName: 'Золотой',
    seasons: ['all'], tags: ['украшения', 'нарядная'],
    angle: 160, addedAt: '2026-04-09',
  },
  {
    id: 'w18', name: 'Шёлковый платок', category: 'accessories',
    color: '#8B9EC8', colorName: 'Лавандовый',
    seasons: ['all'], tags: ['акцент', 'элегантный'],
    angle: 145, addedAt: '2026-03-30',
  },
]

export function getItems(): WardrobeItem[] {
  return ITEMS
}

export function filterItems(
  items: WardrobeItem[],
  opts: { search: string; category: Category | 'all'; season: Season | 'all' },
): WardrobeItem[] {
  const q = opts.search.toLowerCase().trim()
  return items.filter(item => {
    if (opts.category !== 'all' && item.category !== opts.category) return false
    if (opts.season   !== 'all' && !item.seasons.includes(opts.season as Season)) return false
    if (q) {
      return (
        item.name.toLowerCase().includes(q) ||
        item.colorName.toLowerCase().includes(q) ||
        item.tags.some(t => t.toLowerCase().includes(q)) ||
        CATEGORY_LABELS[item.category].toLowerCase().includes(q)
      )
    }
    return true
  })
}

export function sortItems(items: WardrobeItem[], by: SortBy): WardrobeItem[] {
  return [...items].sort((a, b) => {
    switch (by) {
      case 'name':     return a.name.localeCompare(b.name, 'ru')
      case 'category': return a.category.localeCompare(b.category)
      case 'newest':   return b.addedAt.localeCompare(a.addedAt)
      case 'oldest':   return a.addedAt.localeCompare(b.addedAt)
      default:         return 0
    }
  })
}
