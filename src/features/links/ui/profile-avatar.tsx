type ProfileAvatarProps = {
  image: string | null
  displayName: string
  size?: 'small' | 'large'
}

function getInitials(displayName: string) {
  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()

  return initials || 'B'
}

export function ProfileAvatar({
  image,
  displayName,
  size = 'large',
}: ProfileAvatarProps) {
  const sizeClass = size === 'large' ? 'size-24 text-2xl' : 'size-10 text-sm'

  return (
    <div
      aria-label={displayName}
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-[#43e660] font-bold text-[#141414] ${sizeClass}`}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          className="size-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        getInitials(displayName)
      )}
    </div>
  )
}
