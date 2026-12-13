import type { Metadata, Viewport } from "next";
import { Manrope, DM_Serif_Display, Playfair_Display } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope" });
const dmSerif = DM_Serif_Display({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-dm-serif" });
// DM Serif has no Cyrillic: Russian headings fall back to Playfair, a close high-contrast serif
const playfair = Playfair_Display({ subsets: ["cyrillic"], weight: "500", style: ["normal", "italic"], variable: "--font-playfair" });

export const metadata: Metadata = {
  title: { default: "Little Us", template: "%s · Little Us" },
  description: "A little world for two",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Little Us", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#24211f" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Sets the theme before paint so there is no flash
const themeScript = `try{var t=localStorage.getItem('lu-theme')||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){}
try{var l=localStorage.getItem('lu-locale');if(l!=='en'&&l!=='ru'){var n=(navigator.language||'').toLowerCase();l=n.indexOf('ru')===0||n.indexOf('kk')===0?'ru':'en'}document.documentElement.lang=l;document.documentElement.dataset.locale=l}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${dmSerif.variable} ${playfair.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript><style>{"body{visibility:visible!important}"}</style></noscript>
      </head>
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
