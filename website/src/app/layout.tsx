import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const sans = Manrope({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Точка взгляда — макрофотография радужки | Екатеринбург и Тюмень",
    template: "%s · Точка взгляда",
  },
  description:
    "Художественная макрофотография радужки глаза. Каждая радужка уникальна, как отдельная галактика. Студии в Екатеринбурге и Тюмени.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "Точка взгляда — макрофотография радужки",
    description:
      "Художественная макрофотография радужки глаза в Екатеринбурге и Тюмени.",
    locale: "ru_RU",
    type: "website",
    images: [{ url: "/images/eyes/hero/eye-04.webp" }],
  },
  icons: {
    icon: "/images/brand/logo-mark-transparent.png",
    apple: "/images/brand/logo-mark-transparent.png",
  },
  appleWebApp: {
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07080a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${display.variable} ${sans.variable} h-full`}>
      <body className="min-h-full bg-void text-pearl antialiased">
        <a href="#main" className="skip-link focus-ring">
          Перейти к содержимому
        </a>
        {children}
      </body>
    </html>
  );
}
