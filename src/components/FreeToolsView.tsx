import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Award,
  Calculator,
  CalendarRange,
  Check,
  Copy,
  Download,
  Plus,
  Printer,
  ShoppingBag,
  Trash2,
} from 'lucide-react'
import type { ItqanState, TabId } from '../types.ts'
import { AnimatedNumber } from './HorizonMotion.tsx'

interface FreeToolsViewProps {
  state: ItqanState
  onNavigate: (tab: TabId) => void
}

type ToolSubTab = 'gpa' | 'certificate' | 'planner'
type CertThemeId = 'sapphire' | 'omani_emerald' | 'classic_gold'

interface SubjectScore {
  id: string
  name: string
  score: number
}

const DEFAULT_SUBJECTS: SubjectScore[] = [
  { id: 's1', name: 'الرياضيات', score: 88 },
  { id: 's2', name: 'اللغة الإنجليزية', score: 82 },
  { id: 's3', name: 'الفيزياء / العلوم', score: 76 },
  { id: 's4', name: 'اللغة العربية', score: 93 },
  { id: 's5', name: 'التربية الإسلامية', score: 96 },
  { id: 's6', name: 'الدراسات الاجتماعية', score: 90 },
]

const CERT_THEMES: Record<
  CertThemeId,
  {
    labelAr: string
    labelEn: string
    borderHex: string
    accentHex: string
    softBg: string
    borderClass: string
    textClass: string
  }
> = {
  sapphire: {
    labelAr: 'الأزرق الملكي',
    labelEn: 'Royal Sapphire',
    borderHex: '#1d4e89',
    accentHex: '#e0632b',
    softBg: '#eff5fc',
    borderClass: 'border-brand-700',
    textClass: 'text-brand-700',
  },
  omani_emerald: {
    labelAr: 'الأخضر العماني',
    labelEn: 'Omani Emerald',
    borderHex: '#0d6e5d',
    accentHex: '#d95a34',
    softBg: '#eefaf7',
    borderClass: 'border-emerald-800',
    textClass: 'text-emerald-800',
  },
  classic_gold: {
    labelAr: 'الذهبي الكلاسيكي',
    labelEn: 'Classic Gold',
    borderHex: '#92671a',
    accentHex: '#1d4e89',
    softBg: '#fdf8ec',
    borderClass: 'border-amber-700',
    textClass: 'text-amber-800',
  },
}

function getOmanGrade(pct: number, ar: boolean): { letter: string; label: string } {
  if (pct >= 90) return { letter: 'أ', label: ar ? 'ممتاز' : 'Excellent (A)' }
  if (pct >= 80) return { letter: 'ب', label: ar ? 'جيد جداً' : 'Very Good (B)' }
  if (pct >= 65) return { letter: 'ج', label: ar ? 'جيد' : 'Good (C)' }
  if (pct >= 50) return { letter: 'د', label: ar ? 'مقبول' : 'Pass (D)' }
  return { letter: 'هـ', label: ar ? 'يحتاج تقوية عاجلة' : 'Needs Support (E)' }
}

export function FreeToolsView({ state, onNavigate }: FreeToolsViewProps) {
  const ar = state.lang === 'ar'
  const [subTab, setSubTab] = useState<ToolSubTab>('gpa')

  // Tool 1: Omani GPA Calculator
  const [subjects, setSubjects] = useState<SubjectScore[]>(DEFAULT_SUBJECTS)
  const [newSubjName, setNewSubjName] = useState('')
  const [copiedGpa, setCopiedGpa] = useState(false)

  // Tool 2: Printable + Downloadable PNG Certificate Maker
  const [certTheme, setCertTheme] = useState<CertThemeId>('sapphire')
  const [certStudent, setCertStudent] = useState('الطالب المتفوق / سالم بن حمد')
  const [certReason, setCertReason] = useState(
    'لتميزه الدراسي وتفوقه الملحوظ في المادة والتزامه طوال الفصل الدراسي',
  )
  const [certTeacher, setCertTeacher] = useState(state.profile.teacherNameAr)
  const [certSchool, setCertSchool] = useState('سلطنة عُمان — العام الدراسي 2026 / 2027')

  // Tool 3: Exam Schedule Builder
  const [examDays, setExamDays] = useState(7)
  const [hoursPerDay, setHoursPerDay] = useState(3)
  const [planSubjects, setPlanSubjects] = useState('الرياضيات، الفيزياء، اللغة الإنجليزية، اللغة العربية')

  const avgScore =
    subjects.length > 0
      ? subjects.reduce((acc, s) => acc + Math.min(100, Math.max(0, s.score)), 0) / subjects.length
      : 0
  const grade = getOmanGrade(avgScore, ar)
  const weakest = subjects.length > 0 ? [...subjects].sort((a, b) => a.score - b.score)[0] : null

  const gaugeR = 54
  const gaugeCirc = 2 * Math.PI * gaugeR
  const gaugeFill = (Math.min(100, Math.max(0, avgScore)) / 100) * gaugeCirc

  const scheduleRows = (() => {
    const list = planSubjects
      .split(/[،,\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
    const safeList = list.length > 0 ? list : ['المادة الأولى', 'المادة الثانية']
    return Array.from({ length: Math.min(14, Math.max(3, examDays)) }, (_, idx) => {
      const mainSubj = safeList[idx % safeList.length]
      const secondarySubj = safeList[(idx + 1) % safeList.length]
      return {
        day: idx + 1,
        focus: mainSubj,
        review: secondarySubj !== mainSubj ? secondarySubj : ar ? 'حل نموذج اختبار وزاري' : 'Timed Mock Exam',
        hours: hoursPerDay,
      }
    })
  })()

  function addSubject() {
    if (!newSubjName.trim()) return
    setSubjects((prev) => [...prev, { id: `sub-${Date.now()}`, name: newSubjName.trim(), score: 85 }])
    setNewSubjName('')
  }

  function handleCopyGpa() {
    const text = ar
      ? `نسبتي التقديرية: ${avgScore.toFixed(1)}% (تقدير ${grade.letter} - ${grade.label})\nحُسبت مجاناً عبر ${state.profile.storeNameAr}: https://ziivy12.github.io/itqan-edu/`
      : `My Estimated Average: ${avgScore.toFixed(1)}% (${grade.label})\nCalculated free via Itqan Edu: https://ziivy12.github.io/itqan-edu/`
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedGpa(true)
    setTimeout(() => setCopiedGpa(false), 2200)
  }

  function handleDownloadCertificatePng() {
    const theme = CERT_THEMES[certTheme]
    const canvas = document.createElement('canvas')
    canvas.width = 1600
    canvas.height = 1130
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Crisp light paper background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Subtle soft background tint inside frame
    ctx.fillStyle = theme.softBg
    ctx.fillRect(48, 48, canvas.width - 96, canvas.height - 96)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(72, 72, canvas.width - 144, canvas.height - 144)

    // Double geometric border
    ctx.strokeStyle = theme.borderHex
    ctx.lineWidth = 10
    ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96)
    ctx.lineWidth = 3
    ctx.strokeRect(72, 72, canvas.width - 144, canvas.height - 144)

    // Corner decorative squares
    ctx.fillStyle = theme.accentHex
    for (const [cx, cy] of [
      [72, 72],
      [canvas.width - 92, 72],
      [72, canvas.height - 92],
      [canvas.width - 92, canvas.height - 92],
    ]) {
      ctx.fillRect(cx, cy, 20, 20)
    }

    ctx.textAlign = 'center'
    ctx.direction = ar ? 'rtl' : 'ltr'

    // School header
    ctx.fillStyle = theme.borderHex
    ctx.font = '600 32px "IBM Plex Sans Arabic", "Inter", sans-serif'
    ctx.fillText(certSchool, canvas.width / 2, 190)

    // Main title
    ctx.fillStyle = '#0b1f33'
    ctx.font = '700 68px "IBM Plex Sans Arabic", "Inter", sans-serif'
    ctx.fillText(ar ? 'شهادة شكر وتقدير' : 'Certificate of Excellence', canvas.width / 2, 310)

    // Subtitle
    ctx.fillStyle = '#64748b'
    ctx.font = '500 30px "IBM Plex Sans Arabic", "Inter", sans-serif'
    ctx.fillText(
      ar ? 'تُمنح هذه الشهادة بكل فخر واعتزاز إلى' : 'Proudly presented to',
      canvas.width / 2,
      415,
    )

    // Student Name
    ctx.fillStyle = theme.borderHex
    ctx.font = '700 64px "IBM Plex Sans Arabic", "Inter", sans-serif'
    ctx.fillText(certStudent, canvas.width / 2, 530)

    // Accent underline
    ctx.fillStyle = theme.accentHex
    ctx.fillRect(canvas.width / 2 - 220, 565, 440, 6)

    // Achievement reason (wrapped neatly across 2 lines if long)
    ctx.fillStyle = '#3c4f63'
    ctx.font = '500 34px "IBM Plex Sans Arabic", "Inter", sans-serif'
    const words = certReason.split(' ')
    const lines: string[] = []
    let line = ''
    for (const w of words) {
      const test = line ? `${line} ${w}` : w
      if (ctx.measureText(test).width > 1160) {
        lines.push(line)
        line = w
      } else {
        line = test
      }
    }
    if (line) lines.push(line)
    lines.slice(0, 3).forEach((ln, i) => {
      ctx.fillText(ln, canvas.width / 2, 675 + i * 56)
    })

    // Divider line
    ctx.strokeStyle = '#e2e8f0'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(150, 880)
    ctx.lineTo(canvas.width - 150, 880)
    ctx.stroke()

    // Footer signatures
    ctx.fillStyle = '#0b1f33'
    ctx.font = '700 30px "IBM Plex Sans Arabic", "Inter", sans-serif'
    ctx.fillText(certTeacher, canvas.width - 360, 950)
    ctx.fillStyle = '#64748b'
    ctx.font = '500 24px "IBM Plex Sans Arabic", "Inter", sans-serif'
    ctx.fillText(ar ? 'توقيع المعلم' : 'Teacher Signature', canvas.width - 360, 995)

    ctx.fillStyle = theme.borderHex
    ctx.font = '700 28px "IBM Plex Sans Arabic", "Inter", sans-serif'
    ctx.fillText(state.profile.storeNameAr, 360, 950)
    ctx.fillStyle = '#64748b'
    ctx.font = '500 22px "Inter", sans-serif'
    ctx.fillText('ziivy12.github.io/itqan-edu', 360, 995)

    const link = document.createElement('a')
    link.download = `itqan-certificate-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const activeTheme = CERT_THEMES[certTheme]

  return (
    <div className="space-y-6">
      {/* Tool Switcher Banner */}
      <section className="surface p-5 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-ink">
              {ar ? 'أدوات مجانية تفاعلية للطلاب والمعلمين في عُمان' : 'Interactive Free Tools for Omani Students & Teachers'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {ar
                ? 'استخدمها وشارك رابطها في مجموعات المدرسة وأولياء الأمور — مجانية بالكامل وتعمل بدون تسجيل'
                : 'Shareable high-value tools that bring organic visitors to your store every day'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5 bg-canvas border border-slate-200 p-1 rounded-xl">
            {(
              [
                ['gpa', ar ? 'حاسبة المعدل' : 'Grade Calc', Calculator],
                ['certificate', ar ? 'مولّد الشهادات' : 'Certificates', Award],
                ['planner', ar ? 'جدول المذاكرة' : 'Study Plan', CalendarRange],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  subTab === id ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TOOL 1: OMANI GPA & PERCENTAGE CALCULATOR WITH LIVE CIRCULAR GAUGE */}
      {subTab === 'gpa' && (
        <section className="surface p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="text-base font-bold text-ink">
                {ar ? 'حاسبة النسبة والتقدير (نظام التقويم العماني)' : 'Omani Percentage & Grade Calculator'}
              </h2>
              <div className="space-y-2.5">
                {subjects.map((subj) => (
                  <div
                    key={subj.id}
                    className="rounded-xl border border-slate-200 bg-canvas px-3 py-2.5 space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="text"
                        value={subj.name}
                        onChange={(e) =>
                          setSubjects((prev) =>
                            prev.map((s) => (s.id === subj.id ? { ...s, name: e.target.value } : s)),
                          )
                        }
                        className="flex-1 min-w-0 bg-transparent text-sm font-semibold text-ink focus:outline-none"
                      />
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="100"
                        value={subj.score}
                        onChange={(e) =>
                          setSubjects((prev) =>
                            prev.map((s) =>
                              s.id === subj.id
                                ? { ...s, score: Math.min(100, Math.max(0, Number(e.target.value) || 0)) }
                                : s,
                            ),
                          )
                        }
                        className="w-18 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm font-bold font-latin text-center text-ink"
                      />
                      <span className="text-xs font-bold text-brand-700 w-7 text-center">
                        {getOmanGrade(subj.score, ar).letter}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSubjects((prev) => prev.filter((s) => s.id !== subj.id))}
                        className="text-slate-400 hover:text-accent-600 p-1 cursor-pointer"
                        aria-label={ar ? 'حذف المادة' : 'Remove'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={subj.score}
                      onChange={(e) =>
                        setSubjects((prev) =>
                          prev.map((s) =>
                            s.id === subj.id ? { ...s, score: Number(e.target.value) } : s,
                          ),
                        )
                      }
                      className="horizon-range w-full"
                    />
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  placeholder={ar ? 'أضف مادة أخرى...' : 'Add another subject...'}
                  value={newSubjName}
                  onChange={(e) => setNewSubjName(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
                />
                <button type="button" onClick={addSubject} className="btn-secondary px-3.5 py-2 text-xs">
                  <Plus className="w-4 h-4" />
                  <span>{ar ? 'إضافة' : 'Add'}</span>
                </button>
              </div>
            </div>

            {/* Live Circular Gauge + Share + Conversion Bridge */}
            <div className="lg:col-span-5 rounded-2xl border border-brand-200 bg-gradient-to-b from-brand-50/70 to-white p-5 flex flex-col justify-between gap-4">
              <div className="text-center space-y-3">
                <p className="text-xs font-semibold text-brand-800">
                  {ar ? 'النسبة المئوية التقديرية' : 'Overall Percentage'}
                </p>

                <div className="relative w-36 h-36 mx-auto">
                  <svg viewBox="0 0 132 132" className="w-full h-full -rotate-90">
                    <circle cx="66" cy="66" r={gaugeR} fill="none" stroke="#dbeafe" strokeWidth="11" />
                    <motion.circle
                      cx="66"
                      cy="66"
                      r={gaugeR}
                      fill="none"
                      stroke="#1d4e89"
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray={gaugeCirc}
                      animate={{ strokeDashoffset: gaugeCirc - gaugeFill }}
                      transition={{ type: 'spring', stiffness: 80, damping: 18 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <AnimatedNumber
                      value={avgScore}
                      decimals={1}
                      suffix="%"
                      className="text-2xl font-bold text-brand-800"
                    />
                    <span className="text-xs font-bold text-accent-600">{grade.letter}</span>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <span className="inline-block px-3 py-1 rounded-full bg-brand-700 text-white text-xs font-bold">
                    {ar ? `التقدير العام: ${grade.label}` : grade.label}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyGpa}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-ink hover:border-brand-400 cursor-pointer"
                  >
                    {copiedGpa ? <Check className="w-3.5 h-3.5 text-brand-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedGpa ? (ar ? 'تم النسخ' : 'Copied') : ar ? 'نسخ للمشاركة' : 'Share'}</span>
                  </button>
                </div>
              </div>

              {weakest && (
                <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
                  <p className="text-xs font-bold text-ink">
                    {ar ? `أسرع فرصة لرفع معدلك: ${weakest.name}` : `Fastest GPA Boost: ${weakest.name}`}
                  </p>
                  <p className="text-xs text-ink-soft leading-relaxed">
                    {ar
                      ? `درجتك الحالية ${weakest.score}% — رفعها 10 درجات فقط عبر ملخصات الاختبارات أو حصة مراجعة يرفع معدلك العام فوراً إلى ${Math.min(100, avgScore + 10 / Math.max(1, subjects.length)).toFixed(1)}%!`
                      : `Raising ${weakest.name} by 10 points boosts your overall average to ${Math.min(100, avgScore + 10 / Math.max(1, subjects.length)).toFixed(1)}%.`}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('store')}
                      className="btn-primary px-3.5 py-2 text-xs flex-1"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{ar ? 'تصفح المذكرات' : 'Study Packs'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('tutoring')}
                      className="btn-secondary px-3.5 py-2 text-xs flex-1"
                    >
                      <span>{ar ? 'احجز حصة تقوية' : 'Book Tutoring'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* TOOL 2: PRINTABLE + PNG DOWNLOADABLE CERTIFICATE MAKER */}
      {subTab === 'certificate' && (
        <section className="space-y-5">
          <div className="surface p-5 space-y-4 no-print">
            {/* Theme Selector */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-ink-soft">
                {ar ? 'لون تصميم الشهادة:' : 'Certificate Theme:'}
              </span>
              {(Object.keys(CERT_THEMES) as CertThemeId[]).map((tid) => {
                const t = CERT_THEMES[tid]
                const active = certTheme === tid
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setCertTheme(tid)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                      active ? 'border-brand-700 bg-brand-50 text-brand-900' : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: t.borderHex }} />
                    <span>{ar ? t.labelAr : t.labelEn}</span>
                  </button>
                )
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1">
                  {ar ? 'اسم الطالب المكرّم' : 'Student Name'}
                </label>
                <input
                  type="text"
                  value={certStudent}
                  onChange={(e) => setCertStudent(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1">
                  {ar ? 'اسم المعلم / المانح' : 'Teacher / Issuer'}
                </label>
                <input
                  type="text"
                  value={certTeacher}
                  onChange={(e) => setCertTeacher(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink-soft mb-1">
                  {ar ? 'نص التقدير والإنجاز' : 'Achievement Text'}
                </label>
                <input
                  type="text"
                  value={certReason}
                  onChange={(e) => setCertReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-soft mb-1">
                  {ar ? 'المدرسة / العام الدراسي' : 'School / Academic Year'}
                </label>
                <input
                  type="text"
                  value={certSchool}
                  onChange={(e) => setCertSchool(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-ink"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={handleDownloadCertificatePng}
                  className="btn-primary flex-1 py-2.5 px-3 text-xs sm:text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>{ar ? 'حفظ كصورة PNG' : 'Download PNG'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-secondary py-2.5 px-3 text-xs sm:text-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span>{ar ? 'طباعة PDF' : 'Print PDF'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Printable Certificate */}
          <div
            className={`print-only-card rounded-2xl bg-white border-4 border-double ${activeTheme.borderClass} p-7 sm:p-12 text-center shadow-raised relative overflow-hidden`}
          >
            <div className="border border-slate-200 rounded-xl p-6 sm:p-10 space-y-5">
              <div
                className="inline-flex items-center justify-center w-12 h-12 rounded-full border mx-auto"
                style={{
                  backgroundColor: activeTheme.softBg,
                  color: activeTheme.borderHex,
                  borderColor: `${activeTheme.borderHex}40`,
                }}
              >
                <Award className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className={`text-xs font-semibold tracking-widest uppercase ${activeTheme.textClass}`}>
                  {certSchool}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-ink">
                  {ar ? 'شهادة شكر وتقدير' : 'Certificate of Excellence'}
                </h2>
              </div>

              <p className="text-sm text-slate-500">
                {ar ? 'تُمنح هذه الشهادة بكل فخر واعتزاز إلى' : 'Proudly presented to'}
              </p>

              <p
                className={`text-2xl sm:text-3xl font-bold inline-block pb-2 px-6 border-b-2 ${activeTheme.textClass}`}
                style={{ borderColor: activeTheme.accentHex }}
              >
                {certStudent}
              </p>

              <p className="text-sm sm:text-base text-ink-soft max-w-xl mx-auto leading-relaxed">
                {certReason}
              </p>

              <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 text-xs text-slate-600">
                <div className="text-center sm:text-start">
                  <div className="font-bold text-ink">{certTeacher}</div>
                  <div className="text-slate-400">{ar ? 'توقيع المعلم' : 'Teacher Signature'}</div>
                </div>
                <div className="text-center sm:text-end">
                  <div className={`font-semibold ${activeTheme.textClass}`}>{state.profile.storeNameAr}</div>
                  <div className="text-[11px] text-slate-400 font-latin">ziivy12.github.io/itqan-edu</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TOOL 3: EXAM STUDY TIMETABLE GENERATOR */}
      {subTab === 'planner' && (
        <section className="surface p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end no-print">
            <div className="md:col-span-6">
              <label className="block text-xs font-semibold text-ink-soft mb-1">
                {ar ? 'المواد التي تستعد لها (افصل بينها بفاصلة)' : 'Subjects (comma separated)'}
              </label>
              <input
                type="text"
                value={planSubjects}
                onChange={(e) => setPlanSubjects(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-ink-soft mb-1">
                {ar ? 'عدد الأيام' : 'Days'}
              </label>
              <input
                type="number"
                min="3"
                max="14"
                value={examDays}
                onChange={(e) => setExamDays(Number(e.target.value) || 7)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold font-latin text-ink"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-ink-soft mb-1">
                {ar ? 'ساعات/يوم' : 'Hours/Day'}
              </label>
              <input
                type="number"
                min="1"
                max="8"
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(Number(e.target.value) || 3)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold font-latin text-ink"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-secondary w-full py-2.5 px-3 text-xs"
              >
                <Printer className="w-4 h-4" />
                <span>{ar ? 'طباعة' : 'Print'}</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-canvas text-slate-600">
                  <th className="py-2.5 px-3 text-start font-semibold">{ar ? 'اليوم' : 'Day'}</th>
                  <th className="py-2.5 px-3 text-start font-semibold">{ar ? 'الجلسة الأساسية (65%)' : 'Primary Focus (65%)'}</th>
                  <th className="py-2.5 px-3 text-start font-semibold">{ar ? 'مراجعة وحل أسئلة (35%)' : 'Practice & Review (35%)'}</th>
                  <th className="py-2.5 px-3 text-start font-semibold">{ar ? 'المدة' : 'Duration'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scheduleRows.map((row) => (
                  <tr key={row.day} className="hover:bg-canvas/50">
                    <td className="py-2.5 px-3 font-bold font-latin text-brand-700">
                      {ar ? `اليوم ${row.day}` : `Day ${row.day}`}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-ink">{row.focus}</td>
                    <td className="py-2.5 px-3 text-ink-soft">{row.review}</td>
                    <td className="py-2.5 px-3 font-latin text-slate-600">
                      {row.hours} {ar ? 'ساعات' : 'hrs'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
