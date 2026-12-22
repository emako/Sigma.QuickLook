# QuickLook for Sigma File Manager

**English** · [Simplified Chinese](README.zh-Hans.md) · [Traditional Chinese](README.zh-Hant.md)

Preview files and folders in [QuickLook](https://github.com/QL-Win/QuickLook) directly from Sigma File Manager on Windows. This extension addresses [QuickLook issue #1960](https://github.com/QL-Win/QuickLook/issues/1960).

## Installation

1. Install QuickLook and Sigma File Manager 2.3.0 or later on Windows.
2. Extract `Sigma.QuickLook.zip` into its own folder. If you built the extension locally, use `dist/` instead.
3. In Sigma, open **Extensions → ⋮ → Install extension from folder**. Select the folder containing both `package.json` and `quicklook-cli.exe`.

## Preview a file or folder

Select one item and press **Ctrl+Shift+Q**. You can also choose **Preview with QuickLook** from the context menu or search for QuickLook in the command palette.

- Press the shortcut again on the same item to close the preview.
- Use the arrow keys to select another item while the preview is open.

## Use Space for QuickLook

1. In Sigma, open **Settings → Shortcuts**.
2. Under **Local shortcuts (app scope)**, find the QuickLook command assigned to **Ctrl+Shift+Q**.
3. Click the command row and press **Space**.
4. If Sigma reports a conflict with its built-in **Quick View**, click **Replace** to move the Space binding to QuickLook. If there is no conflict, click **Save**.

Select a file in Sigma and press **Space** to open the preview. Press **Space** again to close it. This shortcut applies only within Sigma.

## QuickLook location

The extension uses a running QuickLook instance first. To specify which copy to launch when QuickLook is closed, enter the full path under `executable` in the extension settings. Omit the quotes, for example `D:\Apps\QuickLook\QuickLook.exe`.

Leave the field blank to search the Windows registry and common installation folders. If you use the Microsoft Store version, start QuickLook manually.

## How it works

Sigma provides the selected path through its extension API. The extension uses the `shell` permission to run the bundled Rust CLI, passing each argument separately. Only an explicit preview request can start QuickLook.

After the selection settles for 120 ms, the extension sends `switch --from`. Protocol 2 checks that the previous item is still visible before switching. Protocol 1 only confirms delivery, so the extension cannot tell whether another application has replaced or closed the preview.

## Build and test

Use Windows, Node.js 20 or later, npm, Windows PowerShell and a Rust 1.70 or later Windows toolchain. Clone QuickLook alongside this project or set `QUICKLOOK_SDK_DIR` to the QuickLook `SDK` folder containing `rust/Cargo.toml` and `LICENSE`.

```sh
npm ci
npm test
```

`npm test` builds the extension before running the tests. To build only, run `npm run build`. The build checks TypeScript types, validates the manifest against Sigma’s API schema, compiles the release CLI for the host architecture and creates `dist/` and `Sigma.QuickLook.zip`. Reinstall from `dist/` after making changes.

## License

The extension uses [GPL-3.0-or-later](LICENSE). The bundled CLI uses 0BSD. See `LICENSE-QuickLook-SDK` in the ZIP.
