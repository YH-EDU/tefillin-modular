import { Suspense, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { TefillinState } from '../hooks/useTefillinState'
import { TefillinRosh } from './TefillinRosh'
import { TefillinYad } from './TefillinYad'

function CameraRig({ resetKey }: { resetKey: number }) {
  const controls = useRef<OrbitControlsImpl>(null)
  useEffect(() => {
    controls.current?.reset()
  }, [resetKey])

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={5}
      maxDistance={11}
      minPolarAngle={0.45}
      maxPolarAngle={Math.PI * 0.52}
      target={[0, 0.12, 0]}
    />
  )
}

export function Scene({ state }: { state: TefillinState }) {
  const common = {
    opened: state.opened,
    drawnParsha: state.drawnParsha,
    selectedId: state.selectedId,
    hoveredId: state.hoveredId,
    onSelect: state.selectPart,
    onHover: state.setHoveredId,
  }

  return (
    <Canvas
      className="scene-canvas"
      style={{ width: '100%', height: '100%' }}
      camera={{ position: [4.8, 2.15, 4.5], fov: 28 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={['#f4f1ea']} />
      <hemisphereLight color="#ffffff" groundColor="#d8d2c6" intensity={0.9} />
      <directionalLight position={[2.4, 4.4, 2.2]} intensity={1.15} />
      <directionalLight position={[-2.4, 2.2, 0.6]} intensity={0.45} />
      <directionalLight position={[0.2, -0.6, 2.4]} intensity={0.55} />
      <Suspense fallback={null}>
        <group position={[0, 0.25, 0]}>
          {state.kind === 'rosh' ? <TefillinRosh {...common} /> : <TefillinYad {...common} />}
        </group>
        <ContactShadows position={[0, -0.95, 0]} opacity={0.16} scale={5} blur={2.8} far={2.4} color="#7a746c" />
      </Suspense>
      <CameraRig resetKey={state.cameraKey} />
    </Canvas>
  )
}
