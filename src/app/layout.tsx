import type { Metadata } from "next";
import { Suspense } from "react";

import { LocaleProvider } from "@/src/i18n/locale-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Biotree",
  description:
    "Make your next move with Biotree. Sign up or log in to your Biotree to connect your audience to your latest content, products and social profiles, all from one link. Discover ways to earn money with Biotree.",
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
              className="grid min-h-screen min-h-dvh place-items-center"
            >
              <span className="grid size-10 place-items-center rounded-full bg-[#43e660] font-extrabold text-[#141414]">
                b
              </span>
            </div>
          }
        >
          <LocaleProvider>{children}</LocaleProvider>
        </Suspense>
      </body>
    </html>
  );
}
