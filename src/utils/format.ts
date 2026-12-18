import type { Lang } from '../types.ts'

export function roundOMR(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000
}

export function formatOMR(value: number, lang: Lang, decimals: 0 | 2 | 3 = 3): string {
  const safe = Number.isFinite(value) ? value : 0
  const formatted = safe.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
  return lang === 'ar' ? `${formatted} ر.ع` : `OMR ${formatted}`
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function makeOrderCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `ITQ-${num}`
}

export function normalizeOmanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (!digits) return ''
  if (digits.startsWith('968')) return digits
  if (digits.length === 8) return `968${digits}`
  return digits
}

export function buildWhatsAppUrl(phoneRaw: string, text: string): string {
  const phone = normalizeOmanPhone(phoneRaw)
  const encoded = encodeURIComponent(text)
  return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`
}
