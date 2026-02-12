type ProductDetailsProps = {
  name: string
  tagline: string
  description: string
  specs: string[]
  price: string
  theme: 'lumen' | 'noir'
}

export function ProductDetails({
  name,
  tagline,
  description,
  specs,
  price,
  theme,
}: ProductDetailsProps) {
  const containerStyles =
    theme === 'noir'
      ? 'border-white/10 bg-white/5 text-[#f4efe6]'
      : 'border-black/10 bg-white text-[#1c1b19]'
  const mutedText = theme === 'noir' ? 'text-[#bfb6aa]' : 'text-[#6a6258]'
  const bodyText = theme === 'noir' ? 'text-[#e7dfd3]' : 'text-[#4b443d]'

  return (
    <div className={`space-y-6 rounded-3xl border p-6 shadow-xl backdrop-blur ${containerStyles}`}>
      <div className="space-y-2">
        <p className={`text-xs uppercase tracking-[0.3em] ${mutedText}`}>Signature Series</p>
        <h2 className="text-3xl font-semibold">{name}</h2>
        <p className={`text-sm ${mutedText}`}>{tagline}</p>
      </div>
      <p className={`text-sm leading-relaxed ${bodyText}`}>{description}</p>
      <ul className={`grid gap-2 text-sm ${bodyText}`}>
        {specs.map((spec) => (
          <li key={spec} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#c38b5f]" />
            {spec}
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between">
        <span className="text-lg font-semibold">{price}</span>
        <button
          className={`rounded-full border px-5 py-2 text-sm font-medium transition ${
            theme === 'noir'
              ? 'border-white/20 text-[#f4efe6] hover:border-white/60'
              : 'border-black/20 text-[#1c1b19] hover:border-black/40'
          }`}
        >
          Add to collection
        </button>
      </div>
    </div>
  )
}
