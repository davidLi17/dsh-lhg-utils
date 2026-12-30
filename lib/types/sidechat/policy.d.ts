/**
 * System-prompt section active while a Session has `origin: 'side'`, telling
 * the model it is answering in a side conversation under a read-only default
 * and withdrawing that guidance once a non-side conversation branches from it.
 */
import type { Context } from '@deepseek-ai/cordis';
/**
 * Register the `sidechat:policy` system-prompt section for this plugin's lifetime.
 * @param ctx - Host context providing `systemPrompt`.
 */
export declare function registerSidechatPrompt(ctx: Context): void;
