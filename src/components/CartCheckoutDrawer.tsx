import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Landmark,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react'
import type {
  CartItem,
  Lang,
  OrderPaymentMethod,
  OrderRecord,
  Product,
  StoreProfile,
} from '../types.ts'
import { buildWhatsAppUrl, formatOMR, makeOrderCode, roundOMR, uid } from '../utils/format.ts'
import { AnimatedNumber } from './HorizonMotion.tsx'

interface CartCheckoutDrawerProps {
  open: boolean
  onClose: () => void
  cart: CartItem[]
  products: Product[]
  profile: StoreProfile
  lang: Lang
  onUpdateQty: (productId: string, delta: number) => void
  onRemoveItem: (productId: string) => void
  onClearCart: () => void
  onCompleteOrder: (order: OrderRecord) => void
}

export function CartCheckoutDrawer({
  open,
  onClose,
  cart,
  products,
  profile,
  lang,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onCompleteOrder,
}: CartCheckoutDrawerProps) {
  const ar = lang === 'ar'
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<OrderPaymentMethod>('bank_transfer')
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null)
  const [copiedAlias, setCopiedAlias] = useState(false)

  if (!open) return null

  const items = cart
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId)
      return product ? { product, qty: ci.qty } : null
    })
    .filter((x): x is { product: Product; qty: number } => Boolean(x))

  const subtotal = roundOMR(items.reduce((sum, i) => sum + i.product.price * i.qty, 0))
  const totalCount = items.reduce((sum, i) => sum + i.qty, 0)
  const qualifiesDiscount = totalCount >= profile.bundleThreshold
  const discount = qualifiesDiscount ? roundOMR((subtotal * profile.bundleDiscountPct) / 100) : 0
  const grandTotal = roundOMR(Math.max(0, subtotal - discount))

  function handleCopyAlias() {
    navigator.clipboard?.writeText(profile.bankAlias).catch(() => {})
    setCopiedAlias(true)
    setTimeout(() => setCopiedAlias(false), 2000)
  }

  function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault()
    if (items.length === 0 || !customerName.trim()) return

    const code = makeOrderCode()
    const summaryText = items
      .map((i) => `${ar ? i.product.titleAr : i.product.titleEn} (×${i.qty})`)
      .join(' + ')

    const record: OrderRecord = {
      id: uid('ord'),
      code,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim() || '-',
      type: 'store',
      summary: summaryText,
      totalOMR: grandTotal,
      paymentMethod,
      status: 'new',
      createdAt: new Date().toISOString(),
    }

    onCompleteOrder(record)
    setConfirmedOrder(record)
    onClearCart()
  }

  function buildConfirmationWaMessage(order: OrderRecord): string {
    const payLabel =
      order.paymentMethod === 'bank_transfer'
        ? 'تحويل بنك مسقط السريع'
        : order.paymentMethod === 'thawani'
          ? 'رابط الدفع (ثواني)'
          : 'التنسيق عبر واتساب'
    return [
      `السلام عليكم، أرغب بتأكيد طلبي من ${profile.storeNameAr}`,
      `رقم الطلب: ${order.code}`,
      `الاسم: ${order.customerName}`,
      `المنتجات: ${order.summary}`,
      `الإجمالي: ${order.totalOMR.toFixed(3)} ر.ع`,
      `طريقة الدفع: ${payLabel}`,
      `سأرفق إيصال التحويل لاستلام الملفات فوراً.`,
    ].join('\n')
  }

  function handleCloseReset() {
    setConfirmedOrder(null)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={ar ? 'سلة المشتريات وإتمام الطلب' : 'Cart & Checkout'}
      onClick={handleCloseReset}
    >
      <motion.div
        initial={{ x: ar ? -60 : 60, opacity: 0.7 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="w-full max-w-md bg-white h-full overflow-y-auto shadow-float border-s border-slate-200 p-5 sm:p-6 flex flex-col justify-between gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-brand-700" />
              <h2 className="text-lg font-bold text-ink">
                {confirmedOrder
                  ? ar
                    ? 'تم تجهيز طلبك بنجاح'
                    : 'Order Ready for Confirmation'
                  : ar
                    ? `سلة المشتريات (${totalCount})`
                    : `Your Cart (${totalCount})`}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCloseReset}
              className="w-9 h-9 rounded-lg border border-slate-200 text-slate-500 hover:text-ink flex items-center justify-center cursor-pointer"
              aria-label={ar ? 'إغلاق' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {confirmedOrder ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4 space-y-2">
                <div className="flex items-center gap-2 text-brand-800 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-brand-600" />
                  <span>
                    {ar ? `رقم الطلب: ${confirmedOrder.code}` : `Order ID: ${confirmedOrder.code}`}
                  </span>
                </div>
                <p className="text-xs text-ink-soft leading-relaxed">{confirmedOrder.summary}</p>
                <div className="pt-2 border-t border-brand-200/70 flex justify-between text-sm font-bold text-ink">
                  <span>{ar ? 'المبلغ المستحق' : 'Amount Due'}</span>
                  <span className="font-latin text-brand-800">
                    {formatOMR(confirmedOrder.totalOMR, lang, 3)}
                  </span>
                </div>
              </div>

              {confirmedOrder.paymentMethod === 'bank_transfer' && (
                <div className="rounded-xl border border-slate-200 bg-canvas p-4 space-y-2.5">
                  <p className="text-xs font-bold text-ink">
                    {ar ? `بيانات التحويل — ${profile.bankNameAr}` : `Transfer Details — ${profile.bankNameEn}`}
                  </p>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-slate-200 px-3 py-2">
                    <span className="font-bold font-latin text-sm text-ink">{profile.bankAlias}</span>
                    <button
                      type="button"
                      onClick={handleCopyAlias}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 cursor-pointer"
                    >
                      {copiedAlias ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedAlias ? (ar ? 'تم النسخ' : 'Copied') : ar ? 'نسخ الرقم' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {ar
                      ? 'بعد التحويل الفوري، اضغط زر الواتساب أدناه لإرسال الإيصال واستلام رابط التحميل خلال دقائق.'
                      : 'After transferring, tap WhatsApp below to send your receipt and receive instant download links.'}
                  </p>
                </div>
              )}

              {confirmedOrder.paymentMethod === 'thawani' && profile.thawaniLink && (
                <a
                  href={profile.thawaniLink}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-brand w-full py-3 px-4 text-sm"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>{ar ? 'الدفع بالبطاقة عبر رابط ثواني' : 'Pay by Card via Thawani'}</span>
                  <ExternalLink className="w-4 h-4 rtl:-scale-x-100" />
                </a>
              )}

              <a
                href={buildWhatsAppUrl(profile.whatsappNumber, buildConfirmationWaMessage(confirmedOrder))}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full py-3.5 px-4 text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{ar ? 'إرسال الطلب واستلام الملفات عبر واتساب' : 'Confirm & Receive Files on WhatsApp'}</span>
              </a>

              <button
                type="button"
                onClick={handleCloseReset}
                className="btn-secondary w-full py-2.5 text-xs"
              >
                {ar ? 'العودة للمتجر' : 'Back to Store'}
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <p className="text-sm font-bold text-ink">{ar ? 'السلة فارغة حالياً' : 'Your cart is empty'}</p>
              <p className="text-xs text-slate-500">
                {ar
                  ? `أضف ${profile.bundleThreshold} موارد للحصول على خصم الحزمة ${profile.bundleDiscountPct}% تلقائياً.`
                  : `Add ${profile.bundleThreshold} resources to unlock an automatic ${profile.bundleDiscountPct}% bundle discount.`}
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items with Quantity Controls */}
              <div className="space-y-2.5">
                {items.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="rounded-xl border border-slate-200 bg-canvas p-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-ink leading-snug">
                        {ar ? product.titleAr : product.titleEn}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {product.format} •{' '}
                        <span className="font-latin font-semibold text-brand-700">
                          {formatOMR(product.price * qty, lang, 3)}
                        </span>
                      </p>
                      <div className="inline-flex items-center gap-1.5 mt-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          className="w-6 h-6 rounded-md border border-slate-300 bg-white flex items-center justify-center text-ink hover:bg-slate-50 cursor-pointer"
                          aria-label={ar ? 'إنقاص الكمية' : 'Decrease quantity'}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-latin text-xs font-bold w-5 text-center">{qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          className="w-6 h-6 rounded-md border border-slate-300 bg-white flex items-center justify-center text-ink hover:bg-slate-50 cursor-pointer"
                          aria-label={ar ? 'زيادة الكمية' : 'Increase quantity'}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      className="p-1.5 text-slate-400 hover:text-accent-600 cursor-pointer shrink-0"
                      aria-label={ar ? 'إزالة' : 'Remove'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Bundle Progress */}
              <div className="rounded-xl bg-brand-50 border border-brand-200 px-3.5 py-2.5 text-xs text-brand-900">
                {qualifiesDiscount ? (
                  <span className="font-semibold">
                    {ar
                      ? `ممتاز! تم تفعيل خصم الباقة (${profile.bundleDiscountPct}%) — وفّرت ${formatOMR(discount, lang, 3)}`
                      : `Bundle discount (${profile.bundleDiscountPct}%) unlocked — saved ${formatOMR(discount, lang, 3)}`}
                  </span>
                ) : (
                  <span>
                    {ar
                      ? `أضف ${profile.bundleThreshold - totalCount} منتجاً إضافياً لتحصل على خصم ${profile.bundleDiscountPct}% تلقائياً.`
                      : `Add ${profile.bundleThreshold - totalCount} more item(s) for an automatic ${profile.bundleDiscountPct}% bundle discount.`}
                  </span>
                )}
              </div>

              {/* Totals */}
              <dl className="rounded-xl border border-slate-200 p-3.5 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-600">
                  <dt>{ar ? 'المجموع الفرعي' : 'Subtotal'}</dt>
                  <dd className="font-latin font-semibold">{formatOMR(subtotal, lang, 3)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-brand-700 font-semibold">
                    <dt>{ar ? `خصم الباقة (${profile.bundleDiscountPct}%)` : `Bundle Discount (${profile.bundleDiscountPct}%)`}</dt>
                    <dd className="font-latin">-{formatOMR(discount, lang, 3)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-ink font-bold pt-2 border-t border-slate-200 text-base">
                  <dt>{ar ? 'الإجمالي النهائي' : 'Total'}</dt>
                  <dd className="text-brand-800">
                    <AnimatedNumber
                      value={grandTotal}
                      decimals={3}
                      prefix={ar ? '' : 'OMR '}
                      suffix={ar ? ' ر.ع' : ''}
                    />
                  </dd>
                </div>
              </dl>

              {/* Checkout Form */}
              <form onSubmit={handleSubmitOrder} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink-soft mb-1">
                    {ar ? 'اسم الطالب / ولي الأمر / المعلم' : 'Your Name'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={ar ? 'الاسم الكريم...' : 'Full name...'}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brand-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-soft mb-1">
                    {ar ? 'رقم الواتساب لاستلام الملفات' : 'WhatsApp Number for Instant Delivery'}
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    placeholder="9XXXXXXX"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-latin text-ink focus:border-brand-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-soft mb-1.5">
                    {ar ? 'طريقة الدفع المفضلة في عُمان' : 'Preferred Payment Method'}
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('bank_transfer')}
                      className={`rounded-xl border px-3 py-2.5 text-start flex items-center gap-2.5 text-xs font-semibold cursor-pointer ${
                        paymentMethod === 'bank_transfer'
                          ? 'border-brand-600 bg-brand-50 text-brand-900'
                          : 'border-slate-200 text-ink-soft'
                      }`}
                    >
                      <Landmark className="w-4 h-4 text-brand-600 shrink-0" />
                      <span>{ar ? 'تحويل فوري (بنك مسقط / رقم الهاتف)' : 'Instant Bank Muscat Transfer'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('thawani')}
                      className={`rounded-xl border px-3 py-2.5 text-start flex items-center gap-2.5 text-xs font-semibold cursor-pointer ${
                        paymentMethod === 'thawani'
                          ? 'border-brand-600 bg-brand-50 text-brand-900'
                          : 'border-slate-200 text-ink-soft'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-brand-600 shrink-0" />
                      <span>{ar ? 'رابط دفع إلكتروني (ثواني Pay)' : 'Card Payment Link (Thawani Pay)'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('whatsapp')}
                      className={`rounded-xl border px-3 py-2.5 text-start flex items-center gap-2.5 text-xs font-semibold cursor-pointer ${
                        paymentMethod === 'whatsapp'
                          ? 'border-brand-600 bg-brand-50 text-brand-900'
                          : 'border-slate-200 text-ink-soft'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4 text-brand-600 shrink-0" />
                      <span>{ar ? 'تأكيد الطلب أولاً عبر واتساب' : 'Coordinate Payment via WhatsApp'}</span>
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full py-3.5 px-4 text-sm">
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {ar
                      ? `إتمام الطلب الآن (${formatOMR(grandTotal, lang, 3)})`
                      : `Place Order (${formatOMR(grandTotal, lang, 3)})`}
                  </span>
                </button>
              </form>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
