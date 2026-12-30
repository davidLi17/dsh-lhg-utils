// @vitest-environment jsdom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { apply } from '../src/annotations/client.jsx'
import { AnnotationStore, decodeText } from '../src/annotations/core.js'

it('旧侧栏保留已有批注的编辑和回跳，划词不弹浮条也不追加草稿', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  Range.prototype.getBoundingClientRect = () => ({ left: 100, top: 150, bottom: 170, right: 250, width: 150, height: 20 } as DOMRect)
  Range.prototype.getClientRects = () => [Range.prototype.getBoundingClientRect()] as unknown as DOMRectList
  HTMLElement.prototype.scrollIntoView = () => {}
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.stubGlobal('CSS', { escape: (s: string) => s })
  HTMLElement.prototype.scrollBy = () => {}
  localStorage.clear()
  const nodeKey = JSON.stringify(['sidechat', 'child1', 42])
  new AnnotationStore(localStorage, 's1').add({ nodeKey, quote: '用于批注的原文', start: 0, end: 7, prefix: '', suffix: '' })
  const cleanups: (() => void)[] = []
  const effect = (fn: () => (() => void)) => { const off = fn(); cleanups.push(off); return off }
  const state = { phase: 'idle', draft: '已有主对话草稿', draftRev: 0, occurrences: [] as any[] }
  const composer = document.createElement('textarea'); document.body.append(composer)
  const focus = vi.fn(() => composer.focus())
  const subscribe = () => () => {}
  let source: any
  const binding = { ctx: { effect, bail: (_ctx: unknown, event: string, value: any) => {
    if (event === 'slash/input-insert-reference') state.occurrences.push({ ...value.reference, offset: 0, length: 1 })
    return true
  } }, session: { projections: { faceOf: () => ({ getSnapshot: () => ({}), subscribe }) } } }
  const entry = { options: { key: 'assistant-step', priority: 0 }, component: () => React.createElement('p', null, '用于批注的原文') }
  let decorator: any
  const appendSidechatDraft = vi.fn()
  const unregister = vi.fn()
  const sidebar = { appendSidechatDraft, registerSidechatAssistantDecorator: (_id: string, value: any) => { decorator = value; return unregister } }
  const ctx = { inject: (_names: string[], callback: (scope: any) => void) => callback({ get: () => sidebar, effect }), effect, on: () => () => {}, sessions: { binding: () => binding },
    conversation: { input: { for: () => ({ state: { getSnapshot: () => state, subscribe }, focus }) } },
    uiConversation: { binding: () => ({ target: () => ({ getSnapshot: () => ({ nodes: new Map() }), subscribe }) }) },
    inputTriggers: { registerSource: (value: any) => { source = value; return () => {} } },
    slots: { entries: (name: string) => name === 'conversation.chat.node' ? [entry] : [], inject: (_name: string, fn: () => void) => fn(), register: () => () => {} } }
  apply(ctx)
  const scope = document.createElement('div'); scope.style.overflowY = 'auto'; Object.defineProperty(scope, 'scrollHeight', { value: 1000 }); document.body.append(scope)
  const root = createRoot(scope)
  try {
    await act(async () => root.render(React.createElement(React.Fragment, null,
      React.createElement(decorator, { parentSessionId: 's1', threadId: 'child1', seq: 42 }, React.createElement('p', null, '用于批注的原文'), React.createElement('a', { href: 'https://dsh-annotations.invalid/1', title: 'sidechat own link', target: '_blank' }, '1')))))
    const select = async () => {
      const p = scope.querySelector('p')!
      const range = document.createRange(); range.selectNodeContents(p)
      window.getSelection()!.removeAllRanges(); window.getSelection()!.addRange(range)
      await act(async () => {
        p.dispatchEvent(new Event('pointerup', { bubbles: true }))
        p.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
        await new Promise(resolve => setTimeout(resolve, 5))
      })
    }
    const citation = scope.querySelector('a')!
    expect(citation.title).toBe('sidechat own link')
    expect(citation.target).toBe('_blank')
    expect(citation.hasAttribute('data-dca-ui')).toBe(false)
    await select()
    expect(document.querySelector('.dca-menu')).toBeNull()
    expect(appendSidechatDraft).not.toHaveBeenCalled()
    await act(async () => new Promise<void>(resolve => requestAnimationFrame(() => resolve())))
    await act(async () => scope.querySelector<HTMLButtonElement>('.dca-marker')!.click())
    const editor = document.querySelector('.dca-editor textarea') as HTMLTextAreaElement
    expect(editor).not.toBeNull()
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(editor, '我的评论')
      editor.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const occurrence = { ...state.occurrences[0] }
    await act(async () => (document.querySelector('.dca-save') as HTMLButtonElement).click())
    expect(focus).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toBe(composer)
    expect(document.querySelector('.dca-editor')).toBeNull()
    expect(state.draft).toBe('已有主对话草稿')
    expect(state.occurrences).toEqual([occurrence])
    let encoded = ''
    await act(async () => { encoded = await source.codec.serialize(state.occurrences[0].ref, new AbortController().signal) })
    const note = decodeText(encoded).payloads[0].annotations[0]
    expect(note.nodeKey).toBe(JSON.stringify(['sidechat', 'child1', 42]))
    expect(note.quote).toBe('用于批注的原文')
    expect(note.comment).toBe('我的评论')
    await act(async () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    await act(async () => window.dispatchEvent(new CustomEvent('dca:locate', { detail: { sessionId: 's1', note: { ...note, status: 'sent' } } })))
    expect(window.getSelection()!.toString()).toBe(note.quote)
    await select()
    await act(async () => root.render(React.createElement('p', null, 'hidden source')))
    expect(document.querySelector('.dca-menu')).toBeNull()
    expect(document.querySelector('[data-dca-node-key]')).toBeNull()
  } finally {
    await act(async () => root.unmount()); scope.remove(); composer.remove()
    await act(async () => { cleanups.reverse().forEach(fn => fn()) }); vi.unstubAllGlobals()
  }
})
