// Every event of the library goes through here: it bubbles, and its name starts with "rl:".
export function emit(target, name, detail = {}, cancelable = false) {
  return target.dispatchEvent(new CustomEvent(`rl:${name}`, { bubbles: true, cancelable, detail }));
}
