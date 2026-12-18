import { useMemo, useState } from 'react'
import {
  BookOpen,
  Check,
  FileText,
  GraduationCap,
  Search,
  ShoppingCart,
  Sparkles,
  Tag,
} from 'lucide-react'
import { PRODUCT_CATEGORIES } from '../data/catalog.ts'
import type { CartItem, ItqanState, Product, ProductCategory, TabId } from '../types.ts'
import { formatOMR } from '../utils/format.ts'

interface StoreViewProps {
  state: ItqanState
  cart: CartItem[]
  onAddToCart: (product: Product) => void
  onOpenCart: () => void
  onNavigate: (tab: TabId) => void
}

export function StoreView({ state, cart, onAddToCart, onOpenCart, onNavigate }: StoreViewProps) {
  const ar = state.lang === 'ar'
  const [category, setCategory] = useState<'all' | ProductCategory>('all')
  const [query, setQuery] = useState('')

  const activeProducts = useMemo(() => {
    return state.products
      .filter((p) => p.active)
      .filter((p) => (category === 'all' ? true : p.category === category))
      .filter((p) => {
        if (!query.trim()) return true
        const q = query.trim().toLowerCase()
        return (
          p.titleAr.toLowerCase().includes(q) ||
          p.titleEn.toLowerCase().includes(q) ||
          p.gradeAr.toLowerCase().includes(q) ||
          p.subtitleAr.toLowerCase().includes(q)
        )
      })
  }, [state.products, category, query])

  const cartIds = new Set(cart.map((c) => c.productId))

  return (
    <div className="space-y-6">
      {/* Crisp Horizon Hero */}
      <section className="surface p-5 sm:p-7 bg-gradient-to-b from-brand-50/80 via-white to-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-semibold">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{ar ? state.profile.teacherNameAr : state.profile.teacherNameEn}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-50 border border-accent-200 text-accent-700 text-xs font-semibold">
                <Tag className="w-3.5 h-3.5" />
                <span>
                  {ar
                    ? `خصم تلقائي ${state.profile.bundleDiscountPct}% عند اختيار ${state.profile.bundleThreshold} ملفات`
                    : `Auto ${state.profile.bundleDiscountPct}% off any ${state.profile.bundleThreshold}+ items`}
                </span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-[1.25] text-balance">
              {ar ? (
                <>
                  مذكرات المناهج العمانية وحصص المراجعة <span className="text-brand-600">بجودة تصنع الفارق</span>
                </>
              ) : (
                <>
                  Omani Curriculum Study Packs & Revision <span className="text-brand-600">Built for Top Grades</span>
                </>
              )}
            </h1>

            <p className="text-sm text-ink-soft leading-relaxed max-w-2xl">
              {ar
                ? 'ملخصات مركزة، بنوك اختبارات وزارية محلولة، وعروض بوربوينت جاهزة للطلاب والمعلمين في سلطنة عُمان — تسليم رقمي فوري بأسعار واضحة بالريال العماني.'
                : 'Focused visual summaries, solved mock exam banks, and ready-to-teach PowerPoint decks for Omani students and teachers — instant digital delivery in OMR.'}
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('tutoring')}
                className="btn-primary px-5 py-2.5 text-sm"
              >
                <BookOpen className="w-4 h-4" />
                <span>{ar ? 'احجز حصة مراجعة مباشرة' : 'Book Live Revision'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('tools')}
                className="btn-secondary px-4 py-2.5 text-sm"
              >
                <Sparkles className="w-4 h-4 text-brand-600" />
                <span>{ar ? 'حاسبة المعدل والشهادات (مجاناً)' : 'Free Grade Calc & Certificates'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-xs text-slate-500">{ar ? 'التسليم الرقمي' : 'Digital Delivery'}</div>
              <div className="text-lg font-bold text-brand-700 mt-1">{ar ? 'فوري PDF' : 'Instant PDF'}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{ar ? 'جاهز للطباعة والآيباد' : 'Print & iPad ready'}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="text-xs text-slate-500">{ar ? 'وسائل الدفع' : 'Oman Payments'}</div>
              <div className="text-lg font-bold text-ink mt-1">{ar ? 'بنك مسقط' : 'Bank Muscat'}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{ar ? 'تحويل فوري / ثواني' : 'Alias & Thawani'}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 col-span-2 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-ink">
                  {ar ? 'أسعار مدروسة للطلاب والمعلمين' : 'Student-Friendly OMR Pricing'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {ar ? 'تبدأ من 1.900 ر.ع مع ضمان التحديث المجاني' : 'Starting at OMR 1.900 with free updates'}
                </div>
              </div>
              <span className="font-bold font-latin text-brand-700 text-base shrink-0">
                {formatOMR(1.9, state.lang, 3)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {PRODUCT_CATEGORIES.map((cat) => {
            const active = category === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'border-brand-700 bg-brand-700 text-white'
                    : 'border-slate-200 bg-white text-ink-soft hover:border-slate-300'
                }`}
              >
                {ar ? cat.labelAr : cat.labelEn}
              </button>
            )
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ar ? 'ابحث عن مذكرة أو صف دراسي...' : 'Search packs or grade...'}
            className="w-full rounded-xl border border-slate-300 bg-white ps-9 pe-3 py-2 text-sm text-ink focus:border-brand-600 focus:outline-none"
          />
        </div>
      </section>

      {/* Product Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeProducts.map((product) => {
          const inCart = cartIds.has(product.id)
          return (
            <article
              key={product.id}
              className="surface surface-hover p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 text-brand-800 text-[11px] font-semibold truncate">
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{ar ? product.gradeAr : product.gradeEn}</span>
                  </span>
                  {product.bestseller && (
                    <span className="px-2 py-0.5 rounded-full bg-accent-50 text-accent-700 border border-accent-200 text-[10px] font-bold shrink-0">
                      {ar ? 'الأكثر مبيعاً' : 'Bestseller'}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-base font-bold text-ink leading-snug">
                    {ar ? product.titleAr : product.titleEn}
                  </h2>
                  <p className="text-xs text-ink-soft mt-1.5 leading-relaxed">
                    {ar ? product.subtitleAr : product.subtitleEn}
                  </p>
                </div>

                <ul className="space-y-1.5 pt-1">
                  {(ar ? product.highlightsAr : product.highlightsEn).map((hl, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                      <Check className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold font-latin text-ink">
                        {formatOMR(product.price, state.lang, 3)}
                      </span>
                      {product.oldPrice && (
                        <span className="text-xs font-latin text-slate-400 line-through">
                          {formatOMR(product.oldPrice, state.lang, 3)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {product.format} • {ar ? product.pagesLabelAr : product.pagesLabelEn}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {inCart ? (
                    <button
                      type="button"
                      onClick={onOpenCart}
                      className="btn-brand w-full py-2.5 px-3 text-xs sm:text-sm"
                    >
                      <Check className="w-4 h-4" />
                      <span>{ar ? 'في السلة — إتمام الطلب' : 'In Cart — Checkout'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      className="btn-primary w-full py-2.5 px-3 text-xs sm:text-sm"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{ar ? 'إضافة إلى السلة' : 'Add to Cart'}</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}
