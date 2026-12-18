import { useState } from 'react'
import { CheckCircle2, FileSpreadsheet, MessageCircle, Presentation, Sparkles } from 'lucide-react'
import type { ItqanState, OrderRecord } from '../types.ts'
import { buildWhatsAppUrl, formatOMR, makeOrderCode, roundOMR, uid } from '../utils/format.ts'
import { AnimatedNumber } from './HorizonMotion.tsx'

interface DesignServiceViewProps {
  state: ItqanState
  onCreateOrder: (order: OrderRecord) => void
}

type ServiceKind = 'pptx' | 'worksheet' | 'report' | 'portfolio'

const SERVICE_TYPES: {
  id: ServiceKind
  titleAr: string
  titleEn: string
  baseOMR: number
  perUnitOMR: number
  unitAr: string
  unitEn: string
  min: number
  max: number
  defaultUnits: number
}[] = [
  {
    id: 'pptx',
    titleAr: 'عرض بوربوينت تعليمي احترافي',
    titleEn: 'Educational PowerPoint Deck',
    baseOMR: 3.0,
    perUnitOMR: 0.4,
    unitAr: 'شريحة',
    unitEn: 'slides',
    min: 6,
    max: 35,
    defaultUnits: 12,
  },
  {
    id: 'worksheet',
    titleAr: 'أوراق عمل واختبارات منسقة للطباعة',
    titleEn: 'Formatted Worksheets & Quizzes',
    baseOMR: 2.0,
    perUnitOMR: 0.5,
    unitAr: 'صفحة',
    unitEn: 'pages',
    min: 2,
    max: 20,
    defaultUnits: 6,
  },
  {
    id: 'report',
    titleAr: 'تنسيق بحث / تقرير مدرسي أو جامعي',
    titleEn: 'School / University Report Layout',
    baseOMR: 2.5,
    perUnitOMR: 0.35,
    unitAr: 'صفحة',
    unitEn: 'pages',
    min: 4,
    max: 30,
    defaultUnits: 10,
  },
  {
    id: 'portfolio',
    titleAr: 'تصميم ملف إنجاز إلكتروني (معلم / طالب)',
    titleEn: 'Digital Achievement Portfolio',
    baseOMR: 5.0,
    perUnitOMR: 0.4,
    unitAr: 'قسم',
    unitEn: 'sections',
    min: 5,
    max: 20,
    defaultUnits: 8,
  },
]

export function DesignServiceView({ state, onCreateOrder }: DesignServiceViewProps) {
  const ar = state.lang === 'ar'
  const [kind, setKind] = useState<ServiceKind>('pptx')
  const [units, setUnits] = useState(12)
  const [urgent24h, setUrgent24h] = useState(false)
  const [includeInfographics, setIncludeInfographics] = useState(true)
  const [editableSource, setEditableSource] = useState(true)
  const [clientName, setClientName] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [topic, setTopic] = useState('')
  const [confirmed, setConfirmed] = useState<OrderRecord | null>(null)

  const currentService = SERVICE_TYPES.find((s) => s.id === kind) ?? SERVICE_TYPES[0]

  const baseTotal = currentService.baseOMR + units * currentService.perUnitOMR
  const infographicsFee = includeInfographics ? 1.5 : 0
  const editableFee = editableSource ? 1.0 : 0
  const urgentFee = urgent24h ? 2.5 : 0
  const quoteOMR = roundOMR(baseTotal + infographicsFee + editableFee + urgentFee)

  function handleSelectKind(nextKind: ServiceKind) {
    const found = SERVICE_TYPES.find((s) => s.id === nextKind)!
    setKind(nextKind)
    setUnits(found.defaultUnits)
    setConfirmed(null)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!clientName.trim() || !clientPhone.trim() || !topic.trim()) return

    const code = makeOrderCode()
    const urgentTag = urgent24h ? (ar ? ' [تسليم 24 ساعة]' : ' [24h Express]') : ''
    const summary = `${ar ? currentService.titleAr : currentService.titleEn} (${units} ${
      ar ? currentService.unitAr : currentService.unitEn
    }) — ${topic.trim()}${urgentTag}`

    const record: OrderRecord = {
      id: uid('ord'),
      code,
      customerName: clientName.trim(),
      customerPhone: clientPhone.trim(),
      type: 'design',
      summary,
      totalOMR: quoteOMR,
      paymentMethod: 'bank_transfer',
      status: 'new',
      createdAt: new Date().toISOString(),
    }

    onCreateOrder(record)
    setConfirmed(record)
  }

  return (
    <div className="space-y-6">
      <section className="surface p-5 sm:p-6">
        <div className="mb-5">
          <h1 className="text-lg sm:text-xl font-bold text-ink">
            {ar ? 'حاسبة طلب تصميم العروض والملفات التعليمية' : 'Custom Educational Design Quote Calculator'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {ar
              ? 'احصل على تسعيرة فورية شفافة بالريال العماني لتصميم عروض البوربوينت، أوراق العمل، وملفات الإنجاز'
              : 'Get an instant transparent OMR quote for lesson decks, formatted worksheets, and portfolios'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SERVICE_TYPES.map((s) => {
                const active = s.id === kind
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectKind(s.id)}
                    className={`rounded-xl border p-3.5 text-start transition-colors cursor-pointer ${
                      active
                        ? 'border-brand-700 bg-brand-50/70 text-brand-900'
                        : 'border-slate-200 bg-white text-ink-soft hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {s.id === 'pptx' ? (
                        <Presentation className="w-4 h-4 text-brand-600 shrink-0" />
                      ) : (
                        <FileSpreadsheet className="w-4 h-4 text-brand-600 shrink-0" />
                      )}
                      <span className="text-xs sm:text-sm font-bold text-ink">
                        {ar ? s.titleAr : s.titleEn}
                      </span>
                    </div>
                    <p className="text-[11px] font-latin text-slate-500">
                      {ar
                        ? `يبدأ من ${formatOMR(s.baseOMR + s.min * s.perUnitOMR, state.lang, 2)}`
                        : `From ${formatOMR(s.baseOMR + s.min * s.perUnitOMR, state.lang, 2)}`}
                    </p>
                  </button>
                )
              })}
            </div>

            <div className="rounded-xl border border-slate-200 bg-canvas p-4">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-ink-soft">
                  {ar ? `عدد الـ ${currentService.unitAr}` : `Number of ${currentService.unitEn}`}
                </span>
                <strong className="font-latin text-base text-brand-800">
                  {units} {ar ? currentService.unitAr : currentService.unitEn}
                </strong>
              </div>
              <input
                type="range"
                min={currentService.min}
                max={currentService.max}
                step={1}
                value={units}
                onChange={(e) => setUnits(Number(e.target.value))}
                className="horizon-range w-full"
              />
            </div>

            <div className="space-y-2.5">
              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 cursor-pointer">
                <span className="text-xs sm:text-sm font-medium text-ink">
                  {ar ? 'إضافة مخططات إنفوجرافيك ورسوم توضيحية' : 'Add visual diagrams & infographics'}
                </span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs font-bold font-latin text-brand-700">+1.500</span>
                  <input
                    type="checkbox"
                    checked={includeInfographics}
                    onChange={(e) => setIncludeInfographics(e.target.checked)}
                    className="w-4 h-4 accent-brand-700"
                  />
                </div>
              </label>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 cursor-pointer">
                <span className="text-xs sm:text-sm font-medium text-ink">
                  {ar ? 'تسليم الملف المفتوح القابل للتعديل (PPTX / Word) + PDF' : 'Editable source file + print PDF'}
                </span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs font-bold font-latin text-brand-700">+1.000</span>
                  <input
                    type="checkbox"
                    checked={editableSource}
                    onChange={(e) => setEditableSource(e.target.checked)}
                    className="w-4 h-4 accent-brand-700"
                  />
                </div>
              </label>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 cursor-pointer">
                <span className="text-xs sm:text-sm font-medium text-ink">
                  {ar ? 'تسليم مستعجل خلال 24 ساعة (بدلاً من 3 أيام)' : 'Express 24-hour delivery'}
                </span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs font-bold font-latin text-accent-600">+2.500</span>
                  <input
                    type="checkbox"
                    checked={urgent24h}
                    onChange={(e) => setUrgent24h(e.target.checked)}
                    className="w-4 h-4 accent-accent-500"
                  />
                </div>
              </label>
            </div>
          </div>

          {/* Live Quote & Order Box */}
          <div className="lg:col-span-5 rounded-2xl border border-brand-200 bg-gradient-to-b from-brand-50/80 to-white p-5 flex flex-col justify-between gap-4">
            {confirmed ? (
              <div className="text-center space-y-4 my-auto py-4">
                <div className="w-11 h-11 rounded-2xl bg-white border border-brand-200 text-brand-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-ink">
                    {ar ? `تم تسجيل طلب التصميم (${confirmed.code})` : `Design Request Logged (${confirmed.code})`}
                  </h2>
                  <p className="text-xs text-ink-soft mt-1">{confirmed.summary}</p>
                  <p className="text-lg font-bold font-latin text-brand-800 mt-2">
                    {formatOMR(confirmed.totalOMR, state.lang, 3)}
                  </p>
                </div>
                <a
                  href={buildWhatsAppUrl(
                    state.profile.whatsappNumber,
                    `السلام عليكم، أرغب بطلب خدمة التصميم (${confirmed.code}):\nالاسم: ${confirmed.customerName}\nالتفاصيل: ${confirmed.summary}\nالتكلفة التقديرية: ${confirmed.totalOMR.toFixed(3)} ر.ع`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary w-full py-3 px-4 text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{ar ? 'إرسال تفاصيل المحتوى عبر واتساب' : 'Send Content Brief on WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmed(null)}
                  className="btn-secondary w-full py-2 text-xs"
                >
                  {ar ? 'حساب طلب جديد' : 'New Quote'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between border-b border-brand-200 pb-3">
                  <span className="text-xs font-bold text-brand-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-brand-700" />
                    {ar ? 'التسعيرة الفورية' : 'Instant Quote'}
                  </span>
                  <span className="text-2xl font-bold text-brand-800">
                    <AnimatedNumber
                      value={quoteOMR}
                      decimals={3}
                      prefix={ar ? '' : 'OMR '}
                      suffix={ar ? ' ر.ع' : ''}
                    />
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-ink-soft mb-1">
                      {ar ? 'موضوع الدرس أو التقرير' : 'Topic / Title'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={ar ? 'مثال: عرض درس التفاعلات الكيميائية صف 10' : 'e.g., Grade 10 Chemistry lesson deck'}
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-soft mb-1">
                      {ar ? 'اسمك الكريم' : 'Your Name'}
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-soft mb-1">
                      {ar ? 'رقم الواتساب' : 'WhatsApp Number'}
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      required
                      placeholder="9XXXXXXX"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-latin text-ink"
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full py-3 px-4 text-sm">
                  <MessageCircle className="w-4 h-4" />
                  <span>{ar ? 'اعتماد الطلب وإرساله الآن' : 'Confirm Design Order'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
