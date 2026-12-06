import { z } from 'zod'

import { isReservedUsername } from '@/src/lib/auth-reserved-usernames'

export function createUsernameSchema(messages: {
  usernameRequired: string
  usernameMin: string
  usernameMax: string
  usernamePattern: string
  usernameReserved: string
}) {
  return z.object({
    username: z
      .string()
      .trim()
      .min(1, messages.usernameRequired)
      .min(3, messages.usernameMin)
      .max(30, messages.usernameMax)
      .regex(/^[a-zA-Z0-9._-]{3,30}$/, messages.usernamePattern)
      .refine(value => !isReservedUsername(value), messages.usernameReserved),
  })
}

export type UsernameFormValues = z.infer<ReturnType<typeof createUsernameSchema>>
