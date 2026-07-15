# 🐟 Moyu - Windows 摸鱼神器

一个透明窗口网页浏览器，让你在工作时也能偷偷浏览网页！

## ✨ 功能特性

- **透明窗口** - 支持自定义窗口透明度，融入背景
- **鼠标感应透明** - 鼠标移出窗口时自动变为完全透明，移入时恢复
- **多标签页** - 支持多个网页同时浏览，标签页可切换和关闭
- **伪装模式** - 一键切换为 Excel、VS Code、Notepad++、Outlook 等应用图标和标题
- **窗口控制** - 支持最小化、最大化、还原、拖拽移动和调整大小
- **网页导航** - 支持前进、后退、刷新、地址栏输入
- **始终置顶** - 窗口可以始终保持在最顶层
- **老板键** - 全局快捷键一键隐藏/显示窗口

## 🛠️ 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | Electron | ^31.0.0 |
| 前端 | React | ^18.2.0 |
| 类型安全 | TypeScript | ^5.0.4 |
| 构建工具 | Vite | ^4.5.5 |
| 状态管理 | Zustand | ^4.5.0 |
| 样式框架 | TailwindCSS | ^3.3.6 |
| 打包工具 | electron-builder | ^24.9.1 |

## 📥 下载

如果你只是想使用这个应用而不想自己构建，可以直接下载预编译的可执行文件：

1. 前往 [Releases](https://github.com/DiCaprio17/moyu/releases) 页面
2. 下载最新版本的 `Moyu.exe`
3. 双击运行即可（无需安装）

> **提示**：`Moyu.exe` 是一个独立的可移植程序，你可以将它放在任何位置，甚至 U 盘里随身携带。

## 📦 快速开始

### 环境要求

- Node.js >= 18.x
- npm >= 9.x

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 打包为可执行文件

```bash
# 打包全部（portable + 安装包）
npm run pack

# 仅打包 portable 版（推荐）
npm run pack:portable

# 仅打包文件夹
npm run pack:dir
```

打包结果位于 `dist-release/` 目录：
- `dist-release/Moyu.exe` - 可移植版（独立单文件）
- `dist-release/win-unpacked/` - 解压版
- `dist-release/Moyu Setup 1.0.0.exe` - NSIS 安装包

## 📁 项目结构

```
moyu/
├── electron/              # Electron 主进程代码
│   ├── main.ts            # 入口文件
│   ├── window-manager.ts  # 窗口管理（创建、尺寸、透明度、鼠标检测）
│   ├── config-manager.ts  # 配置文件读写
│   ├── tray-manager.ts    # 系统托盘管理
│   ├── shortcut-manager.ts# 全局快捷键管理
│   └── camouflage-manager.ts # 伪装模式管理
├── preload/               # 预加载脚本
│   └── preload.ts         # 暴露安全的 API 给渲染进程
├── src/                   # React 渲染进程代码
│   ├── components/        # UI 组件
│   │   ├── TabBar.tsx     # 标签栏（含新建标签页按钮）
│   │   ├── AddressBar.tsx # 地址栏（Ctrl+L 呼出）
│   │   ├── WebViewer.tsx  # 网页视图（webview 容器）
│   │   ├── ControlPanel.tsx # 控制面板（透明度、窗口大小、伪装等）
│   │   └── SettingsPanel.tsx # 设置面板
│   ├── App.tsx            # 主应用组件
│   ├── stores/            # 状态管理
│   │   └── appStore.ts    # Zustand 全局状态
│   ├── hooks/             # 自定义 Hooks
│   ├── utils/             # 工具函数
│   └── styles/            # 样式文件
├── resources/             # 资源文件
│   └── icons/             # 应用图标、伪装图标
├── electron-builder.json  # electron-builder 打包配置
├── vite.config.ts         # Vite 配置（含 Electron 插件）
├── tailwind.config.js     # TailwindCSS 配置
├── tsconfig.json          # TypeScript 配置
└── package.json
```

## 🎮 使用说明

### 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + L` | 打开地址栏 |
| `Ctrl + T` | 新建标签页 |
| `Ctrl + W` | 关闭当前标签页 |
| `Ctrl + 1/2/3/4` | 切换窗口预设大小（迷你/小/中/大） |
| `Alt + Up/Down` | 调整窗口透明度 |
| `Alt + \` | 老板键（隐藏/显示窗口） |
| `F5` | 刷新当前页面 |

### 伪装模式

支持以下伪装图标和标题：
- **Excel** - Microsoft Excel - Book1.xlsx
- **VS Code** - main.py - Project - Visual Studio Code
- **Notepad++** - new 1 - Notepad++
- **Outlook** - Inbox - Outlook

点击控制面板的伪装按钮切换。

### 鼠标感应透明

开启后：
- 鼠标在窗口内 → 按照设置的背景透明度和内容透明度显示
- 鼠标移出窗口 → 完全透明（opacity = 0%）

### 窗口尺寸预设

| 预设 | 尺寸 | 快捷键 |
|------|------|--------|
| 迷你 | 300 × 200 | Ctrl + 1 |
| 小窗 | 400 × 300 | Ctrl + 2 |
| 中窗 | 600 × 450 | Ctrl + 3 |
| 大窗 | 800 × 600 | Ctrl + 4 |

## ⚙️ 配置说明

配置文件存储在 `%APPDATA%/moyu/config.json`，支持以下选项：

- **窗口透明度** - 设置默认窗口背景透明度（0%~100%）
- **内容透明度** - 设置网页内容区域透明度（0%~100%）
- **鼠标感应透明** - 开启/关闭自动透明功能
- **始终置顶** - 窗口是否始终在最顶层
- **书签** - 快速访问的网站列表
- **窗口大小预设** - 上次使用的窗口尺寸

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

🐟 摸鱼快乐！
