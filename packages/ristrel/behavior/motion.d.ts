import type { Root } from './index.js';

/** Each call returns a function that undoes it. With reduced motion none of them does anything. */
export function initMotion(root?: Root, options?: { ms?: number }): () => void;
/** `data-rl-split="letters"`, `"words"` or `"lines"`: the text enters piece by piece, once, and stays whole for a screen reader. */
export function initSplit(root?: Root): () => void;
/** `data-rl-count`: a number counts from zero to what is written, in `ms` milliseconds (1400). */
export function initCount(root?: Root, options?: { ms?: number }): () => void;
/** An `rl-sequence` under the first window waits until it is seen. */
export function initSequence(root?: Root): () => void;
/** `data-rl-cursor`: a ring follows the mouse inside the block. */
export function initCursor(root?: Root): () => void;
/** A cross-fade between two pages of the same site. Not part of `initMotion`. */
export function initTransitions(root?: Document | null): () => void;
