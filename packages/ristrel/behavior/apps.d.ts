import type { Root } from './index.js';

/** Every text the components write. Pass the ones that change for another language. */
export interface AppMessages {
  results(count: number): string;
  remove(name: string): string;
  calendar: string; previousMonth: string; nextMonth: string; chooseDate: string;
  previousPage: string; nextPage: string; pages: string;
  rows(from: number, to: number, total: number): string;
  resize(name: string): string;
  move: string; moveCard(name: string): string; to(column: string): string; up: string; down: string;
  moved(name: string, column: string, at: number, total: number): string;
  close: string; messages: string;
  /** For the fields of an rl-stepper, as in `initValidation`. */
  valueMissing: string; typeMismatch: string; patternMismatch: string; tooShort: string; tooLong: string;
  rangeUnderflow: string; rangeOverflow: string; stepMismatch: string; badInput: string;
}
export interface AppOptions { messages?: Partial<AppMessages> }

/** Elements are looked up inside `root`. Each call returns a function that undoes it. */
export function initApps(root?: Root, options?: AppOptions): () => void;
export function initCommand(root?: Root, options?: AppOptions): () => void;
export function initCombobox(root?: Root, options?: AppOptions): () => void;
export function initDatepicker(root?: Root, options?: AppOptions): () => void;
export function initDatagrid(root?: Root, options?: AppOptions): () => void;
export function initKanban(root?: Root, options?: AppOptions): () => void;
export function initTree(root?: Root): () => void;
export function initSplitPane(root?: Root): () => void;
export function initStepper(root?: Root, options?: AppOptions): () => void;

export interface ToastQueue {
  readonly element: HTMLElement;
  add(text: string, options?: { tone?: 'ok' | 'warn'; ms?: number; action?: { label: string; run(): void } }): { close(): void };
  /** Closes every message, the waiting ones too. */
  clear(): void;
  /** Takes the queue out of the page. */
  remove(): void;
}
/** At most `limit` messages (3) for `ms` milliseconds each (5000). `ms: 0` stays until it is closed. */
export function toastQueue(options?: { limit?: number; ms?: number; messages?: Partial<AppMessages>; root?: Document }): ToastQueue;

/** The methods that `initApps` puts on the elements. */
export interface ComboboxElement extends HTMLElement { open(): void; close(): void; toggle(): void; select(value: string | string[]): void }
export interface DatepickerElement extends HTMLElement { open(): void; close(): void; toggle(): void; select(value: string | string[]): void }
export interface DatagridElement extends HTMLElement {
  refresh(): void;
  sort(column: number, direction?: 'ascending' | 'descending'): void;
  page(index: number): void;
  selected(): string[];
  state(name?: 'loading' | 'error'): void;
}
export interface KanbanElement extends HTMLElement { refresh(): void; move(card: string, column: string, index?: number): boolean }
export interface TreeElement extends HTMLElement { open(id: string): void; close(id: string): void; toggle(id: string): void; select(id: string): void }
export interface SplitPaneElement extends HTMLElement { resize(percent: number): void; show(): void; hide(): void; toggle(): void }
export interface StepperElement extends HTMLFormElement { next(): boolean; previous(): boolean; select(index: number): boolean }

export interface RistrelAppEventMap {
  'rl:select': CustomEvent<{ value: string; id: string }>;
  'rl:open': CustomEvent<{ kind: 'tree'; id: string }>;
  'rl:close': CustomEvent<{ kind: 'tree'; id: string }>;
  'rl:move': CustomEvent<{ id: string; from: string; to: string; index: number }>;
  'rl:change': CustomEvent<{ value?: string | number; values?: string[]; start?: string; end?: string; sort?: number; direction?: string; matches?: number; page?: number; selected?: string[]; index?: number; id?: string }>;
}
