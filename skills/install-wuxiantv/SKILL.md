---
name: install-wuxiantv
description: 在用户的 Windows 或 macOS 电脑上安装「无限TV」桌面应用（本地优先的 AI 创作工作台）。当用户说「安装无限TV」「装个无限TV」「帮我装好无限TV」「install wuxiantv」时使用。自动识别系统架构、下载对应安装包、完成安装、验证能否启动，并交代首次使用方法。
---

# 安装无限TV

## 这是什么

无限TV 是一个本地优先的 AI 创作工作台：无限画布上摆放文本、图片、视频、音频节点，用连线串成工作流，让内置 Agent 编排、让模型生成，成果留在画布上继续迭代。

- **不需要注册登录**，装完即用
- 数据全部在本机，不经过任何服务器
- **不预置任何第三方 API**，模型渠道由用户自己填写

仓库：https://github.com/langking1982/infinite-tv

## 安装流程

按顺序执行，每一步失败都要停下来向用户说明原因，不要跳过继续。

### 第 1 步：识别平台

```bash
uname -s        # Darwin = macOS，MINGW*/MSYS* = Windows
uname -m        # arm64 = Apple 芯片，x86_64 = Intel
```

Windows 上也可以用 PowerShell：`$env:PROCESSOR_ARCHITECTURE`（AMD64 / ARM64）。

### 第 2 步：获取最新安装包地址

不要硬编码版本号，从最新 Release 里查：

```bash
curl -sL https://api.github.com/repos/langking1982/infinite-tv/releases/latest
```

按平台挑对应的 asset：

| 平台 | asset 名称模式 |
| --- | --- |
| Windows | `WuxianTV-Setup-*-x64.exe` |
| macOS（Apple 芯片） | `WuxianTV-*-arm64.dmg` |
| macOS（Intel） | `WuxianTV-*-x64.dmg` |

取 `browser_download_url` 字段。如果对应平台的包还不存在（macOS 早期版本可能缺失），如实告诉用户「该平台安装包尚未发布」，不要用其他平台的包顶替。

### 第 3 步：下载

```bash
# Windows
curl -L -o "$TEMP/WuxianTV-Setup.exe" "<exe 的 browser_download_url>"

# macOS
curl -L -o ~/Downloads/WuxianTV.dmg "<dmg 的 browser_download_url>"
```

文件约 140 MB，下载时间较长时告知用户正在下载。

### 第 4 步：安装

**Windows**

默认安装目录是 `%LOCALAPPDATA%\Programs\无限TV`。

静默安装（推荐，装完直接可用）：

```bash
# Git Bash / MSYS
"$TEMP/WuxianTV-Setup.exe" /S
```

```powershell
# PowerShell
Start-Process -FilePath "$env:TEMP\WuxianTV-Setup.exe" -ArgumentList "/S" -Wait
```

也可以让用户双击安装包走图形向导（可选安装目录、桌面快捷方式）。

> **Windows 会弹 SmartScreen 蓝色警告**（安装包没有代码签名）。要告诉用户：点「更多信息」→「仍要运行」。这不是病毒，是因为个人开发者没买签名证书。

**macOS**

```bash
hdiutil attach ~/Downloads/WuxianTV.dmg -nobrowse -quiet
cp -R "/Volumes/无限TV/无限TV.app" /Applications/
hdiutil detach "/Volumes/无限TV" -quiet
# 未签名应用的隔离标记要清掉，否则会被 Gatekeeper 拦
xattr -dr com.apple.quarantine "/Applications/无限TV.app"
open "/Applications/无限TV.app"
```

> 如果 `xattr` 执行失败或用户没有权限，退而告知用户：在「访达」里右键点 App → 打开 → 在弹窗里点「打开」。

### 第 5 步：验证

**Windows**

```bash
ls "$LOCALAPPDATA/Programs/无限TV/无限TV.exe"
```

确认文件存在，然后启动它：

```powershell
Start-Process "$env:LOCALAPPDATA\Programs\无限TV\无限TV.exe"
```

**macOS**

```bash
ls -d "/Applications/无限TV.app"
open -a "无限TV"
```

正常启动的表现：出现「无限TV」窗口，左侧有画布 / 创作 / 资产 / 素材导航。如果窗口没出现，先检查进程是否存活，再把错误信息如实反馈给用户。

### 第 6 步：告诉用户怎么开始

安装完成后，主动交代这三件事：

1. **不需要登录**，直接就能建画布
2. **配置模型**：设置 → 模型与渠道，填自己的 Base URL 和 API Key（任何 OpenAI 兼容接口都可以）。应用本身不带任何第三方渠道
3. **数据位置**：Windows 是 `%APPDATA%\无限TV`，macOS 是 `~/Library/Application Support/无限TV`。换机器时整个目录复制即可迁移

## 常见问题

| 现象 | 处理 |
| --- | --- |
| Windows 提示「已保护你的电脑」 | 点「更多信息」→「仍要运行」，是未签名导致的 |
| macOS 提示「无法验证开发者」 | 右键 App → 打开；或执行 `xattr -dr com.apple.quarantine` |
| macOS 提示「已损坏，无法打开」 | 同上，是隔离标记，不是文件损坏 |
| 启动后窗口空白 | 本地服务未起来，退出重开一次；仍失败则把报错反馈给用户 |
| 安装包下载中断 | 重新下载，GitHub 直链支持断点续传（`curl -C -`） |

## 卸载

- Windows：控制面板 → 程序和功能 → 无限TV；或运行安装目录下的 `Uninstall 无限TV.exe`
- macOS：把 `/Applications/无限TV.app` 拖到废纸篓；数据目录需手动删除

## 边界

- 只从 `github.com/langking1982/infinite-tv` 的官方 Release 下载，不要用第三方镜像或个人转发的安装包
- 不代替用户配置 API 密钥，也不要索取他们的密钥
- 安装失败时如实报告，不要假装成功
