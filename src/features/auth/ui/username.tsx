'use client'

import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'

import { authClient } from '@/src/lib/auth-client'
import {
  type UsernameFormValues,
  usernameSchema,
} from '../model/username-schema'
import { TextField } from './text-field'

export default function ChooseUsername() {
  const router = useRouter()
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
        setNotice(error.message ?? 'Unable to save this username.')
        return
      }

      router.push('/')
    } catch {
      setNotice('We could not save your username. Please try again.')
    }
  }

  return (
    <main className="flex min-h-screen min-h-dvh items-center justify-center bg-[#fbfaf9] px-6 py-12 text-[#040403e5]">
      <section
        aria-labelledby="username-heading"
        className="w-full max-w-[600px]"
      >
        <div className="mb-14 text-center">
          <div
            aria-label="Biotree"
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
            Welcome to Biotree!
          </h1>
          <p className="mt-3 text-base text-[#040403a6] sm:text-lg">
            Choose your Biotree username. You can always change it later.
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
            label="Username"
            prefix="biotree.link/"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            error={errors.username?.message}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-[68px] w-full rounded-full border border-[#04040324] bg-white px-6 text-base font-semibold text-[#040403e5] transition-colors hover:bg-[#f5f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Checking…' : 'Continue'}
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
