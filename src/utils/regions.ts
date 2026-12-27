export const REGION_KEYS = [
  'toshkent',
  'andijon',
  'buxoro',
  'fargona',
  'jizzax',
  'xorazm',
  'namangan',
  'navoiy',
  'qashqadaryo',
  'qoraqalpogiston',
  'samarqand',
  'sirdaryo',
  'surxondaryo',
  'toshkentViloyati',
] as const

export type RegionKey = (typeof REGION_KEYS)[number]