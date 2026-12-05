import {
  linkIconOptions,
  type LinkIconKey,
  type LinkIconSelection,
} from '../model/icons'
import { LinkIcon } from './link-icon'

type LinkIconPickerProps = {
  icon: LinkIconKey
  url: string
  onSelect: (icon: LinkIconKey) => void
}

export function LinkIconPicker({
  icon,
  url,
  onSelect,
}: LinkIconPickerProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">Icon</legend>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
        {linkIconOptions.map((option) => {
          const selected =
            option.value === 'auto' ? icon === null : option.value === icon

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                onSelect(
                  option.value === 'auto'
                    ? null
                    : (option.value as Exclude<LinkIconSelection, 'auto'>),
                )
              }
              className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141414] ${selected ? 'border-[#141414] bg-[#f5f4f2] text-[#141414]' : 'border-[#04040324] bg-white text-[#595954] hover:bg-[#fbfaf9]'}`}
            >
              <LinkIcon
                icon={option.value === 'auto' ? null : option.value}
                url={url}
                size="small"
              />
              <span>{option.label}</span>
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-[#040403a6]">
        Auto picks an icon from the URL. Select a preset to override it.
      </p>
    </fieldset>
  )
}
