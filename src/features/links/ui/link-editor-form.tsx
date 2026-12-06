'use client'

import { useMemo, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslations } from 'next-intl'

import { TextField } from '@/src/features/auth/ui/text-field'
import { InlineSpinner } from '@/src/components/inline-spinner'
import { LinkIconPicker } from './link-icon-picker'
import { LinkIcon } from './link-icon'
import type { ActionResult, LinkFormValues, LinkItem } from '../model/schemas'
import { createLinkFormSchema } from '../model/schemas'

type LinkEditorFormProps = {
  initialValues?: LinkFormValues
  submitLabel: string
  onCancel: () => void
  onSave: (values: LinkFormValues) => Promise<ActionResult<LinkItem>>
  onSaved: (item: LinkItem) => void
}

export function LinkEditorForm({
  initialValues,
  submitLabel,
  onCancel,
  onSave,
  onSaved,
}: LinkEditorFormProps) {
  const t = useTranslations()
  const validationT = useTranslations('validation')
  const linkFormSchema = useMemo(
    () =>
      createLinkFormSchema({
        titleRequired: validationT('titleRequired'),
        titleTooLong: validationT('titleTooLong', { max: 100 }),
        urlTooLong: validationT('urlTooLong'),
        urlInvalid: validationT('urlInvalid'),
      }),
    [validationT],
  )
  const [formNotice, setFormNotice] = useState('')
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LinkFormValues>({
    resolver: zodResolver(linkFormSchema),
    mode: 'onTouched',
    defaultValues: initialValues ?? { title: '', url: '', icon: null },
  })

  const titleLength = useWatch({ control, name: 'title' })?.length ?? 0
  const url = useWatch({ control, name: 'url' }) ?? ''
  const icon = useWatch({ control, name: 'icon', defaultValue: null })

  const submit = async (values: LinkFormValues) => {
    setFormNotice('')

    try {
      const result = await onSave(values)

      if (!result.data) {
        setFormNotice(result.error ?? t('linkForm.saveFailed'))
        return
      }

      onSaved(result.data)
    } catch {
      setFormNotice(t('linkForm.saveFailed'))
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(submit)}
      className="space-y-4 rounded-2xl border border-[#04040324] bg-white p-4 sm:p-5"
    >
      <div>
        <TextField
          {...register('title')}
          label={t('common.title')}
          type="text"
          maxLength={100}
          error={errors.title?.message}
        />
        <p className="mt-1 pr-4 text-right text-xs text-[#040403a6]">
          {titleLength}/100
        </p>
      </div>
      <TextField
        {...register('url')}
        label={t('common.linkUrl')}
        type="url"
        autoComplete="url"
        inputMode="url"
        error={errors.url?.message}
      />
      <div className="flex items-center gap-2 text-xs text-[#040403a6]">
        <LinkIcon icon={icon} url={url} size="small" />
        <span>{t('linkForm.help')}</span>
      </div>
      <LinkIconPicker
        icon={icon}
        url={url}
        onSelect={(value) =>
          setValue('icon', value, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
      />
      {formNotice ? (
        <p role="alert" className="text-sm text-[#dc0000]">
          {formNotice}
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#141414] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#343430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <InlineSpinner />
              {t('common.saving')}
            </>
          ) : (
            submitLabel
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 w-full rounded-full border border-[#04040324] bg-white px-6 text-sm font-semibold transition-colors hover:bg-[#fbfaf9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] sm:w-auto"
        >
          {t('common.cancel')}
        </button>
      </div>
    </form>
  )
}
