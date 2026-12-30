import type { Translate } from '@deepseek-ai/dsh-client-ui-slots/client';
export declare const NS = "michengai.btw";
export declare const zh: {
    'annotations.annotate': string;
    'theme.switch': string;
    'theme.light': string;
    'theme.dark': string;
    'theme.system': string;
    'effort.up': string;
    'effort.down': string;
};
export type MessageKey = keyof typeof zh;
export type BtwTranslate = Translate<MessageKey>;
export type BtwLocale = 'zh' | 'en';
export declare const en: Record<MessageKey, string>;
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
    interface LocaleNamespaceMap {
        'michengai.btw': MessageKey;
    }
}
/** 客户端使用宿主 locale.bind 和 slot 的 t。 */
export declare function translate(locale?: BtwLocale): BtwTranslate;
