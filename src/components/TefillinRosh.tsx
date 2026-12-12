import { type ReactNode, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { DoubleSide, type Group } from 'three'
import type { PartId } from '../data/parts'
import { getParsha, type ParshaId } from '../data/parshiyot'
import { LeatherBox, PartGroup, SHIN_COLOR, SHIN_HOT } from './materials'
import type { Slots } from '../hooks/useTefillinState'

export type ModelProps = {
  opened: boolean
  partitions: boolean
  order: ParshaId[]
  placed: Slots
  selectedParsha: ParshaId | null
  selectedId: PartId | null
  hoveredId: PartId | null
  hoverSlot: number | null
  onSelect: (id: PartId) => void
  onHover: (id: PartId | null) => void
  onSlotClick: (slot: number) => void
  onSlotHover: (slot: number | null) => void
  onDropParsha: (slot: number, id: ParshaId) => void
}

/*
 * Coordinates: the ma'avarta is at the back (-z), so the wearer faces +z and the
 * wearer's right is -x. Compartments are indexed 0..3 from the wearer's right
 * (x = -CUBE/2) to the wearer's left (x = +CUBE/2).
 */
export const CUBE = 1
export const TITURA = 1.56
export const TITURA_H = 0.26
export const MAAVARTA_D = 0.42
export const WALL = 0.05
export const SPREAD = 0.16
const GROOVE = '#070605'

const damp = (dt: number, speed: number) => 1 - Math.exp(-Math.min(dt, 0.1) * speed)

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
  const side = 0.2
  const mW = TITURA * 0.82
  const tunnel = mW - side * 2

  return (
    <group>
      <PartGroup partId="titura" onSelect={onSelect} onHover={onHover} position={[0, y, 0]}>
        {/* upper and lower layers of the titura, with a visible seam between them */}
        <LeatherBox args={[TITURA, TITURA_H * 0.56, TITURA]} position={[0, TITURA_H * 0.22, 0]} highlighted={is('titura')} />
        <LeatherBox
          args={[TITURA * 1.02, TITURA_H * 0.4, TITURA * 1.02]}
          position={[0, -TITURA_H * 0.3, 0]}
          highlighted={is('titura')}
          color="#141210"
        />
      </PartGroup>

      <PartGroup
        partId="maavarta"
        onSelect={onSelect}
        onHover={onHover}
        position={[0, y, -(TITURA / 2 + MAAVARTA_D / 2 - 0.02)]}
      >
        <LeatherBox args={[side, TITURA_H, MAAVARTA_D]} position={[-(tunnel / 2 + side / 2), 0, 0]} highlighted={is('maavarta')} />
        <LeatherBox args={[side, TITURA_H, MAAVARTA_D]} position={[tunnel / 2 + side / 2, 0, 0]} highlighted={is('maavarta')} />
        <LeatherBox args={[mW, TITURA_H * 0.36, MAAVARTA_D]} position={[0, -TITURA_H * 0.32, 0]} highlighted={is('maavarta')} />
        <LeatherBox args={[mW, TITURA_H * 0.3, MAAVARTA_D]} position={[0, TITURA_H * 0.35, 0]} highlighted={is('maavarta')} />
      </PartGroup>
    </group>
  )
}

/**
 * Opening: the bayit lifts off the titura and turns over, so its open bottom
 * faces the viewer and the compartments (or the single hand compartment) can be filled.
 */
export function OpenHinge({ opened, children }: { opened: boolean; children: ReactNode }) {
  const ref = useRef<Group>(null)
  const t = useRef(0)

  useFrame((_, dt) => {
    const target = opened ? 1 : 0
    t.current += (target - t.current) * damp(dt, 7)
    if (Math.abs(target - t.current) < 0.002) t.current = target
    if (ref.current) {
      const k = t.current
      ref.current.rotation.x = k * Math.PI
      ref.current.position.set(0, k * 0.55, k * 0.75)
    }
  })

  return <group ref={ref}>{children}</group>
}

/** Smoothly moves children apart when the partitions are shown. */
export function SpreadCell({ i, partitions, children }: { i: number; partitions: boolean; children: ReactNode }) {
  const ref = useRef<Group>(null)
  const s = useRef(0)
  useFrame((_, dt) => {
    s.current += ((partitions ? 1 : 0) - s.current) * damp(dt, 8)
    if (ref.current) ref.current.position.x = (i - 1.5) * (CUBE / 4 + s.current * SPREAD)
  })
  return <group ref={ref}>{children}</group>
}

function Shin({ heads, highlighted }: { heads: 3 | 4; highlighted: boolean }) {
  const span = heads === 4 ? 0.36 : 0.29
  const xs = Array.from({ length: heads }, (_, i) => -span / 2 + (i * span) / (heads - 1))
  const color = highlighted ? SHIN_HOT : SHIN_COLOR
  return (
    <group>
      {/* dark backing plate, so the shin reads clearly against the black bayit */}

      {xs.map((x) => (
        <group key={x} position={[x, 0.02, 0]}>
          <mesh>
            <boxGeometry args={[0.042, 0.44, 0.04]} />
            <meshStandardMaterial color={color} roughness={0.65} metalness={0} />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <boxGeometry args={[0.066, 0.07, 0.04]} />
            <meshStandardMaterial color={color} roughness={0.65} metalness={0} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.19, 0]}>
        <boxGeometry args={[span + 0.07, 0.055, 0.04]} />
        <meshStandardMaterial color={color} roughness={0.65} metalness={0} />
      </mesh>
    </group>
  )
}

export function HollowCell({ width, highlighted }: { width: number; highlighted: boolean }) {
  const innerW = Math.max(width - WALL * 2, 0.04)
  const innerD = CUBE - WALL * 2
  const sideH = CUBE - WALL

  return (
    <group>
      <LeatherBox args={[width, WALL, CUBE]} position={[0, CUBE / 2 - WALL / 2, 0]} highlighted={highlighted} />
      <LeatherBox args={[width, sideH, WALL]} position={[0, -WALL / 2, CUBE / 2 - WALL / 2]} highlighted={highlighted} />
      <LeatherBox args={[width, sideH, WALL]} position={[0, -WALL / 2, -(CUBE / 2 - WALL / 2)]} highlighted={highlighted} />
      <LeatherBox args={[WALL, sideH, innerD]} position={[-(width / 2 - WALL / 2), -WALL / 2, 0]} highlighted={highlighted} />
      <LeatherBox args={[WALL, sideH, innerD]} position={[width / 2 - WALL / 2, -WALL / 2, 0]} highlighted={highlighted} />
      {/* inner wall faces in a lighter tone, so the compartments read as open cavities */}
      {[
        { p: [0, -WALL / 2, CUBE / 2 - WALL - 0.002] as [number, number, number], r: [0, Math.PI, 0] as [number, number, number], a: [innerW, sideH] as [number, number] },
        { p: [0, -WALL / 2, -(CUBE / 2 - WALL - 0.002)] as [number, number, number], r: [0, 0, 0] as [number, number, number], a: [innerW, sideH] as [number, number] },
        { p: [-(width / 2 - WALL - 0.002), -WALL / 2, 0] as [number, number, number], r: [0, Math.PI / 2, 0] as [number, number, number], a: [innerD, sideH] as [number, number] },
        { p: [width / 2 - WALL - 0.002, -WALL / 2, 0] as [number, number, number], r: [0, -Math.PI / 2, 0] as [number, number, number], a: [innerD, sideH] as [number, number] },
      ].map((f, k) => (
        <mesh key={k} position={f.p} rotation={f.r}>
          <planeGeometry args={f.a} />
          <meshStandardMaterial color="#5a4633" roughness={1} metalness={0} side={DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0, CUBE / 2 - WALL - 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[innerW, innerD]} />
        <meshStandardMaterial color="#6b543c" roughness={1} metalness={0} side={DoubleSide} />
      </mesh>
    </group>
  )
}

function Grooves({ partitions }: { partitions: boolean }) {
  const ref = useRef<Group>(null)
  const s = useRef(0)
  useFrame((_, dt) => {
    s.current += ((partitions ? 0 : 1) - s.current) * damp(dt, 8)
    if (ref.current) ref.current.visible = s.current > 0.5
  })
  const w = CUBE / 4
  return (
    <group ref={ref}>
      {[0, 1, 2].map((i) => {
        const x = -CUBE / 2 + (i + 1) * w
        return (
          <group key={i}>
            <mesh position={[x, 0.01, CUBE / 2 + 0.004]}>
              <boxGeometry args={[0.02, CUBE * 0.94, 0.014]} />
              <meshStandardMaterial color={GROOVE} roughness={1} metalness={0} />
            </mesh>
            <mesh position={[x, CUBE / 2 + 0.004, 0]}>
              <boxGeometry args={[0.02, 0.014, CUBE * 0.94]} />
              <meshStandardMaterial color={GROOVE} roughness={1} metalness={0} />
            </mesh>
            <mesh position={[x, 0.01, -(CUBE / 2 + 0.004)]}>
              <boxGeometry args={[0.02, CUBE * 0.94, 0.014]} />
              <meshStandardMaterial color={GROOVE} roughness={1} metalness={0} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

/** A rolled parchment inside a compartment. */
export function PlacedRoll({ length = 0.7 }: { length?: number }) {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <cylinderGeometry args={[0.065, 0.065, length, 20]} />
      <meshStandardMaterial color="#f1e3c2" roughness={0.9} metalness={0} />
    </mesh>
  )
}

export function dragParsha(): ParshaId | null {
  return (window as unknown as { __dragParsha?: ParshaId | null }).__dragParsha ?? null
}

export function TefillinRosh({
  opened,
  partitions,
  order,
  placed,
  selectedParsha,
  selectedId,
  hoveredId,
  hoverSlot,
  onSelect,
  onHover,
  onSlotClick,
  onSlotHover,
  onDropParsha,
}: ModelProps) {
  const is = (id: PartId) => selectedId === id || hoveredId === id
  const w = CUBE / 4

  return (
    <group>
      <Base is={is} onSelect={onSelect} onHover={onHover} />

      <OpenHinge opened={opened}>
        {[0, 1, 2, 3].map((i) => {
          const filled = placed[i]
          const hot = hoverSlot === i
          return (
            <SpreadCell key={i} i={i} partitions={partitions}>
              <PartGroup partId={order[i]} onSelect={onSelect} onHover={onHover}>
                <HollowCell width={w - 0.012} highlighted={is(order[i]) || is('bayit') || hot} />
              </PartGroup>
              {filled && <PlacedRoll length={CUBE * 0.7} />}

              {/* click / drop target over the open bottom of the compartment */}
              {opened && (
                <mesh
                  position={[0, -CUBE / 2 - 0.004, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                  onClick={(e) => {
                    e.stopPropagation()
                    onSlotClick(i)
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation()
                    onSlotHover(i)
                    document.body.style.cursor = 'pointer'
                  }}
                  onPointerOut={() => {
                    onSlotHover(null)
                    document.body.style.cursor = 'auto'
                  }}
                  onPointerUp={(e) => {
                    const id = dragParsha()
                    if (id) {
                      e.stopPropagation()
                      onDropParsha(i, id)
                    }
                  }}
                >
                  <planeGeometry args={[w - 0.012, CUBE]} />
                  <meshBasicMaterial
                    transparent
                    opacity={hot && selectedParsha ? 0.35 : 0.001}
                    color="#d8a93c"
                    side={DoubleSide}
                    depthWrite={false}
                  />
                </mesh>
              )}

              {opened && (
                <Html
                  position={[0, -CUBE / 2 + 0.12, 0]}
                  center
                  zIndexRange={[20, 0]}
                >
                  <button
                    type="button"
                    className={`slot-badge${filled ? ' filled' : ''}`}
                    dir="rtl"
                    title={getParsha(order[i]).label}
                    aria-label={`בית ${i + 1}${filled ? ' – ' + getParsha(filled).label : ''}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onSlotClick(i)
                    }}
                    onPointerUp={(e) => {
                      const id = dragParsha()
                      if (id) {
                        e.stopPropagation()
                        onDropParsha(i, id)
                      }
                    }}
                  >
                    {i + 1}
                  </button>
                </Html>
              )}
            </SpreadCell>
          )
        })}

        <Grooves partitions={partitions} />

        <PartGroup partId="shin" onSelect={onSelect} onHover={onHover}>
          {/* wearer's left (+x): four heads; wearer's right (-x): three heads */}
          <group position={[CUBE / 2 + 0.02, 0.015, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <Shin heads={4} highlighted={is('shin')} />
          </group>
          <group position={[-(CUBE / 2 + 0.02), 0.015, 0]} rotation={[0, Math.PI / 2, 0]}>
            <Shin heads={3} highlighted={is('shin')} />
          </group>
        </PartGroup>
      </OpenHinge>
    </group>
  )
}
