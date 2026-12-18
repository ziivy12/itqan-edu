import type { ItqanState, OrderRecord, Product, ProductCategory, StoreProfile } from '../types.ts'

export const PRODUCT_CATEGORIES: { id: 'all' | ProductCategory; labelAr: string; labelEn: string }[] = [
  { id: 'all', labelAr: 'جميع الموارد', labelEn: 'All Resources' },
  { id: 'summaries', labelAr: 'ملخصات ومذكرات', labelEn: 'Study Summaries' },
  { id: 'exams', labelAr: 'بنوك الاختبارات', labelEn: 'Exam Banks' },
  { id: 'slides', labelAr: 'عروض بوربوينت', labelEn: 'Lesson Slides' },
  { id: 'teachers', labelAr: 'أدوات المعلمين', labelEn: 'Teacher Kits' },
]

export const DEFAULT_PROFILE: StoreProfile = {
  storeNameAr: 'منصة إتقان التعليمية',
  storeNameEn: 'Itqan Edu Platform',
  teacherNameAr: 'أ. زياد — معلم ومصمم موارد تعليمية',
  teacherNameEn: 'Mr. Ziyad — Educator & Learning Designer',
  specialtyAr: 'ملخصات المناهج العمانية، حصص المراجعة، وتصميم العروض التعليمية',
  specialtyEn: 'Omani Curriculum Study Packs, Exam Revision & Slide Design',
  whatsappNumber: '96890000000',
  bankNameAr: 'بنك مسقط (التحويل السريع برقم الهاتف)',
  bankNameEn: 'Bank Muscat (Instant Mobile Alias)',
  bankAlias: '90000000',
  thawaniLink: '',
  instagramHandle: '@itqan.om',
  bundleThreshold: 3,
  bundleDiscountPct: 20,
}

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-g12-master',
    titleAr: 'حقيبة التفوق — ملخصات وأهم أفكار الاختبار النهائي',
    titleEn: 'Grade 12 Final Exam Mastery Pack',
    subtitleAr: 'ملخص مركز ومرتب بصرياً يغطي وحدات الفصل مع نماذج أسئلة وزارية محلولة خطوة بخطوة.',
    subtitleEn: 'Concise visual summaries covering all units with step-by-step solved ministry exam items.',
    category: 'summaries',
    gradeAr: 'دبلوم التعليم العام (صف 12)',
    gradeEn: 'Grade 12 Diploma',
    price: 3.9,
    oldPrice: 5.5,
    format: 'PDF جاهز للطباعة',
    pagesLabelAr: '48 صفحة ملونة',
    pagesLabelEn: '48 color pages',
    bestseller: true,
    highlightsAr: [
      'خرائط مفاهيم تلخص كل درس في صفحة واحدة',
      'أكثر 60 سؤالاً متكرراً في الاختبارات الوزارية مع الحل',
      'ملف PDF عالي الدقة للآيباد والطباعة الفورية',
    ],
    highlightsEn: [
      'One-page visual concept maps per lesson',
      '60+ recurring ministry exam questions fully solved',
      'Print-ready & iPad-annotated high-res PDF',
    ],
    active: true,
  },
  {
    id: 'prod-exam-bank',
    titleAr: 'بنك الاختبارات التجريبية المحلولة بنموذج الإجابة',
    titleEn: 'Solved Mock Exam Bank (Grades 10–11)',
    subtitleAr: '10 اختبارات تجريبية محاكية لمواصفات الورقة الامتحانية العمانية مع سلم الدرجات.',
    subtitleEn: '10 realistic Omani exam papers with official-style marking rubrics and answer keys.',
    category: 'exams',
    gradeAr: 'الصفان العاشر والحادي عشر',
    gradeEn: 'Grades 10 & 11',
    price: 2.5,
    oldPrice: 3.5,
    format: 'PDF + Word',
    pagesLabelAr: '10 اختبارات كاملة',
    pagesLabelEn: '10 full mock exams',
    bestseller: true,
    highlightsAr: [
      'نسخة الطالب بدون حل للتدريب الواقعي',
      'نسخة نموذج الإجابة وتوزيع الدرجات المعتمد',
      'ملاحظات حول الأخطاء الشائعة التي تُفقد الطلاب درجات',
    ],
    highlightsEn: [
      'Clean student exam copy for timed practice',
      'Complete marking rubric and model answers',
      'Common exam mistake alerts highlighted',
    ],
    active: true,
  },
  {
    id: 'prod-teacher-slides',
    titleAr: 'حزمة 12 عرض بوربوينت تفاعلي جاهز للتدريس',
    titleEn: '12 Editable Classroom PowerPoint Decks',
    subtitleAr: 'عروض مصممة باحترافية للمعلمين بالخطوط العربية والأهداف والأنشطة التقويمية.',
    subtitleEn: 'Ready-to-teach Arabic lesson slides with learning objectives, visuals, and exit quizzes.',
    category: 'slides',
    gradeAr: 'للمعلمين (قابل للتعديل 100%)',
    gradeEn: 'For Teachers (100% Editable)',
    price: 6.5,
    oldPrice: 9.0,
    format: 'PPTX + PDF',
    pagesLabelAr: '12 درساً / 180+ شريحة',
    pagesLabelEn: '12 lessons / 180+ slides',
    bestseller: true,
    highlightsAr: [
      'توفّر عليك أكثر من 20 ساعة تحضير وتصميم',
      'متوافقة مع السبورة الذكية والبوربوينت بدون تداخل خطوط',
      'تتضمن أنشطة تمهيدية وتقويم ختامي في كل درس',
    ],
    highlightsEn: [
      'Saves 20+ hours of weekly lesson prep',
      'Smart-board ready with clean Arabic typography',
      'Warm-ups and exit-ticket checks built in',
    ],
    active: true,
  },
  {
    id: 'prod-teacher-tracker',
    titleAr: 'سجل متابعة الدرجات والتحضير الرقمي للمعلم العماني',
    titleEn: 'Omani Teacher Gradebook & Planner Kit',
    subtitleAr: 'ملف إكسل ذكي يحسب درجات التقويم المستمر تلقائياً + قوالب خطط علاجية وإثرائية.',
    subtitleEn: 'Auto-calculating continuous assessment Excel tracker + remedial & enrichment templates.',
    category: 'teachers',
    gradeAr: 'جميع المراحل الدراسية',
    gradeEn: 'All Teaching Stages',
    price: 2.9,
    format: 'Excel + Word + PDF',
    pagesLabelAr: 'قالب ذكي + 6 نماذج',
    pagesLabelEn: 'Smart sheet + 6 forms',
    highlightsAr: [
      'حساب تلقائي لمجموع أعمال الطالب والتقدير (أ، ب، ج، د)',
      'نموذج جاهز للخطة العلاجية والإثرائية معتمد للمدارس',
      'يعمل على الكمبيوتر والآيباد بدون اشتراك شهري',
    ],
    highlightsEn: [
      'Automatic continuous-assessment grade computation',
      'Ready remedial and enrichment student templates',
      'Works offline on laptop and iPad',
    ],
    active: true,
  },
  {
    id: 'prod-g7-g9-foundation',
    titleAr: 'مذكرة التأسيس السريع وتبسيط المهارات الأساسية',
    titleEn: 'Quick Foundation & Core Skills Workbook',
    subtitleAr: 'مثالية لرفع مستوى الطالب خلال أسبوعين عبر تمارين متدرجة وأمثلة مبسطة.',
    subtitleEn: 'Ideal to boost student confidence in 2 weeks using scaffolded drills and solved examples.',
    category: 'summaries',
    gradeAr: 'الصفوف (7 – 9)',
    gradeEn: 'Grades 7 – 9',
    price: 1.9,
    format: 'PDF تفاعلي',
    pagesLabelAr: '32 صفحة تدريبية',
    pagesLabelEn: '32 practice pages',
    highlightsAr: [
      'أمثلة محلولة قبل كل مجموعة تمارين',
      'مناسبة لمتابعة ولي الأمر في المنزل بسهولة',
      'اختبار تشخيصي قبلي وبعدي لقياس التطور',
    ],
    highlightsEn: [
      'Worked examples before every exercise set',
      'Parent-friendly layout for home supervision',
      'Pre & post diagnostic mini-tests included',
    ],
    active: true,
  },
  {
    id: 'prod-full-bundle',
    titleAr: 'الباقة الفصلية الشاملة (وفر 35%)',
    titleEn: 'All-Access Semester Bundle (Save 35%)',
    subtitleAr: 'احصل على جميع الملخصات وبنك الاختبارات وخطة المذاكرة في حزمة واحدة مخفضة.',
    subtitleEn: 'Complete bundle combining study summaries, solved mock exams, and revision planner.',
    category: 'exams',
    gradeAr: 'للطالب المتفوق وولي الأمر',
    gradeEn: 'Best Value Package',
    price: 8.9,
    oldPrice: 13.5,
    format: 'حزمة ZIP + PDF',
    pagesLabelAr: '4 ملفات شاملة',
    pagesLabelEn: '4 complete kits',
    highlightsAr: [
      'تشمل حقيبة التفوق + بنك الاختبارات + مذكرة التأسيس',
      'تحديث مجاني لأي إضافات جديدة طوال الفصل الدراسي',
      'أولوية في حجز مراجعة ليلة الاختبار بخصم خاص',
    ],
    highlightsEn: [
      'Includes Mastery Pack + Mock Bank + Foundation Kit',
      'Free updates throughout the entire semester',
      'Priority discount for live exam-night revision',
    ],
    active: true,
  },
]

export interface TutoringPackage {
  id: string
  titleAr: string
  titleEn: string
  price: number
  unitAr: string
  unitEn: string
  badgeAr: string
  badgeEn: string
  descAr: string
  descEn: string
  featuresAr: string[]
  featuresEn: string[]
}

export const TUTORING_PACKAGES: TutoringPackage[] = [
  {
    id: 'tut-group',
    titleAr: 'مراجعة ليلة الاختبار (مجموعة مركزة)',
    titleEn: 'Exam-Night Group Revision',
    price: 5.0,
    unitAr: 'ر.ع / طالب',
    unitEn: 'OMR / student',
    badgeAr: 'الأعلى طلباً وأرباحاً',
    badgeEn: 'Most Popular',
    descAr: 'حصة تفاعلية مدتها 90 دقيقة عبر Zoom/Teams لحل أهم أسئلة الاختبارات النهائية.',
    descEn: 'Focused 90-minute live Zoom/Teams session solving high-probability final exam questions.',
    featuresAr: [
      'شرح مباشر + حل 3 نماذج اختبارات متوقعة',
      'تسجيل الحصة متاح للمراجعة بعد الانتهاء',
      'ملف PDF لأسئلة المراجعة مجاناً مع التسجيل',
    ],
    featuresEn: [
      'Live walkthrough of 3 predicted exam papers',
      'Recorded replay sent immediately after class',
      'Free revision PDF pack included',
    ],
  },
  {
    id: 'tut-single',
    titleAr: 'حصة خصوصية فردية (1-على-1)',
    titleEn: '1-on-1 Private Tutoring Hour',
    price: 8.0,
    unitAr: 'ر.ع / ساعة',
    unitEn: 'OMR / hour',
    badgeAr: 'تركيز كامل',
    badgeEn: 'Personal Focus',
    descAr: 'جلسة مخصصة بالكامل لمعالجة نقاط ضعف الطالب وحل واجباته ومشروعاته بدقة.',
    descEn: 'Dedicated private session targeting weak concepts, homework, and exam readiness.',
    featuresAr: [
      'خطة شرح مخصصة حسب مستوى الطالب',
      'تقرير سريع لولي الأمر بعد الحصة',
      'مرونة كاملة في اختيار الوقت المسائي',
    ],
    featuresEn: [
      'Tailored pace for the student level',
      'Brief progress note for parents via WhatsApp',
      'Flexible evening scheduling',
    ],
  },
  {
    id: 'tut-monthly',
    titleAr: 'باقة المتابعة الشهرية (4 حصص فردية)',
    titleEn: 'Monthly Mastery Bundle (4 Sessions)',
    price: 28.0,
    unitAr: 'ر.ع / شهرياً',
    unitEn: 'OMR / month',
    badgeAr: 'توفير 4 ر.ع',
    badgeEn: 'Save 4 OMR',
    descAr: 'حصة أسبوعية منتظمة طوال الشهر مع متابعة مستمرة عبر واتساب قبل الاختبارات القصيرة.',
    descEn: 'Consistent weekly 1-on-1 coaching with ongoing WhatsApp Q&A before quizzes.',
    featuresAr: [
      '4 ساعات تدريس فردي (7 ر.ع فقط للساعة)',
      'اختبار قصير تقييمي كل أسبوعين',
      'تشمل مذكرة الفصل الرقمية مجاناً',
    ],
    featuresEn: [
      '4 private hours (only 7 OMR per hour)',
      'Bi-weekly progress mini-assessments',
      'Includes semester digital study pack free',
    ],
  },
]

export interface PlaybookStep {
  id: string
  dayLabelAr: string
  dayLabelEn: string
  titleAr: string
  titleEn: string
  detailAr: string
  detailEn: string
}

export const LAUNCH_PLAYBOOK: PlaybookStep[] = [
  {
    id: 'pb-1',
    dayLabelAr: 'اليوم 1',
    dayLabelEn: 'Day 1',
    titleAr: 'أدخل رقم واتسابك وتحويل بنك مسقط في الإعدادات أدناه',
    titleEn: 'Set your real WhatsApp & Bank Muscat Alias below',
    detailAr:
      'افتح إعدادات المتجر في لوحة المالك، ضع رقمك الحقيقي، واحفظه لتصل كل الطلبات مباشرة على واتسابك.',
    detailEn:
      'Update WhatsApp number and Bank Muscat Mobile Alias so every checkout arrives directly to your phone.',
  },
  {
    id: 'pb-2',
    dayLabelAr: 'اليوم 2–3',
    dayLabelEn: 'Days 2–3',
    titleAr: 'جهّز أول 3 ملفات PDF من شروحاتك واختباراتك الحالية',
    titleEn: 'Package 3 existing lesson summaries or mock tests as PDFs',
    detailAr:
      'بصفتك معلماً، لديك بالفعل ملخصات وأوراق عمل جاهزة — رتبها في PDF نظيف وارفعها على Google Drive للتسليم الفوري بعد التحويل.',
    detailEn:
      'Convert your existing classroom worksheets/slides into clean PDFs and store them in Google Drive for instant delivery after payment.',
  },
  {
    id: 'pb-3',
    dayLabelAr: 'اليوم 4',
    dayLabelEn: 'Day 4',
    titleAr: 'فعّل رابط الدفع الإلكتروني (ثواني Pay) أو التحويل برقم الهاتف',
    titleEn: 'Enable Thawani Pay link or Bank Muscat Mobile Alias',
    detailAr:
      'في عُمان، التحويل السريع برقم الهاتف (Mobile Alias) مجاني وفوري 100%. ويمكنك لاحقاً إضافة رابط ثواني للدفع بالبطاقة.',
    detailEn:
      'Bank Muscat Mobile Alias is instant and zero-fee across Oman. Add Thawani Pay later for card checkout.',
  },
  {
    id: 'pb-4',
    dayLabelAr: 'اليوم 5–7',
    dayLabelEn: 'Days 5–7',
    titleAr: 'انشر رابط «حاسبة المعدل العماني» و«مولّد الشهادات» المجانية',
    titleEn: 'Share the Free Omani Grade Calculator & Certificate Tool',
    detailAr:
      'شارك رابط الأدوات المجانية في مجموعات المعلمين وأولياء الأمور وحالة الواتساب — الأداة تجلب الزوار مجاناً وتعرض منتجاتك تلقائياً!',
    detailEn:
      'Share the free calculator and certificate maker in Omani teacher/parent WhatsApp groups — organic traffic flows directly to your paid packs.',
  },
  {
    id: 'pb-5',
    dayLabelAr: 'اليوم 8–10',
    dayLabelEn: 'Days 8–10',
    titleAr: 'أعلن عن أول «مراجعة ليلة اختبار جماعية» بـ 5 ر.ع للطالب',
    titleEn: 'Launch your first 5 OMR Group Exam Revision session',
    detailAr:
      '10 طلاب فقط × 5 ر.ع = 50 ريالاً عمانياً في ساعة ونصف! ثم بيع تسجيل الحصة مع ملف PDF كمُنتج رقمي إضافي.',
    detailEn:
      'Just 10 students × 5 OMR = 50 OMR in 90 minutes! Repurpose the recording + slides as another digital product.',
  },
  {
    id: 'pb-6',
    dayLabelAr: 'اليوم 11–14',
    dayLabelEn: 'Days 11–14',
    titleAr: 'حوّل 100% من أرباح إتقان مباشرة إلى صندوق الادخار في «ميزان 777»',
    titleEn: 'Route 100% of Itqan profits into Meezan 777 savings goals',
    detailAr:
      'عيش ضمن ميزانية راتب 777 ر.ع فقط، واجعل كل ريال يأتي من إتقان يذهب فوراً لرفع أهدافك المالية.',
    detailEn:
      'Live strictly inside your 777 OMR salary budget and funnel every extra OMR from Itqan straight into wealth goals.',
  },
]

const SAMPLE_ORDERS: OrderRecord[] = [
  {
    id: 'ord-sample-1',
    code: 'ITQ-4821',
    customerName: 'أم سالم الحارثي (طلب تجريبي)',
    customerPhone: '96891234567',
    type: 'store',
    summary: 'حقيبة التفوق (صف 12) + بنك الاختبارات التجريبية',
    totalOMR: 6.4,
    paymentMethod: 'bank_transfer',
    status: 'delivered',
    createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
  },
  {
    id: 'ord-sample-2',
    code: 'ITQ-4835',
    customerName: 'أ. محمد المقبالي (طلب تجريبي)',
    customerPhone: '96892345678',
    type: 'store',
    summary: 'حزمة 12 عرض بوربوينت تفاعلي + سجل المتابعة الرقمي',
    totalOMR: 9.4,
    paymentMethod: 'bank_transfer',
    status: 'paid',
    createdAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
  },
]

export function createInitialItqanState(): ItqanState {
  return {
    profile: { ...DEFAULT_PROFILE },
    products: DEFAULT_PRODUCTS.map((p) => ({
      ...p,
      highlightsAr: [...p.highlightsAr],
      highlightsEn: [...p.highlightsEn],
    })),
    orders: SAMPLE_ORDERS.map((o) => ({ ...o })),
    completedPlaybookIds: [],
    lang: 'ar',
  }
}
