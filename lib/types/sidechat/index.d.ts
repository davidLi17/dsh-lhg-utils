/**
 * Host half of the side conversation plugin: forks each side conversation at
 * its source's latest event, records it on its source Session, and projects
 * the source's list of them, which the Client half lists in the Session panel.
 */
import { Context, Service } from '@deepseek-ai/cordis';
import { TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import type { SidechatArchiveUnusedRequest, SidechatArchiveUnusedValue, SidechatForkRequest, SidechatForkValue } from './types.ts';
export type {} from './types.ts';
declare module '@deepseek-ai/cordis' {
    interface Context {
        /** Host half of the side conversation plugin; its `fork` is the `sidechat` Remote namespace. */
        sidechat: SidechatController;
    }
}
/**
 * Register the `sideConversations` projection and `sidechat:policy` prompt section, and record each side conversation
 * on its source upon its first post-fork turn, user message, logged command, compaction, or admitted user prompt so
 * unused side tabs stay out of the source's Session panel until used. A resident source receives the record at once;
 * a cold source is resumed through the Session Controller first, as the next prompt to it would. A source that already
 * lists the side conversation is left alone, and a source that cannot be resumed is logged while the side conversation
 * stays unlisted. Unload stops new `fork`, `archiveUnused`, and `session/event` admissions and drains in-flight
 * forks, archives, and pending source records before releasing the projection.
 */
export default class SidechatController extends TypertRemoteService {
    static inject: string[];
    private readonly serviceCtx;
    private readonly signal;
    private readonly sourceChains;
    /** @param ctx - Host context. */
    constructor(ctx: Context);
    /**
     * Fork a side conversation from the source's latest stored event, a running turn included, which requires a
     * started turn. Concurrent forks of the same source run in arrival order so numbered initial titles never
     * collide. The child records the source as its `parentSession` with `origin: 'side'`, joins the source's
     * Workspace, and never runs the input its source had queued: the inherited queue is canceled before the
     * child's setup. A subagent or a side conversation cannot be the source.
     * @param request - source Session and optional localized title prefix.
     * @returns the new Session identity.
     */
    fork(request: SidechatForkRequest): Promise<SidechatForkValue>;
    /**
     * Silently archive a side conversation when its post-fork Host log contains no usage event.
     * @param request - side conversation Session identity.
     * @returns whether the side conversation was archived.
     */
    archiveUnused(request: SidechatArchiveUnusedRequest): Promise<SidechatArchiveUnusedValue>;
    private isCurrent;
    protected [Service.init](): Promise<void>;
}
