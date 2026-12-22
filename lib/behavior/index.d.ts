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
