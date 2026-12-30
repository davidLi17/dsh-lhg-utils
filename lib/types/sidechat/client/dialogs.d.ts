import type { PropsLocale } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
import type { SidechatArchiveConfirm, SidechatRenameTarget } from './control.ts';
import type { NS } from './locales.ts';
type Translate = PropsLocale<typeof NS>['t'];
/**
 * Modal form that edits a side conversation's title and submits through `session.rename`.
 * @param props - pending rename target, submit callback, dismissal callback, and bound translator.
 * @returns open rename modal.
 */
export declare function SidechatRenameModal({ target, onRename, onClose, t }: {
    readonly target: SidechatRenameTarget;
    readonly onRename: (sessionId: SessionId, title: string) => Promise<void>;
    readonly onClose: () => void;
    readonly t: Translate;
}): import("react").JSX.Element;
/**
 * Modal confirmation listing running work that archiving a side conversation will stop.
 * @param props - pending confirmation target, stop-and-archive callback, dismissal callback, and bound translator.
 * @returns open confirmation modal.
 */
export declare function SidechatArchiveModal({ target, onConfirm, onClose, t }: {
    readonly target: SidechatArchiveConfirm;
    readonly onConfirm: (sessionId: SessionId) => Promise<void>;
    readonly onClose: () => void;
    readonly t: Translate;
}): import("react").JSX.Element;
export {};
