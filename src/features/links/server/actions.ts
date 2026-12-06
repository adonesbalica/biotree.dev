'use server'

import { randomUUID } from 'node:crypto'
import { and, count, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

import { auth } from '@/src/lib/auth'
import { db } from '@/src/lib/db'
import { link, profile } from '@/src/lib/db/app-schema'
import { normalizeLinkIcon } from '../model/icons'
import {
  linkFormSchema,
  profileFormSchema,
  updateLinkSchema,
} from '../model/schemas'
import type { ActionResult, LinkItem } from '../model/schemas'

async function getAuthenticatedUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    throw new Error('You must be signed in to manage your page.')
  }

  return session.user
}

function revalidatePublicProfiles() {
  revalidatePath('/[username]', 'page')
}

function getValidationMessage(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Check the information and try again.'
}

export async function createLinkAction(
  input: unknown,
): Promise<ActionResult<LinkItem>> {
  const user = await getAuthenticatedUser()
  const parsed = linkFormSchema.safeParse(input)

  if (!parsed.success) {
    return { error: getValidationMessage(parsed.error) }
  }

  const [total] = await db
    .select({ value: count() })
    .from(link)
    .where(eq(link.userId, user.id))

  if ((total?.value ?? 0) >= 50) {
    return { error: 'You can add up to 50 links.' }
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

  revalidatePublicProfiles()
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
  const parsed = updateLinkSchema.safeParse(input)

  if (!parsed.success) {
    return { error: getValidationMessage(parsed.error) }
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
    return { error: 'This link could not be found.' }
  }

  revalidatePublicProfiles()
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
  const parsed = z
    .object({
      id: z.string().uuid(),
      isActive: z.boolean(),
    })
    .safeParse(input)

  if (!parsed.success) {
    return { error: 'The link visibility setting is invalid.' }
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
    return { error: 'This link could not be found.' }
  }

  revalidatePublicProfiles()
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
  const parsedId = z.string().uuid().safeParse(id)

  if (!parsedId.success) {
    return { error: 'This link could not be found.' }
  }

  const [deleted] = await db
    .delete(link)
    .where(and(eq(link.id, parsedId.data), eq(link.userId, user.id)))
    .returning({ id: link.id })

  if (!deleted) {
    return { error: 'This link could not be found.' }
  }

  revalidatePublicProfiles()
  return { data: deleted }
}

export async function reorderLinksAction(
  ids: string[],
): Promise<ActionResult<{ success: true }>> {
  const user = await getAuthenticatedUser()
  const parsed = z.array(z.string().uuid()).max(50).safeParse(ids)

  if (!parsed.success || new Set(parsed.data).size !== parsed.data.length) {
    return { error: 'The link order is invalid.' }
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
    return { error: 'The link order is invalid.' }
  }

  await db.transaction(async (tx) => {
    for (const [position, id] of parsed.data.entries()) {
      await tx
        .update(link)
        .set({ position, updatedAt: new Date() })
        .where(and(eq(link.id, id), eq(link.userId, user.id)))
    }
  })

  revalidatePublicProfiles()
  return { data: { success: true } }
}

export async function updateProfileAction(
  input: unknown,
): Promise<ActionResult<{ displayName: string; bio: string }>> {
  const user = await getAuthenticatedUser()
  const parsed = profileFormSchema.safeParse(input)

  if (!parsed.success) {
    return { error: getValidationMessage(parsed.error) }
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

  revalidatePublicProfiles()
  return {
    data: {
      displayName: saved.displayName ?? user.name,
      bio: saved.bio ?? '',
    },
  }
}
