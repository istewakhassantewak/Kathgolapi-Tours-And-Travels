import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kathgolapi Tours and Travels',
    short_name: 'Kathgolapi',
    description:
      'Domestic and international air tickets, tour packages, Hajj & Umrah packages, and student visa consultancy in Dhaka.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#12306B',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
