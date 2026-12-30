import { Context } from '@deepseek-ai/cordis'
import { SessionId, type SessionEvent, type SessionHeader } from '@deepseek-ai/dsh-session'
import { validateTypertManifest } from '@deepseek-ai/dsh-typert-loader'
import { expect, it, vi } from 'vitest'
import SidechatController from '../src/sidechat'
import { FORKED_RECORD, sideConversationsProjection as projection } from '../src/sidechat/projection'
import { archiveUnusedSideConversation } from '../src/sidechat/archive'
import { TYPERT } from '../src/sidechat/typert/typert.host.js'
import remote from '../src/sidechat/typert/typert.remote-client.js'

const source = SessionId('main')
const child = SessionId('child')

it('starts a Cordis remote, forks at the latest started turn, and drops inherited work', async () => {
  const ctx = new Context()
  const section = vi.fn()
  let origin = 'main'
  const append = vi.fn()
  const clear = vi.fn()
  const agent = { inbox: { clear }, session: { id: child, inheritedEventCount: 8, append, readEvents: async () => [
    { type: 'todo/write', data: { todos: [{ status: 'pending' }] } },
  ] } }
  ctx.provide('sessions', { list: () => [] })
  ctx.provide('sessionQuery', {})
  ctx.provide('workspaceRegistry', { archivedSessionIds: [] })
  ctx.provide('systemPrompt', { section, getSectionOrder: () => 40 })
  ctx.provide('sessionProjections', {
    register: async () => ({}),
    getProjections: () => ({ values: { plan: { active: true }, goal: { goal: { id: 'g', revision: 3 }, updatedAt: 0 } } }),
  })
  ctx.provide('sessionController', {
    forkSession: async (id: string, resolve: Function) => {
      const spec = resolve({ header: { id, origin }, projections: { values: { sideConversations: ['previous'] } } })
      expect(spec.cut).toEqual({ kind: 'latest-started' })
      expect(spec.meta).toEqual({ origin: 'side', parentSession: source })
      spec.beforePresetMount(ctx, agent)
      await spec.afterPresetMount(ctx, agent)
      return { sessionId: child }
    },
  })
  try {
    const plugin = ctx.plugin(SidechatController)
    await plugin.await()
    const service = ctx.sidechat
    const policy = section.mock.calls[0]![0]
    expect(policy).toMatchObject({ name: 'sidechat:policy', order: 42 })
    expect(policy.text({ session: { header: { origin: 'side' } } })).toContain('read-only inspection by default')
    expect(policy.text({ session: { header: { origin: 'main' } } })).toBe('')
    await expect(service.fork({ sessionId: source, titlePrefix: '侧边对话' })).resolves.toEqual({ sessionId: child })
    expect(clear).toHaveBeenCalledOnce()
    expect(append).toHaveBeenCalledWith('session/title', expect.objectContaining({ title: '侧边对话 (1)' }))
    expect(append).toHaveBeenCalledWith('todo/write', { todos: [] })
    expect(append).toHaveBeenCalledWith('plan/mode', { active: false })
    expect(append).toHaveBeenCalledWith('goal/change', expect.objectContaining({ operation: 'clear' }))
    for (origin of ['subagent', 'side']) {
      await expect(service.fork({ sessionId: source })).rejects.toMatchObject({ code: 'gateway/bad-request' })
    }
    await plugin.dispose()
    await expect(service.fork({ sessionId: source })).rejects.toMatchObject({ code: 'gateway/cancelled' })
  } finally { await ctx.fiber.dispose() }
})

it('projects each child once and ignores inherited records from other sources', () => {
  const state = projection.init({ id: source } as SessionHeader)
  const event = { type: FORKED_RECORD, ignorable: true, data: { childId: child, sourceId: source, childCreatedAt: 1 } } as unknown as SessionEvent
  const next = projection.apply(state, event)
  expect(projection.wire.view(projection.apply(next, event))).toEqual([child])
  expect(projection.apply({ self: child, ids: [] }, event).ids).toEqual([])
})

it('only auto-archives unused children, reading past inherited history and releasing the observation', async () => {
  const archiveSession = vi.fn(), dispose = vi.fn()
  const events: unknown[] = [{ type: 'session/end-seed', data: { inherited: true } }, { type: 'session/title' }]
  const readEvents = vi.fn(async () => events)
  const observed = { header: { origin: 'side' }, inheritedEventCount: 7, cursor: 8, data: { readEvents }, [Symbol.dispose]: dispose }
  const ctx = { workspaceRegistry: { archivedSessionIds: [], archiveSession },
    sessionQuery: { observeSession: async () => observed } } as unknown as Context
  await expect(archiveUnusedSideConversation(ctx, child)).resolves.toEqual({ archived: true })
  expect(readEvents).toHaveBeenCalledWith(7, 9)
  events.push({ type: 'user/message' })
  observed.cursor++
  await expect(archiveUnusedSideConversation(ctx, child)).resolves.toEqual({ archived: false })
  observed.header.origin = 'main'
  await expect(archiveUnusedSideConversation(ctx, source)).rejects.toMatchObject({ code: 'gateway/bad-request' })
  expect(dispose).toHaveBeenCalledTimes(3)
  expect(archiveSession).toHaveBeenCalledOnce()
})

it('passes the host loader and matches both generated Remote methods and their type owner', () => {
  const owner = '@davidli/dsh-lhg-btw'
  const manifest = validateTypertManifest(owner, TYPERT)
  expect(remote.package).toBe(owner)
  expect(Object.keys(remote.methods)).toEqual(['sidechat/archiveUnused', 'sidechat/fork'])
  expect(manifest.invocations).toEqual(remote.descriptors.map(d => expect.objectContaining({
    id: owner + '#' + d.namespace + '/' + d.method,
    result: expect.objectContaining({ typeSymbol: expect.stringMatching(/^@davidli\/dsh-lhg-btw\/types#/) }),
  })))
})
