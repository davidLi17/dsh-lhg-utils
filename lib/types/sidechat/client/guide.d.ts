/** Right-Sidebar Start (guide) entry card and fixed-palette blue artwork for side conversations. */
import { type ReactNode } from 'react';
import type { ShortcutCatalogEntry, ShortcutCommandId } from '@deepseek-ai/dsh-client-shortcuts/client';
import type { ObservableSnapshot } from '@deepseek-ai/dsh-client-store';
import { type IconProps } from '@deepseek-ai/dsh-client-ui-primitives/client';
import type { SidebarRightPlacement } from '@deepseek-ai/dsh-client-ui-sidebar-right/client';
import type { InjectFace, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { SessionId } from '@deepseek-ai/dsh-session/types';
/** Global shortcut command identifier for branching the on-screen Session into a side conversation. */
export declare const SIDECHAT_SHORTCUT_ID: ShortcutCommandId;
/**
 * Fixed-palette 36×36 blue speech-bubble artwork for the right-Sidebar Start page card.
 * @param props - canvas size and optional layout class supplied by the guide.
 * @returns ornamental SVG hidden from assistive technology.
 */
export declare function SidechatGuideArtwork({ size, className }: IconProps): ReactNode;
/** Shortcut catalog observable and fork launcher injected into {@link SidechatGuideEntry}. */
export interface SidechatGuideInjected {
    readonly hooks: {
        readonly shortcuts: ObservableSnapshot<readonly ShortcutCatalogEntry[]>;
    };
    readonly openFromGuide: (sessionId: SessionId, placement: SidebarRightPlacement) => void;
}
/**
 * Right-Sidebar Start card that forks the enclosing Session into a new side conversation tab in the guide's place.
 * @param props - Session identity, guide copy, enclosing tab info, shortcut catalog selector, and fork callback.
 * @returns the Start page button with its effective shortcut keys.
 */
export declare function SidechatGuideEntry({ sessionId, kind, title, description, useTabInfo, useShortcuts, openFromGuide, }: PropsRuntime<'sidebar.right.tab.guide.entry'> & InjectFace<SidechatGuideInjected>): ReactNode;
