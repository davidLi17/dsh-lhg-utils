/** Ordinary Session references owned by Sidebar resource occurrences. */
import type { ISessions, SessionReference } from '@deepseek-ai/dsh-api-session-controller/client';
import type { ResourceProvider } from '@deepseek-ai/dsh-client-resources/client';
import type { UiConversation } from '@deepseek-ai/dsh-client-ui-conversation/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
/** Resource prefix for a side conversation; the remainder is the encoded child Session identity. */
export declare const SIDECHAT_ADDRESS = "dsh-resource://sidechat/session/";
export declare const SIDECHAT_TAB_KIND = "lhg-sidechat";
declare module '@deepseek-ai/dsh-api-session-controller/client' {
    interface SessionReferenceSourceMap {
        sidechat: unknown;
    }
}
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
    interface ResourceProtocolMap {
        sidechat: SessionReference;
    }
}
/**
 * Address a child conversation without retaining it.
 * @param id - durable child Session identity.
 * @returns canonical Sidebar resource address.
 */
export declare function sidechatAddress(id: SessionId): string;
/**
 * Parse a Sidebar address at the resource input boundary.
 * @param address - candidate resource address.
 * @returns the child Session identity, or undefined for malformed or foreign addresses.
 */
export declare function parseSidechatAddress(address: string): SessionId | undefined;
/** Archive check and tab-close callback for {@link sidechatResourceProvider}. */
export interface SidechatArchiveGuard {
    /** Whether the child Session is currently in the Workspace archive set. */
    readonly isArchived: (id: SessionId) => boolean;
    /** Close open Sidebar tabs targeting the archived child Session. */
    readonly onArchived: (id: SessionId) => void;
}
/**
 * Retain the child Session with its `conversation` facet while its resource is mounted, so the tab's Chat
 * folds the event window, and keep its inherited history folded for that lifetime; the Conversation binding is
 * shared with the main area, so release unfolds it. Releasing never cancels the Host Agent. If the child is
 * already archived when a saved or newly adopted Sidebar layout pins the tab, retention is skipped and closing
 * the tab is deferred to a microtask. Acquisition failures and malformed addresses yield a failure frame.
 * @param sessions - ordinary Session reference owner.
 * @param uiConversation - Conversation bindings of retained Sessions.
 * @param archive - optional archive check that skips retaining archived children and closes their tabs.
 * @returns the resource provider.
 */
export declare function sidechatResourceProvider(sessions: Pick<ISessions, 'retain'>, uiConversation: Pick<UiConversation, 'binding'>, archive?: SidechatArchiveGuard): ResourceProvider<'sidechat'>;
