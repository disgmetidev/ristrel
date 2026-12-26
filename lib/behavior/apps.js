// The components of an application, apart from init() so a page that has none of them does not load them. Each one is also a module of its own.
import { initCommand } from './command.js';
import { initCombobox } from './combobox.js';
import { initDatepicker } from './datepicker.js';
import { initDatagrid } from './datagrid.js';
import { initKanban } from './kanban.js';
import { initTree } from './tree.js';
import { initSplitPane } from './splitpane.js';
import { initStepper } from './stepper.js';
import { toastQueue } from './toastqueue.js';

export { initCommand, initCombobox, initDatepicker, initDatagrid, initKanban, initTree, initSplitPane, initStepper, toastQueue };

// Call it after init(). It returns a function that undoes it.
export function initApps(root, options) {
  const cleanups = [initCommand, initCombobox, initDatepicker, initDatagrid, initKanban, initTree, initSplitPane, initStepper].map((start) => start(root, options));
  return () => cleanups.forEach((cleanup) => cleanup());
}
