// Fallback for <button command="show-modal" commandfor="id"> where invoker commands are missing.
export function initInvokers(root = globalThis.document) {
  if (!root || 'command' in HTMLButtonElement.prototype) return () => {};
  const controller = new AbortController();

  root.addEventListener('click', (event) => {
    const button = event.target.closest('button[commandfor]');
    const dialog = button && button.ownerDocument.getElementById(button.getAttribute('commandfor'));
    const command = button?.getAttribute('command');
    if (dialog?.tagName !== 'DIALOG' || !['show-modal', 'close'].includes(command)) return;
    event.preventDefault();
    if (command === 'show-modal') dialog.showModal();
    else dialog.close(button.value);
  }, { signal: controller.signal });

  return () => controller.abort();
}
