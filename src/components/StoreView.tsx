import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BookOpen,
  Check,
  Eye,
  FileText,
  GraduationCap,
  Layers,
  Search,
  ShoppingCart,
  Sparkles,
  Tag,
  X,
} from 'lucide-react'
import { PRODUCT_CATEGORIES } from '../data/catalog.ts'
import type { CartItem, ItqanState, Product, ProductCategory, TabId } from '../types.ts'
import { formatOMR } from '../utils/format.ts'
import { TiltCard } from './HorizonMotion.tsx'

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
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null)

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
  const totalCartItems = cart.reduce((s, i) => s + i.qty, 0)
  const bundleThreshold = state.profile.bundleThreshold
  const bundlePct = Math.min(100, (totalCartItems / Math.max(1, bundleThreshold)) * 100)
  const featuredThree = state.products.filter((p) => p.active).slice(0, 3)

  return (
    <div className="space-y-6">
      {/* Living Horizon Hero with Interactive 3-Card Resource Stage */}
      <section className="surface relative overflow-hidden p-5 sm:p-7 bg-gradient-to-br from-brand-50/90 via-white to-accent-50/35">
        <svg
          aria-hidden="true"
          viewBox="0 0 420 260"
          fill="none"
          className="pointer-events-none absolute -bottom-10 -end-10 w-80 h-auto opacity-50"
        >
          <rect
            x="160"
            y="40"
            width="200"
            height="200"
            rx="28"
            transform="rotate(24 160 40)"
            stroke="#1d4e89"
            strokeOpacity="0.16"
            strokeWidth="1.25"
          />
          <circle
            cx="290"
            cy="185"
            r="95"
            stroke="#e0632b"
            strokeOpacity="0.16"
            strokeWidth="1.2"
            strokeDasharray="5 6"
          />
        </svg>

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-semibold">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{ar ? state.profile.teacherNameAr : state.profile.teacherNameEn}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-50 border border-accent-200 text-accent-700 text-xs font-semibold">
                <Tag className="w-3.5 h-3.5" />
                <span>
                  {ar
                    ? `خصم تلقائي ${state.profile.bundleDiscountPct}% عند اختيار ${bundleThreshold} ملفات`
                    : `Auto ${state.profile.bundleDiscountPct}% off any ${bundleThreshold}+ items`}
                </span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-ink leading-[1.25] text-balance">
              {ar ? (
                <>
                  مذكرات المناهج العمانية وحصص المراجعة{' '}
                  <span className="text-brand-600">بجودة تصنع الفارق</span>
                </>
              ) : (
                <>
                  Omani Curriculum Study Packs & Revision{' '}
                  <span className="text-brand-600">Built for Top Grades</span>
                </>
              )}
            </h1>

            <p className="text-sm text-ink-soft leading-relaxed max-w-2xl">
              {ar
                ? 'ملخصات مركزة، بنوك اختبارات وزارية محلولة، وعروض بوربوينت جاهزة للطلاب والمعلمين في سلطنة عُمان — اضغط على أي بطاقة لمعاينة المحتوى قبل الشراء.'
                : 'Focused visual summaries, solved mock exam banks, and ready-to-teach PowerPoint decks for Omani students and teachers — tap any card to preview inside.'}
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

          {/* Interactive 3-Card Mini Showcase Stage */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 px-1">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-brand-600" />
                {ar ? 'معاينة سريعة لأكثر الملفات طلباً' : 'Quick Preview — Most Popular Packs'}
              </span>
              <span className="font-latin text-brand-700">{ar ? 'تسليم PDF فوري' : 'Instant PDF'}</span>
            </div>

            <div className="space-y-2">
              {featuredThree.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ x: ar ? -4 : 4 }}
                  transition={{ duration: 0.16 }}
                  onClick={() => setPreviewProduct(item)}
                  className="w-full text-start rounded-xl border border-slate-200 bg-white/95 hover:border-brand-400 hover:shadow-raised p-3 flex items-center justify-between gap-3 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold font-latin shrink-0 ${
                        idx === 0
                          ? 'bg-brand-700 text-white'
                          : idx === 1
                            ? 'bg-brand-100 text-brand-800'
                            : 'bg-accent-50 text-accent-700'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-ink truncate">
                        {ar ? item.titleAr : item.titleEn}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {ar ? item.pagesLabelAr : item.pagesLabelEn} • {item.format}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold font-latin text-brand-700">
                      {formatOMR(item.price, state.lang, 3)}
                    </span>
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Bundle Discount Progress Bar */}
      <section className="surface px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-accent-50 text-accent-600 flex items-center justify-center shrink-0">
            <Tag className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-ink">
              {totalCartItems >= bundleThreshold
                ? ar
                  ? `تم تفعيل خصم الباقة (${state.profile.bundleDiscountPct}%) على سلتك!`
                  : `Bundle ${state.profile.bundleDiscountPct}% discount unlocked!`
                : ar
                  ? `اختر ${bundleThreshold - totalCartItems} ملفاً إضافياً للحصول على خصم ${state.profile.bundleDiscountPct}% تلقائياً`
                  : `Add ${bundleThreshold - totalCartItems} more item(s) to unlock ${state.profile.bundleDiscountPct}% off`}
            </p>
            <div className="mt-1.5 h-1.5 w-52 max-w-full rounded-full bg-slate-200 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-accent-500"
                animate={{ width: `${bundlePct}%` }}
                transition={{ type: 'spring', stiffness: 100, damping: 18 }}
              />
            </div>
          </div>
        </div>

        {totalCartItems > 0 && (
          <button type="button" onClick={onOpenCart} className="btn-brand px-3.5 py-2 text-xs shrink-0 self-start sm:self-auto">
            <span>{ar ? `فتح السلة (${totalCartItems})` : `Open Cart (${totalCartItems})`}</span>
          </button>
        )}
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
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer active:scale-95 ${
                  active
                    ? 'border-brand-700 bg-brand-700 text-white shadow-xs'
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

      {/* Product Cards Grid with 3D Horizon Tilt + Preview Button */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeProducts.map((product) => {
          const inCart = cartIds.has(product.id)
          return (
            <TiltCard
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
                      className="btn-brand flex-1 py-2.5 px-3 text-xs sm:text-sm"
                    >
                      <Check className="w-4 h-4" />
                      <span>{ar ? 'في السلة — إتمام الطلب' : 'In Cart — Checkout'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      className="btn-primary flex-1 py-2.5 px-3 text-xs sm:text-sm"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{ar ? 'إضافة للسلة' : 'Add to Cart'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewProduct(product)}
                    className="btn-secondary px-3 py-2.5 text-xs shrink-0"
                    title={ar ? 'معاينة المحتوى' : 'Preview Inside'}
                  >
                    <Eye className="w-4 h-4 text-brand-700" />
                    <span className="hidden sm:inline">{ar ? 'معاينة' : 'Preview'}</span>
                  </button>
                </div>
              </div>
            </TiltCard>
          )
        })}
      </section>

      {/* Interactive Product Sample Preview Modal */}
      <AnimatePresence>
        {previewProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/45 backdrop-blur-[2px] p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setPreviewProduct(null)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-float p-5 sm:p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-800 mb-1.5">
                    {ar ? previewProduct.gradeAr : previewProduct.gradeEn}
                  </span>
                  <h2 className="text-lg font-bold text-ink leading-snug">
                    {ar ? previewProduct.titleAr : previewProduct.titleEn}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewProduct(null)}
                  className="w-9 h-9 rounded-lg border border-slate-200 text-slate-500 flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label={ar ? 'إغلاق' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Simulated Clean Document Page Blueprint Preview */}
              <div className="rounded-xl border border-brand-200 bg-gradient-to-br from-brand-50/70 via-white to-canvas p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-semibold text-brand-800 border-b border-brand-200/70 pb-2">
                  <span>{ar ? 'نموذج من داخل الملف الرقمي' : 'Inside Sample Preview'}</span>
                  <span className="font-latin">{previewProduct.format}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1.5">
                    <div className="h-2 w-12 rounded bg-brand-600/80" />
                    <div className="h-1.5 w-full rounded bg-slate-200" />
                    <div className="h-1.5 w-4/5 rounded bg-slate-200" />
                    <div className="h-8 rounded bg-brand-50 border border-brand-100 mt-1" />
                    <div className="text-[10px] text-slate-500 text-center">
                      {ar ? 'خريطة الدرس' : 'Concept Map'}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1.5">
                    <div className="h-2 w-14 rounded bg-accent-500/80" />
                    <div className="h-1.5 w-full rounded bg-slate-200" />
                    <div className="h-1.5 w-3/4 rounded bg-slate-200" />
                    <div className="h-8 rounded bg-accent-50 border border-accent-100 mt-1" />
                    <div className="text-[10px] text-slate-500 text-center">
                      {ar ? 'أسئلة وزارية' : 'Solved Qs'}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1.5">
                    <div className="h-2 w-10 rounded bg-brand-700/80" />
                    <div className="h-1.5 w-full rounded bg-slate-200" />
                    <div className="h-1.5 w-5/6 rounded bg-slate-200" />
                    <div className="h-8 rounded bg-slate-50 border border-slate-200 mt-1" />
                    <div className="text-[10px] text-slate-500 text-center">
                      {ar ? 'نموذج الإجابة' : 'Answer Key'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-ink">{ar ? 'ما يشمله الملف:' : 'Included in this pack:'}</p>
                <ul className="space-y-1.5">
                  {(ar ? previewProduct.highlightsAr : previewProduct.highlightsEn).map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-ink-soft">
                      <Check className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xl font-bold font-latin text-brand-800">
                    {formatOMR(previewProduct.price, state.lang, 3)}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {ar ? previewProduct.pagesLabelAr : previewProduct.pagesLabelEn}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(previewProduct)
                    setPreviewProduct(null)
                    onOpenCart()
                  }}
                  className="btn-primary px-5 py-3 text-sm"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{ar ? 'أضف للسلة واطلب الآن' : 'Add & Checkout'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
