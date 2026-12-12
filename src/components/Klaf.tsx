import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, DoubleSide, type Group } from 'three'

function wrapFill(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(' ')
  let line = ''
  let yy = y
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy)
      line = word
      yy += lineHeight
    } else {
      line = test
    }
  }
  if (line) ctx.fillText(line, x, yy)
}

function makeTexture(label: string, verse: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 384
  const ctx = canvas.getContext('2d')
  if (!ctx) return new CanvasTexture(canvas)
  ctx.fillStyle = '#f3e6c8'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = 'rgba(90, 60, 25, 0.09)'
  ctx.lineWidth = 1
  for (let y = 72; y < 360; y += 40) {
    ctx.beginPath()
    ctx.moveTo(48, y)
    ctx.lineTo(976, y)
    ctx.stroke()
  }
  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#5a3d18'
  ctx.font = '600 36px "Frank Ruhl Libre", "Times New Roman", serif'
  ctx.fillText(label, 512, 44)
  ctx.fillStyle = '#1a120c'
  ctx.font = '400 34px "Frank Ruhl Libre", "Times New Roman", serif'
  wrapFill(ctx, verse, 512, 130, 880, 48)
  const tex = new CanvasTexture(canvas)
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

export function Klaf({
  opened,
  active,
  x,
  length,
  label,
  verse,
  onClick,
}: {
  opened: boolean
  active: boolean
  x: number
  length: number
  label: string
  verse: string
  onClick?: () => void
}) {
  const ref = useRef<Group>(null)
  const roll = useRef<Group>(null)
  const sheet = useRef<Group>(null)
  const t = useRef(0)
  const o = useRef(0)
  const tex = useMemo(() => makeTexture(label, verse), [label, verse])

  useEffect(() => () => tex.dispose(), [tex])

  useFrame(() => {
    o.current += ((opened ? 1 : 0) - o.current) * 0.12
    t.current += ((active && opened ? 1 : 0) - t.current) * 0.1
    if (!ref.current) return
    ref.current.visible = o.current > 0.04
    const pull = Math.min(t.current / 0.42, 1)
    const unroll = Math.max((t.current - 0.32) / 0.68, 0)
    ref.current.position.set(x, -0.28 - pull * 0.38, 0)
    if (roll.current) {
      roll.current.visible = unroll < 0.92
      const s = Math.max(1 - unroll * 1.05, 0.04)
      roll.current.scale.set(s, 1, s)
    }
    if (sheet.current) {
      sheet.current.visible = unroll > 0.04
      sheet.current.scale.set(0.2 + unroll * 0.8, unroll, 1)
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
      <group ref={sheet} visible={false} position={[0, -0.08, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.08, 0.42]} />
          <meshStandardMaterial map={tex} roughness={0.92} metalness={0} side={DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}
