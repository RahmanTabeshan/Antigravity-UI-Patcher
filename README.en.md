# Antigravity Font Manager (`antigravity-font-manager`)

[نسخه فارسی (README.md)](README.md)

A lightweight local tool to customize Persian/Arabic UI typography and chat direction in the **Antigravity desktop app** (with automatic backup and one-click restore), featuring both a local Web GUI and a CLI.

![Antigravity Font Manager GUI](docs/gui-preview.png)

## Features

- **Global UI Font + Conversation-Only Sizing & Line Height:** Applies your chosen font family across the Antigravity desktop interface (while preserving code blocks, inline code, embedded editor, terminal, and icons), and scopes custom font size (`8px`–`72px`) and line height (`1.2`–`2.4`) strictly to the conversation window.
- **Live Font Weight Preview & Selection:** Inspect and select all available weights (`Regular`, `Medium`, `SemiBold`, `Bold`, etc.) directly inside the live preview (`--weight` in CLI).
- **Independent Conversation & Input Direction (`LTR` / `Auto` / `RTL`):** Set `Default`, smart bidirectional `Auto (dir="auto")`, or `RTL` separately for the conversation pane and the chat input box while keeping code blocks LTR.
- **Update Detection & Running Check:** Automatically detects when a re-patch is required, includes an in-GUI GitHub Releases update checker for the tool itself, and prevents patching while the **Antigravity** app is running.
- **Safe Backup & Restore:** Saves a backup before patching and supports full one-click restoration at any time.

> [!IMPORTANT]
> **Note:** After every update of the **Antigravity** desktop app, you need to re-run the patch.

---

## Prerequisites & Quick Start

> [!IMPORTANT]
> **Mandatory Prerequisite:** **[Node.js](https://nodejs.org/) v18 or higher** must be installed on your system.

### Option 1: Portable Package ZIP (Pre-bundled dependencies, no `npm install` needed)
If you downloaded `Antigravity-UI-Patcher-v...-portable.zip` from Releases (lightweight archive without `node.exe`, with required packages pre-installed for offline use):
1. Ensure **Node.js 18+** is installed on your machine.
2. Extract the ZIP archive and **close Antigravity completely**.
3. Double-click `Antigravity-UI-Patcher.vbs` on Windows (or run `npm run gui`).

### Option 2: Run from Source (Consent-Prompt Install or `npx`)
```bash
git clone https://github.com/RahmanTabeshan/Antigravity-UI-Patcher.git
cd Antigravity-UI-Patcher
npm install   # optional: if skipped, the tool asks permission before installing the required package
npm run gui
```
> If you launch `Antigravity-UI-Patcher.vbs` or `node font-patcher.js` without running `npm install`, the tool prompts for permission to install the required package before patching (CLI also supports `--yes` or `--use-npx`).

---

## CLI Usage

```bash
# List bundled fonts and available weights
node font-patcher.js --list

# Inspect patch status and running Antigravity process
node font-patcher.js --status

# Apply font, weight, size, line-height, and auto bidirectional layout
node font-patcher.js --font=Vazirmatn --weight=500 --size=15 --line-height=1.65 --rtl=auto --input-rtl=auto

# Restore original Antigravity state from backup
node font-patcher.js --restore

# Show tool version and patch schema version
node font-patcher.js --version
```

Run `node font-patcher.js --help` for the complete list of options.

---

## Bundled Fonts & Custom Fonts

All bundled fonts are free and open-source under the **SIL Open Font License 1.1**:
- **Vazirmatn** (`400, 500, 600, 700`)
- **Estedad** (`400, 500, 600, 700`)
- **IBMPlexSansArabic** (`400, 500, 600, 700`)
- **Mikhak** (`400, 500, 600, 700`)
- **NotoSansArabic** (`400, 500, 600, 700`)
- **Sahel** (`400, 600, 700`)
- **Samim** (`400, 500, 700`)
- **Shabnam** (`400, 500, 700`)

To add your own licensed font (e.g., commercial fonts you own a license for), place its `.ttf`/`.otf` files inside `fonts/<FontName>/` and click **Refresh / Update (`به‌روزرسانی`)** in the GUI.

---

## Testing & Building Portable Package

```bash
# Run syntax checks and full integration tests
npm test

# Build lightweight offline-ready ZIP (pre-bundled package) inside release/
npm run build:portable
```

## License

Source code is licensed under the [MIT License](LICENSE). Font files in `fonts/` are licensed under the **SIL Open Font License 1.1** by their respective authors.
