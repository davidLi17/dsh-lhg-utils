import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import type { LocaleRuntime } from '@deepseek-ai/dsh-client-locale/client'

const require = createRequire(import.meta.url)
const localeBundle = readFileSync(require.resolve('@deepseek-ai/dsh-client-locale/client'), 'utf8')

/** 仅装配语言注册表，不渲染宿主设置页，外部 UI 依赖不会被调用。 */
export function hostLocaleRuntime(): typeof LocaleRuntime {
  let loaded!: { LocaleRuntime: typeof LocaleRuntime }
  runInNewContext(localeBundle, {
    navigator: { languages: ['en'], language: 'en' },
    window: { __ModuleLoader__: { load: (entry: { factory: (require: (name: string) => unknown) => typeof loaded }) => {
      loaded = entry.factory(name => name.endsWith('primitives/client') ? {} : require(name))
    } } },
  })
  return loaded.LocaleRuntime
}
