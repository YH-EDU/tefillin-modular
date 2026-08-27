import type { PartId } from './parts'

export type ParshaId = 'kadesh' | 'vehayaKi' | 'shema' | 'vehayaIm'

export interface ParshaDef {
  id: ParshaId
  label: string
  source: string
  verse: string
  description: string
}

export const PARSHIYOT: ParshaDef[] = [
  {
    id: 'kadesh',
    label: 'קדש לי',
    source: 'שמות י״ג, א–י',
    verse: 'קַדֶּשׁ לִי כָל בְּכוֹר פֶּטֶר כָּל רֶחֶם בִּבְנֵי יִשְׂרָאֵל בָּאָדָם וּבַבְּהֵמָה לִי הוּא.',
    description: 'פרשת קדש — יציאת מצרים וקידוש הבכורות. בראש היא בבית הימני של הלובש.',
  },
  {
    id: 'vehayaKi',
    label: 'והיה כי יביאך',
    source: 'שמות י״ג, יא–טז',
    verse: 'וְהָיָה כִּי יְבִאֲךָ ה׳ אֶל אֶרֶץ הַכְּנַעֲנִי כַּאֲשֶׁר נִשְׁבַּע לְךָ וְלַאֲבֹתֶיךָ וּנְתָנָהּ לָךְ.',
    description: 'פרשת והיה כי יביאך — מצוות הבכורות וזכר יציאת מצרים.',
  },
  {
    id: 'shema',
    label: 'שמע',
    source: 'דברים ו׳, ד–ט',
    verse: 'שְׁמַע יִשְׂרָאֵל ה׳ אֱלֹהֵינוּ ה׳ אֶחָד.',
    description: 'פרשת שמע — קבלת עול מלכות שמים. זה הפסוק הראשון בלבד.',
  },
  {
    id: 'vehayaIm',
    label: 'והיה אם שמוע',
    source: 'דברים י״א, יג–כא',
    verse: 'וְהָיָה אִם שָׁמֹעַ תִּשְׁמְעוּ אֶל מִצְוֺתַי אֲשֶׁר אָנֹכִי מְצַוֶּה אֶתְכֶם הַיּוֹם לְאַהֲבָה אֶת ה׳ אֱלֹהֵיכֶם.',
    description: 'פרשת והיה אם שמוע — קבלת עול מצוות ושכר ועונש.',
  },
]

export const PARSHA_IDS: ParshaId[] = PARSHIYOT.map((p) => p.id)

export function isParshaId(id: PartId): id is ParshaId {
  return (PARSHA_IDS as string[]).includes(id)
}

export function getParsha(id: PartId): ParshaDef | undefined {
  return PARSHIYOT.find((p) => p.id === id)
}
