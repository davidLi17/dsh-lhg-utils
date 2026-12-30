import { expect, it, vi } from 'vitest'
import { createSidechatBridge } from '../src/annotations/sidechat-bridge.js'

it.each([false, true])('optional sidebar decorator attaches and disposes (supported=%s)', supported => {
  const cleanups: (() => void)[] = []
  const release = vi.fn()
  const register = vi.fn(() => release)
  const candidate = supported ? { registerSidechatAssistantDecorator: register } : {}
  const ctx = { inject: (_names: string[], fn: (scope: unknown) => void) => fn({
    get: () => candidate,
    effect: (fn: () => () => void) => cleanups.push(fn()),
  }) }
  const decorator = () => null
  createSidechatBridge(ctx, decorator)
  if (supported) expect(register).toHaveBeenCalledWith('lhg-annotations', decorator)
  cleanups.forEach(fn => fn())
  expect(release).toHaveBeenCalledTimes(supported ? 1 : 0)
})

it('observes a Sidebar that arrives later and detaches across replacement', () => {
  let arrive: (scope: unknown) => void = () => { throw new Error('inject was not registered') }
  createSidechatBridge({ inject: (_names: string[], fn: typeof arrive) => { arrive = fn } }, () => null)
  const release = vi.fn()
  const candidate = { registerSidechatAssistantDecorator: vi.fn(() => release) }
  let cleanup = () => {}
  const scope = { get: () => candidate, effect: (fn: () => () => void) => { cleanup = fn() } }
  arrive(scope)
  expect(candidate.registerSidechatAssistantDecorator).toHaveBeenCalledTimes(1)
  cleanup()
  expect(release).toHaveBeenCalledTimes(1)
  arrive(scope)
  expect(candidate.registerSidechatAssistantDecorator).toHaveBeenCalledTimes(2)
  cleanup()
  expect(release).toHaveBeenCalledTimes(2)
})
