import type { Context } from '@deepseek-ai/cordis'
import { apply as applyAnnotations, inject as annotationServices } from '../annotations/client.jsx'
import { moduleLifecycle, moduleSettings, SETTINGS_NAMESPACE } from '../module-settings'
import { apply as applyEffortShortcuts } from './effort-shortcuts'
import { applyQuoteLabel } from './quote-label'
import { applyRecap } from './recap'
import { apply as applyThemeSwitcher } from './theme-switcher'
import { en, zh, NS } from '../locales'
import * as sidechat from '../sidechat/client'

export const inject = ['locale', ...annotationServices]

export async function apply(ctx: Context, config: unknown = {}): Promise<void> {
  applyRecap(ctx)
  ctx.effect(() => ctx.locale.register(NS, { zh, en }))
  applyThemeSwitcher(ctx)
  applyQuoteLabel(ctx)
  const modules = moduleLifecycle(ctx, {
    btw: sidechat,
    annotations: applyAnnotations,
    reasoningShortcuts: applyEffortShortcuts,
  })
  // Read a saved disabled flag before registering any browser commands.
  let receivedSettings = false
  await ctx.inject(['configForms'], async scope => {
    const forms = scope.get('configForms') as { get(id: string): { getSnapshot(): { value?: unknown }; subscribe(listener: () => void): () => void } }
    const form = forms.get(SETTINGS_NAMESPACE)
    const refresh = () => {
      const value = form.getSnapshot().value
      if (value === undefined) return
      receivedSettings = true
      return modules.update(moduleSettings(value))
    }
    scope.effect(() => form.subscribe(refresh))
    await refresh()
  }).await()
  if (!receivedSettings) await modules.update(moduleSettings(config))
}
