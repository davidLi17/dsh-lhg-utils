import type { Context } from '@deepseek-ai/cordis';
import type { SessionEvent, SessionId } from '@deepseek-ai/dsh-session';
import type { SidechatArchiveUnusedValue } from './types.ts';
/**
 * Whether one post-fork Session event represents user or turn activity in a side conversation.
 * @param event - post-fork event to classify.
 * @returns true for a started turn, user message, logged command, compaction event, or user inbox prompt.
 */
export declare function isSideUsageEvent(event: SessionEvent): boolean;
/**
 * Archive one side conversation when its post-fork Host log contains no usage event (`isSideUsageEvent`).
 * Restore `session/end-seed` markers, model changes, and `session/title` renames do not count as usage.
 * @param ctx - Host context carrying the Session query and Workspace services.
 * @param sessionId - side conversation Session identity.
 * @returns whether the Host archived the side conversation.
 * @throws {RemoteError} `session/not-found`, `gateway/bad-request` for a non-side Session, or `gateway/internal`.
 */
export declare function archiveUnusedSideConversation(ctx: Context, sessionId: SessionId): Promise<SidechatArchiveUnusedValue>;
