import { ImageResponse } from 'next/og'
import { notFound } from 'next/navigation'

import { getPublicProfile } from '@/src/features/links/server/queries'
import { getGoogleAvatarDataUrl } from '@/src/features/links/server/og-avatar'
import { geistRegularFont } from '@/src/lib/og-font'

export const alt = 'Prévia de perfil público do Biotree'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

type ProfileImageProps = {
  params: Promise<{ username: string }>
}

export default async function ProfileOpenGraphImage({
  params,
}: ProfileImageProps) {
  const { username } = await params
  const profile = await getPublicProfile(username)

  if (!profile) {
    notFound()
  }

  const [font, avatar] = await Promise.all([
    geistRegularFont,
    getGoogleAvatarDataUrl(profile.image),
  ])
  const initial = [...profile.displayName.trim()][0]?.toUpperCase() ?? 'B'
  const name =
    profile.displayName.length > 38
      ? `${profile.displayName.slice(0, 35)}…`
      : profile.displayName
  const bio =
    profile.bio.length > 112 ? `${profile.bio.slice(0, 109)}…` : profile.bio

  return new ImageResponse(
    (
      <div
        style={{
          alignItems: 'center',
          backgroundColor: '#f4f4ef',
          color: '#141414',
          display: 'flex',
          fontFamily: 'Geist',
          height: '100%',
          padding: '42px',
          width: '100%',
        }}
      >
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e6e6df',
            borderRadius: '34px',
            display: 'flex',
            height: '100%',
            justifyContent: 'space-between',
            padding: '52px 58px',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              justifyContent: 'space-between',
              minWidth: 0,
              padding: '4px 24px 4px 0',
            }}
          >
            <div style={{ alignItems: 'center', display: 'flex', gap: '12px' }}>
              <div
                style={{
                  alignItems: 'center',
                  backgroundColor: '#43e660',
                  borderRadius: '50%',
                  display: 'flex',
                  fontSize: '24px',
                  fontWeight: 700,
                  height: '48px',
                  justifyContent: 'center',
                  width: '48px',
                }}
              >
                b
              </div>
              <span style={{ fontSize: '24px', fontWeight: 700 }}>biotree</span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                marginTop: '22px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  color: '#141414',
                  fontSize: '58px',
                  fontWeight: 700,
                  letterSpacing: '-2.5px',
                  lineHeight: 1.08,
                  maxWidth: '650px',
                  overflow: 'hidden',
                }}
              >
                {name}
              </div>
              <div
                style={{
                  display: 'flex',
                  color: '#6f6f68',
                  fontSize: '25px',
                  marginTop: '12px',
                }}
              >
                @{profile.username}
              </div>
              {bio ? (
                <div
                  style={{
                    color: '#595954',
                    display: 'flex',
                    fontSize: '22px',
                    lineHeight: 1.4,
                    marginTop: '26px',
                    maxWidth: '620px',
                  }}
                >
                  {bio}
                </div>
              ) : null}
            </div>

            <div
              style={{
              alignItems: 'center',
                color: '#6f6f68',
                display: 'flex',
                fontSize: '19px',
                gap: '10px',
              }}
            >
              <span
                style={{
                  backgroundColor: '#43e660',
                  borderRadius: '50%',
                  height: '10px',
                  width: '10px',
                }}
              />
              {profile.links.length} links públicos
            </div>
          </div>

          <div
            style={{
              alignItems: 'center',
              backgroundColor: '#43e660',
              borderRadius: '28px',
              display: 'flex',
              height: '390px',
              justifyContent: 'center',
              marginLeft: '24px',
              overflow: 'hidden',
              position: 'relative',
              width: '330px',
            }}
          >
            {avatar ? (
              // Satori needs a plain img for embedded data URLs in ImageResponse.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt=""
                src={avatar}
                style={{
                  borderRadius: '50%',
                  height: '220px',
                  objectFit: 'cover',
                  width: '220px',
                }}
              />
            ) : (
              <div
                style={{
                  alignItems: 'center',
                  backgroundColor: '#141414',
                  borderRadius: '50%',
                  color: '#43e660',
                  display: 'flex',
                  fontSize: '132px',
                  fontWeight: 700,
                  height: '220px',
                  justifyContent: 'center',
                  paddingBottom: '14px',
                  width: '220px',
                }}
              >
                {initial}
              </div>
            )}
            <div
              style={{
                bottom: '25px',
                color: '#141414',
                display: 'flex',
                fontSize: '16px',
                fontWeight: 700,
                position: 'absolute',
              }}
            >
              BIOTREE.DEV
            </div>
          </div>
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
