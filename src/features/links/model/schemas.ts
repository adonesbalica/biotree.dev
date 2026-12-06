import { z } from 'zod'

import { linkIconSchema } from './icons'

export type LinkValidationMessages = {
  titleRequired: string
  titleTooLong: string
  urlTooLong: string
  urlInvalid: string
}

export type ProfileValidationMessages = {
  displayNameRequired: string
  displayNameTooLong: string
  bioTooLong: string
}

export function createLinkFormSchema(messages: LinkValidationMessages) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, messages.titleRequired)
      .max(100, messages.titleTooLong),
    url: z
      .string()
      .trim()
      .max(2048, messages.urlTooLong)
      .refine(
        value => {
          try {
            const parsed = new URL(value)
            return (
              parsed.protocol === 'https:' ||
              (parsed.protocol === 'mailto:' &&
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(parsed.pathname))
            )
          } catch {
            return false
          }
        },
        messages.urlInvalid,
      ),
    icon: linkIconSchema,
  })
}

export function createProfileFormSchema(messages: ProfileValidationMessages) {
  return z.object({
    displayName: z
      .string()
      .trim()
      .min(1, messages.displayNameRequired)
      .max(80, messages.displayNameTooLong),
    bio: z.string().trim().max(160, messages.bioTooLong),
  })
}

export function createUpdateLinkSchema(messages: LinkValidationMessages) {
  return createLinkFormSchema(messages).extend({
    id: z.string().uuid(),
    isActive: z.boolean(),
  })
}

export type LinkFormValues = z.infer<ReturnType<typeof createLinkFormSchema>>
export type ProfileFormValues = z.infer<
  ReturnType<typeof createProfileFormSchema>
>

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
