import { type ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import type { PartId } from '../data/parts'

export function PartGroup({
  partId,
  onSelect,
  onHover,
  children,
  position,
  rotation,
}: {
  partId: PartId
  onSelect: (id: PartId) => void
  onHover: (id: PartId | null) => void
  children: ReactNode
  position?: [number, number, number]
  rotation?: [number, number, number]
}) {
  return (
    <group
      position={position}
      rotation={rotation}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        onHover(partId)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        onHover(null)
        document.body.style.cursor = 'auto'
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        onSelect(partId)
      }}
    >
      {children}
    </group>
  )
}

const LEATHER = '#1c1916'
const LEATHER_HOT = '#3d342c'

export function LeatherMat({ highlighted }: { highlighted: boolean }) {
  return (
    <meshStandardMaterial
      color={highlighted ? LEATHER_HOT : LEATHER}
      roughness={0.97}
      metalness={0}
    />
  )
}

export function LeatherBox({
  args,
  position,
  rotation,
  highlighted,
  sharp = false,
  color,
}: {
  args: [number, number, number]
  position?: [number, number, number]
  rotation?: [number, number, number]
  highlighted: boolean
  sharp?: boolean
  color?: string
}) {
  const radius = sharp ? 0 : Math.min(0.02, Math.min(...args) * 0.18)
  const mat = (
    <meshStandardMaterial
      color={highlighted ? LEATHER_HOT : color ?? LEATHER}
      roughness={0.97}
      metalness={0}
    />
  )
  if (radius < 0.004) {
    return (
      <mesh position={position} rotation={rotation}>
        <boxGeometry args={args} />
        {mat}
      </mesh>
    )
  }
  return (
    <RoundedBox args={args} radius={radius} smoothness={3} position={position} rotation={rotation}>
      {mat}
    </RoundedBox>
  )
}
