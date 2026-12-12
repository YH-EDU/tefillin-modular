import { PartGroup } from './materials'
import { getParsha } from '../data/parshiyot'
import { Base, HollowCell, OpenHinge, type ModelProps } from './TefillinRosh'
import { Klaf } from './Klaf'

/** The hand tefillin: one bayit holding one parchment with the four parshiot, as on main. */
export function TefillinYad({
  opened,
  drawnParsha,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  onSlotClick,
}: ModelProps) {
  const is = (id: NonNullable<typeof selectedId>) => selectedId === id || hoveredId === id
  const drawn = drawnParsha ? getParsha(drawnParsha) : null

  return (
    <group>
      <Base is={is} onSelect={onSelect} onHover={onHover} />

      <OpenHinge opened={opened}>
        <PartGroup partId="bayit" onSelect={onSelect} onHover={onHover}>
          <HollowCell width={1} highlighted={is('bayit')} />
        </PartGroup>
        <Klaf
          opened={opened}
          active={drawnParsha !== null}
          x={0}
          length={0.55}
          label={drawn?.label ?? ''}
          verse={drawn?.verses[0] ?? ''}
          onClick={() => onSlotClick(0)}
        />
      </OpenHinge>
    </group>
  )
}
