'use client'

import { useEffect, useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslations } from 'next-intl'

import { TextField } from '@/src/features/auth/ui/text-field'
import { InlineSpinner } from '@/src/components/inline-spinner'
import type {
  ActionResult,
  ProfileFormValues,
} from '../model/schemas'
import { createProfileFormSchema } from '../model/schemas'
import { ProfileAvatar } from './profile-avatar'

type ProfileEditorFormProps = {
  image: string | null
  initialValues: ProfileFormValues
  onDraftChange: (values: ProfileFormValues) => void
  onSave: (
    values: ProfileFormValues,
  ) => Promise<ActionResult<ProfileFormValues>>
  onSaved: (values: ProfileFormValues) => void
}

export function ProfileEditorForm({
  image,
  initialValues,
  onDraftChange,
  onSave,
  onSaved,
}: ProfileEditorFormProps) {
  const t = useTranslations()
  const validationT = useTranslations('validation')
  const profileFormSchema = useMemo(
    () =>
      createProfileFormSchema({
        displayNameRequired: validationT('displayNameRequired'),
        displayNameTooLong: validationT('displayNameTooLong', { max: 80 }),
        bioTooLong: validationT('bioTooLong'),
      }),
    [validationT],
  )
  const [formNotice, setFormNotice] = useState('')
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    mode: 'onTouched',
    defaultValues: initialValues,
  })

  const displayName = useWatch({
    control,
    name: 'displayName',
    defaultValue: initialValues.displayName,
  })
  const bio = useWatch({
    control,
    name: 'bio',
    defaultValue: initialValues.bio,
  })

  useEffect(() => {
    onDraftChange({ displayName, bio })
  }, [bio, displayName, onDraftChange])

  const submit = async (values: ProfileFormValues) => {
    setFormNotice('')

    try {
      const result = await onSave(values)

      if (!result.data) {
        setFormNotice(result.error ?? t('profileForm.saveFailed'))
        return
      }

      onSaved(result.data)
    } catch {
      setFormNotice(t('profileForm.saveFailed'))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="space-y-5">
      <div className="flex items-center gap-4 rounded-2xl border border-[#04040324] bg-white p-4">
        <ProfileAvatar
          image={image}
          displayName={displayName || 'Biotree'}
          size="small"
        />
        <div>
          <p className="text-sm font-semibold">{t('profileForm.photo')}</p>
          <p className="mt-1 text-xs text-[#040403a6]">
            {t('profileForm.googlePhoto')}
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <TextField
          {...register('displayName')}
          label={t('profileForm.displayName')}
          type="text"
          maxLength={80}
          error={errors.displayName?.message}
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label htmlFor="bio" className="text-sm font-semibold">
            {t('profileForm.bio')}
          </label>
          <span className="text-xs text-[#040403a6]">{bio.length}/160</span>
        </div>
        <textarea
          id="bio"
          {...register('bio')}
          maxLength={160}
          rows={4}
          className="w-full resize-y rounded-2xl border border-[#04040324] bg-white px-4 py-3 text-base text-[#040403e5] outline-none transition focus:border-[#27ae4f] focus:ring-2 focus:ring-[#27ae4f]/10"
        />
        {errors.bio?.message ? (
          <p role="alert" className="px-4 text-sm text-[#dc0000]">
            {errors.bio.message}
          </p>
        ) : null}
      </div>

      {formNotice ? (
        <p role="alert" className="text-sm text-[#dc0000]">
          {formNotice}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#141414] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#343430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isSubmitting ? (
          <>
            <InlineSpinner />
            {t('common.saving')}
          </>
        ) : (
          t('profileForm.save')
        )}
      </button>
    </form>
  )
}
