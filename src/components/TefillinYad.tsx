import { DoubleSide } from 'three'
import { PartGroup } from './materials'
import { getParsha } from '../data/parshiyot'
import { useMemo } from 'react'
import { Base, CUBE, HollowCell, OpenHinge, type ModelProps } from './TefillinRosh'
import { Klaf } from './Klaf'
import { Html } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { BayitHit } from './BayitHit'

const TINT = { ok: '#c9e6bd', bad: '#f2c1b9', none: '#f7edd6' }

/**
 * The hand tefillin: one bayit holding one parchment with the four parshiot.
 * View mode: as on main, one parsha at a time slides out. Practice mode: the parchment is
 * divided into four positions (read from the wearer's right) that the student fills in order.
 */
export function TefillinYad({
  opened,
  mode,
  order,

  marks,
  drawnParsha,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  onSlotClick,
}: ModelProps) {
  const stageH = useThree((s) => s.size.height)
  const is = (id: NonNullable<typeof selectedId>) => selectedId === id || hoveredId === id
  const drawn = drawnParsha ? getParsha(drawnParsha) : null
  const practice = mode === 'practice'
  const sections = useMemo(() => order.map((id) => {
    const p = getParsha(id)
    return { label: p.label, verses: p.verses }
  }), [order])
  const klafW = 0.88
  const klafD = 0.78
  const colW = klafW / 4

  return (
    <group>
      <Base is={is} onSelect={onSelect} onHover={onHover} />

      <OpenHinge opened={opened}>
        <PartGroup partId="bayit" onSelect={onSelect} onHover={onHover}>
          <HollowCell width={CUBE} highlighted={is('bayit')} />
        </PartGroup>

        {!practice && (
          <Klaf
            opened={opened}
            active={drawnParsha !== null}
            x={0}
            length={0.55}
            label={drawn?.label ?? ''}
            verses={drawn?.verses ?? []}
          sections={sections}
            onClick={() => onSlotClick(0)}
          />
        )}

        {practice && opened && (
          <group position={[0, -CUBE / 2 + 0.07, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[klafW + 0.05, klafD + 0.05]} />
              <meshStandardMaterial color="#b99a62" roughness={0.95} metalness={0} side={DoubleSide} />
            </mesh>
            {[0, 1, 2, 3].map((i) => {
              const x = (i - 1.5) * colW
              const m = marks[i]
              return (
                <group key={i} position={[x, -0.004, 0]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[colW - 0.014, klafD]} />
                    <meshStandardMaterial color={m === 'ok' ? TINT.ok : m === 'bad' ? TINT.bad : TINT.none} roughness={0.95} metalness={0} side={DoubleSide} />
                  </mesh>

                </group>
              )
            })}
          </group>
        )}
      </OpenHinge>

      {opened && !practice && (
        <Html position={[0, 0, 0]} center zIndexRange={[20, 0]} distanceFactor={stageH * 0.0047}>
          <BayitHit
            slot={-1}
            hot={false}
            label={drawnParsha ? 'החזרת הקלף לבית' : 'הוצאת הקלף מהבית'}
            onClick={() => onSlotClick(0)}
            onHover={() => undefined}
          />
        </Html>
      )}
    </group>
  )
}
