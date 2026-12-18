import { useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  ExternalLink,
  Plus,
  Settings2,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { LAUNCH_PLAYBOOK } from '../data/catalog.ts'
import type { ItqanState, OrderRecord, Product, ProductCategory, StoreProfile } from '../types.ts'
import { formatOMR, makeOrderCode, roundOMR, uid } from '../utils/format.ts'
import { AnimatedNumber } from './HorizonMotion.tsx'

interface OwnerStudioViewProps {
  state: ItqanState
  onUpdateProfile: (patch: Partial<StoreProfile>) => void
  onAddProduct: (product: Product) => void
  onToggleProduct: (id: string) => void
  onUpdateProductPrice: (id: string, price: number) => void
  onDeleteProduct: (id: string) => void
  onAddManualSale: (order: OrderRecord) => void
  onUpdateOrderStatus: (id: string, status: OrderRecord['status']) => void
  onDeleteOrder: (id: string) => void
  onClearSampleOrders: () => void
  onTogglePlaybookStep: (stepId: string) => void
}

export function OwnerStudioView({
  state,
  onUpdateProfile,
  onAddProduct,
  onToggleProduct,
  onUpdateProductPrice,
  onDeleteProduct,
  onAddManualSale,
  onUpdateOrderStatus,
  onDeleteOrder,
  onClearSampleOrders,
  onTogglePlaybookStep,
}: OwnerStudioViewProps) {
  const ar = state.lang === 'ar'

  // Profit simulator sliders
  const [simPacks, setSimPacks] = useState(25)
  const [simGroupStudents, setSimGroupStudents] = useState(18)
  const [simPrivateHours, setSimPrivateHours] = useState(6)
  const [simDesigns, setSimDesigns] = useState(4)

  // New Product Form
  const [showAddProd, setShowAddProd] = useState(false)
  const [pTitle, setPTitle] = useState('')
  const [pGrade, setPGrade] = useState('الصف 12')
  const [pPrice, setPPrice] = useState('2.5')
  const [pCat, setPCat] = useState<ProductCategory>('summaries')
  const [pFormat, setPFormat] = useState('PDF')
  const [pDeliveryLink, setPDeliveryLink] = useState('')

  // Manual Direct Sale Form
  const [showManualSale, setShowManualSale] = useState(false)
  const [saleCustomer, setSaleCustomer] = useState('')
  const [saleItem, setSaleItem] = useState('')
  const [saleAmount, setSaleAmount] = useState('5.000')

  const [copiedConfig, setCopiedConfig] = useState(false)
  const [copiedShareLink, setCopiedShareLink] = useState(false)

  const simMonthlyRevenue = roundOMR(simPacks * 2.8 + simGroupStudents * 5 + simPrivateHours * 8 + simDesigns * 8)
  const simAnnualExtra = roundOMR(simMonthlyRevenue * 12)
  const combinedWithSalary = roundOMR(777 + simMonthlyRevenue)

  const recordedRevenue = roundOMR(
    state.orders
      .filter((o) => o.status === 'paid' || o.status === 'delivered')
      .reduce((acc, o) => acc + o.totalOMR, 0),
  )
  const pendingOrdersCount = state.orders.filter((o) => o.status === 'new').length
  const playbookDone = state.completedPlaybookIds.length
  const hasPlaceholderContact =
    state.profile.whatsappNumber.includes('90000000') || state.profile.bankAlias === '90000000'
  const hasSampleOrders = state.orders.some((o) => o.id.startsWith('ord-sample'))

  function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault()
    const price = Number.parseFloat(pPrice)
    if (!pTitle.trim() || !Number.isFinite(price) || price <= 0) return
    onAddProduct({
      id: uid('prod'),
      titleAr: pTitle.trim(),
      titleEn: pTitle.trim(),
      subtitleAr: 'ملف رقمي منسق وجاهز للطباعة والاستخدام المباشر.',
      subtitleEn: 'Formatted digital educational resource ready for instant use.',
      category: pCat,
      gradeAr: pGrade.trim() || 'جميع الصفوف',
      gradeEn: pGrade.trim() || 'All Grades',
      price: roundOMR(price),
      format: pFormat.trim() || 'PDF',
      pagesLabelAr: 'ملف رقمي فوري',
      pagesLabelEn: 'Instant digital file',
      highlightsAr: ['جاهز للطباعة والاستخدام الفوري', 'إعداد معلم متخصص في المناهج العمانية'],
      highlightsEn: ['Print-ready digital download', 'Prepared by an Omani curriculum teacher'],
      active: true,
      deliveryLink: pDeliveryLink.trim() || undefined,
    })
    setPTitle('')
    setPDeliveryLink('')
    setShowAddProd(false)
  }

  function handleLogManualSale(e: React.FormEvent) {
    e.preventDefault()
    const amt = Number.parseFloat(saleAmount)
    if (!saleCustomer.trim() || !saleItem.trim() || !Number.isFinite(amt) || amt <= 0) return
    onAddManualSale({
      id: uid('ord'),
      code: makeOrderCode(),
      customerName: saleCustomer.trim(),
      customerPhone: '-',
      type: 'store',
      summary: saleItem.trim(),
      totalOMR: roundOMR(amt),
      paymentMethod: 'bank_transfer',
      status: 'paid',
      createdAt: new Date().toISOString(),
    })
    setSaleCustomer('')
    setSaleItem('')
    setShowManualSale(false)
  }

  function handleCopyShareLink() {
    const baseUrl = `${window.location.origin}${window.location.pathname}`
    const params = new URLSearchParams()
    if (state.profile.whatsappNumber) params.set('wa', state.profile.whatsappNumber)
    if (state.profile.bankAlias) params.set('alias', state.profile.bankAlias)
    if (state.profile.storeNameAr) params.set('store', state.profile.storeNameAr)
    if (state.profile.teacherNameAr) params.set('teacher', state.profile.teacherNameAr)
    if (state.profile.thawaniLink) params.set('thawani', state.profile.thawaniLink)
    if (state.profile.instagramHandle) params.set('ig', state.profile.instagramHandle)
    const shareUrl = `${baseUrl}?${params.toString()}`
    navigator.clipboard?.writeText(shareUrl).catch(() => {})
    setCopiedShareLink(true)
    setTimeout(() => setCopiedShareLink(false), 2600)
  }

  function handleCopyConfig() {
    const payload = JSON.stringify({ profile: state.profile, products: state.products }, null, 2)
    navigator.clipboard?.writeText(payload).catch(() => {})
    setCopiedConfig(true)
    setTimeout(() => setCopiedConfig(false), 2500)
  }

  return (
    <div className="space-y-6">
      {/* Placeholder Warning Banner */}
      {hasPlaceholderContact && (
        <div className="rounded-xl border border-accent-300 bg-accent-50 px-4 py-3 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-accent-600 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-ink leading-relaxed">
            {ar
              ? 'تنبيه مهم قبل النشر: رقم الواتساب ورقم التحويل السريع ما زالا افتراضيين (90000000). أدخل رقمك الحقيقي أدناه ثم اضغط «نسخ رابط المتجر جاهز للعملاء» لتصل كل الطلبات والتحويلات إليك مباشرة.'
              : 'Important: WhatsApp and Bank Alias are still placeholders (90000000). Replace them below before sharing your store link.'}
          </p>
        </div>
      )}

      {/* Owner Header + Bridge to Meezan 777 */}
      <section className="surface p-5 sm:p-6 bg-gradient-to-br from-brand-50/80 via-white to-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-100 text-brand-800 text-xs font-semibold">
              <Settings2 className="w-3.5 h-3.5" />
              <span>{ar ? 'لوحة المالك وإدارة الأرباح' : 'Owner Business & Profit Studio'}</span>
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-ink">
              {ar ? 'تحكّم في مشروعك الربحي وراقب دخلك الإضافي' : 'Run Your Digital Education Business'}
            </h1>
            <p className="text-xs sm:text-sm text-ink-soft max-w-2xl">
              {ar
                ? 'عدّل رقم الواتساب وبيانات بنك مسقط، أضف مذكراتك الخاصة، وتابع الطلبات الواردة، ثم حوّل الأرباح إلى ميزان 777.'
                : 'Configure your WhatsApp & Bank Muscat transfer alias, manage products, track orders, and funnel profits into Meezan 777.'}
            </p>
          </div>

          <a
            href="https://ziivy12.github.io/meezan-777/"
            target="_blank"
            rel="noreferrer"
            className="btn-brand px-4 py-2.5 text-xs sm:text-sm self-start shrink-0"
          >
            <span>{ar ? 'سجّل الأرباح في ميزان 777' : 'Log Profits in Meezan 777'}</span>
            <ExternalLink className="w-4 h-4 rtl:-scale-x-100" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">{ar ? 'الإيرادات المسجلة (مدفوعة)' : 'Recorded Paid Revenue'}</div>
            <div className="text-2xl font-bold text-brand-700 mt-1">
              <AnimatedNumber
                value={recordedRevenue}
                decimals={3}
                prefix={ar ? '' : 'OMR '}
                suffix={ar ? ' ر.ع' : ''}
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">{ar ? 'طلبات جديدة بانتظار التأكيد' : 'New Pending Orders'}</div>
            <div className="text-2xl font-bold font-latin text-accent-600 mt-1">{pendingOrdersCount}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs text-slate-500">{ar ? 'إنجاز خطة الإطلاق (14 يوماً)' : '14-Day Launch Progress'}</div>
            <div className="text-2xl font-bold font-latin text-ink mt-1">
              {playbookDone} / {LAUNCH_PLAYBOOK.length}
            </div>
          </div>
        </div>
      </section>

      {/* Realistic Omani Profit Simulator */}
      <section className="surface p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-brand-700" />
          <div>
            <h2 className="text-base sm:text-lg font-bold text-ink">
              {ar ? 'حاسبة الأرباح الشهرية المتوقعة (بالريال العماني)' : 'Monthly Profit Potential Simulator (OMR)'}
            </h2>
            <p className="text-xs text-slate-500">
              {ar
                ? 'حرّك المؤشرات لترى كم يمكن أن تضيف فوق راتبك (777 ر.ع) بجهد جزئي بعد الدوام'
                : 'Adjust realistic Omani sales volumes to project side income on top of your 777 OMR salary'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-xl border border-slate-200 bg-canvas p-3.5">
              <div className="flex justify-between text-xs mb-2">
                <span className="font-semibold text-ink-soft">{ar ? 'ملفات ومذكرات رقمية / شهر' : 'Digital Packs / mo'}</span>
                <strong className="font-latin text-brand-700">{simPacks}</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={simPacks}
                onChange={(e) => setSimPacks(Number(e.target.value))}
                className="horizon-range w-full"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-canvas p-3.5">
              <div className="flex justify-between text-xs mb-2">
                <span className="font-semibold text-ink-soft">{ar ? 'طلاب مراجعة جماعية (5 ر.ع)' : 'Group Revision Students'}</span>
                <strong className="font-latin text-brand-700">{simGroupStudents}</strong>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={2}
                value={simGroupStudents}
                onChange={(e) => setSimGroupStudents(Number(e.target.value))}
                className="horizon-range w-full"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-canvas p-3.5">
              <div className="flex justify-between text-xs mb-2">
                <span className="font-semibold text-ink-soft">{ar ? 'ساعات تدريس فردي (8 ر.ع)' : '1-on-1 Tutoring Hours'}</span>
                <strong className="font-latin text-brand-700">{simPrivateHours}</strong>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                step={1}
                value={simPrivateHours}
                onChange={(e) => setSimPrivateHours(Number(e.target.value))}
                className="horizon-range w-full"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-canvas p-3.5">
              <div className="flex justify-between text-xs mb-2">
                <span className="font-semibold text-ink-soft">{ar ? 'طلبات تصميم عروض (8 ر.ع)' : 'Custom Design Orders'}</span>
                <strong className="font-latin text-brand-700">{simDesigns}</strong>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={simDesigns}
                onChange={(e) => setSimDesigns(Number(e.target.value))}
                className="horizon-range w-full"
              />
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-brand-200 bg-gradient-to-b from-brand-50/75 to-white p-5 space-y-3">
            <div>
              <div className="text-xs text-slate-600">{ar ? 'الدخل الإضافي الشهري المتوقع' : 'Projected Monthly Side Profit'}</div>
              <div className="text-3xl font-bold text-brand-800 mt-0.5">
                <AnimatedNumber
                  value={simMonthlyRevenue}
                  decimals={3}
                  prefix={ar ? '+' : '+OMR '}
                  suffix={ar ? ' ر.ع' : ''}
                />
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-2.5 text-xs pt-2 border-t border-brand-200/80">
              <div className="rounded-xl bg-white border border-slate-200 p-3">
                <dt className="text-slate-500">{ar ? 'دخلك الإجمالي (راتب + إتقان)' : 'Total Monthly Income'}</dt>
                <dd className="font-bold text-ink mt-1 text-sm">
                  <AnimatedNumber
                    value={combinedWithSalary}
                    decimals={0}
                    prefix={ar ? '' : 'OMR '}
                    suffix={ar ? ' ر.ع' : ''}
                  />
                </dd>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-3">
                <dt className="text-slate-500">{ar ? 'ربح إضافي سنوياً' : 'Extra Annual Profit'}</dt>
                <dd className="font-bold text-accent-600 mt-1 text-sm">
                  <AnimatedNumber
                    value={simAnnualExtra}
                    decimals={0}
                    prefix={ar ? '+' : '+OMR '}
                    suffix={ar ? ' ر.ع' : ''}
                  />
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Store & Payment Configuration */}
      <section className="surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-ink">
              {ar ? 'إعدادات المتجر ووسائل استلام الأموال (عُمان)' : 'Store Identity & Oman Payment Settings'}
            </h2>
            <p className="text-xs text-slate-500">
              {ar
                ? 'ضع رقم واتسابك الحقيقي ورقم تحويل بنك مسقط السريع ليبدأ استلام الطلبات والأرباح مباشرة'
                : 'Enter your real WhatsApp number and Bank Muscat Mobile Alias to accept live customer orders'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 self-start">
            <button type="button" onClick={handleCopyShareLink} className="btn-primary px-3.5 py-2 text-xs">
              {copiedShareLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>
                {copiedShareLink
                  ? ar
                    ? 'تم نسخ رابط المتجر ببياناتك!'
                    : 'Share Link Copied!'
                  : ar
                    ? 'نسخ رابط المتجر جاهز للعملاء'
                    : 'Copy Customer Store Link'}
              </span>
            </button>
            <button type="button" onClick={handleCopyConfig} className="btn-secondary px-3.5 py-2 text-xs">
              {copiedConfig ? <Check className="w-3.5 h-3.5 text-brand-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedConfig ? (ar ? 'تم النسخ' : 'Copied') : ar ? 'نسخ JSON' : 'Copy JSON'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'اسم المنصة / المتجر' : 'Store Name'}</label>
            <input
              type="text"
              value={state.profile.storeNameAr}
              onChange={(e) => onUpdateProfile({ storeNameAr: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'اسم المعلم' : 'Teacher Name'}</label>
            <input
              type="text"
              value={state.profile.teacherNameAr}
              onChange={(e) => onUpdateProfile({ teacherNameAr: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'رقم الواتساب (مع 968)' : 'WhatsApp (with 968)'}</label>
            <input
              type="tel"
              inputMode="tel"
              value={state.profile.whatsappNumber}
              onChange={(e) => onUpdateProfile({ whatsappNumber: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-latin text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'رقم التحويل السريع (بنك مسقط Alias)' : 'Bank Muscat Mobile Alias'}</label>
            <input
              type="text"
              inputMode="tel"
              value={state.profile.bankAlias}
              onChange={(e) => onUpdateProfile({ bankAlias: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-latin text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'رابط الدفع الإلكتروني (ثواني Pay — اختياري)' : 'Thawani Pay Link (Optional)'}</label>
            <input
              type="url"
              placeholder="https://pay.thawani.om/..."
              value={state.profile.thawaniLink}
              onChange={(e) => onUpdateProfile({ thawaniLink: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-latin text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'حساب إنستغرام / تيك توك' : 'Instagram / TikTok Handle'}</label>
            <input
              type="text"
              value={state.profile.instagramHandle}
              onChange={(e) => onUpdateProfile({ instagramHandle: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-latin text-ink"
            />
          </div>
        </div>
      </section>

      {/* Product Catalog Manager */}
      <section className="surface p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-ink">{ar ? 'إدارة المنتجات والأسعار' : 'Product Catalog Manager'}</h2>
            <p className="text-xs text-slate-500">
              {ar ? 'عدّل أسعار أي منتج بالريال العماني أو أضف مذكراتك الخاصة فوراً' : 'Edit OMR prices inline or add your own study packs'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddProd((s) => !s)}
            className="btn-primary px-3.5 py-2 text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{ar ? 'إضافة منتج جديد' : 'Add Product'}</span>
          </button>
        </div>

        {showAddProd && (
          <form
            onSubmit={handleCreateProduct}
            className="rounded-xl bg-canvas border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'عنوان المنتج' : 'Product Title'}</label>
              <input
                type="text"
                required
                placeholder={ar ? 'مثال: ملخص الوحدة الثالثة صف 11' : 'e.g., Grade 11 Unit 3 Summary'}
                value={pTitle}
                onChange={(e) => setPTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'الصف' : 'Grade'}</label>
              <input
                type="text"
                value={pGrade}
                onChange={(e) => setPGrade(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'السعر (ر.ع)' : 'Price (OMR)'}</label>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0.5"
                required
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold font-latin text-ink"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'الصيغة' : 'Format'}</label>
              <select
                value={pFormat}
                onChange={(e) => setPFormat(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs text-ink"
              >
                <option value="PDF">PDF</option>
                <option value="PPTX + PDF">PPTX + PDF</option>
                <option value="Excel + PDF">Excel + PDF</option>
                <option value="Word + PDF">Word + PDF</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'التصنيف' : 'Category'}</label>
              <select
                value={pCat}
                onChange={(e) => setPCat(e.target.value as ProductCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs text-ink"
              >
                <option value="summaries">{ar ? 'ملخصات' : 'Summaries'}</option>
                <option value="exams">{ar ? 'اختبارات' : 'Exams'}</option>
                <option value="slides">{ar ? 'بوربوينت' : 'Slides'}</option>
                <option value="teachers">{ar ? 'للمعلمين' : 'Teachers'}</option>
              </select>
            </div>
            <div className="sm:col-span-6">
              <label className="block text-xs font-semibold text-ink-soft mb-1">
                {ar ? 'رابط ملف Google Drive للتسليم (اختياري)' : 'Google Drive Delivery Link (Optional)'}
              </label>
              <input
                type="url"
                placeholder="https://drive.google.com/..."
                value={pDeliveryLink}
                onChange={(e) => setPDeliveryLink(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-latin text-ink"
              />
            </div>
            <div className="sm:col-span-3">
              <button type="submit" className="btn-brand w-full py-2 px-3 text-xs sm:text-sm">
                {ar ? 'إضافة للمتجر' : 'Save Product'}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-100">
          {state.products.map((prod) => (
            <div key={prod.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold truncate ${prod.active ? 'text-ink' : 'text-slate-400 line-through'}`}>
                    {ar ? prod.titleAr : prod.titleEn}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {ar ? prod.gradeAr : prod.gradeEn} • {prod.format}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  min="0.5"
                  value={prod.price}
                  onChange={(e) =>
                    onUpdateProductPrice(prod.id, Math.max(0.5, Number.parseFloat(e.target.value) || prod.price))
                  }
                  className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold font-latin text-center text-ink"
                />
                <span className="text-xs text-slate-400">{ar ? 'ر.ع' : 'OMR'}</span>
                <button
                  type="button"
                  onClick={() => onToggleProduct(prod.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    prod.active
                      ? 'bg-brand-50 text-brand-700 border border-brand-200'
                      : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}
                >
                  {prod.active ? (ar ? 'معروض' : 'Active') : ar ? 'مخفي' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteProduct(prod.id)}
                  className="p-1.5 text-slate-400 hover:text-accent-600 cursor-pointer"
                  aria-label={ar ? 'حذف المنتج' : 'Delete product'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Orders Ledger + Manual Sale Entry */}
      <section className="surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-brand-700" />
            <h2 className="text-base font-bold text-ink">
              {ar ? `سجل الطلبات والحجوزات (${state.orders.length})` : `Orders & Bookings (${state.orders.length})`}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowManualSale((s) => !s)}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{ar ? 'تسجيل عملية بيع مباشرة' : 'Log Direct Sale'}</span>
            </button>
            {hasSampleOrders && (
              <button
                type="button"
                onClick={onClearSampleOrders}
                className="btn-secondary px-3 py-1.5 text-xs text-accent-700 border-accent-200"
              >
                <span>{ar ? 'مسح الطلبات التجريبية' : 'Clear Sample Orders'}</span>
              </button>
            )}
          </div>
        </div>

        {showManualSale && (
          <form
            onSubmit={handleLogManualSale}
            className="rounded-xl bg-canvas border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'اسم العميل / الطالب' : 'Customer Name'}</label>
              <input
                type="text"
                required
                placeholder={ar ? 'مثال: ولي أمر طالب صف 12' : 'Customer name...'}
                value={saleCustomer}
                onChange={(e) => setSaleCustomer(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'المنتج / الخدمة المباعة' : 'Item Sold'}</label>
              <input
                type="text"
                required
                placeholder={ar ? 'مثال: حصة مراجعة + مذكرة PDF' : 'Item or session...'}
                value={saleItem}
                onChange={(e) => setSaleItem(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink-soft mb-1">{ar ? 'المبلغ (ر.ع)' : 'Amount'}</label>
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0.5"
                required
                value={saleAmount}
                onChange={(e) => setSaleAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold font-latin text-ink"
              />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="btn-brand w-full py-2 px-3 text-xs sm:text-sm">
                {ar ? 'تسجيل' : 'Record'}
              </button>
            </div>
          </form>
        )}

        {state.orders.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            {ar ? 'لا توجد طلبات مسجلة بعد — شارك رابط المتجر لتبدأ أول مبيعاتك!' : 'No orders yet — share your store link to land your first sale!'}
          </p>
        ) : (
          <div className="space-y-2.5">
            {state.orders.map((ord) => (
              <div
                key={ord.id}
                className="rounded-xl border border-slate-200 bg-canvas p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold font-latin text-xs px-2 py-0.5 rounded bg-white border border-slate-200 text-brand-800">
                      {ord.code}
                    </span>
                    <span className="text-sm font-bold text-ink">{ord.customerName}</span>
                    <span className="text-xs font-latin text-slate-500">{ord.customerPhone}</span>
                  </div>
                  <p className="text-xs text-ink-soft mt-1">{ord.summary}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-bold font-latin text-brand-800">
                    {formatOMR(ord.totalOMR, state.lang, 3)}
                  </span>
                  <select
                    value={ord.status}
                    onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value as OrderRecord['status'])}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink"
                  >
                    <option value="new">{ar ? 'جديد' : 'New'}</option>
                    <option value="paid">{ar ? 'تم الدفع' : 'Paid'}</option>
                    <option value="delivered">{ar ? 'تم التسليم' : 'Delivered'}</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onDeleteOrder(ord.id)}
                    className="p-1.5 text-slate-400 hover:text-accent-600 cursor-pointer"
                    aria-label={ar ? 'حذف الطلب' : 'Delete order'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 14-Day Launch & Profit Checklist */}
      <section className="surface p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-ink">
            {ar ? 'خطة الانطلاق وتحقيق أول 100 ريال خلال 14 يوماً' : '14-Day Launch & First 100 OMR Playbook'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {ar
              ? 'خطوات عملية واقعية مصممة خصيصاً لمعلم في سلطنة عُمان بدون رأس مال أو اشتراكات شهرية'
              : 'Practical zero-capital launch checklist built specifically for a teacher in Oman'}
          </p>
        </div>

        <div className="space-y-2.5">
          {LAUNCH_PLAYBOOK.map((step) => {
            const done = state.completedPlaybookIds.includes(step.id)
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onTogglePlaybookStep(step.id)}
                className={`w-full text-start rounded-xl border p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                  done
                    ? 'border-brand-300 bg-brand-50/60'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    done ? 'bg-brand-700 text-white' : 'border-2 border-slate-300'
                  }`}
                >
                  {done && <CheckCircle2 className="w-4 h-4" />}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-canvas border border-slate-200 text-brand-700">
                      {ar ? step.dayLabelAr : step.dayLabelEn}
                    </span>
                    <span className={`text-sm font-bold ${done ? 'line-through text-slate-500' : 'text-ink'}`}>
                      {ar ? step.titleAr : step.titleEn}
                    </span>
                  </div>
                  <p className="text-xs text-ink-soft mt-1 leading-relaxed">
                    {ar ? step.detailAr : step.detailEn}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
