import type { Metadata, Viewport } from 'next';
import { Anek_Bangla, Inter, Poppins } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { ToastContainer } from '@/components/ui';
import { DEFAULT_OFFICE_ADDRESS, SITE_URL } from '@/lib/api';
import { getDictionary } from '@/lib/i18n';
import { getServerLang } from '@/lib/i18n/server';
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

const anekBangla = Anek_Bangla({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-anek-bangla',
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
  verification: {
    google: 'YNME7F-jKwaKHWxyrs2hQFk0UVlGbzieZJzIke8_HDw',
  },
  applicationName: 'Kathgolapi Tours and Travels',
  title: {
    default: 'Kathgolapi Tours and Travels – Tours, Air Tickets & Umrah',
    template: '%s | Kathgolapi Tours and Travels',
  },
  description:
    'Kathgolapi Tours and Travels in Bashundhara R/A, Dhaka offers domestic and international air tickets, tour packages, Umrah, and student visa consultancy.',
  keywords: [
    'Kathgolapi Tours and Travels',
    'kathgolapitoursandtravels',
    'Kathgolapi Travels',
    'Kathgolapi Tours & Travels',
    'travel agency Dhaka',
    'travel agency Bashundhara R/A',
    'tour packages Bangladesh',
    'domestic tour packages Bangladesh',
    'international tour packages from Dhaka',
    'air ticket booking Dhaka',
    'domestic and international air tickets Bangladesh',
    'Umrah package from Bangladesh',
    'student visa consultancy Dhaka',
    'visa processing Bangladesh',
    'Maldives Sri Lanka tour package',
    'Dubai London Riyadh flight Dhaka',
    'Coxs Bazar Sylhet Chattogram tour',
  ],
  authors: [{ name: 'Kathgolapi Tours and Travels', url: SITE_URL }],
  creator: 'Kathgolapi Tours and Travels',
  publisher: 'Kathgolapi Tours and Travels',
  category: 'travel',
  alternates: {
    canonical: '/',
  },
  manifest: '/manifest.webmanifest',
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=2', sizes: 'any' },
      { url: '/favicon-32x32.png?v=2', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192.png?v=2', type: 'image/png', sizes: '192x192' },
    ],
    apple: [{ url: '/apple-touch-icon.png?v=2', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['bn_BD'],
    siteName: 'Kathgolapi Tours and Travels',
    title: 'Kathgolapi Tours and Travels – Tours, Air Tickets & Umrah',
    description:
      'Book domestic and international air tickets, tour packages, Umrah packages, and student visa consultancy with Kathgolapi Tours and Travels in Dhaka.',
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kathgolapi Tours and Travels – Tours, Air Tickets & Umrah',
    description:
      'Air tickets, tour packages, Umrah, and student visa consultancy from Kathgolapi Tours and Travels in Bashundhara R/A, Dhaka.',
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getServerLang();
  const dict = getDictionary(lang);
  return (
    <html lang={lang} className={`${poppins.variable} ${inter.variable} ${anekBangla.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('kt_signed_in')==='1'){document.documentElement.setAttribute('data-kt-signed-in','1')}}catch(e){}",
          }}
        />
      </head>
      <body className="bg-white text-[#0F172A] antialiased min-h-screen flex flex-col" suppressHydrationWarning>
        <LanguageProvider initialLang={lang}>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2.5 focus:rounded-[10px] focus:bg-[#12306B] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
          >
            {dict.skipToContent}
          </a>
          <AuthProvider>
            {children}
            <ToastContainer />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
