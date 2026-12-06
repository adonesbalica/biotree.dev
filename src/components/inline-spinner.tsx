type InlineSpinnerProps = {
  className?: string
}

export function InlineSpinner({ className = '' }: InlineSpinnerProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-4 shrink-0 rounded-full border-2 border-current/30 border-t-current motion-safe:animate-spin motion-reduce:animate-none ${className}`}
    />
  )
}
