'use client'

import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { useTranslations } from 'next-intl'

import { authClient } from '@/src/lib/auth-client'
import { LanguageSwitcher } from '@/src/i18n/language-switcher'
import { InlineSpinner } from '@/src/components/inline-spinner'
import {
  createUsernameSchema,
  type UsernameFormValues,
} from '../model/username-schema'
import { TextField } from './text-field'

export default function ChooseUsername() {
  const router = useRouter()
  const t = useTranslations('auth')
  const commonT = useTranslations('common')
  const validationT = useTranslations('validation')
  const usernameSchema = useMemo(
    () =>
      createUsernameSchema({
        usernameRequired: validationT('usernameRequired'),
        usernameMin: validationT('usernameMin'),
        usernameMax: validationT('usernameMax'),
        usernamePattern: validationT('usernamePattern'),
        usernameReserved: validationT('usernameReserved'),
      }),
    [validationT],
  )
  const [notice, setNotice] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UsernameFormValues>({
    resolver: zodResolver(usernameSchema),
    mode: 'onTouched',
    defaultValues: {
      username: '',
    },
  })

  const onSubmit = async ({ username }: UsernameFormValues) => {
    setNotice('')

    try {
      const { error } = await authClient.updateUser({ username })

      if (error) {
        setNotice(t('usernameSaveFailed'))
        return
      }

      router.push('/dashboard')
    } catch {
      setNotice(t('usernameSaveFailed'))
    }
  }

  return (
    <main className="flex min-h-screen min-h-dvh items-center justify-center bg-[#fbfaf9] px-6 py-12 text-[#040403e5]">
      <div className="fixed right-4 top-4 z-10">
        <LanguageSwitcher />
      </div>
      <section
        aria-labelledby="username-heading"
        className="w-full max-w-[600px]"
      >
        <div className="mb-14 text-center">
          <div
            aria-label={commonT('biotreeHome')}
            className="mb-7 inline-flex items-center gap-2 text-xl font-extrabold tracking-tight"
          >
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-full bg-[#43e660] text-sm"
            >
              b
            </span>
            biotree
          </div>
          <h1
            id="username-heading"
            className="text-[32px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[40px]"
          >
            {t('welcome')}
          </h1>
          <p className="mt-3 text-base text-[#040403a6] sm:text-lg">
            {t('usernameIntro')}
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >
          <TextField
            {...register('username', {
              onChange: () => setNotice(''),
            })}
            label={t('usernameLabel')}
            prefix="biotree.dev/"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            error={errors.username?.message}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="inline-flex h-[68px] w-full items-center justify-center gap-2 rounded-full border border-[#04040324] bg-white px-6 text-base font-semibold text-[#040403e5] transition-colors hover:bg-[#f5f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <InlineSpinner />
                {t('checking')}
              </>
            ) : (
              t('continue')
            )}
          </button>
          {notice ? (
            <p role="alert" className="text-center text-sm text-[#dc0000]">
              {notice}
            </p>
          ) : null}
        </form>
      </section>
    </main>
  )
}
