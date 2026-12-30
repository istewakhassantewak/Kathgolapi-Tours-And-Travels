import type { Metadata } from 'next';
import { Hind_Siliguri, Inter, Poppins } from 'next/font/google';
import { AdminShell } from '@/components/admin/AdminShell';
import { ReauthModal } from '@/components/ReauthModal';
import { ToastContainer } from '@/components/ui';
import { AdminAuthProvider } from '@/context/AdminAuthContext';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hind-siliguri',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Admin Panel | Kathgolapi Tours and Travels',
    template: '%s | Kathgolapi Admin',
  },
  description: 'Private admin panel for Kathgolapi Tours and Travels.',
  icons: {
    icon: [
      { url: '/favicon.ico?v=2', sizes: 'any' },
      { url: '/favicon-32x32.png?v=2', type: 'image/png', sizes: '32x32' },
      { url: '/icon-192.png?v=2', type: 'image/png', sizes: '192x192' },
    ],
    apple: [{ url: '/apple-touch-icon.png?v=2', sizes: '180x180', type: 'image/png' }],
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${poppins.variable} ${hindSiliguri.variable}`}
    >
      <body className="min-h-screen bg-[#F5F8FC] text-[#0F172A] antialiased">
        <AdminAuthProvider>
          <AdminShell>{children}</AdminShell>
          <ReauthModal />
          <ToastContainer />
        </AdminAuthProvider>
      </body>
    </html>
  );
}
