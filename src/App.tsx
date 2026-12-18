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
import { CelebrationBurst, HorizonBackdrop } from './components/HorizonMotion.tsx'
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
    { id: 'tutoring', labelAr: 'حصص المراجعة', labelEn: 'Tutoring', icon: BookOpen },
    { id: 'design', labelAr: 'خدمة التصميم', labelEn: 'Design', icon: Palette },
    { id: 'tools', labelAr: 'أدوات مجانية', labelEn: 'Free Tools', icon: Calculator },
    { id: 'owner', labelAr: 'لوحة المالك', labelEn: 'Owner', icon: Settings2 },
  ]

  return (
    <div className="min-h-dvh flex flex-col text-ink relative isolate">
      <HorizonBackdrop />
      <CelebrationBurst burstKey={burstKey} />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/90 pt-safe no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <LogoMark className="w-9 h-9 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base sm:text-lg tracking-tight text-ink truncate">
                  {ar ? state.profile.storeNameAr : state.profile.storeNameEn}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                {ar ? state.profile.specialtyAr : state.profile.specialtyEn}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isStandalone && (
              <button
                type="button"
                onClick={() => setInstallOpen(true)}
                className="btn-secondary px-2.5 sm:px-3 py-2 text-xs"
                title={ar ? 'تثبيت على شاشة الآيفون' : 'Add to Home Screen'}
              >
                <Smartphone className="w-4 h-4 text-brand-700" />
                <span className="hidden md:inline">{ar ? 'تثبيت كتطبيق' : 'Install App'}</span>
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

        {/* Desktop Animated Underline Navigation */}
        <nav
          aria-label={ar ? 'التنقل الرئيسي' : 'Primary Navigation'}
          className="hidden md:block border-t border-slate-100 bg-white/95"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                    active ? 'text-brand-700' : 'text-slate-600 hover:text-ink'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{ar ? item.labelAr : item.labelEn}</span>
                  {active && (
                    <motion.span
                      layoutId="itqan-desktop-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute bottom-0 inset-x-2 h-0.5 rounded-full bg-brand-700"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </nav>
      </header>

      {/* Main Content with Smooth Animated View Transitions */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6 pb-24 md:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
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
      <footer className="hidden md:block border-t border-slate-200 bg-white/95 mt-auto no-print">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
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

      {/* Native iOS-Style Bottom Tab Bar on Mobile */}
      <nav
        aria-label={ar ? 'شريط التطبيق السفلي' : 'Mobile App Navigation'}
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe no-print"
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
                <span className={`px-3 py-1 rounded-full transition-colors ${active ? 'bg-brand-50 text-brand-700' : ''}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <span className="truncate max-w-full px-1">
                  {ar ? item.labelAr : item.labelEn}
                </span>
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
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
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
