/** The source Session's list of side conversations, folded from its own `plugin:client-ui-sidechat/forked` records. */
import { z } from 'zod';
import type { Session, SessionEvent, SessionHeader, SessionId } from '@deepseek-ai/dsh-session';
import type { SidechatForkedRecordType } from './types.ts';
/** The record name; one constant so the writer and the fold agree. */
export declare const FORKED_RECORD: SidechatForkedRecordType;
/** Host fold state: the Session the records must name as their source, and the side conversation ids found. */
export interface SideConversationsState {
    readonly self: SessionId;
    readonly ids: readonly SessionId[];
}
/**
 * The side conversations a Session forked, in the order they were first used.
 * Only records naming the Session itself as their source count: a fork of a
 * conversation inherits the conversation's records with the rest of the log,
 * and they name the conversation, so the fork lists none of its side
 * conversations. A record whose data an earlier build wrote differently is
 * skipped as well. The state holds one id per side conversation, which stays
 * small: side conversations are created by hand, one `/side` at a time.
 */
export declare const sideConversationsProjection: {
    key: "sideConversations";
    stateVersion: number;
    stateSchema: z.ZodType<SideConversationsState, unknown, z.core.$ZodTypeInternals<SideConversationsState, unknown>>;
    init: (header: SessionHeader) => SideConversationsState;
    apply: (state: SideConversationsState, event: SessionEvent) => SideConversationsState;
    wire: {
        viewSchema: z.ZodArray<z.ZodPipe<z.ZodString, z.ZodTransform<SessionId, string>>>;
        view: (state: SideConversationsState) => SessionId[];
    };
};
/**
 * Record a side conversation on its source.
 * @param source - the resident source Session.
 * @param child - the side conversation's header.
 */
export declare function recordSideConversation(source: Session, child: SessionHeader): void;
