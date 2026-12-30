import { Context } from '@deepseek-ai/cordis'
import { afterEach, expect, it, vi } from 'vitest'
import { Config } from '../src/config'
import { DEFAULT_MODULE_SETTINGS, moduleLifecycle, moduleSettings } from '../src/module-settings'
import * as host from '../src/index'

const tick = async () => { for (let n = 0; n < 12; n++) await new Promise(resolve => setImmediate(resolve)) }
afterEach(() => vi.unstubAllGlobals())

it('keeps old configuration default-on and validates independent live flags', () => {
  expect(moduleSettings(Config({}))).toEqual(DEFAULT_MODULE_SETTINGS)
  expect(moduleSettings(Config({ btw: false, reasoningShortcuts: false }))).toEqual({ btw: false, annotations: true, reasoningShortcuts: false })
  expect(() => Config({ annotations: 'false' } as never)).toThrow()
})

it('disposes only the disabled feature and recreates it without leaking other scopes', async () => {
  const ctx = new Context()
  const mounted = { btw: vi.fn(), annotations: vi.fn(), reasoningShortcuts: vi.fn() }
  const stopped = { btw: vi.fn(), annotations: vi.fn(), reasoningShortcuts: vi.fn() }
  let modules!: ReturnType<typeof moduleLifecycle>
  const plugin = ctx.plugin(async scope => {
    modules = moduleLifecycle(scope, Object.fromEntries(Object.keys(mounted).map(key => [key, (child: Context) => {
      mounted[key as keyof typeof mounted]()
      child.effect(() => stopped[key as keyof typeof stopped])
    }])))
    await modules.update(DEFAULT_MODULE_SETTINGS)
  })
  await plugin.await()
  await modules.update({ ...DEFAULT_MODULE_SETTINGS, btw: false })
  expect(stopped.btw).toHaveBeenCalledOnce()
  expect(stopped.annotations).not.toHaveBeenCalled()
  await modules.update(DEFAULT_MODULE_SETTINGS)
  expect(mounted.btw).toHaveBeenCalledTimes(2)
  expect(mounted.annotations).toHaveBeenCalledOnce()
  await plugin.dispose()
  expect(stopped.annotations).toHaveBeenCalledOnce()
  expect(stopped.reasoningShortcuts).toHaveBeenCalledOnce()
  await ctx.fiber.dispose()
})

it('Host flags gate sidechat and annotation projections independently', async () => {
  const ctx = new Context()
  const original = () => []
  const session = { deriveMessages: original, deriveEventMessage: original }
  const register = vi.fn(async () => ({}))
  ctx.provide('sessions', { list: () => [session] })
  ctx.provide('sessionProjections', { register })
  ctx.provide('sessionController', {})
  ctx.provide('sessionQuery', {})
  ctx.provide('workspaceRegistry', {})
  ctx.provide('systemPrompt', { section() {}, getSectionOrder: () => 0 })
  let btw = false
  let annotations = true
  const config = { btw: { get: () => btw }, annotations: { get: () => annotations } }
  const plugin = ctx.plugin({ apply: scope => host.apply(scope, config), inject: host.inject })
  await plugin.await()
  expect(ctx.get('sidechat')).toBeUndefined()
  expect(session.deriveMessages).not.toBe(original)
  btw = true
  annotations = false
  plugin.ctx.emit('loader/volatile-update', [])
  await tick()
  expect(ctx.get('sidechat')?.typertRemote.namespace).toBe('sidechat')
  expect(session.deriveMessages).toBe(original)
  await plugin.dispose()
  expect(session.deriveMessages).toBe(original)
  const next = ctx.plugin(host, { annotations: false })
  await next.await()
  expect(ctx.get('sidechat')?.typertRemote.namespace).toBe('sidechat')
  expect(session.deriveMessages).toBe(original)
  expect(register).toHaveBeenCalledTimes(2)
  expect(register).toHaveBeenCalledWith(expect.objectContaining({ key: 'sideConversations' }))
  await next.dispose()
  expect(ctx.get('sidechat')).toBeUndefined()
  await ctx.fiber.dispose()
})
