'use server'

import { randomUUID } from 'node:crypto'
import { and, count, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath, updateTag } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { z } from 'zod'

import { auth } from '@/src/lib/auth'
import { db } from '@/src/lib/db'
import { link, profile } from '@/src/lib/db/app-schema'
import { getPublicProfileCacheTag } from '../model/cache-tags'
import { normalizeLinkIcon } from '../model/icons'
import {
  createLinkFormSchema,
  createProfileFormSchema,
  createUpdateLinkSchema,
} from '../model/schemas'
import type { ActionResult, LinkItem } from '../model/schemas'

async function getAuthenticatedUser() {
  const t = await getTranslations()
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    throw new Error(t('actions.authRequired'))
  }

  return session.user
}

function revalidatePublicProfiles(username: string | null | undefined) {
  if (!username) {
    revalidatePath('/[username]', 'page')
    return
  }

  revalidatePath(`/${username}`)
  revalidatePath(`/${username}/opengraph-image`)
  updateTag(getPublicProfileCacheTag(username))
}

function getValidationMessage(error: z.ZodError, fallback: string) {
  return error.issues[0]?.message ?? fallback
}

export async function createLinkAction(
  input: unknown,
): Promise<ActionResult<LinkItem>> {
  const user = await getAuthenticatedUser()
  const t = await getTranslations()
  const parsed = createLinkFormSchema({
    titleRequired: t('validation.titleRequired'),
    titleTooLong: t('validation.titleTooLong', { max: 100 }),
    urlTooLong: t('validation.urlTooLong'),
    urlInvalid: t('validation.urlInvalid'),
  }).safeParse(input)

  if (!parsed.success) {
    return { error: getValidationMessage(parsed.error, t('validation.invalidInput')) }
  }

  const [total] = await db
    .select({ value: count() })
    .from(link)
    .where(eq(link.userId, user.id))

  if ((total?.value ?? 0) >= 50) {
    return { error: t('actions.linkLimit') }
  }

  const [lastLink] = await db
    .select({ position: link.position })
    .from(link)
    .where(eq(link.userId, user.id))
    .orderBy(desc(link.position))
    .limit(1)

  const [created] = await db
    .insert(link)
    .values({
      id: randomUUID(),
      userId: user.id,
      ...parsed.data,
      position: (lastLink?.position ?? -1) + 1,
    })
    .returning()

  revalidatePublicProfiles(user.username)
  return {
    data: {
      id: created.id,
      title: created.title,
      url: created.url,
      icon: normalizeLinkIcon(created.icon),
      position: created.position,
      isActive: created.isActive,
    },
  }
}

export async function updateLinkAction(
  input: unknown,
): Promise<ActionResult<LinkItem>> {
  const user = await getAuthenticatedUser()
  const t = await getTranslations()
  const parsed = createUpdateLinkSchema({
    titleRequired: t('validation.titleRequired'),
    titleTooLong: t('validation.titleTooLong', { max: 100 }),
    urlTooLong: t('validation.urlTooLong'),
    urlInvalid: t('validation.urlInvalid'),
  }).safeParse(input)

  if (!parsed.success) {
    return { error: getValidationMessage(parsed.error, t('validation.invalidInput')) }
  }

  const [updated] = await db
    .update(link)
    .set({
      title: parsed.data.title,
      url: parsed.data.url,
      icon: parsed.data.icon,
      isActive: parsed.data.isActive,
      updatedAt: new Date(),
    })
    .where(and(eq(link.id, parsed.data.id), eq(link.userId, user.id)))
    .returning()

  if (!updated) {
    return { error: t('actions.linkNotFound') }
  }

  revalidatePublicProfiles(user.username)
  return {
    data: {
      id: updated.id,
      title: updated.title,
      url: updated.url,
      icon: normalizeLinkIcon(updated.icon),
      position: updated.position,
      isActive: updated.isActive,
    },
  }
}

export async function setLinkVisibilityAction(
  input: unknown,
): Promise<ActionResult<LinkItem>> {
  const user = await getAuthenticatedUser()
  const t = await getTranslations()
  const parsed = z
    .object({
      id: z.string().uuid(),
      isActive: z.boolean(),
    })
    .safeParse(input)

  if (!parsed.success) {
    return { error: t('actions.visibilityInvalid') }
  }

  const [updated] = await db
    .update(link)
    .set({
      isActive: parsed.data.isActive,
      updatedAt: new Date(),
    })
    .where(and(eq(link.id, parsed.data.id), eq(link.userId, user.id)))
    .returning()

  if (!updated) {
    return { error: t('actions.linkNotFound') }
  }

  revalidatePublicProfiles(user.username)
  return {
    data: {
      id: updated.id,
      title: updated.title,
      url: updated.url,
      icon: normalizeLinkIcon(updated.icon),
      position: updated.position,
      isActive: updated.isActive,
    },
  }
}

export async function deleteLinkAction(
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const user = await getAuthenticatedUser()
  const t = await getTranslations()
  const parsedId = z.string().uuid().safeParse(id)

  if (!parsedId.success) {
    return { error: t('actions.linkNotFound') }
  }

  const [deleted] = await db
    .delete(link)
    .where(and(eq(link.id, parsedId.data), eq(link.userId, user.id)))
    .returning({ id: link.id })

  if (!deleted) {
    return { error: t('actions.linkNotFound') }
  }

  revalidatePublicProfiles(user.username)
  return { data: deleted }
}

export async function reorderLinksAction(
  ids: string[],
): Promise<ActionResult<{ success: true }>> {
  const user = await getAuthenticatedUser()
  const t = await getTranslations()
  const parsed = z.array(z.string().uuid()).max(50).safeParse(ids)

  if (!parsed.success || new Set(parsed.data).size !== parsed.data.length) {
    return { error: t('actions.orderInvalid') }
  }

  const ownedLinks = await db
    .select({ id: link.id })
    .from(link)
    .where(eq(link.userId, user.id))

  const ownedIds = new Set(ownedLinks.map((item) => item.id))

  if (
    ownedLinks.length !== parsed.data.length ||
    parsed.data.some((id) => !ownedIds.has(id))
  ) {
    return { error: t('actions.orderInvalid') }
  }

  await db.transaction(async (tx) => {
    for (const [position, id] of parsed.data.entries()) {
      await tx
        .update(link)
        .set({ position, updatedAt: new Date() })
        .where(and(eq(link.id, id), eq(link.userId, user.id)))
    }
  })

  revalidatePublicProfiles(user.username)
  return { data: { success: true } }
}

export async function updateProfileAction(
  input: unknown,
): Promise<ActionResult<{ displayName: string; bio: string }>> {
  const user = await getAuthenticatedUser()
  const t = await getTranslations()
  const parsed = createProfileFormSchema({
    displayNameRequired: t('validation.displayNameRequired'),
    displayNameTooLong: t('validation.displayNameTooLong', { max: 80 }),
    bioTooLong: t('validation.bioTooLong'),
  }).safeParse(input)

  if (!parsed.success) {
    return { error: getValidationMessage(parsed.error, t('validation.invalidInput')) }
  }

  const [saved] = await db
    .insert(profile)
    .values({
      userId: user.id,
      ...parsed.data,
    })
    .onConflictDoUpdate({
      target: profile.userId,
      set: {
        ...parsed.data,
        updatedAt: new Date(),
      },
    })
    .returning()

  revalidatePublicProfiles(user.username)
  return {
    data: {
      displayName: saved.displayName ?? user.name,
      bio: saved.bio ?? '',
    },
  }
}
