import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { AuthProvider } from '@/components/AuthProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { SITE_URL, getGlobalJsonLd } from '@/lib/seo';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#1c1917',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Lari Industries | Kanpur Leather PPE, Welding Gloves & Bleached Parchment Exporter',
    template: '%s | Lari Industries — Kanpur Leather PPE & Raw Hides',
  },
  description:
    'Established 2005 in Kanpur, India, Lari Industries manufactures and exports ISO 9001:2015 & CE-certified leather welding gloves, Kevlar® cut-resistant gloves, welding aprons, harness leather, and bleached goat & buff calf parchment worldwide in USD.',
  keywords: [
    'Lari Industries',
    'Kanpur leather manufacturers',
    'leather welding gloves exporter',
    'bleached goat parchment',
    'buff calf parchment hides',
    'EN 388 leather driver gloves',
    'welding safety aprons',
    'Kevlar heat resistant gloves',
    'asbestos thermal gloves',
    'industrial PPE manufacturer India',
    'harness leather sheets',
    'leather washers',
    'HDPE tarpaulins',
  ],
  authors: [{ name: 'Lari Industries', url: SITE_URL }],
  creator: 'Lari Industries Kanpur',
  publisher: 'Lari Industries',
  category: 'Industrial Safety Equipment & Leather Manufacturing',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Lari Industries',
    title: 'Lari Industries | Industrial Leather PPE & Bleached Parchment Exporter (Kanpur, India)',
    description:
      'ISO 9001:2015 & CE-certified manufacturer of leather welding gloves, welding aprons, Kevlar® gloves, and European-export bleached parchment hides since 2005.',
    images: [
      {
        url: '/static/images/logo.jpg',
        width: 800,
        height: 800,
        alt: 'Lari Industries — Est. 2005 Kanpur, India',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lari Industries | Industrial Leather PPE & Raw Hides Exporter',
    description:
      'Direct Kanpur manufacturer of certified welding gloves, safety aprons, Kevlar® PPE, and bleached goat & calf parchment in USD.',
    images: ['/static/images/logo.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/static/images/logo.jpg',
    apple: '/static/images/logo.jpg',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Lari Industries',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const globalJsonLd = getGlobalJsonLd();

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/static/images/logo.jpg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(globalJsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-stone-50 text-stone-900 antialiased selection:bg-brand-500 selection:text-white">
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <CartDrawer />
              <MobileBottomNav />
              <Footer />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>

        <Script
          id="razorpay-checkout-js"
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
