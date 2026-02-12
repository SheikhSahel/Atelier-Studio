import { useMemo, useState } from 'react'
import { ProductCanvas } from './components/ProductCanvas'
import { ProductDetails } from './components/ProductDetails'
import { ThemeSwitcher } from './components/ThemeSwitcher'

type Product = {
  id: string
  name: string
  tagline: string
  description: string
  specs: string[]
  price: string
  variant: 'speaker' | 'watch' | 'bottle'
  accent: string
}

type CameraFocus = {
  position: [number, number, number]
  target: [number, number, number]
}

type Annotation = {
  label: string
  detail: string
  position: [number, number, number]
}

type TourStep = {
  title: string
  body: string
  focus: CameraFocus
}

const products: Product[] = [
  {
    id: 'aurora-speaker',
    name: 'Aurora Speaker',
    tagline: 'Immersive spatial sound tuned for loft spaces.',
    description:
      'A sculpted driver array wrapped in tactile mesh that projects a wide, cinematic stage with deep, controlled bass.',
    specs: ['Adaptive beamforming', '18-hour battery', 'Smart room calibration'],
    price: '$399',
    variant: 'speaker',
    accent: '#22d3ee',
  },
  {
    id: 'prism-watch',
    name: 'Prism Watch',
    tagline: 'Precision timekeeping with a soft neon glow.',
    description:
      'A brushed alloy frame paired with a sapphire-glass face and adaptive light ring for day-to-night clarity.',
    specs: ['Ceramic + steel body', '7-day power reserve', 'Gesture lighting'],
    price: '$549',
    variant: 'watch',
    accent: '#f472b6',
  },
  {
    id: 'glass-bottle',
    name: 'Glass Bottle',
    tagline: 'Studio-grade hydration with thermal control.',
    description:
      'Layered borosilicate and a precision seal keep aromatics and temperature locked in for long sessions.',
    specs: ['Dual-wall insulation', 'Magnetic cap', 'Aroma infuser'],
    price: '$189',
    variant: 'bottle',
    accent: '#a3e635',
  },
]

const cameraPresets: Record<Product['variant'], CameraFocus> = {
  speaker: { position: [3.2, 2, 4.6], target: [0, 0.2, 0] },
  watch: { position: [3.8, 1.5, 4.2], target: [0, 0.1, 0] },
  bottle: { position: [3.4, 2.4, 4.4], target: [0, 0.6, 0] },
}

const annotationsByVariant: Record<Product['variant'], Annotation[]> = {
  speaker: [
    { label: 'Driver Array', detail: 'Beamforming mesh', position: [0.9, 0.6, 1.1] },
    { label: 'Acoustic Core', detail: 'Layered damping', position: [-0.8, -0.2, 0.6] },
    { label: 'Power Ring', detail: 'Capacitive touch', position: [0.2, -1.1, 0.9] },
  ],
  watch: [
    { label: 'Halo Dial', detail: 'Adaptive glow', position: [0.7, 0.2, 0.9] },
    { label: 'Case Frame', detail: 'Ceramic edge', position: [-0.9, 0.1, 0.1] },
    { label: 'Crown', detail: 'Haptic click', position: [1, -0.4, 0.4] },
  ],
  bottle: [
    { label: 'Thermal Neck', detail: 'Sealed gasket', position: [0.6, 1.4, 0.2] },
    { label: 'Inner Sleeve', detail: 'Aroma channel', position: [-0.7, 0.4, 0.6] },
    { label: 'Base Ring', detail: 'Grip texture', position: [0.9, -1, 0.5] },
  ],
}

const tourSteps: TourStep[] = [
  {
    title: 'Material Stack',
    body: 'Layered composites and precise tolerances for a refined tactile finish.',
    focus: { position: [3.6, 2.3, 4.4], target: [0, 0.4, 0] },
  },
  {
    title: 'Interface Detail',
    body: 'Capacitive touch zones and haptic cues guide daily interactions.',
    focus: { position: [2.8, 1.2, 3.6], target: [0.2, 0, 0] },
  },
  {
    title: 'Scale Check',
    body: 'Balanced proportions for compact desks and studio environments.',
    focus: { position: [4.2, 2.6, 4.8], target: [0, 0.6, 0] },
  },
]

function App() {
  const [activeId, setActiveId] = useState(products[0].id)
  const [theme, setTheme] = useState<'lumen' | 'noir'>('noir')
  const [explode, setExplode] = useState(false)
  const [compareMode, setCompareMode] = useState(false)
  const [compareId, setCompareId] = useState(products[1].id)
  const [tourActive, setTourActive] = useState(false)
  const [tourStep, setTourStep] = useState(0)
  const [showAnnotations, setShowAnnotations] = useState(true)
  const [useModels, setUseModels] = useState(false)

  const activeProduct = useMemo(
    () => products.find((product) => product.id === activeId) ?? products[0],
    [activeId],
  )
  const compareProduct = useMemo(
    () => products.find((product) => product.id === compareId) ?? products[1],
    [compareId],
  )

  const activeFocus = tourActive
    ? tourSteps[tourStep]?.focus ?? cameraPresets[activeProduct.variant]
    : cameraPresets[activeProduct.variant]
  const compareFocus = cameraPresets[compareProduct.variant]
  const modelsReady = false

  const startTour = () => {
    setTourActive(true)
    setTourStep(0)
  }

  const nextTourStep = () => {
    setTourStep((step) => (step + 1) % tourSteps.length)
  }

  const prevTourStep = () => {
    setTourStep((step) => (step - 1 + tourSteps.length) % tourSteps.length)
  }

  const toggleCompareMode = () => {
    setCompareMode((current) => {
      const next = !current
      if (next && compareId === activeId) {
        const fallback = products.find((product) => product.id !== activeId)
        if (fallback) {
          setCompareId(fallback.id)
        }
      }
      return next
    })
  }

  const themeStyles =
    theme === 'noir'
      ? 'bg-[#141313] text-[#f4efe6]'
      : 'bg-[#f7f2ea] text-[#1c1b19]'
  const mutedText = theme === 'noir' ? 'text-[#bfb6aa]' : 'text-[#6a6258]'
  const subtleBorder = theme === 'noir' ? 'border-white/10' : 'border-black/10'
  const ghostButton =
    theme === 'noir'
      ? 'border-white/20 text-[#f4efe6] hover:border-white/60'
      : 'border-black/20 text-[#1c1b19] hover:border-black/40'
  const chipActive =
    theme === 'noir' ? 'bg-[#f4efe6] text-[#141313]' : 'bg-[#1c1b19] text-[#f7f2ea]'

  return (
    <div className={`min-h-screen ${themeStyles}`}>
      <div className="relative overflow-hidden">
        <div
          className={`absolute inset-0 ${
            theme === 'noir'
              ? 'bg-[radial-gradient(circle_at_top,#2b2722,#141313_55%,#0a0a09)]'
              : 'bg-[radial-gradient(circle_at_top,#fff6eb,#f7f2ea_55%,#e9e1d6)]'
          }`}
        />
        <div
          className={`absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.05)_1px,transparent_1px)] bg-size-[40px_40px] ${
            theme === 'noir' ? 'opacity-20' : 'opacity-40'
          }`}
        />
        <div className="absolute -top-24 right-[-12%] h-72 w-72 rounded-full bg-[#c38b5f]/30 blur-3xl" />
        <div className="absolute bottom-[-20%] left-[-10%] h-72 w-72 rounded-full bg-[#8c5a3a]/30 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-6 py-10">
          <nav className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-2xl border border-black/10 bg-white/70" />
              <div>
                <p className={`text-xs uppercase tracking-[0.4em] ${mutedText}`}>3D Product Showcase</p>
                <p className="text-sm font-semibold">Atelier Labs</p>
              </div>
            </div>
            <ThemeSwitcher value={theme} onChange={setTheme} />
          </nav>

          <main className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <section className="space-y-6">
              <div className="space-y-3">
                <p className={`text-xs uppercase tracking-[0.4em] ${mutedText}`}>Signature Hardware</p>
                <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
                  Studio-grade highlights for premium hardware.
                </h1>
                <p className={`max-w-xl text-sm ${mutedText}`}>
                  Orbit, zoom, and explore each sculpted product in real time with dynamic lighting and layered
                  materials.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {products.map((product) => (
                  <button
                    key={product.id}
                    onClick={() => {
                      setActiveId(product.id)
                      setTourActive(false)
                      setTourStep(0)
                    }}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition ${
                      activeId === product.id ? chipActive : ghostButton
                    } ${subtleBorder}`}
                  >
                    {product.name}
                  </button>
                ))}
              </div>

              <div className={`rounded-2xl border ${subtleBorder} bg-white/5 p-4`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className={`text-[11px] uppercase tracking-[0.4em] ${mutedText}`}>Lab Controls</p>
                  <button
                    onClick={startTour}
                    className={`rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.3em] transition ${
                      ghostButton
                    } ${subtleBorder}`}
                  >
                    Start Tour
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => setExplode((current) => !current)}
                    className={`rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.3em] transition ${
                      explode ? chipActive : ghostButton
                    } ${subtleBorder}`}
                  >
                    Exploded View
                  </button>
                  <button
                    onClick={() => setShowAnnotations((current) => !current)}
                    className={`rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.3em] transition ${
                      showAnnotations ? chipActive : ghostButton
                    } ${subtleBorder}`}
                  >
                    Annotations
                  </button>
                  <button
                    onClick={() => {
                      if (modelsReady) {
                        setUseModels((current) => !current)
                      }
                    }}
                    disabled={!modelsReady}
                    className={`rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.3em] transition ${
                      useModels ? chipActive : ghostButton
                    } ${subtleBorder} ${!modelsReady ? 'cursor-not-allowed opacity-50' : ''}`}
                  >
                    GLTF Models
                  </button>
                  <button
                    onClick={toggleCompareMode}
                    className={`rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.3em] transition ${
                      compareMode ? chipActive : ghostButton
                    } ${subtleBorder}`}
                  >
                    Compare
                  </button>
                </div>

                {!modelsReady ? (
                  <p className={`mt-2 text-[10px] uppercase tracking-[0.3em] ${mutedText}`}>
                    Add GLB assets to /public/models to enable.
                  </p>
                ) : null}

                {compareMode ? (
                  <div className="mt-3 grid gap-2">
                    <label className={`text-[10px] uppercase tracking-[0.3em] ${mutedText}`}>
                      Compare with
                    </label>
                    <select
                      value={compareId}
                      onChange={(event) => setCompareId(event.target.value)}
                      className={`w-full rounded-xl border bg-transparent px-3 py-2 text-xs ${subtleBorder}`}
                    >
                      {products
                        .filter((product) => product.id !== activeId)
                        .map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name}
                          </option>
                        ))}
                    </select>
                  </div>
                ) : null}
              </div>

              <div className={`flex items-center justify-between border-b pb-3 text-xs uppercase tracking-[0.4em] ${mutedText} ${subtleBorder}`}>
                <span>Spec Lab</span>
                <span>Series 04</span>
              </div>

              <ProductDetails
                name={activeProduct.name}
                tagline={activeProduct.tagline}
                description={activeProduct.description}
                specs={activeProduct.specs}
                price={activeProduct.price}
                theme={theme}
              />
            </section>

            <section className="space-y-5">
              <div className={`relative rounded-[28px] border ${subtleBorder} bg-white/10 p-3 backdrop-blur`}>
                <div
                  className="pointer-events-none absolute inset-0 opacity-30"
                  style={{ backgroundImage: 'var(--motif)' }}
                />
                <div className={`mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.4em] ${mutedText}`}>
                  <span>Render Bay</span>
                  <span
                    className={`rounded-full border px-3 py-1 text-[10px] tracking-[0.3em] ${subtleBorder}`}
                  >
                    Live
                  </span>
                </div>
                {compareMode ? (
                  <div className="grid gap-4 lg:grid-cols-2">
                    <ProductCanvas
                      variant={activeProduct.variant}
                      accent={activeProduct.accent}
                      theme={theme}
                      explode={explode}
                      focus={activeFocus}
                      annotations={showAnnotations ? annotationsByVariant[activeProduct.variant] : []}
                      label="Primary"
                      useModels={useModels && modelsReady}
                    />
                    <ProductCanvas
                      variant={compareProduct.variant}
                      accent={compareProduct.accent}
                      theme={theme}
                      explode={explode}
                      focus={compareFocus}
                      annotations={showAnnotations ? annotationsByVariant[compareProduct.variant] : []}
                      label="Compare"
                      useModels={useModels && modelsReady}
                    />
                  </div>
                ) : (
                  <ProductCanvas
                    variant={activeProduct.variant}
                    accent={activeProduct.accent}
                    theme={theme}
                    explode={explode}
                    focus={activeFocus}
                    annotations={showAnnotations ? annotationsByVariant[activeProduct.variant] : []}
                    useModels={useModels && modelsReady}
                  />
                )}
              </div>

              {tourActive ? (
                <div className={`rounded-2xl border ${subtleBorder} bg-white/5 p-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className={`text-[11px] uppercase tracking-[0.3em] ${mutedText}`}>
                      Guided Tour {tourStep + 1}/{tourSteps.length}
                    </p>
                    <button
                      onClick={() => setTourActive(false)}
                      className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.3em] transition ${
                        ghostButton
                      } ${subtleBorder}`}
                    >
                      End
                    </button>
                  </div>
                  <div className="mt-3 space-y-2">
                    <p className="text-sm font-semibold">{tourSteps[tourStep]?.title}</p>
                    <p className={`text-xs ${mutedText}`}>{tourSteps[tourStep]?.body}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      onClick={prevTourStep}
                      className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.3em] transition ${
                        ghostButton
                      } ${subtleBorder}`}
                    >
                      Prev
                    </button>
                    <button
                      onClick={nextTourStep}
                      className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.3em] transition ${
                        ghostButton
                      } ${subtleBorder}`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className={`rounded-2xl border ${subtleBorder} bg-white/5 p-4`}>
                  <p className={`text-[11px] uppercase tracking-[0.3em] ${mutedText}`}>Interaction</p>
                  <p className={`mt-2 text-xs ${mutedText}`}>
                    Drag to rotate. Scroll to zoom. Auto-rotation keeps motion alive.
                  </p>
                </div>
                <div className={`rounded-2xl border ${subtleBorder} bg-white/5 p-4`}>
                  <p className={`text-[11px] uppercase tracking-[0.3em] ${mutedText}`}>Finish</p>
                  <p className={`mt-2 text-xs ${mutedText}`}>
                    Warm neutral materials paired with soft HDR reflections.
                  </p>
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  )
}

export default App
