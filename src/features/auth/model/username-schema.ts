import { z } from 'zod'

export const usernameSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Enter a username')
    .min(3, "Enter a username that's 3 characters or more")
    .max(30, "Enter a username that's 30 characters or fewer")
    .regex(
      /^[a-zA-Z0-9._-]{3,30}$/,
      'Usernames can only include letters, numbers, underscores ( _ ), periods ( . ) and hyphens ( - )',
    ),
})

export type UsernameFormValues = z.infer<typeof usernameSchema>
