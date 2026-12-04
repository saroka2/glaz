import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Lobster, Manrope, Marck_Script, Pacifico } from "next/font/google";
import { AppToaster } from "@/components/AppToaster";
import "./globals.css";

/** Primary display — original editorial serif for headlines */
const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

/** Script accents — intro / decorative moments */
const marck = Marck_Script({
  variable: "--font-marck",
  subsets: ["latin", "cyrillic"],
  weight: "400",
  display: "swap",
});

const lobster = Lobster({
  variable: "--font-lobster",
  subsets: ["latin", "cyrillic"],
  weight: "400",
  display: "swap",
});

const pacifico = Pacifico({
  variable: "--font-pacifico",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/** UI / body */
const sans = Manrope({
  variable: "--font-sans",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Твой взгляд — макрофотография радужки | Екатеринбург и Тюмень",
    template: "%s · Твой взгляд",
  },
  description:
    "Художественная макрофотография радужки глаза. Каждая радужка уникальна, как отдельная галактика. Студии в Екатеринбурге и Тюмени.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "Твой взгляд — макрофотография радужки",
    description:
      "Художественная макрофотография радужки глаза в Екатеринбурге и Тюмени.",
    locale: "ru_RU",
    type: "website",
    images: [{ url: "/images/eyes/hero/eye-41.webp" }],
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

/** Sync before paint: phone never flashes DesktopLanding as the visible shell. */
const VIEWPORT_BOOT = `(function(){try{var m=window.matchMedia("(max-width:767px)").matches;document.documentElement.setAttribute("data-vp",m?"mobile":"wide");}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      data-intro="pending"
      className={`${display.variable} ${marck.variable} ${lobster.variable} ${pacifico.variable} ${sans.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: VIEWPORT_BOOT }} />
      </head>
      <body className="min-h-full bg-void text-pearl antialiased">
        {/* Opaque veil until SiteIntro hydrates — prevents hero flash on first paint */}
        <div id="intro-boot-veil" aria-hidden="true" />
        <a href="#main" className="skip-link focus-ring">
          Перейти к содержимому
        </a>
        {children}
        <AppToaster />
      </body>
    </html>
  );
}
