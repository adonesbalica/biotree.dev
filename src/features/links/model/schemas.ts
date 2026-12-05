import { z } from 'zod'

export const linkFormSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(100, 'Title is too long'),
  url: z
    .string()
    .trim()
    .url('Enter a valid URL')
    .max(2048, 'URL is too long')
    .refine(
      (value) => {
        try {
          return new URL(value).protocol === 'https:'
        } catch {
          return false
        }
      },
      'Use an https URL',
    ),
})

export const profileFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, 'Enter a display name')
    .max(80, 'Display name is too long'),
  bio: z.string().trim().max(160, 'Bio must be 160 characters or fewer'),
})

export const updateLinkSchema = linkFormSchema.extend({
  id: z.string().uuid(),
  isActive: z.boolean(),
})

export type LinkFormValues = z.infer<typeof linkFormSchema>
export type ProfileFormValues = z.infer<typeof profileFormSchema>

export type LinkItem = LinkFormValues & {
  id: string
  position: number
  isActive: boolean
}

export type PublicProfile = {
  username: string
  displayName: string
  bio: string
  image: string | null
  links: LinkItem[]
}

export type ActionResult<T> =
  | { data: T; error?: never }
  | { data?: never; error: string }
