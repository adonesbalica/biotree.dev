import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'

import type { AppLocale } from '@/src/i18n/locale'

type MagicLinkEmailProps = {
  locale: AppLocale
  url: string
}

const copy = {
  en: {
    subject: 'Your Biotree sign-in link',
    preview: 'Your secure Biotree sign-in link',
    heading: 'Sign in to Biotree',
    intro: 'Use the button below to securely sign in to your Biotree account.',
    button: 'Sign in to Biotree',
    expiry: 'This link expires soon and can only be used once.',
    ignore: 'If you did not request this link, you can safely ignore this email.',
  },
  'pt-BR': {
    subject: 'Seu link de acesso ao Biotree',
    preview: 'Seu link seguro para entrar no Biotree',
    heading: 'Entre no Biotree',
    intro: 'Use o botão abaixo para entrar com segurança na sua conta Biotree.',
    button: 'Entrar no Biotree',
    expiry: 'Este link expira em breve e só pode ser usado uma vez.',
    ignore: 'Se você não solicitou este link, pode ignorar este e-mail.',
  },
} satisfies Record<AppLocale, Record<string, string>>

export function getMagicLinkSubject(locale: AppLocale) {
  return copy[locale].subject
}

export function MagicLinkEmail({ locale, url }: MagicLinkEmailProps) {
  const text = copy[locale]

  return (
    <Html lang={locale}>
      <Head />
      <Preview>{text.preview}</Preview>
      <Body
        lang={locale}
        style={{
          backgroundColor: '#fbfaf9',
          color: '#141414',
          fontFamily: 'Arial, sans-serif',
          margin: 0,
          padding: '32px 16px',
        }}
      >
        <Container
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e8e8e3',
            borderRadius: '20px',
            margin: '0 auto',
            maxWidth: '520px',
            padding: '32px',
          }}
        >
          <Section>
            <Text
              style={{
                fontSize: '18px',
                fontWeight: 700,
                letterSpacing: '-0.04em',
                margin: '0 0 28px',
              }}
            >
              <span
                style={{
                  backgroundColor: '#43e660',
                  borderRadius: '999px',
                  display: 'inline-block',
                  lineHeight: '28px',
                  marginRight: '8px',
                  textAlign: 'center',
                  width: '28px',
                }}
              >
                b
              </span>
              {' '}
              biotree
            </Text>
            <Heading
              as="h1"
              style={{
                fontSize: '26px',
                letterSpacing: '-0.04em',
                lineHeight: '1.2',
                margin: '0 0 16px',
              }}
            >
              {text.heading}
            </Heading>
            <Text
              style={{
                color: '#595954',
                fontSize: '16px',
                lineHeight: '1.6',
                margin: '0 0 24px',
              }}
            >
              {text.intro}
            </Text>
            <Button
              href={url}
              style={{
                backgroundColor: '#141414',
                borderRadius: '999px',
                color: '#ffffff',
                display: 'inline-block',
                fontSize: '15px',
                fontWeight: 700,
                padding: '15px 24px',
                textDecoration: 'none',
              }}
            >
              {text.button}
            </Button>
            <Text
              style={{
                color: '#777770',
                fontSize: '13px',
                lineHeight: '1.5',
                margin: '22px 0 0',
              }}
            >
              {text.expiry}
            </Text>
            <Hr
              style={{
                borderColor: '#e8e8e3',
                margin: '28px 0 20px',
              }}
            />
            <Text
              style={{
                color: '#777770',
                fontSize: '12px',
                lineHeight: '1.6',
                margin: 0,
              }}
            >
              {text.ignore}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
