import { Html } from '@react-three/drei'
import { DoubleSide } from 'three'
import { PartGroup } from './materials'
import { Base, CUBE, HollowCell, OpenHinge, dragParsha, type ModelProps } from './TefillinRosh'

/** The hand tefillin: one bayit holding one parchment with the four parshiot in order. */
export function TefillinYad({
  opened,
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
  const is = (id: NonNullable<typeof selectedId>) => selectedId === id || hoveredId === id
  const klafW = 0.86
  const klafD = 0.8
  const colW = klafW / 4

  return (
    <group>
      <Base is={is} onSelect={onSelect} onHover={onHover} />

      <OpenHinge opened={opened}>
        <PartGroup partId="bayit" onSelect={onSelect} onHover={onHover} pickable={!opened}>
          <HollowCell width={CUBE} highlighted={is('bayit')} />
        </PartGroup>

        {opened && (
          <group position={[0, -CUBE / 2 - 0.03, 0]}>
            {/* the single parchment lies under the bayit, divided into four positions */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[klafW + 0.06, klafD + 0.06]} />
              <meshStandardMaterial color="#f4e8cc" roughness={0.95} metalness={0} side={DoubleSide} />
            </mesh>
            {[0, 1, 2, 3].map((i) => {
              const x = (i - 1.5) * colW
              const filled = placed[i]
              const hot = hoverSlot === i
              return (
                <group key={i} position={[x, 0.004, 0]}>
                  <mesh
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
                      const id = (window as unknown as { __dragParsha?: string | null }).__dragParsha as
                        | (typeof order)[number]
                        | null
                        | undefined
                      if (id) {
                        e.stopPropagation()
                        onDropParsha(i, id)
                      }
                    }}
                  >
                    <planeGeometry args={[colW - 0.015, klafD]} />
                    <meshStandardMaterial
                      color={filled ? '#e9d3a4' : hot ? '#f1d58f' : '#f7edd6'}
                      roughness={0.95}
                      metalness={0}
                      side={DoubleSide}
                    />
                  </mesh>
                  {i > 0 && (
                    <mesh position={[-colW / 2, 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
                      <planeGeometry args={[0.008, klafD]} />
                      <meshBasicMaterial color="#9c7a45" side={DoubleSide} />
                    </mesh>
                  )}
                  <Html position={[0, 0.02, 0]} center zIndexRange={[20, 0]}>
                    <button
                      type="button"
                      className={`slot-badge${filled ? ' filled' : ''}`}
                      dir="rtl"
                      aria-label={`מקום ${i + 1} בקלף${filled ? ' – תפוס' : ''}`}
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
                </group>
              )
            })}
            {!selectedParsha && null}
          </group>
        )}
      </OpenHinge>
    </group>
  )
}
