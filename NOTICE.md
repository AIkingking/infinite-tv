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
6. 未修改任何模型协议、数据格式、存储键名（保留 `infinite-canvas:*` 前缀以保证
   与上游数据结构兼容，不属于品牌标识）。

## 商标说明

「无限TV」为本项目发行方自有品牌。上游项目名称「无限画布 / infinite-canvas」及其
标识归原作者 basketikun 所有，本项目不主张任何权利，也未暗示获得原作者背书。

## 第三方组件

本项目依赖的第三方组件（React、Electron、Vite 等）各自保留其原始许可，详见
`pnpm-lock.yaml` 及各包内的 LICENSE 文件。分发二进制时请一并保留这些声明。
