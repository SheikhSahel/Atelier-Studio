import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Html, OrbitControls, useGLTF } from '@react-three/drei'
import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

type ProductVariant = 'speaker' | 'watch' | 'bottle'

type CameraFocus = {
  position: [number, number, number]
  target: [number, number, number]
}

type Annotation = {
  label: string
  detail: string
  position: [number, number, number]
}

type ProductCanvasProps = {
  variant: ProductVariant
  accent: string
  theme: 'lumen' | 'noir'
  explode?: boolean
  annotations?: Annotation[]
  focus?: CameraFocus
  label?: string
  useModels?: boolean
}

type ProductModelProps = {
  variant: ProductVariant
  accent: string
  explode: boolean
}

type ProductModelGLTFProps = {
  variant: ProductVariant
  explode: boolean
}

function ProductModel({ variant, accent, explode }: ProductModelProps) {
  const group = useRef<THREE.Group>(null)
  const reveal = useRef(0)

  useFrame((_, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.35
      group.current.rotation.x = Math.sin(group.current.rotation.y * 0.4) * 0.12
      reveal.current = Math.min(1, reveal.current + delta * 1.6)
      const scale = 0.86 + reveal.current * 0.14
      group.current.scale.set(scale, scale, scale)
      group.current.position.y = (1 - reveal.current) * -0.3
    }
  })

  useEffect(() => {
    reveal.current = 0
  }, [variant])

  if (variant === 'speaker') {
    const offset = explode ? 0.22 : 0
    return (
      <group ref={group}>
        <mesh>
          <cylinderGeometry args={[1.25, 1.25, 2.5, 64]} />
          <meshStandardMaterial color="#10131a" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.4 + offset, 1.05 + offset]}>
          <torusGeometry args={[0.45, 0.12, 24, 64]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, -0.4 - offset, 1.05 + offset]}>
          <torusGeometry args={[0.6, 0.12, 24, 64]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.4} />
        </mesh>
      </group>
    )
  }

  if (variant === 'watch') {
    const offset = explode ? 0.18 : 0
    return (
      <group ref={group}>
        <mesh>
          <torusGeometry args={[1.05, 0.35, 32, 128]} />
          <meshStandardMaterial color="#171717" roughness={0.4} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1 + offset]}>
          <cylinderGeometry args={[0.75, 0.75, 0.45, 48]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.25 + offset]}>
          <circleGeometry args={[0.65, 48]} />
          <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.6} />
        </mesh>
      </group>
    )
  }

  const offset = explode ? 0.2 : 0
  return (
    <group ref={group}>
      <mesh>
        <cylinderGeometry args={[0.85, 1.1, 2.6, 64]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.2 + offset, 0]}>
        <cylinderGeometry args={[0.72, 0.95, 1.4, 48]} />
        <meshStandardMaterial color={accent} roughness={0.2} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.25 + offset, 0]}>
        <sphereGeometry args={[0.55, 32, 32]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.15} metalness={0.4} />
      </mesh>
    </group>
  )
}

const modelPaths: Record<ProductVariant, { high: string; mid: string; low: string }> = {
  speaker: {
    high: '/models/speaker-high.glb',
    mid: '/models/speaker-mid.glb',
    low: '/models/speaker-low.glb',
  },
  watch: {
    high: '/models/watch-high.glb',
    mid: '/models/watch-mid.glb',
    low: '/models/watch-low.glb',
  },
  bottle: {
    high: '/models/bottle-high.glb',
    mid: '/models/bottle-mid.glb',
    low: '/models/bottle-low.glb',
  },
}

function ProductModelGLTF({ variant, explode }: ProductModelGLTFProps) {
  const group = useRef<THREE.Group>(null)
  const reveal = useRef(0)
  const { camera } = useThree()

  const paths = modelPaths[variant]
  const high = useGLTF(paths.high)
  const mid = useGLTF(paths.mid)
  const low = useGLTF(paths.low)

  const highScene = useMemo(() => high.scene.clone(true), [high.scene])
  const midScene = useMemo(() => mid.scene.clone(true), [mid.scene])
  const lowScene = useMemo(() => low.scene.clone(true), [low.scene])

  const lod = useMemo(() => {
    const lodInstance = new THREE.LOD()
    return lodInstance
  }, [])

  useEffect(() => {
    while (lod.levels.length > 0) {
      lod.removeLevel(0)
    }
    lod.addLevel(highScene, 0)
    lod.addLevel(midScene, 4)
    lod.addLevel(lowScene, 8)
  }, [highScene, midScene, lowScene, lod])

  useEffect(() => {
    const scenes = [highScene, midScene, lowScene]
    scenes.forEach((scene) => {
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (!child.userData.basePosition) {
            child.userData.basePosition = child.position.clone()
          }
          if (!child.userData.explodeDir) {
            const direction = child.position.clone().normalize()
            child.userData.explodeDir = direction.lengthSq() > 0 ? direction : new THREE.Vector3(0, 1, 0)
          }
          const base = child.userData.basePosition as THREE.Vector3
          const dir = child.userData.explodeDir as THREE.Vector3
          child.position.copy(base).addScaledVector(dir, explode ? 0.18 : 0)
        }
      })
    })
  }, [explode, highScene, midScene, lowScene])

  useFrame((_, delta) => {
    reveal.current = Math.min(1, reveal.current + delta * 1.6)
    if (group.current) {
      const scale = 0.86 + reveal.current * 0.14
      group.current.scale.set(scale, scale, scale)
      group.current.position.y = (1 - reveal.current) * -0.3
    }
    lod.update(camera)
  })

  useEffect(() => {
    reveal.current = 0
  }, [variant])

  return (
    <group ref={group}>
      <primitive object={lod} />
    </group>
  )
}

function CameraRig({
  focus,
  controls,
}: {
  focus?: CameraFocus
  controls: RefObject<OrbitControlsImpl | null>
}) {
  const { camera } = useThree()
  const targetRef = useRef(new THREE.Vector3(0, 0, 0))
  const positionRef = useRef(new THREE.Vector3(3.2, 2, 4.6))

  useEffect(() => {
    if (focus) {
      positionRef.current.set(...focus.position)
      targetRef.current.set(...focus.target)
    }
  }, [focus])

  useFrame(() => {
    camera.position.lerp(positionRef.current, 0.08)
    if (controls.current) {
      controls.current.target.lerp(targetRef.current, 0.08)
      controls.current.update()
    }
  })

  return null
}

export function ProductCanvas({
  variant,
  accent,
  theme,
  explode = false,
  annotations = [],
  focus,
  label,
  useModels = false,
}: ProductCanvasProps) {
  const frameStyles =
    theme === 'noir'
      ? 'border-white/10 bg-[#161412]'
      : 'border-black/10 bg-[#fbf7f1]'
  const background = theme === 'noir' ? '#141313' : '#fbf7f1'
  const overlayText = theme === 'noir' ? 'text-[#cfc6bb]' : 'text-[#6a6258]'
  const overlayLine = theme === 'noir' ? 'border-white/15' : 'border-black/15'
  const annotationPanel =
    theme === 'noir'
      ? 'border-white/10 bg-[#141313]/90 text-[#f4efe6]'
      : 'border-black/10 bg-white/90 text-[#1c1b19]'
  const keyLight = useMemo(() => {
    if (variant === 'watch') {
      return { position: [3.4, 3.6, 2.8] as const, intensity: 1.5 }
    }
    if (variant === 'bottle') {
      return { position: [2.6, 4.4, 3.8] as const, intensity: 1.4 }
    }
    return { position: [2.8, 4.2, 3.6] as const, intensity: 1.45 }
  }, [variant])
  const controls = useRef<OrbitControlsImpl>(null)

  return (
    <div
      className={`relative h-90 w-full overflow-hidden rounded-3xl border shadow-2xl ${frameStyles}`}
    >
      <Canvas camera={{ position: [3.2, 2, 4.6], fov: 40 }} dpr={[1, 1.5]}>
        <color attach="background" args={[background]} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 6, 3]} intensity={1.15} />
        <spotLight
          position={keyLight.position}
          angle={0.35}
          penumbra={0.6}
          intensity={keyLight.intensity}
          color={accent}
        />
        <pointLight position={[-4, -2, 2]} intensity={0.6} color={accent} />
        <Suspense fallback={null}>
          {useModels ? (
            <ProductModelGLTF variant={variant} explode={explode} />
          ) : (
            <ProductModel variant={variant} accent={accent} explode={explode} />
          )}
          <Environment preset="city" />
        </Suspense>
        {annotations.map((annotation) => (
          <Html key={annotation.label} position={annotation.position} center>
            <div className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.3em] ${annotationPanel}`}>
              <span className="font-semibold">{annotation.label}</span>
              <span className="ml-2 text-[9px] opacity-70">{annotation.detail}</span>
            </div>
          </Html>
        ))}
        <OrbitControls ref={controls} enablePan={false} enableDamping autoRotate autoRotateSpeed={1.2} />
        <CameraRig focus={focus} controls={controls} />
      </Canvas>

      <div className="pointer-events-none absolute inset-0">
        <div className={`absolute left-4 top-4 h-4 w-0 border-l ${overlayLine}`} />
        <div className={`absolute left-4 top-4 h-0 w-4 border-t ${overlayLine}`} />
        <div className={`absolute right-4 top-4 h-4 w-0 border-l ${overlayLine}`} />
        <div className={`absolute right-4 top-4 h-0 w-4 border-t ${overlayLine}`} />
        <div className={`absolute left-4 bottom-4 h-4 w-0 border-l ${overlayLine}`} />
        <div className={`absolute left-4 bottom-4 h-0 w-4 border-t ${overlayLine}`} />
        <div className={`absolute right-4 bottom-4 h-4 w-0 border-l ${overlayLine}`} />
        <div className={`absolute right-4 bottom-4 h-0 w-4 border-t ${overlayLine}`} />

        <div className={`absolute left-6 top-6 text-[10px] uppercase tracking-[0.4em] ${overlayText}`}>
          X+ Y+
        </div>
        <div className={`absolute right-6 top-6 text-[10px] uppercase tracking-[0.4em] ${overlayText}`}>
          Z+
        </div>
        <div className={`absolute left-6 bottom-6 text-[10px] uppercase tracking-[0.4em] ${overlayText}`}>
          X- Y-
        </div>
        <div className={`absolute right-6 bottom-6 text-[10px] uppercase tracking-[0.4em] ${overlayText}`}>
          Z-
        </div>
        <div
          className={`absolute left-1/2 top-3 -translate-x-1/2 text-[10px] uppercase tracking-[0.4em] ${
            overlayText
          }`}
        >
          ORBIT AXIS
        </div>
        {label ? (
          <div className={`absolute left-4 bottom-3 text-[10px] uppercase tracking-[0.4em] ${overlayText}`}>
            {label}
          </div>
        ) : null}
      </div>
    </div>
  )
}
