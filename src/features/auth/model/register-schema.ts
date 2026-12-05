import { z } from 'zod'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address')
    .regex(emailPattern, 'Enter an email address, like name@example.com'),
})

export type RegisterFormValues = z.infer<typeof registerSchema>
