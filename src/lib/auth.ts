import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { magicLink, username } from 'better-auth/plugins'
import { Resend } from 'resend'

import { isReservedUsername } from './auth-reserved-usernames'
import { db } from './db'
import * as schema from './db/auth-schema'

const secret = process.env.BETTER_AUTH_SECRET

if (!secret) {
  throw new Error('BETTER_AUTH_SECRET is required to start Better Auth.')
}

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export const auth = betterAuth({
  appName: 'Biotree',
  secret,
  baseURL: {
    allowedHosts: [
      process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
      'www.biotree.dev',
    ],
  },
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {},
  plugins: [
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        if (resend) {
          // Resend's `onboarding@resend.dev` testing sender can only deliver to
          // the Resend account owner's address. Send from the verified
          // biotree.dev domain so any user can receive the sign-in link.
          const from =
            process.env.EMAIL_FROM ?? 'Biotree <noreply@biotree.dev>'
          const safeUrl = escapeHtml(url)
          const { error } = await resend.emails.send({
            from,
            to: email,
            subject: 'Your Biotree sign-in link',
            html: `<p>Use this link to sign in to Biotree:</p><p><a href="${safeUrl}">Sign in to Biotree</a></p><p>This link expires soon. If you did not request it, you can ignore this email.</p>`,
            text: `Sign in to Biotree using this link: ${url}\n\nThis link expires soon. If you did not request it, you can ignore this email.`,
          })

          if (error) {
            throw new Error(`Unable to send sign-in email: ${error.message}`)
          }

          return
        }

        if (process.env.NODE_ENV === 'development') {
          console.info(`Biotree magic link for ${email}: ${url}`)
          return
        }

        throw new Error('RESEND_API_KEY is required to send sign-in emails.')
      },
    }),
    username({
      minUsernameLength: 3,
      maxUsernameLength: 30,
      usernameValidator: value =>
        /^[a-zA-Z0-9._-]+$/.test(value) && !isReservedUsername(value),
    }),
  ],
})
