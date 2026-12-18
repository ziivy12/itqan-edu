export type Lang = 'ar' | 'en'

export type TabId = 'store' | 'tutoring' | 'design' | 'tools' | 'owner'

export type ProductCategory = 'summaries' | 'exams' | 'slides' | 'teachers'

export interface Product {
  id: string
  titleAr: string
  titleEn: string
  subtitleAr: string
  subtitleEn: string
  category: ProductCategory
  gradeAr: string
  gradeEn: string
  price: number
  oldPrice?: number
  format: string
  pagesLabelAr: string
  pagesLabelEn: string
  bestseller?: boolean
  highlightsAr: string[]
  highlightsEn: string[]
  active: boolean
  deliveryLink?: string
}

export interface CartItem {
  productId: string
  qty: number
}

export type OrderPaymentMethod = 'bank_transfer' | 'thawani' | 'whatsapp'

export interface OrderRecord {
  id: string
  code: string
  customerName: string
  customerPhone: string
  type: 'store' | 'tutoring' | 'design'
  summary: string
  totalOMR: number
  paymentMethod: OrderPaymentMethod
  status: 'new' | 'paid' | 'delivered'
  createdAt: string
}

export interface StoreProfile {
  storeNameAr: string
  storeNameEn: string
  teacherNameAr: string
  teacherNameEn: string
  specialtyAr: string
  specialtyEn: string
  whatsappNumber: string
  bankNameAr: string
  bankNameEn: string
  bankAlias: string
  thawaniLink: string
  instagramHandle: string
  bundleThreshold: number
  bundleDiscountPct: number
}

export interface ItqanState {
  profile: StoreProfile
  products: Product[]
  orders: OrderRecord[]
  completedPlaybookIds: string[]
  lang: Lang
}
