import type { PartId } from '../data/parts'
import type { TefillinKind } from '../data/parts'

export type Hotspot = {
  id: PartId
  left: number
  top: number
  width: number
  height: number
  label: string
}

/** Positions are % of the photo. Photo: yad on the left, rosh on the right. */
export const HOTSPOTS: Record<TefillinKind, Hotspot[]> = {
  yad: [
    { id: 'bayit', left: 23, top: 18, width: 18, height: 30, label: 'בית' },
    { id: 'titura', left: 21, top: 46, width: 22, height: 9, label: 'תיתורא' },
    { id: 'maavarta', left: 16, top: 42, width: 8, height: 16, label: 'מעברתא' },
  ],
  rosh: [
    { id: 'kadesh', left: 53.5, top: 16, width: 5.2, height: 32, label: 'קדש' },
    { id: 'vehayaKi', left: 58.7, top: 16, width: 5.2, height: 32, label: 'והיה כי יביאך' },
    { id: 'shema', left: 63.9, top: 16, width: 5.2, height: 32, label: 'שמע' },
    { id: 'vehayaIm', left: 69.1, top: 16, width: 5.2, height: 32, label: 'והיה אם שמוע' },
    { id: 'shin', left: 74, top: 22, width: 6, height: 20, label: 'שין' },
    { id: 'titura', left: 52, top: 46, width: 24, height: 9, label: 'תיתורא' },
    { id: 'maavarta', left: 47, top: 42, width: 8, height: 16, label: 'מעברתא' },
  ],
}
