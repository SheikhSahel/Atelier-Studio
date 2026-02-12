type Theme = 'lumen' | 'noir'

type ThemeSwitcherProps = {
  value: Theme
  onChange: (theme: Theme) => void
}

export function ThemeSwitcher({ value, onChange }: ThemeSwitcherProps) {
  const wrapperStyles =
    value === 'noir'
      ? 'border-white/10 bg-white/5 text-[#f4efe6]'
      : 'border-black/10 bg-white text-[#4b443d]'

  return (
    <div
      className={`flex items-center gap-2 rounded-full border p-1 text-xs font-semibold uppercase tracking-[0.2em] ${wrapperStyles}`}
    >
      {(['lumen', 'noir'] as Theme[]).map((theme) => (
        <button
          key={theme}
          onClick={() => onChange(theme)}
          className={`rounded-full px-4 py-2 transition ${
            value === theme
              ? 'bg-[#1c1b19] text-[#f7f2ea]'
              : value === 'noir'
                ? 'text-[#f4efe6] hover:text-white'
                : 'text-[#6a6258] hover:text-[#1c1b19]'
          }`}
        >
          {theme}
        </button>
      ))}
    </div>
  )
}
