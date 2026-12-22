// The throwaway project and VS Code profile that both demo scripts use. Windows only.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
export const extension = resolve(here, '..', '..');
const pkg = resolve(extension, '..', 'packages', 'ristrel');

export function prepare(theme = 'Default Dark Modern') {
  const temp = mkdtempSync(join(tmpdir(), 'ristrel-demo-'));
  const workspace = join(temp, 'ristrel-demo');
  const frames = join(temp, 'frames');
  // A project that has the package installed, so the version shows in the status bar.
  const installed = join(workspace, 'node_modules', '@disgmetidev', 'ristrel');
  mkdirSync(join(installed, 'dist'), { recursive: true });
  cpSync(join(pkg, 'package.json'), join(installed, 'package.json'));
  cpSync(join(pkg, 'dist', 'ristrel.css'), join(installed, 'dist', 'ristrel.css'));
  writeFileSync(join(workspace, 'page.html'), '');
  writeFileSync(join(workspace, 'style.css'), '');
  mkdirSync(frames, { recursive: true });
  mkdirSync(join(temp, 'user', 'User'), { recursive: true });
  writeFileSync(join(temp, 'user', 'User', 'settings.json'), JSON.stringify({
    'workbench.colorTheme': theme,
    'workbench.startupEditor': 'none',
    'workbench.tips.enabled': false,
    'workbench.activityBar.location': 'hidden',
    'window.zoomLevel': 0.5,
    'editor.fontSize': 15,
    'editor.minimap.enabled': false,
    'editor.scrollBeyondLastLine': false,
    'editor.suggest.showInlineDetails': true,
    'editor.cursorBlinking': 'solid',
    'inlineChat.lineEmptyHint': false,
    'chat.disableAIFeatures': true,
    'editor.inlineSuggest.enabled': false,
    'editor.smoothScrolling': true,
    'breadcrumbs.enabled': false,
    'telemetry.telemetryLevel': 'off',
    'update.mode': 'none',
    'security.workspace.trust.enabled': false,
    'git.enabled': false,
    'window.title': 'ristrel-demo',
    'window.commandCenter': false,
    'chat.commandCenter.enabled': false,
  }, null, 2));
  return { temp, workspace, frames };
}

export function launch({ temp, workspace, driver, env }) {
  return spawnSync('code', [
    '--wait', '--skip-welcome', '--skip-release-notes', '--new-window',
    `--user-data-dir=${join(temp, 'user')}`, `--extensions-dir=${join(temp, 'extensions')}`,
    `--extensionDevelopmentPath=${extension}`, `--extensionTestsPath=${driver}`,
    workspace,
  ], {
    env: { ...process.env, RISTREL_DEMO_DIR: workspace, RISTREL_DEMO_SCRIPT: join(here, 'capture.ps1'), ...env },
    shell: true, stdio: 'inherit', timeout: 300000,
  });
}
