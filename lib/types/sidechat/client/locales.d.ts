/** Localized `/side` command, tab text, Session panel section, row actions and operation feedback. */
export declare const NS = "sidechat";
/** Chinese side conversation copy. */
export declare const zh: {
    command: string;
    'command.description': string;
    'guide.description': string;
    'shortcut.noSession': string;
    title: string;
    loading: string;
    openFailed: string;
    createFailed: string;
    noTurn: string;
    subagentSource: string;
    sideSource: string;
    'action.insertToMain': string;
    'action.insertedToMain': string;
    insertUnavailable: string;
    'section.title': string;
    'menu.rename': string;
    'menu.copySessionId': string;
    'menu.archive': string;
    'rename.title': string;
    'rename.field': string;
    sessionIdCopied: string;
    sessionIdCopyFailed: string;
    archived: string;
    stoppedAndArchived: string;
    'archive.undo': string;
    archiveFailed: string;
    unarchiveFailed: string;
    'archive.confirm.title': string;
    'archive.confirm.desc': string;
    'archive.confirm.activity': string;
    'archive.confirm.turn': string;
    'archive.confirm.subagents.one': string;
    'archive.confirm.subagents.other': string;
    'archive.confirm.jobs.one': string;
    'archive.confirm.jobs.other': string;
    'archive.confirm.schedules.one': string;
    'archive.confirm.schedules.other': string;
    'archive.confirm.other.one': string;
    'archive.confirm.other.other': string;
    'archive.confirm.listSeparator': string;
    'archive.confirm.action': string;
    'archive.confirm.pending': string;
};
/** English side conversation copy. */
export declare const en: Record<keyof typeof zh, string>;
/** Japanese side conversation copy. */
export declare const ja: Record<keyof typeof zh, string>;
/** Spanish side conversation copy. */
export declare const es: Record<keyof typeof zh, string>;
/** French side conversation copy. */
export declare const fr: Record<keyof typeof zh, string>;
/** German side conversation copy. */
export declare const de: Record<keyof typeof zh, string>;
/** Russian side conversation copy. */
export declare const ru: Record<keyof typeof zh, string>;
/** Portuguese side conversation copy. */
export declare const pt: Record<keyof typeof zh, string>;
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
    interface LocaleNamespaceMap {
        [NS]: keyof typeof zh;
    }
}
