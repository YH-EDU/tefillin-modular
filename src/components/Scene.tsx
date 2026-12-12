import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Vector3 } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { TefillinState } from '../hooks/useTefillinState'
import { TefillinRosh } from './TefillinRosh'
import { TefillinYad } from './TefillinYad'

const DEFAULT_POS: [number, number, number] = [4.6, 2.6, 4.6]
const MIN_D = 2.6
const MAX_D = 22
// Narrow (portrait) stages see less horizontally; pull the camera back so the unrolled klaf fits.
const REF_ASPECT = 0.9
function fitDistance(aspect: number) {
  return Math.min(Math.max(REF_ASPECT / aspect, 1), 1.9)
}

function CameraRig({ resetKey, zoomCmd }: { resetKey: number; zoomCmd: TefillinState['zoomCmd'] }) {
  const controls = useRef<OrbitControlsImpl>(null)
  const camera = useThree((s) => s.camera)
  const goal = useRef<number | null>(null)
  const size = useThree((s) => s.size)
  const fitted = useRef('')
  useFrame(() => {
    const c = controls.current
    if (!c) return
    const key = size.width + 'x' + size.height + ':' + resetKey
    if (fitted.current === key) return
    fitted.current = key
    const dir = camera.position.clone().sub(c.target)
    const d = new Vector3(...DEFAULT_POS).length() * fitDistance(size.width / size.height)
    camera.position.copy(c.target).add(dir.setLength(d))
    c.update()
    goal.current = null
  })

  useEffect(() => {
    controls.current?.reset()
    goal.current = null
    fitted.current = ''
  }, [resetKey])

  useEffect(() => {
    if (!zoomCmd || !controls.current) return
    const c = controls.current
    const d = camera.position.distanceTo(c.target)
    const base = goal.current ?? d
    const next = zoomCmd.dir > 0 ? base * 0.78 : base * 1.28
    goal.current = Math.min(MAX_D, Math.max(MIN_D, next))
  }, [zoomCmd, camera])

  useFrame((_, dt) => {
    const c = controls.current
    if (!c || goal.current === null) return
    const offset = new Vector3().subVectors(camera.position, c.target)
    const d = offset.length()
    const nd = d + (goal.current - d) * (1 - Math.exp(-Math.min(dt, 0.1) * 10))
    offset.setLength(nd)
    camera.position.copy(c.target).add(offset)
    c.update()
    if (Math.abs(nd - goal.current) < 0.005) goal.current = null
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enableZoom
      zoomSpeed={0.9}
      minDistance={MIN_D}
      maxDistance={MAX_D}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI * 0.5}
      target={[0, 0.05, 0]}
      onStart={() => {
        goal.current = null
      }}
    />
  )
}

export function Scene({ state }: { state: TefillinState }) {
  const common = {
    opened: state.opened,
    partitions: state.partitions,
    order: state.order,
    mode: state.mode,
    placed: state.placed,
    marks: state.marks,
    drawnParsha: state.drawnParsha,
    selectedParsha: state.selectedParsha,
    selectedId: state.selectedId,
    hoveredId: state.hoveredId,
    hoverSlot: state.hoverSlot,
    onSelect: state.selectPart,
    onHover: state.setHoveredId,
    onSlotClick: state.clickSlot,
    onSlotHover: state.setHoverSlot,
    onDropParsha: state.placeParsha,
  }

  return (
    <Canvas
      className="scene-canvas"
      style={{ width: '100%', height: '100%', touchAction: 'none' }}
      camera={{ position: DEFAULT_POS, fov: 28 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false }}
      onPointerMissed={() => state.setHoverSlot(null)}
    >
      <color attach="background" args={['#f1ede5']} />
      <hemisphereLight color="#ffffff" groundColor="#cfc7b8" intensity={1.0} />
      <directionalLight position={[2.4, 4.4, 2.2]} intensity={1.35} />
      <directionalLight position={[-2.4, 2.2, 0.6]} intensity={0.6} />
      <directionalLight position={[0.2, -0.6, 2.4]} intensity={0.7} />
      <directionalLight position={[3.5, 1.2, -1.5]} intensity={0.5} />
      <directionalLight position={[-1.5, 5, 3]} intensity={0.6} />
      <Suspense fallback={null}>
        <group position={[0, 0.25, 0]}>
          {state.kind === 'rosh' ? <TefillinRosh {...common} /> : <TefillinYad {...common} />}
        </group>
        <ContactShadows position={[0, -0.95, 0]} opacity={0.2} scale={6} blur={2.8} far={2.4} color="#6b655c" />
      </Suspense>
      <CameraRig resetKey={state.cameraKey} zoomCmd={state.zoomCmd} />
    </Canvas>
  )
}
