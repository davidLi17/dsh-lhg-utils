import type { Context } from '@deepseek-ai/cordis';
import type { SessionActivity } from '@deepseek-ai/dsh-api-workspace-controller/client';
import type { SidebarRightPlacement, SidebarRightTarget, TabRecord } from '@deepseek-ai/dsh-client-ui-sidebar-right/client';
import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import type { NS } from './locales.ts';
import type { SidechatMenuTarget } from './section.tsx';
/** Locale keys that {@link SidechatNotice} renders as a top-level Toast. */
export type SidechatNoticeKey = 'createFailed' | 'noTurn' | 'subagentSource' | 'sideSource' | 'sessionIdCopied' | 'sessionIdCopyFailed' | 'archived' | 'stoppedAndArchived' | 'archiveFailed' | 'unarchiveFailed' | 'insertUnavailable';
/** Transient outcome rendered by the root overlay; `serial` restarts the Toast for a repeated notice. */
export interface SidechatNotice {
    readonly serial: number;
    readonly key: SidechatNoticeKey;
    readonly tone?: 'success' | undefined;
    readonly holdMs?: number | undefined;
    readonly undoSessionId?: SessionId | undefined;
    readonly reopenIn?: readonly SessionId[] | undefined;
}
/** Pending side conversation rename opened from a Session panel row. */
export interface SidechatRenameTarget {
    readonly sessionId: SessionId;
    readonly title: string;
}
/** Pending stop-and-archive confirmation after the Host refused to archive a running side conversation. */
export interface SidechatArchiveConfirm {
    readonly sessionId: SessionId;
    readonly displayTitle: string;
    readonly activity: readonly SessionActivity[];
}
/** Placement or deferred placement resolver evaluated once the forked child is ready to open. */
export type SidechatPlacement = SidebarRightPlacement | (() => SidebarRightPlacement);
/** Forks through the `sidechat` Remote, opens the child beside the active Session, and runs row menu actions. */
export declare class SidechatControl {
    private readonly ctx;
    private readonly t;
    /** Latest outcome notice, retained across conversation navigation until dismissed. */
    readonly notice: import("@deepseek-ai/dsh-client-store").SnapshotStore<SidechatNotice | null>;
    /** Active rename modal target, or null while closed. */
    readonly renameTarget: import("@deepseek-ai/dsh-client-store").SnapshotStore<SidechatRenameTarget | null>;
    /** Active stop-and-archive confirmation target, or null while closed. */
    readonly archiveConfirm: import("@deepseek-ai/dsh-client-store").SnapshotStore<SidechatArchiveConfirm | null>;
    readonly draftTabs: import("@deepseek-ai/dsh-client-store").SnapshotStore<ReadonlySet<SessionId>>;
    private serial;
    private closed;
    /** Waits for the Host's announcement of a created child, released at disposal. */
    private readonly waiting;
    /** Closed tab owners accumulated while a local archive request is in flight, keyed by archived child Session. */
    private readonly pendingArchive;
    /**
     * @param ctx - Client Remote, Session, Workspace and right-Sidebar services.
     * @param t - localized `sidechat` translator.
     */
    constructor(ctx: Context, t: PropsLocale<typeof NS>['t']);
    /**
     * Fork through `sidechat.fork`, which cuts at the source's latest event, a running Turn included, and open the
     * child in the right Sidebar of the Session on screen. A subagent source reports that it cannot start a side
     * conversation: its child would inherit the delegated approval policy and preset without the delegation
     * itself. A side conversation reports the same: side conversations do not nest, so a side conversation's
     * source is the main conversation that lists it. The Host refuses both sources as well. It also refuses a
     * source without a started Turn, which the notice reports as having no started turn. The child records
     * `origin: 'side'`, which keeps it out of the left Sidebar, and receives a localized initial title from the
     * Host (`title` for the first side conversation, `title (1)` and up for subsequent ones). When `initialQuote` is
     * supplied, its trimmed text is pre-inserted as an atomic quote block into the new side conversation's composer
     * draft before the tab opens.
     * @param sessionId - source conversation.
     * @param placement - optional right-Sidebar pane and tab replacement (or deferred resolver) for Start card and shortcut launches.
     * @param initialQuote - optional selected transcript text to quote into the child's draft.
     * @returns whether the fork request was accepted.
     */
    fork(sessionId: SessionId, placement?: SidechatPlacement, initialQuote?: string): boolean;
    /**
     * Fork the Session of a captured shortcut target into a side conversation, replacing a Start (guide) tab when the
     * target points at one and targeting its docked pane if that pane remains current when the fork response arrives.
     * @param target - live sidebar target captured when the shortcut resolved.
     */
    forkFromTarget(target: SidebarRightTarget): void;
    /**
     * Quote a side conversation's finalized assistant reply into its source main conversation's composer draft,
     * exiting right-Sidebar fullscreen when active, after opening the source in the main area first when it is not
     * currently displayed there.
     * @param sideSessionId - side conversation supplying the reply.
     * @param text - assistant prose to insert.
     * @returns whether the source conversation's draft accepted the reply.
     */
    insertIntoMain(sideSessionId: SessionId, text: string): boolean;
    /**
     * Open the rename dialog seeded with the side conversation's persisted title.
     * @param target - captured row target.
     */
    requestRename(target: SidechatMenuTarget): void;
    /** Close the rename dialog without mutating the Session. */
    closeRename(): void;
    /**
     * Persist a new title for a side conversation through `session.rename`.
     * @param sessionId - side conversation to rename.
     * @param title - trimmed non-empty title.
     * @throws {RemoteError} The failure returned by `session.rename`.
     */
    rename(sessionId: SessionId, title: string): Promise<void>;
    /**
     * Copy a side conversation's Session ID to the system clipboard and announce the outcome.
     * @param sessionId - side conversation whose ID is copied.
     */
    copySessionId(sessionId: SessionId): Promise<void>;
    /**
     * Close open Sidebar tabs for an archived side conversation while the control remains active.
     * @param sessionId - archived side conversation whose tabs should close.
     */
    closeArchivedTab(sessionId: SessionId): void;
    /**
     * Inspect the composer before the Sidebar releases its binding. Only ask the Host to
     * check for unused history when the child has no unsent input.
     * @param ownerSessionId - Session owning the closing right-Sidebar tab.
     * @param tab - closing tab record.
     */
    closeTab(ownerSessionId: SessionId, tab: Pick<TabRecord, 'id' | 'contentId'>): void;
    /**
     * Close open Sidebar tabs whose side conversation is in `workspaces.list`'s archive set, whether archived in this
     * window, in another window, or before reload. Closing is deferred to a microtask so an outer Sidebar layout commit
     * finishes reconciling its occurrences before `closeIn` re-enters it.
     * @returns the subscription disposer.
     */
    watchArchivedTabs(): () => void;
    /**
     * Archive a side conversation and close its open Sidebar tabs in mounted Sessions; if the Host reports running
     * work, open the stop-and-archive confirmation instead.
     * @param target - captured row target.
     */
    archive(target: SidechatMenuTarget): void;
    /** Close the stop-and-archive confirmation without archiving. */
    closeArchiveConfirm(): void;
    /**
     * Stop running work on the side conversation, archive it, close its open Sidebar tabs in mounted Sessions, and
     * offer Undo.
     * @param sessionId - side conversation to stop and archive.
     */
    stopAndArchive(sessionId: SessionId): Promise<void>;
    /**
     * Restore an archived side conversation and reopen any Sidebar tabs closed when it was archived.
     * @param sessionId - archived side conversation to restore.
     * @param reopenIn - parent Sessions whose open side tab was closed on archive.
     */
    undoArchive(sessionId: SessionId, reopenIn?: readonly SessionId[]): void;
    private archiveAndCloseTabs;
    private closeOpenTabs;
    private canAutoArchive;
    private archiveUnused;
    /**
     * Stop publishing results; an operation already issued settles on the Host without further effect here.
     * The owning scope is released with this call, so a Remote response that lands afterwards touches nothing on it.
     */
    dispose(): void;
    /** Clear the displayed notice. */
    dismiss(): void;
    private publish;
    private create;
    /** Open the forked child once the Client lists it, seeding any initial quote before `openResourceIn` pins the tab. */
    private open;
    /**
     * Wait until the Client lists the child, which the tab's `retain` requires. The Host announces the child over its
     * event stream, which has no order against the fork response, so the announcement, or a list refresh after it,
     * may land after the response; disposal releases the wait.
     */
    private listed;
}
