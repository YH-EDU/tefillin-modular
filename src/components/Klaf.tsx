import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, type Group } from 'three'
import { HAND_H, HAND_W, KLAF_H, KLAF_W, makeHandKlafTexture, makeKlafTexture } from './klafArt'

/**
 * A rolled parchment inside its bayit. When "active" it slides out of the open bottom,
 * centres itself and unrolls into a sheet that carries the FULL parsha text.
 */
export function Klaf({
  opened,
  active,
  x,
  length,
  label,
  verses,
  sections,
  onClick,
}: {
  opened: boolean
  active: boolean
  x: number
  length: number
  label: string
  verses: string[]
  /** Hand parchment: all four parshiot in order, side by side. */
  sections?: { label: string; verses: string[] }[]
  onClick?: () => void
}) {
  const ref = useRef<Group>(null)
  const roll = useRef<Group>(null)
  const sheet = useRef<Group>(null)
  const t = useRef(0)
  const o = useRef(0)
  const [fontTick, setFontTick] = useState(0)

  useEffect(() => {
    let alive = true
    void Promise.all([
      document.fonts?.load('500 40px "Stam Ashkenaz CLM"', 'אבגדה׳'),
      document.fonts?.load('700 40px "Stam Ashkenaz CLM"', 'אבגדה׳'),
    ]).then(() => {
      if (alive) setFontTick((n) => n + 1)
    })
    return () => {
      alive = false
    }
  }, [])

  const hand = Boolean(sections && sections.length)
  const tex = useMemo(
    () => (sections && sections.length ? makeHandKlafTexture(sections) : makeKlafTexture(label, verses)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [label, verses, sections, fontTick],
  )
  useEffect(() => () => tex.dispose(), [tex])

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 6)
    o.current += ((opened ? 1 : 0) - o.current) * k
    t.current += ((active && opened ? 1 : 0) - t.current) * k * 0.9
    if (!ref.current) return
    ref.current.visible = o.current > 0.04
    const pull = Math.min(t.current / 0.42, 1)
    const unroll = Math.max((t.current - 0.32) / 0.68, 0)
    ref.current.position.set(x * pull, -0.28 - pull * 0.45, 0)
    if (roll.current) {
      roll.current.visible = unroll < 0.92
      const s = Math.max(1 - unroll * 1.05, 0.04)
      roll.current.scale.set(s, 1, s)
    }
    if (sheet.current) {
      sheet.current.visible = unroll > 0.04
      sheet.current.scale.set(0.2 + unroll * 0.8, 1, 0.25 + unroll * 0.75)
    }
  })

  return (
    <group
      ref={ref}
      visible={false}
      onClick={(e) => {
        if (!onClick) return
        e.stopPropagation()
        onClick()
      }}
      onPointerOver={() => {
        if (onClick) document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      <group ref={roll}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.038, 0.038, length, 18]} />
          <meshStandardMaterial color="#efe2c4" roughness={0.95} metalness={0} />
        </mesh>
      </group>
      <group ref={sheet} visible={false}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={hand ? [HAND_W, HAND_H] : [KLAF_W, KLAF_H]} />
          <meshBasicMaterial map={tex} side={DoubleSide} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}
