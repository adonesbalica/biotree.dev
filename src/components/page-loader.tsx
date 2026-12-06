import { useTranslations } from 'next-intl'

type LoaderVariant = 'centered' | 'dashboard' | 'profile'
type LoaderMessage =
  | 'loading'
  | 'checkingSession'
  | 'loadingSignIn'
  | 'loadingProfile'

type PageLoaderProps = {
  variant?: LoaderVariant
  message?: LoaderMessage
}

function Skeleton({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block animate-pulse rounded-xl bg-[#e7e7e2] motion-reduce:animate-none ${className}`}
    />
  )
}

function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="grid size-9 place-items-center rounded-full bg-[#43e660] text-sm font-extrabold text-[#141414]"
    >
      b
    </span>
  )
}

export function PageLoader({
  variant = 'centered',
  message = 'loading',
}: PageLoaderProps) {
  const t = useTranslations('common')

  if (variant === 'dashboard') {
    return (
      <main
        role="status"
        aria-busy="true"
        aria-label={t(message)}
        className="min-h-screen min-h-dvh bg-[#fbfaf9] text-[#040403e5]"
      >
        <header className="border-b border-[#04040314] bg-white">
          <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-4 sm:px-8">
            <BrandMark />
            <Skeleton className="h-10 w-24 rounded-full" />
          </div>
        </header>
        <div className="mx-auto max-w-[1240px] px-5 py-7 sm:px-8 sm:py-10">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] lg:gap-16">
            <section aria-hidden="true">
              <div className="mb-6 flex gap-2 border-b border-[#04040314]">
                <Skeleton className="mb-[-1px] h-12 w-20 rounded-none border-b-2 border-[#141414] bg-transparent" />
                <Skeleton className="my-3 h-6 w-20 bg-[#e7e7e2]" />
              </div>
              <div className="mb-5 flex items-center justify-between">
                <div className="space-y-3">
                  <Skeleton className="h-8 w-40" />
                  <Skeleton className="h-4 w-64" />
                </div>
                <Skeleton className="h-4 w-10" />
              </div>
              <Skeleton className="mb-4 h-12 w-full rounded-full" />
              <div className="space-y-3">
                {[0, 1, 2].map(item => (
                  <div
                    key={item}
                    className="rounded-2xl border border-[#04040324] bg-white p-4"
                  >
                    <div className="flex items-start gap-3">
                      <Skeleton className="size-10 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1 space-y-3 py-1">
                        <Skeleton className="h-4 w-2/5" />
                        <Skeleton className="h-3 w-4/5" />
                      </div>
                    </div>
                    <div className="mt-4 flex justify-between border-t border-[#04040314] pt-3">
                      <div className="flex gap-2">
                        <Skeleton className="h-11 w-28 rounded-full" />
                        <Skeleton className="size-11 rounded-full" />
                      </div>
                      <div className="flex gap-2">
                        <Skeleton className="h-11 w-16 rounded-full" />
                        <Skeleton className="h-11 w-16 rounded-full" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            <aside aria-hidden="true" className="hidden lg:block">
              <Skeleton className="mx-auto mb-4 h-5 w-32" />
              <div className="mx-auto max-w-[290px] rounded-[38px] border-[7px] border-[#141414] bg-white p-3">
                <Skeleton className="mx-auto mb-5 h-5 w-24 rounded-full bg-[#141414]" />
                <div className="flex min-h-[510px] flex-col items-center rounded-[27px] bg-[#fbfaf9] px-4 pt-12">
                  <Skeleton className="size-20 rounded-full" />
                  <Skeleton className="mt-4 h-5 w-32" />
                  <Skeleton className="mt-3 h-3 w-20" />
                  <div className="mt-8 w-full space-y-3">
                    {[0, 1, 2].map(item => (
                      <Skeleton
                        key={item}
                        className="h-11 w-full rounded-xl"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    )
  }

  if (variant === 'profile') {
    return (
      <main
        role="status"
        aria-busy="true"
        aria-label={t(message)}
        className="min-h-screen min-h-dvh bg-[#fbfaf9] px-4 py-10 sm:py-20"
      >
        <section
          aria-hidden="true"
          className="mx-auto w-full max-w-[600px]"
        >
          <div className="mb-5 flex justify-end">
            <Skeleton className="h-10 w-28 rounded-full" />
          </div>
          <div className="mb-9 flex flex-col items-center">
            <Skeleton className="size-24 rounded-full" />
            <Skeleton className="mt-5 h-7 w-48" />
            <Skeleton className="mt-3 h-4 w-28" />
            <Skeleton className="mt-5 h-4 w-64" />
          </div>
          <div className="space-y-3">
            {[0, 1, 2].map(item => (
              <Skeleton key={item} className="h-14 w-full rounded-2xl" />
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <Skeleton className="h-6 w-32" />
          </div>
        </section>
      </main>
    )
  }

  return (
    <main
      role="status"
      aria-busy="true"
      aria-label={t(message)}
      className="grid min-h-screen min-h-dvh place-items-center bg-[#fbfaf9] px-6 text-[#040403a6]"
    >
      <div className="flex flex-col items-center">
        <BrandMark />
        <span
          aria-hidden="true"
          className="mt-5 size-8 rounded-full border-[3px] border-[#43e660]/30 border-t-[#141414] motion-safe:animate-spin motion-reduce:animate-none"
        />
      </div>
    </main>
  )
}
