import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const json = path => JSON.parse(readFileSync(path, 'utf8'));
const manifest = json('extension/package.json');
const ajv = new Ajv({ strict: false, allErrors: true });
addFormats(ajv);
const schema = json('node_modules/@sigma-file-manager/api/manifest.schema.json');
if (!ajv.validate(schema, manifest)) throw new Error(ajv.errorsText());
if (manifest.version !== json('package.json').version) throw new Error('Version mismatch');

const sdk = resolve(process.env.QUICKLOOK_SDK_DIR || '../QuickLook/SDK');
const target = resolve('node_modules/.cache/quicklook');
execFileSync('cargo', ['build', '--release', '--bin', 'quicklook-cli',
  '--manifest-path', join(sdk, 'rust/Cargo.toml'), '--target-dir', target], { stdio: 'inherit' });
copyFileSync(join(target, 'release/quicklook-cli.exe'), 'dist/quicklook-cli.exe');
copyFileSync(join(sdk, 'LICENSE'), 'dist/LICENSE-QuickLook-SDK');
rmSync('dist/QuickLookBridge.exe', { force: true });
cpSync('extension', 'dist', { recursive: true });
copyFileSync('LICENSE', 'dist/LICENSE');
for (const name of ['README.md', 'README.zh-Hans.md', 'README.zh-Hant.md']) {
  copyFileSync(name, join('dist', name));
}
execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
  "$ErrorActionPreference='Stop'; Compress-Archive -Path dist/* -DestinationPath Sigma.QuickLook.zip -Force"],
  { stdio: 'inherit' });
