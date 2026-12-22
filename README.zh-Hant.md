# Sigma File Manager 的 QuickLook 擴充功能

[English](README.md) · [简体中文](README.zh-Hans.md) · **繁體中文**

在 Windows 上，直接從 Sigma File Manager 使用 [QuickLook](https://github.com/QL-Win/QuickLook) 預覽檔案和資料夾。本擴充功能實作了 [QuickLook #1960](https://github.com/QL-Win/QuickLook/issues/1960) 提出的需求。

## 安裝

1. 在 Windows 上安裝 QuickLook 和 Sigma File Manager 2.3.0 或更新版本。
2. 將 `Sigma.QuickLook.zip` 解壓縮至獨立的資料夾。若已在本機建置，直接使用 `dist/` 資料夾即可。
3. 在 Sigma 中開啟 **擴充功能 → ⋮ → 從資料夾安裝擴充功能**，選取同時包含 `package.json` 和 `quicklook-cli.exe` 的資料夾。

## 預覽檔案或資料夾

選取一個項目，按下 **Ctrl+Shift+Q**。也可以在右鍵選單中選擇 **使用 QuickLook 預覽**，或在命令選擇區搜尋 QuickLook。

- 保持選取同一個項目，再按一次快速鍵即可關閉預覽。
- 預覽開啟時，使用方向鍵選取其他項目即可切換預覽。

## 用空白鍵開啟 QuickLook

1. 在 Sigma 中開啟 **設定 → 快速鍵**。
2. 在 **本機快速鍵（Local shortcuts）** 下找到已指派 **Ctrl+Shift+Q** 的 QuickLook 命令。
3. 點選該命令所在的列，按下**空白鍵**。
4. 如果 Sigma 提示與內建的 **Quick View** 衝突，請點選**取代（Replace）**，將空白鍵改派給 QuickLook。若沒有衝突，請點選**儲存（Save）**。

回到 Sigma，選取一個檔案，按下**空白鍵**開啟預覽，再按一次即可關閉。此快速鍵只在 Sigma 內生效。

## QuickLook 程式路徑

擴充功能會優先連線至執行中的 QuickLook。若要指定 QuickLook 未執行時啟動哪個版本，請在擴充功能設定的 `executable` 欄位輸入完整路徑，不必加上引號，例如 `D:\Apps\QuickLook\QuickLook.exe`。

若欄位留白，擴充功能會查詢 Windows 登錄中記錄的路徑和常用的安裝目錄。若使用 Microsoft Store 版，請手動啟動 QuickLook。

## 運作方式

Sigma 透過擴充功能 API 提供所選項目的路徑。擴充功能使用 `shell` 權限執行隨附的 Rust 命令列工具，並分別傳入各個引數。只有在使用者主動要求預覽時，擴充功能才會啟動 QuickLook。

選取的項目維持不變 120 毫秒後，擴充功能會送出 `switch --from` 命令。使用通訊協定 v2 時，切換前會先確認預覽視窗仍顯示上一個項目。通訊協定 v1 只能確認命令已送出，因此擴充功能無法判斷其他應用程式是否已取代或關閉預覽。

## 建置與測試

需要 Windows、Node.js 20 或更新版本、npm、Windows PowerShell，以及適用於 Windows 的 Rust 1.70 或更新版本工具鏈。將 QuickLook 儲存庫複製到與本專案同層的目錄，或將 `QUICKLOOK_SDK_DIR` 指向 QuickLook 中包含 `rust/Cargo.toml` 和 `LICENSE` 的 `SDK` 資料夾。

```sh
npm ci
npm test
```

`npm test` 會先建置擴充功能再執行測試。若只需建置，請執行 `npm run build`。建置過程會檢查 TypeScript 型別，依據 Sigma API 規格驗證擴充功能資訊清單，為本機架構編譯發行版命令列工具，並產生 `dist/` 和 `Sigma.QuickLook.zip`。修改後請從 `dist/` 重新安裝。

## 授權條款

擴充功能採用 [GPL-3.0-or-later](LICENSE)。隨附的命令列工具採用 0BSD，詳見壓縮檔中的 `LICENSE-QuickLook-SDK`。
