import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'

/** Small rolled klaf that slides out from under a compartment. No HTML overlay. */
export function SlidingKlaf({
  active,
  x = 0,
}: {
  active: boolean
  x?: number
}) {
  const group = useRef<Group>(null)
  const amount = useRef(active ? 1 : 0)

  useFrame(() => {
    const target = active ? 1 : 0
    amount.current += (target - amount.current) * 0.14
    const t = amount.current
    if (!group.current) return
    group.current.visible = t > 0.02
    group.current.position.set(x, -0.36 - t * 0.08, t * 0.28)
  })

  return (
    <group ref={group} visible={false}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.042, 0.042, 0.32, 18]} />
        <meshStandardMaterial color="#efe2c4" roughness={0.92} metalness={0} />
      </mesh>
    </group>
  )
}
