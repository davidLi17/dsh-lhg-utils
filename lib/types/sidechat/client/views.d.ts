import type { ObservableSnapshot } from '@deepseek-ai/dsh-client-store';
import type { InjectFace, PropsLocale, PropsRenderFactories, PropsRenderSlots, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import type { SidechatArchiveConfirm, SidechatNotice, SidechatRenameTarget } from './control.ts';
import type { NS } from './locales.ts';
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
    interface SlotMap {
        /** Replace the embedded child Conversation; receives its Session scope and no owner data. Absence leaves the tab body empty. */
        'sidechat.conversation': {
            kind: 'single';
            scope: 'session';
        };
    }
}
/** Root overlay inputs keep notices and row action dialogs alive when a conversation unmounts. */
export interface SidechatNoticeInjected {
    readonly hooks: {
        readonly notice: ObservableSnapshot<SidechatNotice | null>;
        readonly renameTarget: ObservableSnapshot<SidechatRenameTarget | null>;
        readonly archiveConfirm: ObservableSnapshot<SidechatArchiveConfirm | null>;
    };
    readonly dismiss: () => void;
    readonly undoArchive: (sessionId: SessionId, reopenIn?: readonly SessionId[]) => void;
    readonly rename: (sessionId: SessionId, title: string) => Promise<void>;
    readonly closeRename: () => void;
    readonly stopAndArchive: (sessionId: SessionId) => Promise<void>;
    readonly closeArchiveConfirm: () => void;
}
/**
 * Bind a retained child reference around the shared Conversation, with loading and failure feedback.
 * @param props - tab info, resource hook, Session scope provider, child slot renderer, and translator.
 * @returns tab body element.
 */
export declare function SidechatTab({ useResource, useTabInfo, SessionProvider, renderSlot, t }: PropsRuntime<'sidebar.right.pane.tab'> & PropsRenderSlots<'sidechat.conversation'> & PropsLocale<typeof NS>): import("react").JSX.Element;
/** Main-conversation draft insertion verb injected into {@link SidechatInsertAction}. */
export interface SidechatInsertInjected {
    readonly insertIntoMain: (sideSessionId: SessionId, text: string) => boolean;
}
/** Side-conversation fork-with-quote verb injected into {@link SidechatSelectionAction}. */
export interface SidechatSelectionInjected {
    readonly forkWithQuote: (sessionId: SessionId, quoteText: string) => boolean;
}
/**
 * Render the shared Conversation content, Chat view and composer, with the child's Session scope.
 * A side conversation always carries inherited history, so it never shows the blank-Session hero and mounts
 * directly in the active phase so the visible composer receives initial focus.
 * @param props - shared Factory renderer.
 * @returns embedded Conversation tree.
 */
export declare function SidechatConversation({ renderFactorySlot }: PropsRuntime<'sidechat.conversation'> & PropsRenderFactories): import("react").ReactNode;
/**
 * Assistant-message action offered only inside a side conversation whose source main conversation remains unarchived:
 * quotes the finalized reply into the source conversation's composer draft and leaves right-Sidebar fullscreen when
 * active.
 * @param props - Session and message identities, Session/Workspace/Chat selectors, insertion callback, and translator.
 * @returns the action button, or null outside an eligible side conversation reply.
 */
export declare function SidechatInsertAction({ sessionId, messageId, useSessions, useWorkspaces, useChat, insertIntoMain, t, }: PropsRuntime<'conversation.chat.assistant-actions'> & InjectFace<SidechatInsertInjected> & PropsLocale<typeof NS>): import("react").JSX.Element | null;
/**
 * Floating selection-pill action offered only in a main conversation (`origin !== 'side'` and `origin !== 'subagent'`):
 * forks a new side conversation, pre-fills its composer draft with the selected text as a quote block, and clears and
 * dismisses the selection surface.
 * @param props - Session identity, selection callbacks, Session list selector, fork callback, and translator.
 * @returns the Side conversation button inside the selection pill, or null inside a side or subagent Session.
 */
export declare function SidechatSelectionAction({ sessionId, readText, clearSelection, dismiss, useSessions, forkWithQuote, t, }: PropsRuntime<'conversation.chat.selection-actions'> & InjectFace<SidechatSelectionInjected> & PropsLocale<typeof NS>): import("react").JSX.Element | null;
/**
 * Live child title in docked and floating headers: shows a warning dot while waiting on user interaction, the ongoing
 * spinner while running, and the conversation glyph otherwise inside a fixed 16px leading box, matching the Session
 * panel row; an unlisted child shows the localized type title.
 * @param props - tab info, Session list and status selectors, and translator.
 * @returns tab header status mark and title text.
 */
export declare function SidechatTitle({ useTabInfo, useSessions, useSessionStatus, t, }: PropsRuntime<'sidebar.right.pane.tab.title'> & PropsLocale<typeof NS>): import("react").JSX.Element;
/**
 * Render the active outcome Toast and any pending rename or stop-and-archive dialog in `shell.overlay`.
 * @param props - overlay hooks, action callbacks, and translator.
 * @returns overlay elements, or null while idle.
 */
export declare function SidechatToast({ useNotice, useRenameTarget, useArchiveConfirm, dismiss, undoArchive, rename, closeRename, stopAndArchive, closeArchiveConfirm, t, }: PropsRuntime<'shell.overlay'> & InjectFace<SidechatNoticeInjected> & PropsLocale<typeof NS>): import("react").JSX.Element | null;
