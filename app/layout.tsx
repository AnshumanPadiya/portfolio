import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Mono, Newsreader } from "next/font/google";
import { PaperSheen } from "@/components/PaperSheen";
import { TopNav } from "@/components/TopNav";
import { siteConfig } from "@/data/site";
import "./globals.css";

const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem("theme")==="light"){document.documentElement.dataset.theme="light";var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#E3D5BD");}}catch(e){}})();`;

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#181613",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.fullName, url: siteConfig.url }],
  creator: siteConfig.fullName,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${newsreader.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-serif text-ink bg-parchment antialiased selection:bg-ink-accent/15">
        <PaperSheen />
        <div className="paper-grain" aria-hidden="true" />
        <div className="relative z-10 flex min-h-dvh flex-col">
          <TopNav />
          <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 pb-20 pt-6 sm:pb-24 sm:pt-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
