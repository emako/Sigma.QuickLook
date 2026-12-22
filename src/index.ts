import type { Disposable } from '@sigma-file-manager/api';

const resources: Disposable[] = [];
let previewPath: string | undefined;
let pending: ReturnType<typeof setTimeout> | undefined;
let queue = Promise.resolve();

function cancelSwitch() {
  clearTimeout(pending);
  pending = undefined;
}

function notify(key: string) {
  return sigma.ui.showNotification({
    title: 'QuickLook',
    description: sigma.i18n.extensionT(key),
    type: 'error',
  });
}

// Resolve the previous path inside the queue, after the last command completed.
function send(action: 'toggle' | 'switch', path: string) {
  queue = queue.then(async () => {
    const args = [action, path];
    if (action === 'toggle') {
      args.push('--launch');
      const executable = (await sigma.settings.get<string>('executable'))?.trim();
      if (executable) args.push(executable);
    } else {
      if (!previewPath || path === previewPath) return;
      args.push('--from', previewPath);
    }

    const { code, stdout } = await sigma.shell.run('quicklook-cli.exe', args);
    if (code !== 0) {
      previewPath = undefined;
      if (action === 'toggle') await notify(code === 3 ? 'notFound' : 'failed');
      return;
    }
    switch (stdout.trim()) {
      case 'opened':
      case 'unchanged':
      case 'launched':
        previewPath = path;
        break;
      case 'sent':
        // Protocol 1 cannot report the outcome. A repeat toggle usually closes.
        previewPath = action === 'toggle' && path === previewPath ? undefined : path;
        break;
      default:
        previewPath = undefined;
    }
  }).catch(async error => {
    previewPath = undefined;
    console.error('QuickLook', error);
    if (action === 'toggle') await notify('failed');
  });
  return queue;
}

function preview(entries: { path: string }[]) {
  cancelSwitch();
  if (entries.length !== 1 || !entries[0].path) return notify('selectOne');
  return send('toggle', entries[0].path);
}

export async function activate() {
  if (resources.length) return;
  await sigma.i18n.mergeFromPath('locales');
  const item = { id: 'preview', title: sigma.i18n.extensionT('preview'), icon: 'Eye' };
  resources.push(
    sigma.commands.registerCommand(item, async () => preview(await sigma.context.getSelectedEntries())),
    sigma.contextMenu.registerItem(
      { ...item, when: { selectionType: 'single' } },
      context => preview(context.selectedEntries),
    ),
    sigma.context.onSelectionChange(entries => {
      cancelSwitch();
      if (entries.length !== 1 || !entries[0].path) return;
      const path = entries[0].path;
      pending = setTimeout(() => void send('switch', path), 120);
    }),
  );
}

export async function deactivate() {
  cancelSwitch();
  for (const resource of resources.splice(0)) resource.dispose();
  await queue;
  previewPath = undefined;
}
