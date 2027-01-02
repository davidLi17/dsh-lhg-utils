// @vitest-environment jsdom
import { Context, type Component } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar-right/client'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInThisContext } from 'node:vm'
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, onTestFinished, vi } from 'vitest'
import { translate } from '../src/locales'
import { zh as sidechatZh } from '../src/sidechat/client/locales'
import { DEFAULT_MODULE_SETTINGS, type ModuleSettings } from '../src/module-settings'
import { hostLocaleRuntime } from './host-client-fixtures'

const tick = async () => { for (let i = 0; i < 6; i++) await new Promise(resolve => setTimeout(resolve, 0)) }

async function mountClient(betterSidebar: boolean, nodes: any[] = [], interactions: any[] = [], lateRemote = false) {
  const ctx = new Context()
  onTestFinished(async () => {
    await ctx.fiber.dispose()
    vi.unstubAllGlobals()
  })
  const owner = '@davidli/dsh-lhg-btw'
  const { SidebarRightTabRegistry } = await vi.importActual<{
    SidebarRightTabRegistry: new (ctx: Context) => Context['sidebarRightTabs']
  }>('@deepseek-ai/dsh-client-ui-sidebar-right/src/client/tab-registry.ts')
  const tabs = new SidebarRightTabRegistry(ctx)
  if (betterSidebar) tabs.register({
    id: 'dsh-better-sidebar:sidechat', kind: 'sidechat', priority: 'extension', title: () => 'Side Chat',
  })
  const require = createRequire(import.meta.url)
  const externals = new Set<string>()
  let client!: Component
  const load = ({ id, factory }: { id: string; factory: (resolve: (key: string) => unknown) => Component }) => {
    expect(id).toBe(owner)
    client = factory(key => {
      externals.add(key)
      return key === '@deepseek-ai/dsh-client-ui-primitives/client' ? {} : require(key)
    })
  }
  vi.stubGlobal('__ModuleLoader__', { load })
  const storage = { getItem: vi.fn((): string | null => '{"annotations":[{"id":"saved"}]}'), setItem: vi.fn(), removeItem: vi.fn() }
  vi.stubGlobal('localStorage', storage)
  const registry = new Map<string, any>()
  const register = (key: string, value: unknown) => {
    if (registry.has(key)) throw new Error('Duplicate ' + key)
    registry.set(key, value)
    return () => { registry.delete(key) }
  }
  const actions = { register: (entry: any) => register(entry.id ?? entry.name ?? ('resource:' + entry.protocol), entry) }
  const sourceStop = vi.fn(), registerSource = vi.fn(() => sourceStop)
  const fork = vi.fn(async () => ({ ok: true, value: { sessionId: 'child' } }))
  const archiveUnused = vi.fn(async () => ({ ok: true, value: { archived: true } }))
  const releaseRemote = vi.fn()
  const mount = vi.fn(async () => releaseRemote)
  const openResourceIn = vi.fn(), insertQuote = vi.fn(), release = vi.fn()
  const snapshot = (value: unknown) => ({ getSnapshot: () => value, subscribe: () => () => {} })
  let settings = { ...DEFAULT_MODULE_SETTINGS }
  const watchers = new Set<() => void>()
  const unsubscribe = vi.fn()
  const get = vi.fn(() => ({ getSnapshot: () => ({ value: settings }), subscribe: (fn: () => void) => {
    watchers.add(fn); return () => { watchers.delete(fn); unsubscribe() }
  } }))
  const set = async (change: Partial<ModuleSettings>) => {
    settings = { ...settings, ...change }
    for (const fn of watchers) fn()
    await tick()
  }
  const Locale = hostLocaleRuntime()
  const sidechat = { fork, archiveUnused }
  const draft = { draft: '', occurrences: [] as unknown[], attachmentIds: [] as string[], phase: 'plain' }
  const openResource = vi.fn()
  const deletingSessionIds: string[] = []
  const binding = {
    ctx: { effect: (fn: () => () => void) => ctx.effect(fn), bail: () => true },
    session: { projections: { faceOf: () => snapshot({}) } },
  }
  const services = {
    locale: new Locale(ctx), configForms: { get }, commandUi: actions, contextMenus: actions,
    shortcuts: { ...actions, registerFixed: actions.register, observeFixedInput: () => () => {} },
    modelDirectories: { directoryFor: vi.fn() }, theme: {},
    sidebarRightTabs: tabs, sessionPanelActivities: actions, resources: actions,
    sessions: { binding: () => binding, scope: () => ctx, list: snapshot({ projectionsBySession: {}, byId: { child: { origin: 'side', parentId: 'main', retainedBy: {} } } }),
      retain: () => ({ binding: { ctx }, release }) },
    uiWorkspace: {}, workspaces: { list: snapshot({ archivedSessionIds: [], deletingSessionIds }) },
    uiSession: { sessionStatus: snapshot(new Map()) }, 'uiSession:sessionStatus': snapshot(new Map()),
    uiConversation: { binding: () => ({ target: () => snapshot({ nodes: new Map() }) }) },
    conversation: { input: { for: () => ({ insertQuote, state: snapshot(draft) }) } },
    inputTriggers: { registerSource }, remoteAccess: { source: () => snapshot(true) },
    sidebarRight: { mounted: snapshot('main'), openTabs: snapshot([]), openResourceIn, openResource,
      registerCloseHandler: (name: string, fn: Function) => register('close:' + name, fn) },
    remote: { $mount: mount, sidechat, session: {} }, 'remote:sidechat': sidechat, 'remote:session': {},
    slots: { entries: (name: string) => name === 'conversation.chat.node' ? nodes : name === 'conversation.chat.text-interaction' ? interactions : [], inject: (_name: string, callback: Function) => callback(),
      register: (entry: any, component: any) => register(entry.name + ':' + (entry.id ?? entry.key ?? ''), { ...entry, component }) },
  }
  runInThisContext(readFileSync(require.resolve('@davidli/dsh-lhg-btw/client'), 'utf8'))
  expect([...externals].sort()).toEqual(['react', 'react-dom', 'react/jsx-runtime', 'zod', '@deepseek-ai/cordis',
    '@deepseek-ai/dsh-client-store', '@deepseek-ai/dsh-client-ui-primitives/client'].sort())
  for (const [key, service] of Object.entries(services)) {
    if (lateRemote && key === 'remote:sidechat') continue
    ctx.provide(key, service)
  }
  const plugin = ctx.plugin(client)
  await plugin.await()
  await tick()
  if (lateRemote) {
    expect(registry.has('btw')).toBe(false)
    expect(releaseRemote).not.toHaveBeenCalled()
    ctx.provide('remote:sidechat', sidechat)
    await tick()
  }
  return { ctx, client, plugin, owner, tabs, registry, get, registerSource, mount, fork, openResourceIn, draft, openResource, deletingSessionIds,
    insertQuote, release, archiveUnused, set, releaseRemote, sourceStop, storage, unsubscribe }
}

it('keeps the client mounted while waiting for the sidechat Remote on Cordis alpha.3', async () => {
  const { registry, mount } = await mountClient(false, [], [], true)
  expect(mount).toHaveBeenCalledOnce()
  expect(registry.has('btw')).toBe(true)
  expect(registry.has('side')).toBe(true)
})

it('reopens unsent children only from their parent and archives only after clearing the composer', async () => {
  const { registry, tabs, draft, openResource, archiveUnused, deletingSessionIds } = await mountClient(true)
  const contentId = 'dsh-resource://sidechat/session/child'
  const kind = tabs.claim(contentId).kind
  const close = () => registry.get(`close:${kind}`)('main', { id: 'tab', contentId })
  const panel = registry.get('sidechat').observe('main')
  for (const change of [{ draft: 'unsent' }, { draft: '> quote' }, { occurrences: [{ ref: 'file' }] }, { attachmentIds: ['file'] }]) {
    Object.assign(draft, { draft: '', occurrences: [], attachmentIds: [] }, change)
    const saved = structuredClone(draft)
    close()
    await tick()
    expect(archiveUnused).not.toHaveBeenCalled()
    expect(registry.get('sidechat').observe('other').getSnapshot()).toEqual([])
    expect(panel.getSnapshot().map((row: any) => row.id)).toEqual(['child'])
    panel.getSnapshot()[0].action.onClick()
    expect(openResource).toHaveBeenLastCalledWith(contentId, { kind })
    expect(draft).toEqual(saved)
  }
  draft.attachmentIds = []
  close()
  await tick()
  expect(panel.getSnapshot()).toEqual([])
  expect(archiveUnused).toHaveBeenCalledOnce()
  deletingSessionIds.push('child')
  close()
  await tick()
  expect(archiveUnused).toHaveBeenCalledOnce()
})

it.each([false, true])('mounts and toggles Sidechat independently of annotations (Better Sidebar active: %s)', async betterSidebar => {
  const { ctx, client, plugin, owner, tabs, registry, get, registerSource, mount, fork, openResourceIn,
    insertQuote, release, archiveUnused, set, releaseRemote, sourceStop, storage, unsubscribe } = await mountClient(betterSidebar)
  expect(get).toHaveBeenCalledWith('michengai-btw')
  expect(registerSource).toHaveBeenCalledOnce()
  expect(mount).toHaveBeenCalledWith(expect.objectContaining({ package: owner }))
  expect(registry.has('conversation.session.header.utilities:lhg-theme-switcher')).toBe(true)
  expect(registry.has('btw.effort.up')).toBe(true)
  const kind = tabs.claim('dsh-resource://sidechat/session/child').kind
  expect(tabs.get(kind)).toMatchObject({ id: owner, guide: [{ order: 40 }] })
  if (betterSidebar) expect(tabs.get('sidechat')?.id).toBe('dsh-better-sidebar:sidechat')
  for (const key of [`sidebar.right.pane.tab:${owner}`, `sidebar.right.tab.guide.entry:${owner}`,
    'conversation.chat.selection-actions:sidechat.selection', 'conversation.session.panel.activity.icon:sidechat',
    'shell.overlay:sidechat.notice']) expect(registry.has(key)).toBe(true)
  expect(registry.get('sidechat.new').defaults['desktop:windows']).toEqual({ code: 'KeyS', modifiers: ['primary', 'alt'] })
  expect(registry.has('resource:sidechat')).toBe(true)
  expect(registry.get('sidechat').order).toBe(220)
  for (const key of ['sidechat.rename', 'sidechat.id', 'sidechat.archive', 'conversation.chat.assistant-actions:sidechat.insert']) {
    expect(registry.has(key)).toBe(true)
  }
  const style = () => document.querySelector('style[data-plugin-css$="sidechat.css"]')
  expect(style()?.textContent).toMatch(/\.views_root\s*\{[^}]*--dsw-alias-bg-base[^}]*isolation: isolate/)
  for (const name of ['side', 'btw']) {
    const command = registry.get(name)
    expect(command.available()).toBe(true)
    command.ui.run({ sessionId: 'main' })
  }
  await tick()
  expect(fork).toHaveBeenCalledTimes(2)
  expect(openResourceIn).toHaveBeenCalledWith('main', 'dsh-resource://sidechat/session/child', { kind })
  registry.get('conversation.chat.selection-actions:sidechat.selection').inject().forkWithQuote('main', ' quote ')
  await tick()
  expect(insertQuote).toHaveBeenCalledWith('quote')
  expect(release).toHaveBeenCalledOnce()
  registry.get(`close:${kind}`)('main', { id: 'tab', contentId: 'dsh-resource://sidechat/session/child' })
  await tick()
  expect(archiveUnused).toHaveBeenCalledWith({ sessionId: 'child' })
  await set({ btw: false })
  expect(tabs.get(kind)).toBeUndefined()
  if (betterSidebar) expect(tabs.get('sidechat')?.id).toBe('dsh-better-sidebar:sidechat')
  expect(style()).toBeNull()
  expect(releaseRemote).toHaveBeenCalledOnce()
  expect(registry.has('side')).toBe(false)
  expect(registry.has('recap')).toBe(true)
  expect(sourceStop).not.toHaveBeenCalled()
  expect(registry.has('conversation.chat.selection-actions:annotations.selection')).toBe(true)
  await set({ annotations: false })
  expect(sourceStop).toHaveBeenCalledOnce()
  expect(document.querySelector('style[data-plugin-css]')).toBeNull()
  await set({ annotations: true })
  expect(registerSource).toHaveBeenCalledTimes(2)
  expect(registry.has('conversation.chat.selection-actions:annotations.selection')).toBe(true)
  expect(storage.setItem).not.toHaveBeenCalled()
  expect(storage.removeItem).not.toHaveBeenCalled()
  await set({ btw: true })
  expect(mount).toHaveBeenCalledTimes(2)
  expect(registry.has('side')).toBe(true)
  await plugin.dispose()
  expect(unsubscribe).toHaveBeenCalledOnce()
  expect(releaseRemote).toHaveBeenCalledTimes(2)
  await set({ btw: false, annotations: false })
  const disabled = ctx.plugin(client)
  await disabled.await()
  await tick()
  expect(mount).toHaveBeenCalledTimes(2)
  await disabled.dispose()
  expect(document.querySelector('style[data-plugin-css]')).toBeNull()
})

it('原生划词按顺序显示引用、批注和侧边对话，创建批注后可独立关闭批注模块', async () => {
  const entry = { options: { key: 'assistant-step' }, component: () => React.createElement('p', null, '这段原文') }
  const quoteEntry = {
    options: { key: 'quote', children: { 'conversation.chat.selection-actions': { kind: 'list', scope: 'session' } } },
    component: ({ t, children }: any) => React.createElement(React.Fragment, null, React.createElement('button', null, t('quote.add')), children),
  }
  const { registry, set, storage } = await mountClient(true, [entry], [quoteEntry])
  expect(registry.get('conversation.chat.text-interaction:quote')?.children).toBeUndefined()
  storage.getItem.mockReturnValue(null)
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('CSS', { escape: (s: string) => s })
  Range.prototype.getBoundingClientRect = () => new DOMRect(100, 150, 150, 20)
  Range.prototype.getClientRects = () => [Range.prototype.getBoundingClientRect()] as unknown as DOMRectList
  const actions = () => [...registry.values()].filter(item => item.name === 'conversation.chat.selection-actions')
    .sort((a, b) => a.order - b.order)
  expect(actions().map(({ id, order }) => [id, order])).toEqual([['annotations.selection', 50], ['sidechat.selection', 100]])
  const scope = document.createElement('section'), pill = document.createElement('div')
  scope.dataset.conversationScroll = ''
  document.body.append(scope, pill)
  const root = createRoot(scope), bar = createRoot(pill)
  const selection = window.getSelection()!
  const clearSelection = vi.fn(() => selection.removeAllRanges()), dismiss = vi.fn(() => bar.render(null))
  const select = async (element: Element, sessionId = 'main') => {
    const range = document.createRange()
    range.selectNodeContents(element)
    selection.removeAllRanges(); selection.addRange(range)
    await act(async () => {
      element.dispatchEvent(new Event('pointerup', { bubbles: true }))
      bar.render(React.createElement(quoteEntry.component as any, { t: (key: string) => key === 'quote.add' ? '引用文本' : key },
        ...actions().map(item => React.createElement(item.component, {
          key: item.id, sessionId, readText: () => selection.toString(), clearSelection, dismiss,
          useSessions: (pick: Function) => pick({ byId: {} }),
          t: item.locale === 'sidechat' ? (key: keyof typeof sidechatZh) => sidechatZh[key] : translate(),
        }))))
      await new Promise(resolve => setTimeout(resolve, 5))
    })
    return [...pill.querySelectorAll('button')].map(button => button.textContent)
  }
  try {
    await act(async () => root.render(React.createElement(React.Fragment, null,
      React.createElement('span', null, '用户消息'),
      React.createElement(entry.component as any, { sessionId: 'main', node: { key: 'a1' } }))))
    const reply = scope.querySelector('p')!
    expect(await select(scope.querySelector('span')!)).toEqual(['引用', '侧边对话'])
    expect(await select(reply, 'other')).toEqual(['引用', '侧边对话'])
    expect(await select(reply)).toEqual(['引用', '批注', '侧边对话'])
    expect(document.querySelector('.dca-menu')).toBeNull()
    const button = pill.querySelectorAll('button')[1]!
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    button.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(true)
    await act(async () => button.click())
    expect(clearSelection).toHaveBeenCalledOnce()
    expect(dismiss).toHaveBeenCalledOnce()
    expect(selection.isCollapsed).toBe(true)
    expect(pill.childElementCount).toBe(0)
    expect(storage.setItem).toHaveBeenCalledWith('dsh-codex-annotations:v1:main', expect.stringContaining('这段原文'))
    expect(document.querySelector('.dca-editor-compact textarea')).not.toBeNull()
    await act(async () => set({ annotations: false }))
    expect(actions().map(item => item.id)).toEqual(['sidechat.selection'])
    expect(await select(reply)).toEqual(['引用', '侧边对话'])
  } finally {
    await act(async () => { bar.unmount(); root.unmount() })
    selection.removeAllRanges(); scope.remove(); pill.remove()
  }
})
