import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

import { PhonePreview } from '@/src/features/links/ui/phone-preview'
import type { LinkItem } from '@/src/features/links/model/schemas'
import { LanguageSwitcher } from '@/src/i18n/language-switcher'

function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-[#141414]">
      <span
        aria-hidden="true"
        className="grid size-8 place-items-center rounded-full bg-[#43e660] text-sm"
      >
        b
      </span>
      biotree
    </span>
  )
}

export default async function LandingPage() {
  const t = await getTranslations('landing')
  const commonT = await getTranslations('common')

  const previewLinks: LinkItem[] = [
    {
      id: 'demo-instagram',
      title: t('sample.instagram'),
      url: 'https://instagram.com',
      icon: 'instagram',
      position: 0,
      isActive: true,
    },
    {
      id: 'demo-portfolio',
      title: t('sample.portfolio'),
      url: 'https://example.com',
      icon: 'link',
      position: 1,
      isActive: true,
    },
    {
      id: 'demo-youtube',
      title: t('sample.youtube'),
      url: 'https://youtube.com',
      icon: 'youtube',
      position: 2,
      isActive: true,
    },
  ]

  return (
    <main id="top" className="overflow-hidden bg-[#fbfaf9] text-[#141414]">
      <header className="border-b border-[#04040314] bg-white/90">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" aria-label={commonT('biotreeHome')}>
            <BrandMark />
          </Link>
          <nav
            aria-label={t('navigation')}
            className="hidden items-center gap-8 text-sm font-semibold text-[#595954] md:flex"
          >
            <a className="transition hover:text-[#141414]" href="#how-it-works">
              {t('howLink')}
            </a>
            <a className="transition hover:text-[#141414]" href="#features">
              {t('featuresLink')}
            </a>
            <a className="transition hover:text-[#141414]" href="#examples">
              {t('examplesLink')}
            </a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <Link
              href="/auth/register?redirect=%2Fdashboard"
              className="hidden min-h-11 items-center px-2 text-sm font-semibold text-[#595954] transition-colors hover:text-[#141414] sm:inline-flex"
            >
              {t('headerLogin')}
            </Link>
            <Link
              href="/auth/register?redirect=%2Fdashboard"
              className="hidden min-h-11 items-center justify-center rounded-full bg-[#141414] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#343430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] sm:inline-flex"
            >
              {t('headerCta')}
            </Link>
          </div>
        </div>
      </header>

      <section className="relative px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-36 -top-32 size-[520px] rounded-full bg-[#43e660]/15 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-[1160px] items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] lg:gap-16">
          <div className="mx-auto max-w-[650px] text-center lg:mx-0 lg:text-left">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#43e660]/50 bg-[#eaffec] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#245b2d]">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#43e660]"
              />
              {t('eyebrow')}
            </p>
            <h1 className="text-[42px] leading-[1.06] font-extrabold tracking-[-0.055em] sm:text-6xl lg:text-[70px]">
              {t('heroTitle')}
            </h1>
            <p className="mx-auto mt-6 max-w-[560px] text-base leading-relaxed text-[#595954] sm:text-lg lg:mx-0">
              {t('heroDescription')}
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                href="/auth/register?redirect=%2Fdashboard"
                className="inline-flex min-h-14 items-center justify-center rounded-full bg-[#141414] px-7 text-base font-semibold text-white transition-colors hover:bg-[#343430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
              >
                {t('heroCta')}
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-14 items-center justify-center rounded-full border border-[#04040324] bg-white px-7 text-base font-semibold transition-colors hover:bg-[#f5f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
              >
                {t('howLink')}
              </a>
            </div>
            <p className="mt-5 text-xs text-[#777770]">{t('heroNote')}</p>
          </div>

          <div className="mx-auto w-full max-w-[360px] lg:max-w-[340px]">
            <PhonePreview
              displayName={t('sample.name')}
              username={t('sample.username')}
              bio={t('sample.bio')}
              image={null}
              links={previewLinks}
            />
            <p className="mt-4 text-center text-xs text-[#777770]">
              {t('previewCaption')}
            </p>
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="scroll-mt-8 border-y border-[#04040314] bg-white px-5 py-16 sm:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-[1120px]">
          <div className="mx-auto mb-12 max-w-[680px] text-center">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#355d3b]">
              {t('howEyebrow')}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
              {t('howTitle')}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#595954]">
              {t('howDescription')}
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {(['stepOne', 'stepTwo', 'stepThree'] as const).map(
              (step, index) => (
                <article
                  key={step}
                  className="rounded-3xl border border-[#04040314] bg-[#fbfaf9] p-6 sm:p-8"
                >
                  <span className="grid size-11 place-items-center rounded-full bg-[#43e660] text-sm font-extrabold">
                    0{index + 1}
                  </span>
                  <h3 className="mt-7 text-xl font-bold tracking-tight">
                    {t(`${step}Title`)}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#595954]">
                    {t(`${step}Description`)}
                  </p>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      <section
        id="features"
        className="scroll-mt-8 px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-[1120px]">
          <div className="mb-12 max-w-[680px]">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#355d3b]">
              {t('featuresEyebrow')}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
              {t('featuresTitle')}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {(['featureOne', 'featureTwo', 'featureThree', 'featureFour'] as const).map(
              (feature, index) => (
                <article
                  key={feature}
                  className="flex min-h-[190px] gap-5 rounded-3xl border border-[#04040314] bg-white p-6 sm:p-8"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#eaffec] text-lg font-bold text-[#245b2d]"
                  >
                    {['↗', '☷', '◉', '▣'][index]}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">
                      {t(`${feature}Title`)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#595954]">
                      {t(`${feature}Description`)}
                    </p>
                  </div>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      <section
        id="examples"
        className="scroll-mt-8 border-y border-[#04040314] bg-white px-5 py-16 sm:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-[1120px]">
          <div className="mx-auto mb-12 max-w-[680px] text-center">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#355d3b]">
              {t('examplesEyebrow')}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
              {t('examplesTitle')}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#595954]">
              {t('examplesDescription')}
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {(['creator', 'artist', 'business'] as const).map((example, i) => (
              <article
                key={example}
                className="rounded-3xl border border-[#04040314] bg-[#fbfaf9] p-6 text-center"
              >
                <span
                  aria-hidden="true"
                  className={`mx-auto grid size-[68px] place-items-center rounded-full text-xl font-extrabold ${i === 1 ? 'bg-[#141414] text-[#43e660]' : 'bg-[#43e660] text-[#141414]'}`}
                >
                  {t(`examples.${example}Initial`)}
                </span>
                <h3 className="mt-4 text-lg font-bold">
                  {t(`examples.${example}Name`)}
                </h3>
                <p className="mt-1 text-sm text-[#777770]">
                  @{t(`examples.${example}Username`)}
                </p>
                <div className="mt-5 space-y-2">
                  {[0, 1, 2].map(item => (
                    <div
                      key={item}
                      className="h-10 rounded-xl border border-[#04040314] bg-white"
                    />
                  ))}
                </div>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-[#777770]">
                  {t('demoLabel')}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center rounded-[32px] bg-[#141414] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <span
            aria-hidden="true"
            className="grid size-12 place-items-center rounded-full bg-[#43e660] text-lg font-extrabold text-[#141414]"
          >
            b
          </span>
          <h2 className="mt-6 max-w-[700px] text-3xl font-extrabold tracking-[-0.04em] sm:text-5xl">
            {t('finalTitle')}
          </h2>
          <p className="mt-4 max-w-[580px] text-base leading-relaxed text-white/70">
            {t('finalDescription')}
          </p>
          <Link
            href="/auth/register?redirect=%2Fdashboard"
            className="mt-8 inline-flex min-h-14 items-center justify-center rounded-full bg-[#43e660] px-7 text-base font-bold text-[#141414] transition-colors hover:bg-[#63ee7a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#43e660]"
          >
            {t('heroCta')}
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#04040314] bg-white px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-4 sm:flex-row">
          <Link href="/" aria-label={commonT('biotreeHome')}>
            <BrandMark />
          </Link>
          <p className="text-xs text-[#777770]">{t('footer')}</p>
          <a
            href="#top"
            className="text-sm font-semibold text-[#595954] underline-offset-4 hover:text-[#141414] hover:underline"
          >
            {t('backToTop')}
          </a>
        </div>
      </footer>
    </main>
  )
}
