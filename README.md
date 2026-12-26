<p align="center">
  <img src="apps/desktop/icon.png" width="120" alt="无限TV">
</p>

<h1 align="center">无限TV</h1>

<p align="center">
  <b>一个无限画布，把创意、模型和素材连成连续推演。</b>
</p>

<p align="center">
  本地优先 · 免登录 · 数据不出本机 · Windows 桌面版
</p>

<p align="center">
  <a href="https://github.com/langking1982/infinite-tv/releases"><img src="https://img.shields.io/github/v/release/langking1982/infinite-tv?style=flat-square&label=release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-f97316?style=flat-square" alt="License"></a>
  <a href="https://github.com/langking1982/infinite-tv/issues"><img src="https://img.shields.io/badge/issues-welcome-2b6de8?style=flat-square" alt="Issues"></a>
</p>

---

## 这是什么

无限TV 是一款面向 AI 创作的工作台。核心是一张**无限画布**：你在上面摆放文本、图片、视频、音频节点，用连线把它们串成工作流，让 Agent 帮你编排，让模型按流程生成，结果留在画布上继续迭代。

它不是"输入一句话等一张图"的工具，而是让创作过程**可复用、可回溯、可继续编辑**的地方。

## 功能

| 模块 | 说明 |
| --- | --- |
| 无限画布 | 拖拽、缩放、小地图、框选多选、连线高亮、撤销重做、浅色/深色主题 |
| 节点 | 文本 / 图片 / 视频 / 音频 / 分组，支持上下游连线作为生成参考 |
| 图片工作流 | 文生图、参考图编辑、局部重绘、多图对比、素材复用 |
| 视频生成 | 文生视频、图生视频，原生播放器预览 |
| 创作助手 | 内置 Agent，读取画布状态、按你的目标建节点连流程、批量执行 |
| 素材与资产 | 个人资产库、提示词库、画布历史、项目批量管理 |
| 模型渠道 | 任意 OpenAI 兼容接口，可配置多套渠道与模型 |
| 插件 | 可扩展节点类型、时间线工具、导出格式 |

## 安装

从 [Releases](https://github.com/langking1982/infinite-tv/releases) 下载最新的 `无限TV-v*-win32-x64.zip`。

1. 解压 `无限TV-win32-x64.zip`
2. 双击 `无限TV.exe`
3. 首次打开直接进入本地工作区，**不需要注册或登录**

数据默认保存在 `%APPDATA%\无限TV`，项目、画布、素材都在这台机器上。

## 配置模型渠道

打开 **设置 → 模型与渠道**，添加渠道时填 Base URL 与密钥即可。

以本机 `muse2api`（把 Muse 网页版额度封装成 OpenAI 兼容接口）为例：

```
Base URL: http://127.0.0.1:18610/v1
API Key:  <你的 muse2api 密钥>
模型:     muse-image（图片）/ muse-video（视频）/ muse-spark（文本）
```

任何兼容 OpenAI 协议的中转站、官方 API 都能同样接入。

## 从源码构建

环境要求：Node.js 22+、pnpm 12+。

```bash
pnpm install
pnpm build:desktop
```

产物在 `apps/desktop/dist/无限TV-win32-x64/`。

若 Electron 二进制下载失败，设置国内镜像后重试：

```bash
export ELECTRON_MIRROR="https://cdn.npmmirror.com/binaries/electron/"
export ELECTRON_CACHE="G:\\electron-cache"
pnpm build:desktop
```

## 许可与衍生声明

本项目基于 [basketikun/infinite-canvas](https://github.com/basketikun/infinite-canvas)（MIT License，Copyright (c) 2026 basketikun）衍生开发，基版本 commit `d9394509`。

上游 MIT 许可全文保留在 [`LICENSE`](LICENSE)，版权声明未被移除。相对上游的修改内容（品牌重命名、图标替换、助手人设、导出命名）逐条列在 [`NOTICE.md`](NOTICE.md)。

「无限TV」为本项目发行方自有品牌，与原项目及其作者无隶属关系，也未暗示获得其背书。

---

<p align="center">
  <sub>Built on the shoulders of <a href="https://github.com/basketikun/infinite-canvas">infinite-canvas</a> · MIT</sub>
</p>
