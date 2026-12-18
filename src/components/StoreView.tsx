import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  FileText,
  Presentation,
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

type DemoCardId = 'quiz' | 'slide' | 'cert'

export function StoreView({ state, cart, onAddToCart, onOpenCart, onNavigate }: StoreViewProps) {
  const ar = state.lang === 'ar'
  const [category, setCategory] = useState<'all' | ProductCategory>('all')
  const [query, setQuery] = useState('')
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null)
  const [activeDemo, setActiveDemo] = useState<DemoCardId>('quiz')
  const [quizChoice, setQuizChoice] = useState<number | null>(null)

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

  // Separate flagship semester bundle when showing "all" with no search for asymmetric editorial rhythm
  const spotlightProduct =
    category === 'all' && !query.trim()
      ? activeProducts.find((p) => p.id === 'prod-full-bundle') ?? activeProducts[0]
      : null
  const catalogList = spotlightProduct
    ? activeProducts.filter((p) => p.id !== spotlightProduct.id)
    : activeProducts

  return (
    <div className="space-y-7">
      {/* SIGNATURE EDITORIAL HERO + INTERACTIVE LIVE "TRY BEFORE YOU BUY" DECK */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-1">
        <div className="lg:col-span-6 space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-ink leading-[1.2] tracking-tight text-balance">
            {ar
              ? 'موارد المناهج العمانية وحصص المراجعة المصممة للتفوق الفعلي'
              : 'Omani curriculum study packs and live revision built for real results'}
          </h1>

          <p className="text-sm sm:text-base text-ink-soft leading-relaxed max-w-xl">
            {ar
              ? `إعداد ${state.profile.teacherNameAr} — ملخصات بصرية مركّزة، اختبارات وزارية محلولة، وعروض بوربوينت قابلة للتعديل بتسليم فوري ودفع مباشر في عُمان.`
              : `Crafted by ${state.profile.teacherNameEn} — visual summaries, solved ministry exams, and editable lesson slides with instant OMR delivery.`}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('tutoring')}
              className="btn-primary px-5 py-3 text-sm"
            >
              <BookOpen className="w-4 h-4" />
              <span>{ar ? 'احجز حصة مراجعة مباشرة' : 'Book Live Revision'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="btn-secondary px-4 py-3 text-sm"
            >
              <Sparkles className="w-4 h-4 text-brand-700" />
              <span>{ar ? 'حاسبة المعدل والشهادات مجاناً' : 'Free Grade Calc & Certificates'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-brand-700" />
              {ar ? 'تحويل بنك مسقط السريع أو ثواني' : 'Instant Bank Muscat / Thawani'}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-brand-700" />
              {ar
                ? `خصم ${state.profile.bundleDiscountPct}% تلقائياً على ${bundleThreshold} ملفات`
                : `Auto ${state.profile.bundleDiscountPct}% off ${bundleThreshold}+ items`}
            </span>
          </div>
        </div>

        {/* Interactive Live Resource Sampler (Try a real exam question, slide preview, or certificate!) */}
        <div className="lg:col-span-6">
          <TiltCard maxTilt={3.5} className="surface p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold text-ink">
                {ar ? 'جرّب عينة تفاعلية من محتوانا الآن' : 'Try a Live Interactive Sample'}
              </span>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-0.5">
                {(
                  [
                    ['quiz', ar ? 'سؤال وزاري' : 'Exam Q'],
                    ['slide', ar ? 'عرض درس' : 'Slide'],
                    ['cert', ar ? 'شهادة PDF' : 'Cert'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveDemo(id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                      activeDemo === id ? 'bg-brand-700 text-white' : 'text-slate-600'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {activeDemo === 'quiz' && (
                <motion.div
                  key="quiz"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <div className="rounded-xl bg-brand-50/70 border border-brand-200/80 p-3.5">
                    <div className="text-[11px] font-semibold text-brand-700 mb-1">
                      {ar ? 'نموذج سؤال متكرر — دبلوم التعليم العام (اضغط لاختبار إجابتك)' : 'Recurring Exam Item — Tap to Check'}
                    </div>
                    <p className="text-sm font-bold text-ink leading-relaxed">
                      {ar
                        ? 'إذا تضاعفت سرعة جسم متحرك إلى مثلي قيمتها مع ثبات كتلته، فماذا يحدث لطاقة حركته؟'
                        : 'If a moving object doubles its velocity while mass stays constant, its kinetic energy becomes:'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {(ar
                      ? ['تتضاعف مرتين', 'تتضاعف أربع مرات', 'تبقى ثابتة', 'تقل للنصف']
                      : ['Doubles (2x)', 'Quadruples (4x)', 'Stays constant', 'Halves (0.5x)']
                    ).map((opt, idx) => {
                      const picked = quizChoice === idx
                      const correct = idx === 1
                      const stateClass =
                        quizChoice === null
                          ? 'border-slate-200 bg-white text-ink hover:border-brand-400'
                          : correct
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                            : picked
                              ? 'border-accent-500 bg-accent-50 text-accent-800'
                              : 'border-slate-200 bg-white/60 text-slate-400'
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setQuizChoice(idx)}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold text-start transition-colors cursor-pointer ${stateClass}`}
                        >
                          {opt}
                        </button>
                      )
                    })}
                  </div>

                  {quizChoice !== null && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-ink-soft flex items-center justify-between gap-2">
                      <span>
                        {quizChoice === 1
                          ? ar
                            ? 'إجابة صحيحة! لأن طاقة الحركة تتناسب طردياً مع مربع السرعة (½mv²).'
                            : 'Correct! Kinetic energy scales with velocity squared (½mv²).'
                          : ar
                            ? 'الإجابة الصحيحة هي: تتضاعف أربع مرات (لأن السرعة مربّعة في القانون).'
                            : 'Correct answer: Quadruples (4x), since velocity is squared.'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuizChoice(null)}
                        className="text-brand-700 font-bold shrink-0 cursor-pointer"
                      >
                        {ar ? 'إعادة' : 'Reset'}
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {activeDemo === 'slide' && (
                <motion.div
                  key="slide"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-4 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-brand-800">
                      <Presentation className="w-4 h-4" />
                      {ar ? 'عينة شريحة عرض بوربوينت للمعلمين' : 'Editable Classroom Slide Sample'}
                    </span>
                    <span className="font-latin text-[11px] text-slate-500">16:9 PPTX</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-lg bg-white border border-slate-200 p-3">
                      <div className="text-[11px] font-bold text-brand-700">{ar ? 'التمهيد (5 د)' : 'Warm-up'}</div>
                      <p className="text-[11px] text-slate-600 mt-1">
                        {ar ? 'سؤال بصري يربط الدرس بحياة الطالب' : 'Real-life visual prompt'}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white border border-slate-200 p-3">
                      <div className="text-[11px] font-bold text-ink">{ar ? 'الشرح المصور' : 'Core Visual'}</div>
                      <p className="text-[11px] text-slate-600 mt-1">
                        {ar ? 'مخطط مرتب وخطوط عربية واضحة' : 'Clean Arabic diagrams'}
                      </p>
                    </div>
                    <div className="rounded-lg bg-accent-50 border border-accent-200 p-3">
                      <div className="text-[11px] font-bold text-accent-700">{ar ? 'تقويم ختامي' : 'Exit Check'}</div>
                      <p className="text-[11px] text-slate-600 mt-1">
                        {ar ? 'سؤالان لقياس الفهم فوراً' : '2 instant check items'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('design')}
                    className="btn-secondary w-full py-2 text-xs"
                  >
                    {ar ? 'اطلب تصميم عرض خاص لدرسك الآن' : 'Calculate Custom Deck Quote'}
                  </button>
                </motion.div>
              )}

              {activeDemo === 'cert' && (
                <motion.div
                  key="cert"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="rounded-xl border-2 border-double border-brand-700 bg-white p-5 text-center space-y-2.5"
                >
                  <Award className="w-7 h-7 text-brand-700 mx-auto" />
                  <h3 className="text-base font-bold text-ink">
                    {ar ? 'شهادة شكر وتقدير فورية للطلاب' : 'Instant Student Certificate'}
                  </h3>
                  <p className="text-xs text-ink-soft">
                    {ar
                      ? 'اكتب اسم الطالب واختر من 3 ألوان وحمّلها كصورة PNG عالية الدقة لإرسالها على الواتساب مجاناً.'
                      : 'Pick from 3 themes and export a crisp high-res PNG certificate for free.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('tools')}
                    className="btn-brand px-4 py-2 text-xs mt-1"
                  >
                    {ar ? 'افتح مولّد الشهادات المجاني' : 'Open Free Certificate Maker'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </TiltCard>
        </div>
      </section>

      {/* FLAGSHIP EDITORIAL SPOTLIGHT BANNER (Deep Sapphire Contrast Anchor) */}
      {spotlightProduct && (
        <section className="atelier-spotlight p-6 sm:p-8 relative overflow-hidden">
          <svg
            aria-hidden="true"
            viewBox="0 0 360 220"
            fill="none"
            className="pointer-events-none absolute -top-6 -end-6 w-72 h-auto opacity-25"
          >
            <rect
              x="140"
              y="20"
              width="170"
              height="170"
              rx="24"
              transform="rotate(28 140 20)"
              stroke="#ffffff"
              strokeWidth="1.2"
            />
            <circle cx="235" cy="120" r="68" stroke="#fca37b" strokeWidth="1.2" strokeDasharray="5 6" />
          </svg>

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-white/15 text-white font-semibold">
                  {ar ? spotlightProduct.gradeAr : spotlightProduct.gradeEn}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-accent-500 text-white font-bold">
                  {ar ? 'أفضل قيمة للفصل الدراسي' : 'Best Semester Value'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                {ar ? spotlightProduct.titleAr : spotlightProduct.titleEn}
              </h2>
              <p className="text-xs sm:text-sm text-brand-100/90 leading-relaxed max-w-2xl">
                {ar ? spotlightProduct.subtitleAr : spotlightProduct.subtitleEn}
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs text-brand-100">
                {(ar ? spotlightProduct.highlightsAr : spotlightProduct.highlightsEn).map((h, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-accent-300 shrink-0" />
                    <span>{h}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4">
              <div className="lg:text-end">
                <div className="flex items-baseline gap-2 lg:justify-end">
                  <span className="text-3xl font-bold font-latin text-white">
                    {formatOMR(spotlightProduct.price, state.lang, 3)}
                  </span>
                  {spotlightProduct.oldPrice && (
                    <span className="text-sm font-latin text-brand-200 line-through">
                      {formatOMR(spotlightProduct.oldPrice, state.lang, 3)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-brand-200 mt-0.5">
                  {spotlightProduct.format} • {ar ? spotlightProduct.pagesLabelAr : spotlightProduct.pagesLabelEn}
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto lg:w-full">
                {cartIds.has(spotlightProduct.id) ? (
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="btn-secondary flex-1 py-3 px-4 text-sm"
                  >
                    <Check className="w-4 h-4 text-brand-700" />
                    <span>{ar ? 'في السلة — إتمام الطلب' : 'In Cart — Checkout'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAddToCart(spotlightProduct)}
                    className="btn-primary flex-1 py-3 px-5 text-sm"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{ar ? 'أضف الباقة للسلة' : 'Add Bundle to Cart'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Bundle Progress + Filter Bar */}
      <section className="space-y-3">
        <div className="surface px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                  transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                />
              </div>
            </div>
          </div>

          {totalCartItems > 0 && (
            <button type="button" onClick={onOpenCart} className="btn-brand px-3.5 py-2 text-xs shrink-0 self-start sm:self-auto">
              <span>{ar ? `فتح السلة (${totalCartItems})` : `Open Cart (${totalCartItems})`}</span>
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {PRODUCT_CATEGORIES.map((cat) => {
              const active = category === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'border-brand-700 bg-brand-700 text-white'
                      : 'border-slate-200 bg-white/90 text-ink-soft'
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
              className="w-full rounded-full border border-slate-300 bg-white/95 ps-9 pe-4 py-2 text-sm text-ink focus:border-brand-600 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Editorial 2-Column Magazine Catalog */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {catalogList.map((product) => {
          const inCart = cartIds.has(product.id)
          return (
            <TiltCard
              key={product.id}
              className="surface surface-hover p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-50 text-brand-800 text-[11px] font-semibold truncate">
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{ar ? product.gradeAr : product.gradeEn}</span>
                  </span>
                  {product.bestseller && (
                    <span className="px-2.5 py-0.5 rounded-full bg-accent-50 text-accent-700 border border-accent-200 text-[10px] font-bold shrink-0">
                      {ar ? 'الأكثر طلباً' : 'Bestseller'}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-base sm:text-lg font-bold text-ink leading-snug">
                    {ar ? product.titleAr : product.titleEn}
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-soft mt-1.5 leading-relaxed">
                    {ar ? product.subtitleAr : product.subtitleEn}
                  </p>
                </div>

                <ul className="space-y-1.5 pt-1">
                  {(ar ? product.highlightsAr : product.highlightsEn).map((hl, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                      <Check className="w-3.5 h-3.5 text-brand-700 shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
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

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewProduct(product)}
                    className="btn-secondary px-3 py-2.5 text-xs"
                  >
                    <Eye className="w-4 h-4 text-brand-700" />
                    <span>{ar ? 'معاينة' : 'Preview'}</span>
                  </button>
                  {inCart ? (
                    <button
                      type="button"
                      onClick={onOpenCart}
                      className="btn-brand px-4 py-2.5 text-xs sm:text-sm"
                    >
                      <Check className="w-4 h-4" />
                      <span>{ar ? 'إتمام الطلب' : 'Checkout'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      className="btn-primary px-4 py-2.5 text-xs sm:text-sm"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>{ar ? 'أضف للسلة' : 'Add'}</span>
                    </button>
                  )}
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
              initial={{ y: 20, scale: 0.97, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 16, scale: 0.97, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-float p-5 sm:p-6 space-y-4"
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

              <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-semibold text-brand-800 border-b border-brand-200/70 pb-2">
                  <span>{ar ? 'هيكل الملف الرقمي من الداخل' : 'Inside Blueprint'}</span>
                  <span className="font-latin">{previewProduct.format}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1.5">
                    <div className="h-2 w-12 rounded bg-brand-700/80" />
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

              <ul className="space-y-1.5">
                {(ar ? previewProduct.highlightsAr : previewProduct.highlightsEn).map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-ink-soft">
                    <Check className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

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
