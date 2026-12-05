<p align="center"><img src="brand/alphafde-official-logo.jpeg" alt="AlphaFDE" width="96" /></p>

# Alpha-Nexus

[English](README.md) · [Alpha-FDE](https://github.com/Alpha-FDE) · [alphafde.cn](https://alphafde.cn)

本地优先的 AI 社媒运营控制台。一个人可以跑多市场账号矩阵：内容生产、账号运营、趋势调研和发布决策共用同一套能力面，需要判断的事仍然交给人。

所有东西都跑在本机。管理界面在 `http://127.0.0.1:17421`，状态存在 SQLite，浏览器操作发生在 EgoLite Space 里，你随时可以接管。没有云后台，没有多租户服务，也不把界面暴露到公网。

## 能做什么

- 账号矩阵。真实的登录身份及其 Page / Instagram 资产，归拢到持久 EgoLite Space。一个任务一个 Space，平台操作串行，最多三个非内部标签页。
- 内容运营。草稿、素材库、日历与共享知识库都在本地，数据库只存路径和元数据。
- 趋势雷达。本地 radar worker 周期性采集平台数据，跟踪创作者与关键词。
- 素材裂变。一条原片可以切成多条本地化竖屏成片，字幕直接烧好。
- 受控发布。23 项平台目录，除 `custom` 外都有显式 dry-run 契约；真实提交必须先冻结单目标计划，再做一次 submit-bound 审批。
- 人工接管。登录、2FA、checkpoint 一律停在真实页面等人处理。密码和 Cookie 从不存储、不导出。

## 示例

项目最初是面向商用车刹车片企业的 AI+GTM 黑客松作品。案例材料、路演稿与演示片段在 [`show/`](show/)。

- 路演页：<https://alphagtm.pages.dev/>
- 在线体验：<https://modelscope.cn/studios/cp1024/Alpha_gtm>
- PPT / PDF：见 [`show/deck/`](show/deck/)

示例是客户专属演示材料，不属于可复用的控制面。

## 架构

```text
Workflow / Tool Agent / CLI / 本地 Web 界面
                    |
                    v
        tools.Registry + 本地 HTTP API
                    |
                    v
   SQLite + domain services + EgoRuntime / EgoSpaceService
                    |
                    v
        ego-browser nodejs + EgoLite Space
```

Go 控制面是唯一真源。React 界面、CLI 和 Agent 调用同一个 Tool Registry，谁都不写独立发布逻辑。

- 控制面：Go 1.26，入口 `cmd/alpha-nexus-egolite`
- 数据：SQLite（`modernc.org/sqlite`，纯 Go，无 CGO），默认 `~/.alpha-nexus-egolite/`
- 浏览器运行时：`internal/egolite`，只调用已审核 helper；产品代码不启动 Chromium，也不管理 CDP 端口
- 前端：React 19、TypeScript、Vite、Tailwind，位于 `ui-web/`

## 平台覆盖

平台目录共 23 项，能力刻意分档：

| 能力档 | 平台 | 边界 |
| --- | --- | --- |
| 浏览器自动化尝试 | Instagram、Facebook | dry-run + best-effort；真实账号验收尚未完成 |
| 安全人工接管 | 小红书等 17 个创作后台 | dry-run + 打开目标后台；不自动点击发布 |
| 受控浏览器提交 | YouTube、TikTok | 只做准备；最终点击必须冻结单目标计划并做一次 submit-bound 审批 |
| API 占位 | X、YouTube/TikTok legacy adapter | 仅 dry-run；live 固定 fail-closed |
| 不可发布 | custom | 无创作后台或可信 Connector |

目录里有条目、dry-run 能过，都不等于真实平台已验收。项目只报告拿得出证据的部分。

## 快速开始

环境要求：Go 1.26+，Node.js 22+（CI 使用 24）。`ffmpeg` 可选，只有本地视频校验需要。

构建前端与跨平台二进制：

```bash
./build.sh
```

从源码运行：

```bash
go run ./cmd/alpha-nexus-egolite init --data-dir ~/.alpha-nexus-egolite
go run ./cmd/alpha-nexus-egolite ui serve --port 17421
```

然后打开 `http://127.0.0.1:17421`。

前端开发：

```bash
cd ui-web
npm install
npm run dev
```

## 测试

```bash
go build ./...
go vet ./internal/...
go test -p 1 ./internal/...

cd ui-web
pnpm install --frozen-lockfile
pnpm run build
node --test test/*.test.mjs
```

驱动真实界面的端到端测试在 `e2e/`，说明见 [`docs/E2E_PLAYWRIGHT.md`](docs/E2E_PLAYWRIGHT.md)。

## 文档

| 主题 | 文档 |
| --- | --- |
| 代码地图 | [`docs/MAP.md`](docs/MAP.md) |
| 工作流与 Tool 契约 | [`docs/AGENT_WORKFLOW.md`](docs/AGENT_WORKFLOW.md) |
| 数据 Schema | [`docs/SCHEMA.md`](docs/SCHEMA.md) |
| CLI | [`docs/CLI.md`](docs/CLI.md) |
| EgoLite 矩阵操作 | [`docs/EGOLITE_MATRIX_OPERATIONS.md`](docs/EGOLITE_MATRIX_OPERATIONS.md) |
| 贡献规则 | [`AGENTS.md`](AGENTS.md) |

## 许可证

Apache License 2.0，见 [LICENSE](LICENSE)。

Copyright 2026 Alpha-FDE.