import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Kathgolapi Tours and Travels – Tours, Air Tickets, Hajj & Umrah';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #0C2250 0%, #12306B 55%, #1E5499 100%)',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '14px',
              height: '14px',
              borderRadius: '9999px',
              background: '#D81B60',
            }}
          />
          <div
            style={{
              fontSize: '22px',
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#FBF3E0',
            }}
          >
            kathgolapitoursandtravels.com
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '980px',
          }}
        >
          <div
            style={{
              fontSize: '64px',
              fontWeight: 800,
              lineHeight: 1.08,
              color: '#FFFFFF',
            }}
          >
            Kathgolapi Tours and Travels
          </div>
          <div
            style={{
              fontSize: '30px',
              fontWeight: 500,
              lineHeight: 1.35,
              color: '#E2E8F0',
            }}
          >
            Air Tickets · Tour Packages · Hajj & Umrah · Visa Consultancy
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid rgba(200, 146, 31, 0.75)',
            paddingTop: '24px',
            fontSize: '22px',
            color: '#FBF3E0',
          }}
        >
          <div>Bashundhara R/A, Dhaka-1229, Bangladesh</div>
          <div style={{ fontWeight: 700, color: '#FFFFFF' }}>
            01600412502 · 01600412503
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
