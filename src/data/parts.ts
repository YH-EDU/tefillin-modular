export type PartId =
  | 'bayit'
  | 'titura'
  | 'maavarta'
  | 'shin'
  | 'kadesh'
  | 'vehayaKi'
  | 'shema'
  | 'vehayaIm'

export type TefillinKind = 'rosh' | 'yad'
export type PartScope = 'rosh' | 'yad' | 'both'

export interface PartDef {
  id: PartId
  label: string
  description: string
  scope: PartScope
  group: 'part' | 'parsha'
}

export const PARTS: PartDef[] = [
  {
    id: 'bayit',
    label: 'בית',
    group: 'part',
    description:
      'הקופסה השחורה מעור. בשל ראש — ארבעה בתים צמודים; בשל יד — בית אחד.',
    scope: 'both',
  },
  {
    id: 'titura',
    label: 'תיתורא',
    group: 'part',
    description: 'בסיס העור שמתחת לבית. בפתיחה הוא נשאר מקביל לרצפה.',
    scope: 'both',
  },
  {
    id: 'maavarta',
    label: 'מעברתא',
    group: 'part',
    description: 'המעבר מאחורי התיתורא — כאן הקיפול. משם הבית נפתח ב־90 מעלות, והצופה רואה את הבתים מבפנים.',
    scope: 'both',
  },
  {
    id: 'shin',
    label: 'שין',
    group: 'part',
    description: 'אות שין בולטת בצידי בית של ראש — מצד אחד שלוש ראשים ומצד שני ארבעה.',
    scope: 'rosh',
  },
  {
    id: 'kadesh',
    label: 'קדש לי',
    group: 'parsha',
    description: 'הפרשה הראשונה. בראש — בבית נפרד; ביד — על אותו גוויל עם השאר.',
    scope: 'both',
  },
  {
    id: 'vehayaKi',
    label: 'והיה כי יביאך',
    group: 'parsha',
    description: 'הפרשה השנייה בתפילין.',
    scope: 'both',
  },
  {
    id: 'shema',
    label: 'שמע',
    group: 'parsha',
    description: 'הפרשה השלישית — קבלת עול מלכות שמים.',
    scope: 'both',
  },
  {
    id: 'vehayaIm',
    label: 'והיה אם שמוע',
    group: 'parsha',
    description: 'הפרשה הרביעית — קבלת עול מצוות.',
    scope: 'both',
  },
]

export function partsFor(kind: TefillinKind, group?: PartDef['group']): PartDef[] {
  return PARTS.filter(
    (p) => (p.scope === 'both' || p.scope === kind) && (!group || p.group === group),
  )
}

export function getPart(id: PartId): PartDef | undefined {
  return PARTS.find((p) => p.id === id)
}
