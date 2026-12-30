import type { Context } from '@deepseek-ai/cordis';
export { inject } from './mount.ts';
export type { SidechatMenuTarget } from './section.tsx';
export type {} from './locales.ts';
export type {} from './resource.ts';
export type {} from '../types.ts';
export type {} from './views.tsx';
/**
 * Mount the `sidechat` Remote and the side conversation UI for this plugin's lifetime.
 * @param ctx - Client root.
 * @returns the disposer that withdraws the UI, then the Remote.
 */
export declare function apply(ctx: Context): Promise<() => Promise<void>>;
