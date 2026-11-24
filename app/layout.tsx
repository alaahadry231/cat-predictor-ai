import type { Metadata } from "next";
import { Cairo, Tajawal } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CAT PREDICTOR AI — محلل القط اللعوب الذكي",
  description:
    "نظام تحليل وتوقع احترافي للعبة القط اللعوب — تحليل إحصائي، توقعات احتمالية، وتقييم دقة.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${tajawal.variable} dark`}
      suppressHydrationWarning
    >
      <body className="antialiased bg-background text-foreground font-cairo min-h-screen">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}