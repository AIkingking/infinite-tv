# NOTICE — 无限TV 衍生声明

本项目「无限TV」是以下开源项目的**衍生作品**，依据 MIT License 取得授权。

## 上游项目

| 项目 | 地址 | 许可 | 版权 |
| --- | --- | --- | --- |
| infinite-canvas（无限画布） | https://github.com/basketikun/infinite-canvas | MIT | Copyright (c) 2026 basketikun |
| Base version | v1.1.0 | | |
| Base commit | `d9394509c07984443a1d09faab726942d3bb13fa` | | |

上游的 MIT 许可全文保留在本仓库 `LICENSE` 文件中，未做任何修改。根据 MIT 条款，
本衍生产品保留原作者版权声明与许可声明，并可在保留上述声明的前提下用于商业用途、
闭源分发与再许可。

## 本项目所做的修改

相对上游 `d9394509` 版本，本项目修改如下：

1. **品牌重命名**：产品名、窗口标题、应用标识、首页与侧栏文案由「无限画布 / infinite-canvas」
   改为「无限TV」，用于自有品牌发行。
2. **Logo 替换**：`packages/workbench/public/logo.svg` 替换为「无限TV」标识
   （TV 外框 + 无限符号）。
3. **助手人设调整**：内置 Agent 系统提示词中的自我称谓同步为「无限TV 助手」。
4. **导出命名**：画布导出默认文件名同步为新品牌。
5. **发行说明与合规文件**：新增本 NOTICE 与品牌 README。
6. **移除预置第三方 API 渠道**：上游内置的 12 个赞助商渠道（坤肉AI、ModelGo、APIMart、
   Atlas Cloud、秘塔科技、88API、无限星河AI、优云智算、卡拉 Khala、PackyCode、Klong、
   HeyRoute）及其图片资源、UI 选择器全部移除。模型渠道完全由用户自行配置，本项目不预置
   任何第三方服务，也不含任何推广参数。
7. **移除上游专属内容**：上游文档站（`apps/docs`）、上游 CI 工作流（`.github/workflows`，
   均指向 `ghcr.io/basketikun/*`）、上游 AI 插件配置（`agent-plugins`）、上游更新日志与
   README 存档一并移除。
8. **版本检查指向自有仓库**：应用内「检查更新」与更新日志的拉取地址由上游仓库改为本项目
   仓库；内置 GitHub 按钮同样指向本项目。
9. **数据目录与格式标识品牌化**：本地工作区目录由 `~/.infinite-canvas` 改为 `~/.wuxiantv`，
   日志文件名同步改为 `wuxiantv-*.log`；素材导出、应用同步、配置文件、工作存档的格式标识
   字段由 `infinite-canvas` 改为 `wuxiantv`；MCP 服务名同步改为 `wuxiantv`。
   唯一例外：`local-proxy.ts` 中用于校验本地代理响应的协议字段保留原值，因为该字段由
   第三方包 `@basketikun/canvas-proxy` 定义，改动会导致代理功能失效。
10. **未修改的部分**：模型协议、调用脚本的调用方式、画布的存储结构均未改动。

## 商标说明

「无限TV」为本项目发行方自有品牌。上游项目名称「无限画布 / infinite-canvas」及其
标识归原作者 basketikun 所有，本项目不主张任何权利，也未暗示获得原作者背书。

## 第三方组件

本项目依赖的第三方组件（React、Electron、Vite 等）各自保留其原始许可，详见
`pnpm-lock.yaml` 及各包内的 LICENSE 文件。分发二进制时请一并保留这些声明。
