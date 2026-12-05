import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Biotree",
  description:
    "Make your next move with Biotree. Sign up or log in to your Biotree to connect your audience to your latest content, products and social profiles, all from one link. Discover ways to earn money with Biotree.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
