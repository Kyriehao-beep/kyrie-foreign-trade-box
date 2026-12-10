export interface TradeCity {
  /** 稳定标识，同时作为本地存储的键，不随语言变化 */
  name: string
  region: string
  /** 英文显示名，非中文界面使用 */
  nameEn: string
  regionEn: string
  timeZone: string
}

export const TRADE_CITIES: TradeCity[] = [
  { name: '上海', region: '中国', nameEn: 'Shanghai', regionEn: 'China', timeZone: 'Asia/Shanghai' },
  { name: '深圳', region: '中国', nameEn: 'Shenzhen', regionEn: 'China', timeZone: 'Asia/Shanghai' },
  { name: '迪拜', region: '阿联酋', nameEn: 'Dubai', regionEn: 'UAE', timeZone: 'Asia/Dubai' },
  { name: '伦敦', region: '英国', nameEn: 'London', regionEn: 'United Kingdom', timeZone: 'Europe/London' },
  { name: '巴黎', region: '法国', nameEn: 'Paris', regionEn: 'France', timeZone: 'Europe/Paris' },
  { name: '柏林', region: '德国', nameEn: 'Berlin', regionEn: 'Germany', timeZone: 'Europe/Berlin' },
  { name: '莫斯科', region: '俄罗斯', nameEn: 'Moscow', regionEn: 'Russia', timeZone: 'Europe/Moscow' },
  { name: '纽约', region: '美国', nameEn: 'New York', regionEn: 'United States', timeZone: 'America/New_York' },
  { name: '洛杉矶', region: '美国', nameEn: 'Los Angeles', regionEn: 'United States', timeZone: 'America/Los_Angeles' },
  { name: '芝加哥', region: '美国', nameEn: 'Chicago', regionEn: 'United States', timeZone: 'America/Chicago' },
  { name: '多伦多', region: '加拿大', nameEn: 'Toronto', regionEn: 'Canada', timeZone: 'America/Toronto' },
  { name: '墨西哥城', region: '墨西哥', nameEn: 'Mexico City', regionEn: 'Mexico', timeZone: 'America/Mexico_City' },
  { name: '圣保罗', region: '巴西', nameEn: 'São Paulo', regionEn: 'Brazil', timeZone: 'America/Sao_Paulo' },
  { name: '东京', region: '日本', nameEn: 'Tokyo', regionEn: 'Japan', timeZone: 'Asia/Tokyo' },
  { name: '首尔', region: '韩国', nameEn: 'Seoul', regionEn: 'South Korea', timeZone: 'Asia/Seoul' },
  { name: '新加坡', region: '新加坡', nameEn: 'Singapore', regionEn: 'Singapore', timeZone: 'Asia/Singapore' },
  { name: '曼谷', region: '泰国', nameEn: 'Bangkok', regionEn: 'Thailand', timeZone: 'Asia/Bangkok' },
  { name: '孟买', region: '印度', nameEn: 'Mumbai', regionEn: 'India', timeZone: 'Asia/Kolkata' },
  { name: '悉尼', region: '澳大利亚', nameEn: 'Sydney', regionEn: 'Australia', timeZone: 'Australia/Sydney' },
  { name: '奥克兰', region: '新西兰', nameEn: 'Auckland', regionEn: 'New Zealand', timeZone: 'Pacific/Auckland' },
]

/** 按当前语言取城市名；中文用原名，其它语言用英文名。 */
export function cityLabel(city: TradeCity, locale: string): string {
  return locale === 'zh' ? city.name : city.nameEn
}

export function regionLabel(city: TradeCity, locale: string): string {
  return locale === 'zh' ? city.region : city.regionEn
}

export function isBusinessHour(timeZone: string, now = new Date()): boolean {
  const values = getTimeParts(timeZone, now)
  return !['Sat', 'Sun'].includes(values.weekday) && values.hour >= 9 && values.hour < 18
}

export function formatCityTime(timeZone: string, now = new Date(), locale = 'zh-CN'): { time: string; date: string } {
  const intlLocale = locale === 'zh' ? 'zh-CN' : locale === 'ar' ? 'ar-u-nu-latn' : locale === 'ru' ? 'ru-RU' : locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : locale === 'pt' ? 'pt-BR' : 'en-GB'
  return {
    time: new Intl.DateTimeFormat(intlLocale, { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now),
    date: new Intl.DateTimeFormat(intlLocale, { timeZone, month: '2-digit', day: '2-digit', weekday: 'short' }).format(now),
  }
}

function getTimeParts(timeZone: string, now: Date): { weekday: string; hour: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const weekday = parts.find((part) => part.type === 'weekday')?.value ?? ''
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0)
  return { weekday, hour }
}
