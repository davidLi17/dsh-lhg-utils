import type { Translate } from '@deepseek-ai/dsh-client-ui-slots/client'

export const NS = 'michengai.btw'
export const zh = {
  'annotations.annotate': '批注',
  'theme.switch': '切换外观：{theme}',
  'theme.light': '浅色',
  'theme.dark': '深色',
  'theme.system': '跟随系统',
  'effort.up': '提高思考强度',
  'effort.down': '降低思考强度',
}
export type MessageKey = keyof typeof zh
export type BtwTranslate = Translate<MessageKey>
export type BtwLocale = 'zh' | 'en'
export const en: Record<MessageKey, string> = {
  'annotations.annotate': 'Annotate',
  'theme.switch': 'Switch appearance: {theme}',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'theme.system': 'System',
  'effort.up': 'Increase reasoning effort',
  'effort.down': 'Decrease reasoning effort',
}

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap { 'michengai.btw': MessageKey }
}

/** 客户端使用宿主 locale.bind 和 slot 的 t。 */
export function translate(locale: BtwLocale = 'zh'): BtwTranslate {
  const dictionary = locale === 'zh' ? zh : en
  return (key, params) => dictionary[key].replace(/\{(\w+)\}/g, (match, name: string) => String(params?.[name] ?? match))
}
