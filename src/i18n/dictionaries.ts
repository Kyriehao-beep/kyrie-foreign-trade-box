import type { Locale } from './config'
import { en } from './locales/en'
import { zh } from './locales/zh'
import { es } from './locales/es'
import { pt } from './locales/pt'
import { ru } from './locales/ru'
import { ar } from './locales/ar'
import { fr } from './locales/fr'
import { enTools } from './locales/tools/en'
import { zhTools } from './locales/tools/zh'
import { esTools } from './locales/tools/es'
import { ptTools } from './locales/tools/pt'
import { ruTools } from './locales/tools/ru'
import { arTools } from './locales/tools/ar'
import { frTools } from './locales/tools/fr'

export type Dictionary = Record<string, string>

// 营销页字典 + 工具页字典合并成一份，`t()` 只查一张表。
// 拆成两个文件只是为了让每个文件保持在可读的体量内。
export const dictionaries: Record<Locale, Dictionary> = {
  en: { ...en, ...enTools },
  zh: { ...zh, ...zhTools },
  es: { ...es, ...esTools },
  pt: { ...pt, ...ptTools },
  ru: { ...ru, ...ruTools },
  ar: { ...ar, ...arTools },
  fr: { ...fr, ...frTools },
}
