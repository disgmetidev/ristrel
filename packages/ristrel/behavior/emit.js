// Every event of the library goes through here: it bubbles, and its name starts with "rl:".
export function emit(target, name, detail = {}, cancelable = false) {
  return target.dispatchEvent(new CustomEvent(`rl:${name}`, { bubbles: true, cancelable, detail }));
}

// Methods on the element, as the native elements have theirs. Returns the function that removes them.
export function expose(element, methods) {
  for (const [name, value] of Object.entries(methods)) Object.defineProperty(element, name, { value, configurable: true, writable: true });
  return () => { for (const name of Object.keys(methods)) delete element[name]; };
}
