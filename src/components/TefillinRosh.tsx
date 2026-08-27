import { type ReactNode, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, type Group } from 'three'
import type { PartId } from '../data/parts'
import { PARSHIYOT, type ParshaId } from '../data/parshiyot'
import { LeatherBox, PartGroup } from './materials'
import { Klaf } from './Klaf'

export type ModelProps = {
  opened: boolean
  drawnParsha: ParshaId | null
  selectedId: PartId | null
  hoveredId: PartId | null
  onSelect: (id: PartId) => void
  onHover: (id: PartId | null) => void
}

/** Photo: cube is the main body; titura a modest ledge; maavarta a short back of the same base. */
export const CUBE = 1
export const TITURA = 1.24
export const TITURA_H = 0.2
export const MAAVARTA_D = 0.28
export const WALL = 0.05
const GROOVE = '#0b0a09'
const LEATHER_FACE = '#2a2420'

export function Base({
  is,
  onSelect,
  onHover,
}: {
  is: (id: PartId) => boolean
  onSelect: (id: PartId) => void
  onHover: (id: PartId | null) => void
}) {
  const y = -CUBE / 2 - TITURA_H / 2
  const side = 0.16
  const tunnel = TITURA - side * 2

  return (
    <group>
      <PartGroup partId="titura" onSelect={onSelect} onHover={onHover} position={[0, y, 0]}>
        <LeatherBox args={[TITURA, TITURA_H, TITURA]} highlighted={is('titura')} />
      </PartGroup>

      <PartGroup
        partId="maavarta"
        onSelect={onSelect}
        onHover={onHover}
        position={[0, y, -(TITURA / 2 + MAAVARTA_D / 2)]}
      >
        <LeatherBox
          args={[side, TITURA_H, MAAVARTA_D]}
          position={[-(tunnel / 2 + side / 2), 0, 0]}
          highlighted={is('maavarta')}
        />
        <LeatherBox
          args={[side, TITURA_H, MAAVARTA_D]}
          position={[tunnel / 2 + side / 2, 0, 0]}
          highlighted={is('maavarta')}
        />
        <LeatherBox
          args={[tunnel, TITURA_H * 0.4, MAAVARTA_D]}
          position={[0, -TITURA_H * 0.3, 0]}
          highlighted={is('maavarta')}
        />
      </PartGroup>
    </group>
  )
}

/** Hinge at the maavarta: titura stays on the floor, the bayit opens 90° so the houses face the viewer. */
export function OpenHinge({ opened, children }: { opened: boolean; children: ReactNode }) {
  const ref = useRef<Group>(null)
  const t = useRef(0)

  useFrame(() => {
    t.current += ((opened ? 1 : 0) - t.current) * 0.12
    if (ref.current) {
      ref.current.rotation.x = t.current * (-Math.PI / 2)
    }
  })

  return (
    <group ref={ref} position={[0, -CUBE / 2, -CUBE / 2]}>
      <group position={[0, CUBE / 2, CUBE / 2]}>{children}</group>
    </group>
  )
}

function Shin({ heads, highlighted }: { heads: 3 | 4; highlighted: boolean }) {
  const n = heads
  const span = heads === 4 ? 0.3 : 0.24
  const xs = Array.from({ length: n }, (_, i) => -span / 2 + (i * span) / (n - 1))

  return (
    <group>
      {xs.map((x) => (
        <group key={x} position={[x, 0.02, 0]}>
          <LeatherBox args={[0.032, 0.42, 0.04]} highlighted={highlighted} color={LEATHER_FACE} />
          <LeatherBox args={[0.046, 0.07, 0.04]} position={[0, 0.2, 0]} highlighted={highlighted} color={LEATHER_FACE} />
        </group>
      ))}
      <LeatherBox args={[span + 0.05, 0.045, 0.04]} position={[0, -0.19, 0]} highlighted={highlighted} color={LEATHER_FACE} />
    </group>
  )
}

export function HollowCell({ width, highlighted }: { width: number; highlighted: boolean }) {
  const innerW = Math.max(width - WALL * 2, 0.04)
  const innerD = CUBE - WALL * 2
  const sideH = CUBE - WALL

  return (
    <group>
      <LeatherBox args={[width, WALL, CUBE]} position={[0, CUBE / 2 - WALL / 2, 0]} highlighted={highlighted} color={LEATHER_FACE} />
      <LeatherBox args={[width, sideH, WALL]} position={[0, -WALL / 2, CUBE / 2 - WALL / 2]} highlighted={highlighted} color={LEATHER_FACE} />
      <LeatherBox args={[width, sideH, WALL]} position={[0, -WALL / 2, -(CUBE / 2 - WALL / 2)]} highlighted={highlighted} color={LEATHER_FACE} />
      <LeatherBox args={[WALL, sideH, innerD]} position={[-(width / 2 - WALL / 2), -WALL / 2, 0]} highlighted={highlighted} color={LEATHER_FACE} />
      <LeatherBox args={[WALL, sideH, innerD]} position={[width / 2 - WALL / 2, -WALL / 2, 0]} highlighted={highlighted} color={LEATHER_FACE} />
      <mesh position={[0, CUBE / 2 - WALL - 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[innerW, innerD]} />
        <meshStandardMaterial color="#4a3c30" roughness={1} metalness={0} side={DoubleSide} />
      </mesh>
    </group>
  )
}

function Grooves({ xs, w, gap }: { xs: number[]; w: number; gap: number }) {
  const grooveXs = [0, 1, 2].map((i) => xs[i]! + w / 2 + gap / 2)
  return (
    <group>
      {grooveXs.map((x) => (
        <group key={x}>
          <mesh position={[x, 0.01, CUBE / 2 + 0.004]}>
            <boxGeometry args={[Math.max(gap * 1.15, 0.016), CUBE * 0.94, 0.014]} />
            <meshStandardMaterial color={GROOVE} roughness={1} metalness={0} />
          </mesh>
          <mesh position={[x, CUBE / 2 + 0.004, 0]}>
            <boxGeometry args={[Math.max(gap * 1.15, 0.016), 0.014, CUBE * 0.94]} />
            <meshStandardMaterial color={GROOVE} roughness={1} metalness={0} />
          </mesh>
          <mesh position={[x, 0.01, -(CUBE / 2 + 0.004)]}>
            <boxGeometry args={[Math.max(gap * 1.15, 0.016), CUBE * 0.94, 0.014]} />
            <meshStandardMaterial color={GROOVE} roughness={1} metalness={0} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function TefillinRosh({
  opened,
  drawnParsha,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
}: ModelProps) {
  const is = (id: PartId) => selectedId === id || hoveredId === id
  const gap = 0.022
  const w = (CUBE - gap * 3) / 4
  const xs = [0, 1, 2, 3].map((i) => -CUBE / 2 + w / 2 + i * (w + gap))

  return (
    <group>
      <Base is={is} onSelect={onSelect} onHover={onHover} />

      <OpenHinge opened={opened}>
        {PARSHIYOT.map((parsha, i) => (
          <PartGroup
            key={parsha.id}
            partId={parsha.id}
            onSelect={onSelect}
            onHover={onHover}
            position={[xs[i] ?? 0, 0, 0]}
          >
            <HollowCell width={w} highlighted={is(parsha.id) || is('bayit')} />
          </PartGroup>
        ))}

        <Grooves xs={xs} w={w} gap={gap} />

        <PartGroup partId="shin" onSelect={onSelect} onHover={onHover}>
          <group position={[CUBE / 2 + 0.018, 0.015, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <Shin heads={4} highlighted={is('shin')} />
          </group>
          <group position={[-(CUBE / 2 + 0.018), 0.015, 0]} rotation={[0, Math.PI / 2, 0]}>
            <Shin heads={3} highlighted={is('shin')} />
          </group>
        </PartGroup>

        {PARSHIYOT.map((parsha, i) => (
          <Klaf
            key={parsha.id}
            opened={opened}
            active={drawnParsha === parsha.id}
            x={xs[i] ?? 0}
            length={w * 0.72}
            label={parsha.label}
            verse={parsha.verse}
          />
        ))}
      </OpenHinge>
    </group>
  )
}
