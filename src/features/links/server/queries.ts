import { asc, eq } from 'drizzle-orm'
import { cacheLife, cacheTag } from 'next/cache'

import { db } from '@/src/lib/db'
import { link, profile } from '@/src/lib/db/app-schema'
import { user } from '@/src/lib/db/auth-schema'

import { getPublicProfileCacheTag } from '../model/cache-tags'
import { normalizeLinkIcon } from '../model/icons'
import type { LinkItem, PublicProfile } from '../model/schemas'

function toLinkItem(item: typeof link.$inferSelect): LinkItem {
  return {
    id: item.id,
    title: item.title,
    url: item.url,
    icon: normalizeLinkIcon(item.icon),
    position: item.position,
    isActive: item.isActive,
  }
}

export async function getDashboardData(userId: string) {
  const [savedProfile] = await db
    .select({
      displayName: profile.displayName,
      bio: profile.bio,
    })
    .from(profile)
    .where(eq(profile.userId, userId))
    .limit(1)

  const savedLinks = await db
    .select()
    .from(link)
    .where(eq(link.userId, userId))
    .orderBy(asc(link.position), asc(link.createdAt))

  return {
    profile: {
      displayName: savedProfile?.displayName ?? '',
      bio: savedProfile?.bio ?? '',
    },
    links: savedLinks.map(toLinkItem),
  }
}

export async function getPublicProfile(
  username: string,
): Promise<PublicProfile | null> {
  'use cache'
  cacheLife('hours')
  cacheTag(getPublicProfileCacheTag(username))

  const normalizedUsername = username.toLowerCase()
  const [account] = await db
    .select({
      id: user.id,
      username: user.username,
      name: user.name,
      image: user.image,
      displayName: profile.displayName,
      bio: profile.bio,
    })
    .from(user)
    .leftJoin(profile, eq(profile.userId, user.id))
    .where(eq(user.username, normalizedUsername))
    .limit(1)

  if (!account?.username) {
    return null
  }

  const visibleLinks = await db
    .select()
    .from(link)
    .where(eq(link.userId, account.id))
    .orderBy(asc(link.position), asc(link.createdAt))

  return {
    username: account.username,
    displayName: account.displayName ?? account.name,
    bio: account.bio ?? '',
    image: account.image,
    links: visibleLinks.filter((item) => item.isActive).map(toLinkItem),
  }
}
