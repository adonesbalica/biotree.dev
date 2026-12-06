import { z } from 'zod'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function createRegisterSchema(messages: {
  emailRequired: string
  emailInvalid: string
}) {
  return z.object({
    email: z
      .string()
      .trim()
      .min(1, messages.emailRequired)
      .regex(emailPattern, messages.emailInvalid),
  })
}

export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>
