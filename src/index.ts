import { Config } from './config'
import { moduleLifecycle, moduleSettings } from './module-settings'
export { Config } from './config'
import { apply as applyAnnotations } from './annotations/index.js'
import type { Context } from '@deepseek-ai/cordis'
import SidechatController from './sidechat'
export type {} from './sidechat/types'

export const name = 'michengai-btw'
export const inject = ['sessions']

export async function apply(ctx: Context, config: unknown = Config({})): Promise<void> {
  const modules = moduleLifecycle(ctx, { btw: SidechatController, annotations: applyAnnotations })
  await modules.update(moduleSettings(config))
  // Loader emits this on this fiber only after committing the live references.
  ctx.on('loader/volatile-update', () => {
    void modules.update(moduleSettings(config))
  })
}
