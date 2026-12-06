import type { Metadata } from "next";
import { Suspense } from "react";

import { LocaleProvider } from "@/src/i18n/locale-provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL('https://www.biotree.dev'),
  title: {
    default: 'Biotree',
    template: '%s | Biotree',
  },
  openGraph: {
    type: 'website',
    siteName: 'Biotree',
    title: 'Biotree',
    description:
      'Uma página simples para reunir seus links, conteúdos e perfis sociais favoritos.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Biotree — seus links em um só lugar',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Biotree',
    description:
      'Uma página simples para reunir seus links, conteúdos e perfis sociais favoritos.',
    images: ['/opengraph-image'],
  },
  description:
    'Uma página simples para reunir seus links, conteúdos e perfis sociais favoritos.',
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR">
      <body>
        <Suspense
          fallback={
            <div
              aria-label="Carregando / Loading"
              role="status"
              className="grid min-h-screen min-h-dvh place-items-center bg-[#fbfaf9]"
            >
              <div className="flex flex-col items-center">
                <span
                  aria-hidden="true"
                  className="grid size-10 place-items-center rounded-full bg-[#43e660] font-extrabold text-[#141414]"
                >
                  b
                </span>
                <span
                  aria-hidden="true"
                  className="mt-4 h-1 w-20 overflow-hidden rounded-full bg-[#141414]/10"
                >
                  <span className="block h-full w-1/2 rounded-full bg-[#43e660] motion-safe:animate-pulse motion-reduce:animate-none" />
                </span>
              </div>
            </div>
          }
        >
          <LocaleProvider>{children}</LocaleProvider>
        </Suspense>
      </body>
    </html>
  );
}
