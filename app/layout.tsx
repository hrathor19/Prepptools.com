import Script from "next/script";
import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ThemeProvider from "@/components/ThemeProvider";
import { AuthProvider } from "@/components/AuthProvider";
import TopLoadingBar from "@/components/TopLoadingBar";
import HideOnAdmin from "@/components/HideOnAdmin";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import CoursesPopup from "@/components/CoursesPopup";
import { SOCIAL_PROFILES } from "@/lib/social";

const BASE_URL = "https://www.prepptools.com";

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${BASE_URL}/#organization`,
      name: "PreppTools",
      url: BASE_URL,
      logo: `${BASE_URL}/logo.png`,
      sameAs: SOCIAL_PROFILES,
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      name: "PreppTools",
      url: BASE_URL,
      publisher: { "@id": `${BASE_URL}/#organization` },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "PreppTools" },
  formatDetection: { telephone: false },
  title: {
    default: "PreppTools — Free Online Tools for Everyone",
    template: "%s | PreppTools",
  },
  description:
    "PreppTools — Free, fast online tools for text, math, health, finance, PDF, and more. No sign-up, no cost. Just tools that work.",
  keywords: [
    "free online tools", "word counter", "BMI calculator", "unit converter",
    "password generator", "JSON formatter", "merge PDF", "compress image",
    "ATS score checker", "QR code generator", "PreppTools",
  ],
  authors: [{ name: "PreppTools", url: BASE_URL }],
  creator: "PreppTools",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: "PreppTools",
    title: "PreppTools — Free Online Tools for Everyone",
    description:
      "Free, fast online tools for text, math, health, finance, PDF, and more. No sign-up required.",
    images: [{ url: "/logo.png", width: 1200, height: 630, alt: "PreppTools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PreppTools — Free Online Tools for Everyone",
    description:
      "Free, fast online tools for text, math, health, finance, PDF, and more. No sign-up required.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
  },
  alternates: { canonical: BASE_URL },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head suppressHydrationWarning>
        {/* Inline script runs before paint — prevents flash of wrong theme */}
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.classList.add('dark')}}catch(e){}`,
          }}
        />
        {/* Impact.com affiliate verification */}
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <meta suppressHydrationWarning name="impact-site-verification" {...{ value: "3cb63e15-8f79-4ffa-8b7d-68e2667f6dbf" } as any} />
        {/* Google AdSense */}
        <script suppressHydrationWarning async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2650947460011910" crossOrigin="anonymous" />
        {/* Google Analytics */}
        <script suppressHydrationWarning async src="https://www.googletagmanager.com/gtag/js?id=G-GC16LZSHH1" />
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-GC16LZSHH1');`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white dark:bg-gray-900 antialiased" suppressHydrationWarning>
        {/* Organization + WebSite structured data — `sameAs` links the brand to its official profiles */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        {/* Microsoft Clarity — loaded once the page is idle, after React has
            hydrated. Clarity tags images (data-clarity-loaded); running it
            before hydration made React report a hydration mismatch. */}
        <Script id="microsoft-clarity" strategy="lazyOnload">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","wd07x3k632");`}
        </Script>
        <TopLoadingBar />
        <AuthProvider>
          <ThemeProvider>
            <HideOnAdmin><Header /></HideOnAdmin>
            <main className="flex-1">{children}</main>
            <HideOnAdmin>
              <Footer />
              <AnalyticsTracker />
              <CoursesPopup />
            </HideOnAdmin>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
