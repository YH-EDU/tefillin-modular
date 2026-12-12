import { Html } from '@react-three/drei'
import { DoubleSide } from 'three'
import { PartGroup } from './materials'
import { getParsha } from '../data/parshiyot'
import { Base, CUBE, HollowCell, OpenHinge, type ModelProps } from './TefillinRosh'
import { Klaf } from './Klaf'
import { SlotBadge } from './SlotBadge'

const TINT = { ok: '#c9e6bd', bad: '#f2c1b9', none: '#f7edd6' }

/**
 * The hand tefillin: one bayit holding one parchment with the four parshiot.
 * View mode: as on main, one parsha at a time slides out. Practice mode: the parchment is
 * divided into four positions (read from the wearer's right) that the student fills in order.
 */
export function TefillinYad({
  opened,
  mode,
  placed,
  marks,
  drawnParsha,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  onSlotClick,
}: ModelProps) {
  const is = (id: NonNullable<typeof selectedId>) => selectedId === id || hoveredId === id
  const drawn = drawnParsha ? getParsha(drawnParsha) : null
  const practice = mode === 'practice'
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
                  <Html position={[0, -0.04, 0]} center zIndexRange={[20, 0]}>
                    <SlotBadge
                      slot={i}
                      mark={m}
                      filled={Boolean(placed[i])}
                      label={'מקום ' + (i + 1) + (placed[i] ? ' – ' + getParsha(placed[i]!).label : ' – ריק')}
                      onClick={() => onSlotClick(i)}
                    />
                  </Html>
                </group>
              )
            })}
          </group>
        )}
      </OpenHinge>
    </group>
  )
}
