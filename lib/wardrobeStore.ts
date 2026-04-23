// Client-side only — module-level state persists across client-side navigation
// within the same browser tab session.

import type { Category, Season } from './wardrobe'

export interface UploadedItem {
  id:        string
  name:      string
  category:  Category
  color:     string      // dominant hex detected from cutout
  colorName: string
  seasons:   Season[]
  tags:      string[]
  imageUrl:  string      // blob URL — valid for entire tab session
  cutoutUrl: string      // blob URL of transparent-bg PNG
  addedAt:   string      // ISO date string
}

let _items: UploadedItem[] = []
const _listeners = new Set<() => void>()

export function getUploadedItems(): UploadedItem[] {
  return _items
}

export function addUploadedItem(item: UploadedItem): void {
  _items = [item, ..._items]
  notify()
}

export function removeUploadedItem(id: string): void {
  const item = _items.find(i => i.id === id)
  if (item) {
    // Revoke blob URLs when item is deleted
    try { URL.revokeObjectURL(item.imageUrl)  } catch { /* ignore */ }
    try { URL.revokeObjectURL(item.cutoutUrl) } catch { /* ignore */ }
  }
  _items = _items.filter(i => i.id !== id)
  notify()
}

export function subscribeToStore(listener: () => void): () => void {
  _listeners.add(listener)
  return () => { _listeners.delete(listener) }
}

function notify() {
  _listeners.forEach(fn => fn())
}
