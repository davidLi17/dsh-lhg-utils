import React from 'react'
import type { Context } from '@deepseek-ai/cordis'
import { decorateSlot } from '../annotations/slot-decoration.js'

const TEXT_INTERACTION_SLOT = 'conversation.chat.text-interaction'

function shortenQuoteTranslate(t: unknown): unknown {
  if (typeof t !== 'function') return t
  return (key: string, ...args: unknown[]) => {
    const value = (t as (k: string, ...rest: unknown[]) => unknown)(key, ...args)
    return key === 'quote.add' && value === '引用文本' ? '引用' : value
  }
}

export function applyQuoteLabel(ctx: Context): void {
  const slots = ctx.get('slots') as {
    entries(name: string): Array<{ options: { key?: string; priority?: number }; component: unknown }>
    inject(name: string, effect: () => void): () => void
  } | undefined
  if (!slots) return
  const registrations = new Map<object, () => void>()
  const decorate = () => {
    const entries = slots.entries(TEXT_INTERACTION_SLOT)
    for (const [entry, release] of registrations) {
      if (!entries.includes(entry as never)) {
        registrations.delete(entry)
        release()
      }
    }
    for (const entry of entries) {
      if (entry.options.key !== 'quote' || (entry.options.priority ?? 0) !== 0 || registrations.has(entry)) continue
      registrations.set(entry, () => {})
      const release = decorateSlot(ctx, TEXT_INTERACTION_SLOT, entry, (original: React.ComponentType<Record<string, unknown>>, props: Record<string, unknown>, active: boolean) => {
        if (!active) return React.createElement(original, props)
        return React.createElement(original, { ...props, t: shortenQuoteTranslate(props.t) })
      })
      registrations.set(entry, release)
    }
  }
  ctx.effect(() => slots.inject(TEXT_INTERACTION_SLOT, decorate))
  const off = (ctx as unknown as { on(event: string, listener: (name: string) => void): () => void })
    .on('slots/changed', name => { if (name === TEXT_INTERACTION_SLOT) decorate() })
  ctx.effect(() => () => {
    off()
    for (const release of [...registrations.values()].reverse()) release()
    registrations.clear()
  })
}
