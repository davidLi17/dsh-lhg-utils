/** Browser plugin: `/side` forks the conversation at its latest event into the right Sidebar. */
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type { Context } from '@deepseek-ai/cordis'
import remote from '../typert/typert.remote-client.js'
import { mountSidechat } from './mount.ts'

export { inject } from './mount.ts'
export type { SidechatMenuTarget } from './section.tsx'
// Type-only re-exports publish the slot, resource, context-menu target and locale augmentations through `/client`.
export type {} from './locales.ts'
export type {} from './resource.ts'
export type {} from '../types.ts'
export type {} from './views.tsx'

// esbuild emits the matching scoped selectors and CSS together in the client factory.
declare const SIDECHAT_CSS: string

/**
 * Mount the `sidechat` Remote and the side conversation UI for this plugin's lifetime.
 * @param ctx - Client root.
 * @returns the disposer that withdraws the UI, then the Remote.
 */
export async function apply(ctx: Context): Promise<() => Promise<void>> {
  ctx.effect(() => {
    const style = document.createElement('style')
    style.dataset.plugin = '@davidli/dsh-lhg-btw'
    style.dataset.pluginCss = '@davidli/dsh-lhg-btw/sidechat.css'
    style.textContent = SIDECHAT_CSS
    document.head.append(style)
    return () => style.remove()
  })
  return await mountSidechat(ctx, remote)
}
