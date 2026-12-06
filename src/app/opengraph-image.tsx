import { ImageResponse } from 'next/og'

import { geistRegularFont } from '@/src/lib/og-font'

export const alt = 'Biotree — seus links em um só lugar'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpenGraphImage() {
  const font = await geistRegularFont

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: 'center',
          backgroundColor: '#141414',
          color: '#ffffff',
          display: 'flex',
          fontFamily: 'Geist',
          height: '100%',
          justifyContent: 'space-between',
          padding: '72px',
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            justifyContent: 'space-between',
            padding: '12px 0',
          }}
        >
          <div style={{ alignItems: 'center', display: 'flex', gap: '14px' }}>
            <div
              style={{
                alignItems: 'center',
                backgroundColor: '#43e660',
                borderRadius: '50%',
                color: '#141414',
                display: 'flex',
                fontSize: '28px',
                fontWeight: 700,
                height: '54px',
                justifyContent: 'center',
                width: '54px',
              }}
            >
              b
            </div>
            <span style={{ fontSize: '28px', fontWeight: 700 }}>biotree</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                color: '#ffffff',
                fontSize: '76px',
                fontWeight: 700,
                letterSpacing: '-4px',
                lineHeight: 1.05,
              }}
            >
              <span>Seus links.</span>
              <span>Seu espaço.</span>
            </div>
            <div
              style={{
                color: '#b7b7b0',
                fontSize: '27px',
                lineHeight: 1.4,
                maxWidth: '650px',
              }}
            >
              Compartilhe tudo o que você cria em uma única página.
            </div>
          </div>
          <div style={{ color: '#b7b7b0', fontSize: '20px' }}>
            biotree.dev
          </div>
        </div>
        <div
          style={{
            alignItems: 'center',
            backgroundColor: '#43e660',
            borderRadius: '42px',
            color: '#141414',
            display: 'flex',
            fontSize: '260px',
            fontWeight: 700,
            height: '400px',
            justifyContent: 'center',
            lineHeight: 1,
            marginLeft: '48px',
            paddingBottom: '28px',
            width: '400px',
          }}
        >
          b
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: 'Geist',
          data: font,
          style: 'normal',
          weight: 400,
        },
      ],
    },
  )
}
