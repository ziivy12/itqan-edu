import { Suspense, lazy } from 'react'

const AtelierWebGLScene = lazy(() => import('./AtelierWebGLScene.tsx'))

export function LazyAtelierBackdrop() {
  return (
    <Suspense
      fallback={
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br from-[#e7f0fb] via-[#f1f5fb] to-[#fceee6] no-print"
        />
      }
    >
      <AtelierWebGLScene />
    </Suspense>
  )
}
