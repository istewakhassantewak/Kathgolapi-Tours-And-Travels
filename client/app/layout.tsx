import type { Metadata, Viewport } from 'next';
import { Hind_Siliguri, Inter, Poppins } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import { ToastContainer } from '@/components/ui';
import { DEFAULT_OFFICE_ADDRESS, SITE_URL } from '@/lib/api';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind-siliguri',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#12306B',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Kathgolapi Tours and Travels',
    template: '%s | Kathgolapi Tours and Travels',
  },
  description:
    'Plan domestic and international tours, explore destinations, connect with verified operators, and request custom holiday quotes with Kathgolapi Tours and Travels.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    siteName: 'Kathgolapi Tours and Travels',
    title: 'Kathgolapi Tours and Travels',
    description:
      'Discover tour packages, destinations, travel themes, and personalized quotes from Kathgolapi Tours and Travels.',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kathgolapi Tours and Travels',
    description: 'Explore domestic and international tour packages and custom trip planning.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: 'Kathgolapi Tours and Travels',
    url: SITE_URL,
    address: {
      '@type': 'PostalAddress',
      streetAddress: DEFAULT_OFFICE_ADDRESS,
      addressLocality: 'Dhaka',
      postalCode: '1229',
      addressCountry: 'BD',
    },
  };

  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable} ${hindSiliguri.variable}`} suppressHydrationWarning>
      <body className="bg-white text-[#0F172A] antialiased min-h-screen flex flex-col" suppressHydrationWarning>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-[10px] focus:bg-[#12306B] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AuthProvider>
          {children}
          <ToastContainer />
        </AuthProvider>
      </body>
    </html>
  );
}
