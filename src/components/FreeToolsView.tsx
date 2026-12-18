import { useState } from 'react'
import { Award, Calculator, CalendarRange, Plus, Printer, ShoppingBag, Trash2 } from 'lucide-react'
import type { ItqanState, TabId } from '../types.ts'

interface FreeToolsViewProps {
  state: ItqanState
  onNavigate: (tab: TabId) => void
}

type ToolSubTab = 'gpa' | 'certificate' | 'planner'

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

  // Tool 2: Printable Certificate Maker
  const [certStudent, setCertStudent] = useState('الطالب المتفوق / سالم بن حمد')
  const [certReason, setCertReason] = useState('لتميزه الدراسي وتفوقه الملحوظ في المادة والتزامه طوال الفصل الدراسي')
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

  return (
    <div className="space-y-6">
      {/* Tool Switcher Banner */}
      <section className="surface p-5 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-ink">
              {ar ? 'أدوات مجانية للطلاب والمعلمين في عُمان' : 'Free Tools for Omani Students & Teachers'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {ar
                ? 'استخدمها وشارك رابطها في مجموعات المدرسة وأولياء الأمور — مجانية بالكامل وتعمل بدون تسجيل'
                : 'Shareable high-value tools that attract organic visitors to your store every day'}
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

      {/* TOOL 1: OMANI GPA & PERCENTAGE CALCULATOR */}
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
                    className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-canvas px-3 py-2"
                  >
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
                      className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold font-latin text-center text-ink"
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

            {/* Result + Conversion Bridge to Paid Packs */}
            <div className="lg:col-span-5 rounded-2xl border border-brand-200 bg-brand-50/50 p-5 flex flex-col justify-between gap-4">
              <div className="text-center space-y-2">
                <p className="text-xs font-semibold text-brand-800">
                  {ar ? 'النسبة المئوية التقديرية' : 'Overall Percentage'}
                </p>
                <p className="text-4xl font-bold font-latin text-brand-800">
                  {avgScore.toFixed(1)}%
                </p>
                <span className="inline-block px-3 py-1 rounded-full bg-brand-700 text-white text-xs font-bold">
                  {ar ? `التقدير العام: ${grade.letter} — ${grade.label}` : `${grade.label}`}
                </span>
              </div>

              {weakest && (
                <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
                  <p className="text-xs font-bold text-ink">
                    {ar ? `فرصة أسرع لرفع معدلك: ${weakest.name}` : `Fastest GPA Boost: ${weakest.name}`}
                  </p>
                  <p className="text-xs text-ink-soft leading-relaxed">
                    {ar
                      ? `درجتك الحالية ${weakest.score}% — رفعها بمقدار 10 درجات فقط عبر ملخصات الاختبارات أو حصة مراجعة سيرفع معدلك العام فوراً إلى ${(avgScore + 10 / Math.max(1, subjects.length)).toFixed(1)}%!`
                      : `Raising ${weakest.name} by 10 points boosts your overall average to ${(avgScore + 10 / Math.max(1, subjects.length)).toFixed(1)}%.`}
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

      {/* TOOL 2: PRINTABLE ARABIC CERTIFICATE MAKER */}
      {subTab === 'certificate' && (
        <section className="space-y-5">
          <div className="surface p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 no-print">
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
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-primary w-full py-2.5 px-4 text-sm"
              >
                <Printer className="w-4 h-4" />
                <span>{ar ? 'طباعة / حفظ الشهادة كـ PDF' : 'Print / Save PDF Certificate'}</span>
              </button>
            </div>
          </div>

          {/* Live Printable Certificate */}
          <div className="print-only-card rounded-2xl bg-white border-4 border-double border-brand-700 p-8 sm:p-12 text-center shadow-raised relative overflow-hidden">
            <div className="border border-brand-200 rounded-xl p-6 sm:p-10 space-y-5">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-brand-50 text-brand-700 border border-brand-200 mx-auto">
                <Award className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
                  {certSchool}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-ink">
                  {ar ? 'شهادة شكر وتقدير' : 'Certificate of Excellence'}
                </h2>
              </div>

              <p className="text-sm text-slate-500">
                {ar ? 'تُمنح هذه الشهادة بكل فخر واعتزاز إلى' : 'Proudly presented to'}
              </p>

              <p className="text-2xl sm:text-3xl font-bold text-brand-700 border-b-2 border-accent-400 inline-block pb-2 px-6">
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
                  <div className="font-semibold text-brand-700">{state.profile.storeNameAr}</div>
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
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold font-latin text-ink"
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
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold font-latin text-ink"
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
