'use client'

import { useCallback, useState, type ReactNode } from 'react'
import { move } from '@dnd-kit/helpers'
import { DragDropProvider, type DragEndEvent } from '@dnd-kit/react'
import { isSortable, useSortable } from '@dnd-kit/react/sortable'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { authClient } from '@/src/lib/auth-client'
import { InlineSpinner } from '@/src/components/inline-spinner'
import { LanguageSwitcher } from '@/src/i18n/language-switcher'
import {
  createLinkAction,
  deleteLinkAction,
  reorderLinksAction,
  setLinkVisibilityAction,
  updateLinkAction,
  updateProfileAction,
} from '../server/actions'
import type {
  ActionResult,
  LinkFormValues,
  LinkItem,
  ProfileFormValues,
} from '../model/schemas'
import { LinkEditorForm } from './link-editor-form'
import { LinkIcon } from './link-icon'
import { PhonePreview } from './phone-preview'
import { ProfileAvatar } from './profile-avatar'
import { ProfileEditorForm } from './profile-editor-form'
import { VisibilitySwitch } from './visibility-switch'

type DashboardProfile = {
  displayName: string
  bio: string
}

type LinksDashboardProps = {
  username: string
  userName: string
  image: string | null
  initialProfile: DashboardProfile
  initialLinks: LinkItem[]
}

type Notice = {
  message: string
  isError: boolean
}

type SortableLinkItemProps = {
  id: string
  index: number
  disabled: boolean
  children: (handleRef: (element: Element | null) => void) => ReactNode
}

function SortableLinkItem({
  id,
  index,
  disabled,
  children,
}: SortableLinkItemProps) {
  const { ref, handleRef, isDragging } = useSortable({ id, index, disabled })

  return (
    <li
      ref={ref}
      className={isDragging ? 'relative z-10 opacity-80' : undefined}
    >
      {children(handleRef)}
    </li>
  )
}

function sortLinks(items: LinkItem[]) {
  return [...items].sort((a, b) => a.position - b.position)
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-extrabold tracking-tight text-[#040403e5] ${compact ? 'text-lg' : 'text-xl'}`}
    >
      <span
        aria-hidden="true"
        className={`grid place-items-center rounded-full bg-[#43e660] text-[#141414] ${compact ? 'size-6 text-xs' : 'size-7 text-sm'}`}
      >
        b
      </span>
      biotree
    </span>
  )
}

export function LinksDashboard({
  username,
  userName,
  image,
  initialProfile,
  initialLinks,
}: LinksDashboardProps) {
  const router = useRouter()
  const t = useTranslations()
  const [profile, setProfile] = useState<DashboardProfile>({
    displayName: initialProfile.displayName || userName,
    bio: initialProfile.bio,
  })
  const [profileDraft, setProfileDraft] = useState(profile)
  const [links, setLinks] = useState(() => sortLinks(initialLinks))
  const [activeTab, setActiveTab] = useState<'links' | 'profile'>('links')
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit')
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [pendingLinkId, setPendingLinkId] = useState<string | null>(null)
  const [pendingVisibilityIds, setPendingVisibilityIds] = useState<Set<string>>(
    () => new Set(),
  )
  const [isReordering, setIsReordering] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)

  const saveNewLink = useCallback(
    async (values: LinkFormValues): Promise<ActionResult<LinkItem>> => {
      const result = await createLinkAction(values)

      if (result.data) {
        setLinks(current => sortLinks([...current, result.data]))
      }

      return result
    },
    [],
  )

  const saveExistingLink = useCallback(
    async (
      item: LinkItem,
      values: LinkFormValues,
    ): Promise<ActionResult<LinkItem>> => {
      const result = await updateLinkAction({
        ...values,
        id: item.id,
        isActive: item.isActive,
      })

      if (result.data) {
        setLinks(current =>
          current.map(existing =>
            existing.id === item.id ? result.data : existing,
          ),
        )
      }

      return result
    },
    [],
  )

  const saveProfile = useCallback(
    async (
      values: ProfileFormValues,
    ): Promise<ActionResult<ProfileFormValues>> => {
      const result = await updateProfileAction(values)

      if (result.data) {
        setProfile(result.data)
        setProfileDraft(result.data)
      }

      return result
    },
    [],
  )

  const setErrorNotice = (message: string) => {
    setNotice({ message, isError: true })
  }

  const toggleVisibility = async (item: LinkItem) => {
    setPendingVisibilityIds(current => new Set(current).add(item.id))
    setNotice(null)

    try {
      const result = await setLinkVisibilityAction({
        id: item.id,
        isActive: !item.isActive,
      })

      if (result.data) {
        setLinks(current =>
          current.map(existing =>
            existing.id === item.id ? result.data : existing,
          ),
        )
        setNotice({
          message: item.isActive
            ? t('dashboard.linkHidden')
            : t('dashboard.linkLive'),
          isError: false,
        })
      } else {
        setErrorNotice(result.error)
      }
    } catch {
      setErrorNotice(t('dashboard.visibilityFailed'))
    } finally {
      setPendingVisibilityIds(current => {
        const next = new Set(current)
        next.delete(item.id)
        return next
      })
    }
  }

  const deleteLink = async (id: string) => {
    setPendingLinkId(id)
    setNotice(null)

    try {
      const result = await deleteLinkAction(id)

      if (result.data) {
        setLinks(current => current.filter(item => item.id !== id))
        setConfirmDeleteId(null)
        setNotice({ message: t('dashboard.linkDeleted'), isError: false })
      } else {
        setErrorNotice(result.error)
      }
    } catch {
      setErrorNotice(t('dashboard.deleteFailed'))
    } finally {
      setPendingLinkId(null)
    }
  }

  const handleLinkDragEnd = async (event: DragEndEvent) => {
    if (
      event.canceled ||
      isReordering ||
      pendingLinkId !== null ||
      pendingVisibilityIds.size > 0
    ) {
      return
    }

    if (!isSortable(event.operation.source)) {
      return
    }

    const ordered = sortLinks(links)
    const reordered = move(ordered, event)
    if (reordered.every((item, index) => item.id === ordered[index]?.id)) {
      return
    }

    const previousOrder = ordered
    setLinks(reordered.map((item, position) => ({ ...item, position })))
    setIsReordering(true)
    setNotice(null)

    try {
      const result = await reorderLinksAction(
        reordered.map(current => current.id),
      )

      if (result.data) {
        setNotice({ message: t('dashboard.reordered'), isError: false })
      } else {
        setLinks(previousOrder)
        setErrorNotice(result.error)
      }
    } catch {
      setLinks(previousOrder)
      setErrorNotice(t('dashboard.reorderFailed'))
    } finally {
      setIsReordering(false)
    }
  }

  const signOut = async () => {
    setIsSigningOut(true)

    try {
      const { error } = await authClient.signOut()

      if (error) {
        setErrorNotice(t('dashboard.signOutFailed'))
        setIsSigningOut(false)
        return
      }

      router.replace('/auth/register')
      router.refresh()
    } catch {
      setErrorNotice(t('dashboard.signOutFailed'))
      setIsSigningOut(false)
    }
  }

  const copyProfileUrl = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/${username}`,
      )
      setNotice({ message: t('dashboard.profileCopied'), isError: false })
    } catch {
      setErrorNotice(t('dashboard.copyFailed'))
    }
  }

  const addNewLink = () => {
    if (links.length >= 50) {
      setNotice({ message: t('dashboard.linkLimit'), isError: true })
      return
    }

    setIsCreating(true)
    setEditingId(null)
    setNotice(null)
  }

  const handleSavedNewLink = () => {
    setIsCreating(false)
    setNotice({ message: t('dashboard.linkAdded'), isError: false })
  }

  const handleSavedExistingLink = () => {
    setEditingId(null)
    setNotice({ message: t('dashboard.linkUpdated'), isError: false })
  }

  const tabContent =
    activeTab === 'links' ? (
      <section aria-labelledby="links-tab-heading">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h1
              id="links-tab-heading"
              className="text-2xl font-extrabold tracking-[-0.03em]"
            >
              {t('dashboard.linksHeading')}
            </h1>
            <p className="mt-1 text-sm text-[#040403a6]">
              {t('dashboard.linksDescription')}
            </p>
          </div>
          <span className="shrink-0 text-xs text-[#040403a6]">
            {t('dashboard.linkCount', { count: links.length })}
          </span>
        </div>

        <button
          type="button"
          onClick={addNewLink}
          disabled={isCreating || links.length >= 50}
          className="mb-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#141414] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#343430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span aria-hidden="true" className="text-lg leading-none">
            +
          </span>
          {t('dashboard.addLink')}
        </button>

        {isCreating ? (
          <div className="mb-4">
            <LinkEditorForm
              submitLabel={t('dashboard.addLink')}
              onCancel={() => setIsCreating(false)}
              onSave={saveNewLink}
              onSaved={handleSavedNewLink}
            />
          </div>
        ) : null}

        {links.length ? (
          <DragDropProvider onDragEnd={handleLinkDragEnd}>
            <ul className="space-y-3">
              {sortLinks(links).map((item, index) => (
                <SortableLinkItem
                  key={item.id}
                  id={item.id}
                  index={index}
                  disabled={
                    isReordering ||
                    pendingLinkId !== null ||
                    pendingVisibilityIds.size > 0
                  }
                >
                  {handleRef =>
                    editingId === item.id ? (
                      <LinkEditorForm
                        key={item.id}
                        initialValues={{
                          title: item.title,
                          url: item.url,
                          icon: item.icon,
                        }}
                        submitLabel={t('linkForm.saveChanges')}
                        onCancel={() => setEditingId(null)}
                        onSave={values => saveExistingLink(item, values)}
                        onSaved={handleSavedExistingLink}
                      />
                    ) : (
                      <article className="rounded-2xl border border-[#04040324] bg-white p-4">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fbfaf9]">
                            <LinkIcon
                              icon={item.icon}
                              url={item.url}
                              size="small"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h2 className="break-words text-sm font-bold text-[#040403e5]">
                              {item.title}
                            </h2>
                            <p className="mt-1 line-clamp-2 break-all text-xs leading-relaxed text-[#040403a6]">
                              {item.url}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#04040314] pt-3">
                          <div className="flex flex-wrap items-center gap-1">
                            <VisibilitySwitch
                              checked={item.isActive}
                              pending={pendingVisibilityIds.has(item.id)}
                              disabled={pendingLinkId !== null || isReordering}
                              label={t(
                                item.isActive
                                  ? 'dashboard.hideLink'
                                  : 'dashboard.showLink',
                                { title: item.title },
                              )}
                              onToggle={() => void toggleVisibility(item)}
                            />
                            <button
                              type="button"
                              ref={handleRef}
                              aria-label={t('dashboard.reorder', {
                                title: item.title,
                              })}
                              disabled={
                                isReordering ||
                                pendingLinkId !== null ||
                                pendingVisibilityIds.size > 0
                              }
                              className="grid size-11 shrink-0 touch-none cursor-grab place-items-center rounded-full text-[#595954] transition hover:bg-[#fbfaf9] hover:text-[#040403e5] active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 16 16"
                                className="size-4"
                                fill="currentColor"
                              >
                                <circle cx="5" cy="3" r="1.25" />
                                <circle cx="11" cy="3" r="1.25" />
                                <circle cx="5" cy="8" r="1.25" />
                                <circle cx="11" cy="8" r="1.25" />
                                <circle cx="5" cy="13" r="1.25" />
                                <circle cx="11" cy="13" r="1.25" />
                              </svg>
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isReordering || pendingLinkId !== null}
                              aria-label={`${t('dashboard.edit')} ${item.title}`}
                              onClick={() => {
                                setEditingId(item.id)
                                setIsCreating(false)
                              }}
                              className="min-h-11 rounded-full px-3 text-xs font-semibold text-[#040403e5] transition hover:bg-[#fbfaf9] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {t('dashboard.edit')}
                            </button>
                            <button
                              type="button"
                              disabled={isReordering || pendingLinkId !== null}
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="min-h-11 rounded-full px-3 text-xs font-semibold text-[#dc0000] transition hover:bg-[#fff3f3] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {t('common.delete')}
                            </button>
                          </div>
                        </div>

                        {confirmDeleteId === item.id ? (
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fbfaf9] p-3">
                            <p className="text-sm font-medium">
                              {t('dashboard.deleteConfirmation')}
                            </p>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-11 rounded-full border border-[#04040324] px-4 text-xs font-semibold"
                              >
                                {t('common.cancel')}
                              </button>
                              <button
                                type="button"
                                disabled={pendingLinkId === item.id}
                                aria-busy={pendingLinkId === item.id}
                                onClick={() => void deleteLink(item.id)}
                                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#dc0000] px-4 text-xs font-semibold text-white disabled:opacity-50"
                              >
                                {pendingLinkId === item.id
                                  ? (
                                      <>
                                        <InlineSpinner />
                                        {t('dashboard.deleting')}
                                      </>
                                    )
                                  : t('common.delete')}
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </article>
                    )
                  }
                </SortableLinkItem>
              ))}
            </ul>
          </DragDropProvider>
        ) : !isCreating ? (
          <div className="rounded-2xl border border-dashed border-[#04040324] bg-white px-6 py-10 text-center">
            <div
              aria-hidden="true"
              className="mx-auto grid size-12 place-items-center rounded-full bg-[#e7f8e9] text-2xl"
            >
              ↗
            </div>
            <h2 className="mt-4 font-bold">{t('dashboard.emptyTitle')}</h2>
            <p className="mt-1 text-sm text-[#040403a6]">
              {t('dashboard.emptyDescription')}
            </p>
          </div>
        ) : null}
      </section>
    ) : (
      <section aria-labelledby="profile-tab-heading">
        <div className="mb-5">
          <h1
            id="profile-tab-heading"
            className="text-2xl font-extrabold tracking-[-0.03em]"
          >
              {t('dashboard.profileHeading')}
          </h1>
          <p className="mt-1 text-sm text-[#040403a6]">
              {t('dashboard.profileDescription')}
          </p>
        </div>
        <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#04040324] bg-white p-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#040403a6]">
              {t('dashboard.publicPage')}
            </p>
            <p className="mt-1 truncate text-sm font-semibold">
              biotree.dev/{username}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void copyProfileUrl()}
            className="shrink-0 rounded-full border border-[#04040324] px-4 py-2 text-xs font-semibold transition hover:bg-[#fbfaf9]"
          >
            {t('dashboard.copyLink')}
          </button>
        </div>
        <ProfileEditorForm
          key={username}
          image={image}
          initialValues={profile}
          onDraftChange={setProfileDraft}
          onSave={saveProfile}
          onSaved={saved => {
            setProfile(saved)
            setProfileDraft(saved)
            setNotice({ message: t('dashboard.profileUpdated'), isError: false })
          }}
        />
      </section>
    )

  return (
    <main className="min-h-screen min-h-dvh overflow-x-hidden bg-[#fbfaf9] pb-28 text-[#040403e5] lg:pb-0">
      <header className="sticky top-0 z-20 border-b border-[#04040314] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-4 sm:h-[68px] sm:px-8">
          <Link href="/dashboard" aria-label={t('common.biotreeHome')}>
            <BrandMark compact />
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link
              href={`/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-11 items-center rounded-full border border-[#04040324] px-5 text-sm font-semibold transition hover:bg-[#fbfaf9] lg:inline-flex"
            >
              {t('dashboard.viewPage')}
            </Link>
            <div className="relative">
              <button
                type="button"
                aria-label={t('dashboard.openAccountMenu')}
                aria-expanded={isAccountMenuOpen}
                onClick={() => setIsAccountMenuOpen(open => !open)}
                className="grid min-h-11 min-w-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] lg:hidden"
              >
                <ProfileAvatar
                  image={image}
                  displayName={profile.displayName || userName}
                  size="small"
                />
              </button>
              <div className="hidden items-center gap-2 lg:flex">
                <ProfileAvatar
                  image={image}
                  displayName={profile.displayName || userName}
                  size="small"
                />
                <button
                  type="button"
                  onClick={() => void signOut()}
                  disabled={isSigningOut}
                  aria-busy={isSigningOut}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-xs font-semibold text-[#040403a6] transition hover:bg-[#fbfaf9] hover:text-[#040403e5] disabled:opacity-50"
                >
                  {isSigningOut
                    ? (
                        <>
                          <InlineSpinner />
                          {t('dashboard.signingOut')}
                        </>
                      )
                    : t('dashboard.signOut')}
                </button>
              </div>
              {isAccountMenuOpen ? (
                <div className="absolute right-0 top-full z-30 mt-2 w-52 rounded-2xl border border-[#04040324] bg-white p-2 shadow-lg lg:hidden">
                  <Link
                    href={`/${username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsAccountMenuOpen(false)}
                    className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold hover:bg-[#fbfaf9]"
                  >
                    {t('dashboard.viewPublicPage')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    disabled={isSigningOut}
                    aria-busy={isSigningOut}
                    className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold text-[#dc0000] hover:bg-[#fff3f3] disabled:opacity-50"
                  >
                    {isSigningOut
                      ? (
                          <>
                            <InlineSpinner />
                            {t('dashboard.signingOut')}
                          </>
                        )
                      : t('dashboard.signOut')}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-5 py-7 sm:px-8 sm:py-10">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)] lg:gap-16">
          <div
            className={mobileView === 'preview' ? 'hidden lg:block' : 'block'}
          >
            <div
              role="tablist"
              aria-label={t('dashboard.dashboardSections')}
              className="mb-6 flex gap-2 border-b border-[#04040314]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'links'}
                onClick={() => setActiveTab('links')}
                className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${activeTab === 'links' ? 'border-[#141414] text-[#141414]' : 'border-transparent text-[#040403a6] hover:text-[#040403e5]'}`}
              >
                {t('dashboard.linksTab')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'profile'}
                onClick={() => setActiveTab('profile')}
                className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${activeTab === 'profile' ? 'border-[#141414] text-[#141414]' : 'border-transparent text-[#040403a6] hover:text-[#040403e5]'}`}
              >
                {t('dashboard.profileTab')}
              </button>
            </div>
            {tabContent}
          </div>

          <div className={mobileView === 'edit' ? 'hidden lg:block' : 'block'}>
            <div className="mb-4 hidden text-center lg:block">
              <p className="text-sm font-bold">{t('dashboard.livePreview')}</p>
              <p className="mt-1 text-xs text-[#040403a6]">
                {t('dashboard.previewDescription')}
              </p>
            </div>
            <PhonePreview
              displayName={profileDraft.displayName || userName}
              username={username}
              bio={profileDraft.bio}
              image={image}
              links={links}
            />
          </div>
        </div>
      </div>

      {notice ? (
        <div
          role={notice.isError ? 'alert' : 'status'}
          className={`fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-1/2 z-30 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-lg lg:bottom-5 ${notice.isError ? 'bg-[#dc0000]' : 'bg-[#141414]'}`}
        >
          {notice.message}
          <button
            type="button"
            aria-label={t('common.dismissNotification')}
            onClick={() => setNotice(null)}
            className="ml-3 text-white/75 hover:text-white"
          >
            ×
          </button>
        </div>
      ) : null}

      <nav
        aria-label={t('dashboard.mobileNavigation')}
        className="fixed inset-x-0 bottom-0 z-20 border-t border-[#04040314] bg-white/95 px-3 pb-[env(safe-area-inset-bottom)] pt-1.5 backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid min-h-14 max-w-[520px] grid-cols-3 gap-1">
          <button
            type="button"
            aria-current={
              mobileView === 'edit' && activeTab === 'links'
                ? 'page'
                : undefined
            }
            onClick={() => {
              setActiveTab('links')
              setMobileView('edit')
            }}
            className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${mobileView === 'edit' && activeTab === 'links' ? 'text-[#141414]' : 'text-[#777770]'}`}
          >
            <span aria-hidden="true" className="text-lg leading-none">
              ☷
            </span>
            {t('dashboard.linksTab')}
          </button>
          <button
            type="button"
            aria-current={
              mobileView === 'edit' && activeTab === 'profile'
                ? 'page'
                : undefined
            }
            onClick={() => {
              setActiveTab('profile')
              setMobileView('edit')
            }}
            className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${mobileView === 'edit' && activeTab === 'profile' ? 'text-[#141414]' : 'text-[#777770]'}`}
          >
            <span aria-hidden="true" className="text-lg leading-none">
              ◉
            </span>
            {t('dashboard.profileTab')}
          </button>
          <button
            type="button"
            aria-current={mobileView === 'preview' ? 'page' : undefined}
            onClick={() => setMobileView('preview')}
            className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${mobileView === 'preview' ? 'text-[#141414]' : 'text-[#777770]'}`}
          >
            <span aria-hidden="true" className="text-lg leading-none">
              ▣
            </span>
            {t('dashboard.mobilePreview')}
          </button>
        </div>
      </nav>
    </main>
  )
}
