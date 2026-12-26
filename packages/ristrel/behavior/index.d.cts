export interface InitOptions {
  /** Text shown for each failed constraint. `data-rl-message` on a control wins over these. */
  messages?: Partial<Record<
    'valueMissing' | 'typeMismatch' | 'patternMismatch' | 'tooShort' | 'tooLong' |
    'rangeUnderflow' | 'rangeOverflow' | 'stepMismatch' | 'badInput', string>>;
}

/** Elements are looked up inside `root`, not `root` itself. Without a document every call does nothing. */
export type Root = Document | Element | DocumentFragment | null;

/** Each call returns a function that undoes it. */
export function init(root?: Root, options?: InitOptions): () => void;
export function initTabs(root?: Root): () => void;
export function initValidation(root?: Root, options?: InitOptions): () => void;
export function initInvokers(root?: Root): () => void;
export function initScroll(root?: Root): () => void;
/** Fires `rl:open` and `rl:close` on every dialog, popover and details, bubbling. `detail.kind` says which. */
export function initEvents(root?: Root): () => void;
/** Arrow keys in the list of an `rl-popover`, which closes when an item is chosen. */
export function initMenu(root?: Root): () => void;
/** Escape for an `rl-tooltip`, and a place inside the window. */
export function initTooltips(root?: Root): () => void;
/** Buttons and dots of an `rl-carousel`. `rl:change` with `detail.index`. */
export function initCarousel(root?: Root): () => void;
/** Marks the current section in a nav with `data-rl-spy`. `rl:change` with `detail.id`. */
export function initSpy(root?: Root): () => void;
/** Buttons with `data-rl-toggle` and `aria-controls`. `rl:open` and `rl:close` can be cancelled. */
export function initCollapse(root?: Root): () => void;
/** Buttons with `data-rl-dismiss`. `rl:close` can be cancelled. */
export function initDismiss(root?: Root): () => void;
/** Buttons with `data-rl-theme-toggle`: light or dark, kept for the next page. `rl:change` with `detail.theme`. */
export function initTheme(root?: Root): () => void;
/** Adds `show`, `hide` and `toggle` to every popover, details and `data-rl-toggle` region, and `hide` and `toggle` to an `rl-dialog`. */
export function initMethods(root?: Root): () => void;
/** Shows a short message that closes by itself after `ms` (4000 by default) or when it is pressed. */
export function toast(text: string, options?: { ms?: number; tone?: 'ok' | 'warn'; root?: Document }): ToastElement;

/** What the events of the library carry. The components of `apps.js` say theirs in `RistrelAppEventMap`. */
export interface RistrelEventMap {
  'rl:open': CustomEvent<{ kind: 'dialog' | 'popover' | 'details' | 'collapse' }>;
  'rl:close': CustomEvent<{ kind: 'dialog' | 'popover' | 'details' | 'collapse' | 'dismiss'; returnValue?: string }>;
  'rl:change': CustomEvent<{ index?: number; id?: string; theme?: 'light' | 'dark' }>;
}

/** The methods that `init` puts on the elements. */
export interface Toggles { show(): void; hide(): void; toggle(): void }
export interface TabsElement extends HTMLElement { select(tab: number | string): void }
export interface CarouselElement extends HTMLElement { select(index: number): void; next(): void; previous(): void }
export interface ThemeButtonElement extends HTMLElement { select(theme: 'light' | 'dark'): void; toggle(): void }
export interface ToastElement extends HTMLElement { close(): void }
