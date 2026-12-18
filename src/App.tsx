import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BookOpen,
  Calculator,
  Globe,
  Palette,
  Settings2,
  ShoppingBag,
  Smartphone,
  Store,
} from 'lucide-react'
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer.tsx'
import { DesignServiceView } from './components/DesignServiceView.tsx'
import { FreeToolsView } from './components/FreeToolsView.tsx'
import { CelebrationBurst } from './components/HorizonMotion.tsx'
import { LazyAtelierBackdrop } from './components/LazyAtelierBackdrop.tsx'
import { LogoMark } from './components/LogoMark.tsx'
import { OwnerStudioView } from './components/OwnerStudioView.tsx'
import { PwaInstallModal, type BeforeInstallPromptEvent } from './components/PwaInstallModal.tsx'
import { StoreView } from './components/StoreView.tsx'
import { TutoringView } from './components/TutoringView.tsx'
import { createInitialItqanState } from './data/catalog.ts'
import type {
  CartItem,
  ItqanState,
  OrderRecord,
  Product,
  StoreProfile,
  TabId,
} from './types.ts'

const STORAGE_KEY = 'itqan-edu-state-v1'

function applyUrlProfileOverrides(profile: StoreProfile): StoreProfile {
  try {
    const params = new URLSearchParams(window.location.search)
    const wa = params.get('wa')
    const alias = params.get('alias')
    const store = params.get('store')
    const teacher = params.get('teacher')
    const thawani = params.get('thawani')
    const ig = params.get('ig')
    return {
      ...profile,
      whatsappNumber: wa?.trim() || profile.whatsappNumber,
      bankAlias: alias?.trim() || profile.bankAlias,
      storeNameAr: store?.trim() || profile.storeNameAr,
      teacherNameAr: teacher?.trim() || profile.teacherNameAr,
      thawaniLink: thawani?.trim() || profile.thawaniLink,
      instagramHandle: ig?.trim() || profile.instagramHandle,
    }
  } catch {
    return profile
  }
}

function loadState(): ItqanState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const base = createInitialItqanState()
    if (!raw) {
      return { ...base, profile: applyUrlProfileOverrides(base.profile) }
    }
    const parsed = JSON.parse(raw) as Partial<ItqanState>
    const mergedProfile = applyUrlProfileOverrides({ ...base.profile, ...parsed.profile })
    return {
      ...base,
      ...parsed,
      profile: mergedProfile,
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : base.products,
      orders: Array.isArray(parsed.orders) ? parsed.orders : base.orders,
    }
  } catch {
    return createInitialItqanState()
  }
}

export default function App() {
  const [state, setState] = useState<ItqanState>(loadState)
  const [activeTab, setActiveTab] = useState<TabId>('store')
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [installOpen, setInstallOpen] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isStandalone, setIsStandalone] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [burstKey, setBurstKey] = useState(0)
  const toastTimerRef = useRef<number | null>(null)

  const ar = state.lang === 'ar'
  const cartCount = cart.reduce((acc, c) => acc + c.qty, 0)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore storage errors
    }
  }, [state])

  useEffect(() => {
    document.documentElement.lang = state.lang
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr'
  }, [state.lang])

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
    setIsStandalone(standalone)

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall)
  }, [])

  function notify(msg: string) {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
    setToast(msg)
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null)
      toastTimerRef.current = null
    }, 2800)
  }

  function celebrate() {
    setBurstKey((k) => k + 1)
  }

  async function handleNativeInstall() {
    if (!deferredPrompt) return
    await deferredPrompt.prompt()
    await deferredPrompt.userChoice
    setDeferredPrompt(null)
    setInstallOpen(false)
  }

  function handleAddToCart(product: Product) {
    setCart((prev) => {
      const exists = prev.find((c) => c.productId === product.id)
      if (exists) {
        return prev.map((c) => (c.productId === product.id ? { ...c, qty: c.qty + 1 } : c))
      }
      return [...prev, { productId: product.id, qty: 1 }]
    })
    notify(ar ? 'تمت الإضافة إلى السلة' : 'Added to cart')
  }

  function handleUpdateCartQty(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) => (c.productId === productId ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0),
    )
  }

  function handleRemoveFromCart(productId: string) {
    setCart((prev) => prev.filter((c) => c.productId !== productId))
  }

  function handleRecordOrder(order: OrderRecord) {
    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
    }))
    celebrate()
    notify(ar ? `تم تسجيل الطلب (${order.code}) بنجاح` : `Order ${order.code} recorded`)
  }

  function handleUpdateProfile(patch: Partial<StoreProfile>) {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }))
  }

  function handleAddProduct(product: Product) {
    setState((prev) => ({ ...prev, products: [product, ...prev.products] }))
    celebrate()
    notify(ar ? 'تمت إضافة المنتج الجديد للمتجر' : 'Product added to store')
  }

  function handleToggleProduct(id: string) {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, active: !p.active } : p)),
    }))
  }

  function handleUpdateProductPrice(id: string, price: number) {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, price } : p)),
    }))
  }

  function handleDeleteProduct(id: string) {
    setState((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== id) }))
  }

  function handleUpdateOrderStatus(id: string, status: OrderRecord['status']) {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    }))
  }

  function handleDeleteOrder(id: string) {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== id),
    }))
    notify(ar ? 'تم حذف الطلب' : 'Order deleted')
  }

  function handleClearSampleOrders() {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => !o.id.startsWith('ord-sample')),
    }))
    notify(ar ? 'تم مسح الطلبات التجريبية' : 'Sample orders cleared')
  }

  function handleTogglePlaybookStep(stepId: string) {
    setState((prev) => {
      const has = prev.completedPlaybookIds.includes(stepId)
      if (!has) celebrate()
      return {
        ...prev,
        completedPlaybookIds: has
          ? prev.completedPlaybookIds.filter((s) => s !== stepId)
          : [...prev.completedPlaybookIds, stepId],
      }
    })
  }

  const navItems: { id: TabId; labelAr: string; labelEn: string; icon: typeof Store }[] = [
    { id: 'store', labelAr: 'المتجر', labelEn: 'Store', icon: Store },
    { id: 'tutoring', labelAr: 'الحصص', labelEn: 'Tutoring', icon: BookOpen },
    { id: 'design', labelAr: 'التصميم', labelEn: 'Design', icon: Palette },
    { id: 'tools', labelAr: 'أدوات مجانية', labelEn: 'Free Tools', icon: Calculator },
    { id: 'owner', labelAr: 'لوحة المالك', labelEn: 'Owner', icon: Settings2 },
  ]

  return (
    <div className="min-h-dvh flex flex-col text-ink relative isolate">
      {/* Real Lazy-Loaded 3D Three.js Sunlit Porcelain & Sapphire Geometric Atelier Scene */}
      <LazyAtelierBackdrop />
      <CelebrationBurst burstKey={burstKey} />

      {/* Floating Capsule Top Dock */}
      <header className="sticky top-0 z-30 pt-safe no-print px-3 sm:px-6 pt-2.5 sm:pt-4">
        <div className="max-w-6xl mx-auto rounded-2xl bg-white/85 backdrop-blur-md border border-slate-200/85 shadow-card px-3.5 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <LogoMark className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
            <div className="min-w-0">
              <span className="font-bold text-sm sm:text-base tracking-tight text-ink block truncate">
                {ar ? state.profile.storeNameAr : state.profile.storeNameEn}
              </span>
              <span className="text-[10px] text-brand-700 font-semibold hidden sm:block">
                {ar ? 'موارد المناهج العمانية' : 'OMAN DIGITAL EDUCATION'}
              </span>
            </div>
          </div>

          {/* Centered Desktop Pill Navigation */}
          <nav
            aria-label={ar ? 'التنقل الرئيسي' : 'Primary Navigation'}
            className="hidden md:flex items-center gap-0.5 rounded-xl bg-slate-100/80 p-1 border border-slate-200/70"
          >
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-slate-600 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="itqan-pill-nav"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-brand-700"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{ar ? item.labelAr : item.labelEn}</span>
                </button>
              )
            })}
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            {!isStandalone && (
              <button
                type="button"
                onClick={() => setInstallOpen(true)}
                className="btn-secondary px-2.5 py-2 text-xs"
                title={ar ? 'تثبيت على شاشة الآيفون' : 'Add to Home Screen'}
              >
                <Smartphone className="w-4 h-4 text-brand-700" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, lang: prev.lang === 'ar' ? 'en' : 'ar' }))}
              className="btn-secondary px-2.5 py-2 text-xs font-latin"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span>{ar ? 'EN' : 'عربي'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="btn-primary px-3 py-2 text-xs relative"
              aria-label={ar ? 'سلة المشتريات' : 'Shopping Cart'}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">{ar ? 'السلة' : 'Cart'}</span>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  className="font-latin font-bold bg-white text-accent-600 rounded-full min-w-5 h-5 px-1 flex items-center justify-center text-[11px]"
                >
                  {cartCount}
                </motion.span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-6 pb-24 md:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          >
            {activeTab === 'store' && (
              <StoreView
                state={state}
                cart={cart}
                onAddToCart={handleAddToCart}
                onOpenCart={() => setCartOpen(true)}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'tutoring' && (
              <TutoringView state={state} onCreateBooking={handleRecordOrder} />
            )}

            {activeTab === 'design' && (
              <DesignServiceView state={state} onCreateOrder={handleRecordOrder} />
            )}

            {activeTab === 'tools' && <FreeToolsView state={state} onNavigate={setActiveTab} />}

            {activeTab === 'owner' && (
              <OwnerStudioView
                state={state}
                onUpdateProfile={handleUpdateProfile}
                onAddProduct={handleAddProduct}
                onToggleProduct={handleToggleProduct}
                onUpdateProductPrice={handleUpdateProductPrice}
                onDeleteProduct={handleDeleteProduct}
                onAddManualSale={handleRecordOrder}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onDeleteOrder={handleDeleteOrder}
                onClearSampleOrders={handleClearSampleOrders}
                onTogglePlaybookStep={handleTogglePlaybookStep}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Desktop Footer */}
      <footer className="hidden md:block border-t border-slate-200/80 bg-white/85 backdrop-blur-md mt-auto no-print">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <LogoMark className="w-6 h-6" />
            <span className="font-semibold text-ink">
              {ar ? state.profile.storeNameAr : state.profile.storeNameEn}
            </span>
            <span>—</span>
            <span>
              {ar ? 'موارد المناهج العمانية والدفع الآمن بالريال العماني' : 'Omani Educational Storefront in OMR'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://ziivy12.github.io/meezan-777/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-brand-700 hover:underline"
            >
              {ar ? 'إدارة الميزانية (ميزان 777)' : 'Salary Guard (Meezan 777)'}
            </a>
            <button
              type="button"
              onClick={() => setInstallOpen(true)}
              className="text-slate-600 hover:text-ink cursor-pointer"
            >
              {ar ? 'تثبيت على الآيفون' : 'Install on iPhone'}
            </button>
          </div>
        </div>
      </footer>

      {/* Native iOS Frosted Bottom Tab Bar */}
      <nav
        aria-label={ar ? 'شريط التطبيق السفلي' : 'Mobile App Navigation'}
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/90 backdrop-blur-lg border-t border-slate-200/90 pb-safe no-print"
      >
        <div className="grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  active ? 'text-brand-700' : 'text-slate-500'
                }`}
              >
                <span className={`px-3 py-1 rounded-full ${active ? 'bg-brand-100 text-brand-800' : ''}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <span className="truncate max-w-full px-1">{ar ? item.labelAr : item.labelEn}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Cart & Checkout Drawer */}
      <CartCheckoutDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        products={state.products}
        profile={state.profile}
        lang={state.lang}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={() => setCart([])}
        onCompleteOrder={handleRecordOrder}
      />

      {/* PWA Install Modal */}
      <PwaInstallModal
        open={installOpen}
        onClose={() => setInstallOpen(false)}
        lang={state.lang}
        isStandalone={isStandalone}
        deferredPrompt={deferredPrompt}
        onInstallNative={handleNativeInstall}
      />

      {/* Centered RTL-Safe Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="fixed top-20 inset-x-4 z-50 flex justify-center pointer-events-none"
          >
            <div className="pointer-events-auto rounded-xl bg-ink text-white px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-float max-w-md text-center">
              {toast}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
