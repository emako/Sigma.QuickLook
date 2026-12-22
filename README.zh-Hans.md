# Sigma File Manager 的 QuickLook 扩展

[English](README.md) · **简体中文** · [繁體中文](README.zh-Hant.md)

在 Windows 上，直接从 Sigma File Manager 使用 [QuickLook](https://github.com/QL-Win/QuickLook) 预览文件和文件夹。本扩展实现了 [QuickLook #1960](https://github.com/QL-Win/QuickLook/issues/1960) 提出的功能。

## 安装

1. 在 Windows 上安装 QuickLook 和 Sigma File Manager 2.3.0 或更高版本。
2. 将 `Sigma.QuickLook.zip` 解压到独立文件夹。如果是本地构建，直接使用 `dist/` 文件夹。
3. 在 Sigma 中打开 **扩展 → ⋮ → 从文件夹安装扩展**，选择同时包含 `package.json` 和 `quicklook-cli.exe` 的文件夹。

## 预览文件或文件夹

选中一个项目，按 **Ctrl+Shift+Q**。也可以在右键菜单中选择 **使用 QuickLook 预览**，或在命令面板中搜索 QuickLook。

- 保持选中同一项，再按一次快捷键即可关闭预览。
- 预览打开时，用方向键选择其他项目即可切换预览。

## 用空格键打开 QuickLook

1. 在 Sigma 中打开 **设置 → 快捷键**。
2. 在 **本地快捷键（应用范围）** 下找到绑定了 **Ctrl+Shift+Q** 的 QuickLook 命令。
3. 点击该命令所在行，按下**空格键**。
4. 如果 Sigma 提示与内置的“在快速查看窗口中打开 / 关闭所选文件”冲突，点击**替换**，将空格键绑定到 QuickLook。如果没有冲突，点击**保存**。

回到 Sigma，选中一个文件，按**空格键**打开预览，再按一次即可关闭。此快捷键仅在 Sigma 内生效。

## QuickLook 程序路径

扩展优先连接正在运行的 QuickLook。如果要指定 QuickLook 未运行时启动哪个版本，请在扩展设置的 `executable` 中填写完整路径，无需引号，例如 `D:\Apps\QuickLook\QuickLook.exe`。

留空时，扩展会查找 Windows 注册表中记录的路径和常用安装目录。使用 Microsoft Store 版时，请手动启动 QuickLook。

## 工作原理

Sigma 通过扩展 API 提供选中项的路径。扩展使用 `shell` 权限运行随附的 Rust 命令行工具，并分别传入各个参数。只有主动请求预览时，扩展才会启动 QuickLook。

选中项保持不变 120 毫秒后，扩展会发送 `switch --from` 命令。使用协议 v2 时，切换前会先确认预览窗口仍显示上一项。协议 v1 只能确认命令已发送，因此扩展无法判断其他应用是否已替换或关闭预览。

## 构建和测试

需要 Windows、Node.js 20 或更高版本、npm、Windows PowerShell 和适用于 Windows 的 Rust 1.70 或更高版本工具链。将 QuickLook 仓库克隆到本项目的同级目录，或将 `QUICKLOOK_SDK_DIR` 指向 QuickLook 中包含 `rust/Cargo.toml` 和 `LICENSE` 的 `SDK` 文件夹。

```sh
npm ci
npm test
```

`npm test` 会先构建扩展再运行测试。只需构建时，运行 `npm run build`。构建过程会检查 TypeScript 类型，根据 Sigma API 规范验证扩展清单，为本机架构编译发布版命令行工具，并生成 `dist/` 和 `Sigma.QuickLook.zip`。修改后请从 `dist/` 重新安装。

## 许可证

扩展采用 [GPL-3.0-or-later](LICENSE)。随附的命令行工具采用 0BSD，详见压缩包中的 `LICENSE-QuickLook-SDK`。
