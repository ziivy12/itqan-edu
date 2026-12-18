import { useState } from 'react'
import { Calendar, Check, CheckCircle2, Clock, MessageCircle, Users } from 'lucide-react'
import { TUTORING_PACKAGES } from '../data/catalog.ts'
import type { ItqanState, OrderRecord } from '../types.ts'
import { buildWhatsAppUrl, formatOMR, makeOrderCode, uid } from '../utils/format.ts'
import { TiltCard } from './HorizonMotion.tsx'

interface TutoringViewProps {
  state: ItqanState
  onCreateBooking: (order: OrderRecord) => void
}

const GRADES = [
  { ar: 'الصف 5', en: 'Grade 5' },
  { ar: 'الصف 6', en: 'Grade 6' },
  { ar: 'الصف 7', en: 'Grade 7' },
  { ar: 'الصف 8', en: 'Grade 8' },
  { ar: 'الصف 9', en: 'Grade 9' },
  { ar: 'الصف 10', en: 'Grade 10' },
  { ar: 'الصف 11', en: 'Grade 11' },
  { ar: 'الصف 12 (دبلوم)', en: 'Grade 12 (Diploma)' },
]
const TIME_SLOTS = [
  { ar: '4:30 مساءً', en: '4:30 PM' },
  { ar: '6:00 مساءً', en: '6:00 PM' },
  { ar: '7:30 مساءً', en: '7:30 PM' },
  { ar: '9:00 مساءً', en: '9:00 PM' },
]
const DAYS = [
  { ar: 'الأحد', en: 'Sun' },
  { ar: 'الاثنين', en: 'Mon' },
  { ar: 'الثلاثاء', en: 'Tue' },
  { ar: 'الأربعاء', en: 'Wed' },
  { ar: 'الخميس', en: 'Thu' },
  { ar: 'السبت', en: 'Sat' },
]

export function TutoringView({ state, onCreateBooking }: TutoringViewProps) {
  const ar = state.lang === 'ar'
  const [selectedPkgId, setSelectedPkgId] = useState(TUTORING_PACKAGES[0].id)
  const [studentName, setStudentName] = useState('')
  const [phone, setPhone] = useState('')
  const [gradeIdx, setGradeIdx] = useState(7)
  const [subject, setSubject] = useState('')
  const [dayIdx, setDayIdx] = useState(1)
  const [slotIdx, setSlotIdx] = useState(1)
  const [confirmed, setConfirmed] = useState<OrderRecord | null>(null)

  const activePkg = TUTORING_PACKAGES.find((p) => p.id === selectedPkgId) ?? TUTORING_PACKAGES[0]
  const gradeLabel = ar ? GRADES[gradeIdx].ar : GRADES[gradeIdx].en
  const dayLabel = ar ? DAYS[dayIdx].ar : DAYS[dayIdx].en
  const slotLabel = ar ? TIME_SLOTS[slotIdx].ar : TIME_SLOTS[slotIdx].en

  function handleBook(e: React.FormEvent) {
    e.preventDefault()
    if (!studentName.trim() || !phone.trim()) return

    const code = makeOrderCode()
    const summary = `${ar ? activePkg.titleAr : activePkg.titleEn} — ${gradeLabel}${
      subject.trim() ? ` (${subject.trim()})` : ''
    } — ${dayLabel} ${slotLabel}`

    const record: OrderRecord = {
      id: uid('ord'),
      code,
      customerName: studentName.trim(),
      customerPhone: phone.trim(),
      type: 'tutoring',
      summary,
      totalOMR: activePkg.price,
      paymentMethod: 'bank_transfer',
      status: 'new',
      createdAt: new Date().toISOString(),
    }

    onCreateBooking(record)
    setConfirmed(record)
  }

  return (
    <div className="space-y-6">
      <section className="surface p-5 sm:p-6">
        <div className="mb-5">
          <h1 className="text-lg sm:text-xl font-bold text-ink">
            {ar ? 'حجز حصص المراجعة والدروس الخصوصية أونلاين' : 'Online Revision & Private Tutoring Booking'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {ar
              ? 'حصص مباشرة تفاعلية عبر Zoom أو Teams مع شرح مبسط وحل نماذج اختبارات حقيقية'
              : 'Live interactive Zoom/Teams sessions focused on real Omani exam mastery'}
          </p>
        </div>

        {/* 3 Tutoring Packages with Tilt */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TUTORING_PACKAGES.map((pkg) => {
            const active = pkg.id === selectedPkgId
            return (
              <TiltCard key={pkg.id} className="rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPkgId(pkg.id)
                    setConfirmed(null)
                  }}
                  className={`w-full h-full text-start rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer ${
                    active
                      ? 'border-brand-700 bg-brand-50/70 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          active ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {ar ? pkg.badgeAr : pkg.badgeEn}
                      </span>
                      <Users className="w-4 h-4 text-brand-600" />
                    </div>

                    <h2 className="text-base font-bold text-ink">{ar ? pkg.titleAr : pkg.titleEn}</h2>
                    <p className="text-xs text-ink-soft leading-relaxed">
                      {ar ? pkg.descAr : pkg.descEn}
                    </p>

                    <ul className="space-y-1.5 pt-1">
                      {(ar ? pkg.featuresAr : pkg.featuresEn).map((feat, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                          <Check className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-200/80 flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold font-latin text-brand-800">
                      {pkg.price.toFixed(3)}
                    </span>
                    <span className="text-xs text-slate-500">{ar ? pkg.unitAr : pkg.unitEn}</span>
                  </div>
                </button>
              </TiltCard>
            )
          })}
        </div>
      </section>

      {/* Booking Form */}
      <section className="surface p-5 sm:p-6">
        {confirmed ? (
          <div className="max-w-xl mx-auto text-center space-y-4 py-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-ink">
                {ar ? `تم تسجيل حجزك بنجاح (${confirmed.code})` : `Booking Registered (${confirmed.code})`}
              </h2>
              <p className="text-xs sm:text-sm text-ink-soft mt-1">{confirmed.summary}</p>
              <p className="text-sm font-bold font-latin text-brand-700 mt-2">
                {formatOMR(confirmed.totalOMR, state.lang, 3)}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <a
                href={buildWhatsAppUrl(
                  state.profile.whatsappNumber,
                  `السلام عليكم، أرغب بتأكيد حجز الحصة (${confirmed.code}):\nالطالب: ${confirmed.customerName}\nالتفاصيل: ${confirmed.summary}\nالرسوم: ${confirmed.totalOMR.toFixed(3)} ر.ع`,
                )}
                target="_blank"
                rel="noreferrer"
                className="btn-primary px-5 py-3 text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{ar ? 'تأكيد الموعد عبر واتساب الآن' : 'Confirm Slot on WhatsApp'}</span>
              </a>
              <button
                type="button"
                onClick={() => setConfirmed(null)}
                className="btn-secondary px-4 py-3 text-sm"
              >
                {ar ? 'حجز موعد آخر' : 'Book Another'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBook} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-base font-bold text-ink">
                {ar ? 'بيانات الطالب والموعد المناسب' : 'Student Details & Preferred Slot'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-ink-soft mb-1">
                    {ar ? 'اسم الطالب / ولي الأمر' : 'Student or Parent Name'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={ar ? 'الاسم...' : 'Full name...'}
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink"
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
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-latin text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-soft mb-1">
                    {ar ? 'الصف الدراسي' : 'Grade'}
                  </label>
                  <select
                    value={gradeIdx}
                    onChange={(e) => setGradeIdx(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink"
                  >
                    {GRADES.map((g, i) => (
                      <option key={g.en} value={i}>
                        {ar ? g.ar : g.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-soft mb-1">
                    {ar ? 'المادة / الوحدة المطلوبة' : 'Subject / Unit'}
                  </label>
                  <input
                    type="text"
                    placeholder={ar ? 'مثال: مراجعة الوحدة الثانية...' : 'e.g., Unit 2 revision...'}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-2 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-brand-600" />
                  <span>{ar ? 'اليوم المفضل' : 'Preferred Day'}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((d, idx) => (
                    <button
                      key={d.en}
                      type="button"
                      onClick={() => setDayIdx(idx)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                        dayIdx === idx
                          ? 'border-brand-700 bg-brand-50 text-brand-800'
                          : 'border-slate-200 bg-white text-ink-soft'
                      }`}
                    >
                      {ar ? d.ar : d.en}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-2 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-brand-600" />
                  <span>{ar ? 'الوقت المسائي (بتوقيت مسقط)' : 'Evening Slot (Muscat Time)'}</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot, idx) => (
                    <button
                      key={slot.en}
                      type="button"
                      onClick={() => setSlotIdx(idx)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                        slotIdx === idx
                          ? 'border-brand-700 bg-brand-50 text-brand-800'
                          : 'border-slate-200 bg-white text-ink-soft'
                      }`}
                    >
                      {ar ? slot.ar : slot.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-brand-200 bg-brand-50/50 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-brand-900">
                  {ar ? 'ملخص الحجز' : 'Booking Summary'}
                </h3>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-600">{ar ? 'الباقة:' : 'Package:'}</dt>
                    <dd className="font-bold text-ink text-end">{ar ? activePkg.titleAr : activePkg.titleEn}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-600">{ar ? 'الصف:' : 'Grade:'}</dt>
                    <dd className="font-semibold text-ink">{gradeLabel}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-600">{ar ? 'الموعد:' : 'Slot:'}</dt>
                    <dd className="font-semibold text-ink">
                      {dayLabel} • {slotLabel}
                    </dd>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-brand-200 text-sm">
                    <dt className="font-bold text-ink">{ar ? 'الرسوم:' : 'Fee:'}</dt>
                    <dd className="font-bold font-latin text-brand-800">
                      {formatOMR(activePkg.price, state.lang, 3)}
                    </dd>
                  </div>
                </dl>
              </div>

              <button type="submit" className="btn-primary w-full py-3 px-4 text-sm">
                <MessageCircle className="w-4 h-4" />
                <span>{ar ? 'تثبيت الحجز الآن' : 'Reserve Session'}</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
