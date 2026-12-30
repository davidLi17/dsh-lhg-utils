/**
 * The fork a `/side` request runs on the Host: the side conversation branches
 * from its source's latest stored event, a running turn included, and never
 * runs the input its source had queued, continues its standing todo list or
 * goal, or stays in its plan mode.
 */
import type { Context } from '@deepseek-ai/cordis';
import type { SessionId } from '@deepseek-ai/dsh-session';
/**
 * Fork one Session into a side conversation through the Session Controller's
 * Host fork. The cut is the source's latest stored event, a running turn
 * included, which requires a started turn; an open cut receives synthetic fork
 * closers. The child records the source as its `parentSession` with
 * `origin: 'side'`, receives a uniform initial title (`titlePrefix` for the
 * first side conversation, `${titlePrefix} (n)` for subsequent ones) through
 * `sessionTitle.rename` scoped to the source's side conversations, joins the
 * source's Workspace, and cancels inherited pending input, clears inherited
 * todos and goals, and leaves plan mode before publication. A subagent cannot
 * be the source, as the child would inherit the delegated approval policy and
 * preset without the delegation; neither can a side conversation, as side
 * conversations do not nest.
 * @param ctx - Host context carrying the Session Controller, Session projection, and Workspace services.
 * @param sessionId - source Session.
 * @param titlePrefix - non-empty base label for the initial title.
 * @returns the new Session identity.
 * @throws {RemoteError} `session/not-found`, `gateway/bad-request` for a refused source, `session/fork-unavailable` without a
 * started turn, `session/workspace-attach-failed` after publication, or `gateway/internal`.
 */
export declare function forkSideConversation(ctx: Context, sessionId: SessionId, titlePrefix: string): Promise<{
    sessionId: SessionId;
}>;
