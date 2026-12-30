/** Browser half: `/side` forks the conversation at its latest event into the right Sidebar through the `sidechat` Remote. */
import type { Context } from '@deepseek-ai/cordis';
import type { TypertRemoteContribution } from '@deepseek-ai/dsh-typert-protocol';
/** Services used by the side conversation plugin; the UI also waits for the `sidechat` and `session` Remotes. */
export declare const inject: string[];
/**
 * Mount the `sidechat` Remote, then register the `/side` command, the `sidechat.new` shortcut, the child resource,
 * its Sidebar tab, close handler and Start entry, the `sidechat` context menu actions, and the Session panel activity
 * until release.
 * @param ctx - Client root with Remote, Session, Workspace, Conversation, resource and right-Sidebar services.
 * @param contribution - generated `sidechat` Remote definitions.
 * @returns the disposer that withdraws the UI, then the Remote.
 */
export declare function mountSidechat(ctx: Context, contribution: TypertRemoteContribution): Promise<() => Promise<void>>;
