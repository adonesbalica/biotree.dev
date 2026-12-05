'use client'

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'

import { TextField } from '@/src/features/auth/ui/text-field'
import type { ActionResult, LinkFormValues, LinkItem } from '../model/schemas'
import { linkFormSchema } from '../model/schemas'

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
  const [formNotice, setFormNotice] = useState('')
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<LinkFormValues>({
    resolver: zodResolver(linkFormSchema),
    mode: 'onTouched',
    defaultValues: initialValues ?? { title: '', url: '' },
  })

  const titleLength = useWatch({ control, name: 'title' })?.length ?? 0

  const submit = async (values: LinkFormValues) => {
    setFormNotice('')

    try {
      const result = await onSave(values)

      if (!result.data) {
        setFormNotice(result.error ?? 'We could not save this link.')
        return
      }

      onSaved(result.data)
    } catch {
      setFormNotice('We could not save this link. Please try again.')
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
          label="Title"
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
        label="Link URL"
        type="url"
        autoComplete="url"
        inputMode="url"
        error={errors.url?.message}
      />
      {formNotice ? (
        <p role="alert" className="text-sm text-[#dc0000]">
          {formNotice}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-11 rounded-full bg-[#141414] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#343430] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 rounded-full border border-[#04040324] bg-white px-6 text-sm font-semibold transition-colors hover:bg-[#fbfaf9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414]"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
