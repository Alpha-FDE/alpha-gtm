# Open Source Readiness

审计日期：2026-11-29。范围：`AlphaFDE/alpha-gtm` 当前 `main` 工作树与 Git 历史。原则：不删除远端分支；不在报告中复述任何密钥或个人信息明文，只记录路径、行号与类型。

## 结论

- 未发现可用的真实密钥。测试代码里的 `sk-*` 均为占位值，且都用于“不得泄漏”的反向断言。
- 发现并已从当前工作树移除真实联系方式（手机号、个人邮箱）与原始账号抓取数据；相关代码、文档、演示数据均已脱敏。
- 已修复代码与文档中的本机绝对路径，改为相对路径或环境变量。
- 已删除 Agent 会话元数据与重复视频副本；当前工作树减少约 46 MB 重复媒体。
- Go 与前端 CI 已在本机跑通；前端构建通过。
- 仍需一次历史重写：被删除的个人信息与原始账号数据仍存在于旧提交中。`.git` 约 257 MB，大文件历史也需要同一次重写处理。

## 1. 安全与隐私

### 1.1 个人信息（修复前位置，已脱敏或删除）

| 类型 | 位置 | 处理 |
| --- | --- | --- |
| 手机号 / WhatsApp | `hackathon/docs/KOOYING_OVERSEAS_MEDIA_AUDIT.md:12,14,22,40` | 替换为 `[已脱敏]` |
| 手机号 / 个人邮箱 | `hackathon/docs/TIKTOK_ACCOUNTS_AUDIT_REPORT.md:3,17-20,33,36,42,111,125,129,135` | 替换为 `[已脱敏]`，移除本机 `file://` 截图链接 |
| 手机号 | `hackathon/materials/videos/manifest.json:15` | 文件随重复视频目录删除；源文件已脱敏 |
| 手机号 | `internal/agenthub/guanying_preset.go:117,146,314,321,348` | 替换为 `[已脱敏]` |
| 手机号 / 个人邮箱 | `internal/guanying/guanying.go:1679,1680,1731,1871` | 替换为 `[已脱敏]` |
| 手机号 | `ui-web/public/demo/radar-real.json`（多处）、`internal/ui/dist/demo/radar-real.json`（生成副本） | 替换为 `[已脱敏]` |
| 手机号 | `ui-web/src/components/GuanyingWorkspaceViews.tsx`、`ui-web/public/guanying-videos/manifest.json`、`internal/ui/dist` 对应副本 | 替换为 `[已脱敏]` |
| 真实账号抓取数据 | `hackathon/docs/tiktok_accounts_data.json`、`hackathon/docs/tiktok_accounts_raw.json` | 从仓库删除；含主页 Bio、联系方式与本机截图路径 |

### 1.2 本机绝对路径（已修复）

| 位置 | 处理 |
| --- | --- |
| `internal/guanying/guanying.go:1263,1276` | 移除硬编码工作区路径；新增 `ALPHA_NEXUS_BRAND_SITE_DIR` 覆盖，默认回落到 `./web` |
| `internal/cli/feishu_commands.go:89` | 默认目录改为相对路径 `output/content-base` |
| `web/scripts/unpack_and_build_assets.py:23-24` | 改为 `DRUM_ZIP` / `DISC_ZIP` 环境变量，默认 `web/assets/source/` |
| `docs/REACHER_COLLECTION_RUNBOOK.md:12,19` | 改为 `./bin/alpha-nexus-egolite` |
| `docs/SCHEMA.md:331`、`docs/archive/**`、`memory/evolution/archive/**` | 用户目录改为 `~` |
| `plugins/alpha-nexus-creation/README.md:66,107` | 改为仓库相对路径与通用占位路径 |
| `show/alphagtm/DEPLOY.md:26-27` | 改为仓库相对路径 |

测试中的 `/Users/albert/...` 字符串保留，它们是“拒绝绝对路径 / 防泄漏”的安全用例输入，不指向真实文件：

- `internal/agenthub/bots_test.go:97,304,305`
- `internal/agenthub/service_test.go:1178`
- `internal/agenthub/workspace_activity_test.go:156-157`
- `internal/egolite/creator_metrics_test.go:1218`
- `internal/radar/worker_install_darwin_test.go:76`
- `internal/ui/agent_hub_handlers_test.go:221`

### 1.3 密钥扫描

全仓当前工作树与 Git 历史均未发现真实凭据。仅存在测试占位键，类型均为 `sk-test-*` / `sk-live-*` 假值，用于断言日志与错误响应不得回显密钥：

- `internal/imagegen/client_test.go:41,307,329`
- `internal/llm/gateway_test.go:37,52,89`
- `internal/ui/ai_image_generate_test.go:55,92,166,172,187,237`
- `internal/ui/ai_image_handlers_test.go:602,610,619`
- `internal/agenthub/tool_call_history_test.go:132,141`

### 1.4 Agent 会话元数据（已删除）

- `.box-agent/task-registry/tasks/*.json`：本地 Agent 任务记录，无密钥。
- `.claude/launch.json`：本机端口配置。
- `.git_memory.md`：自动提交账本，含本机工作流描述。

`memory/`（ADR 与工程经验）保留：内容为架构决策，未发现凭据；其中历史本机路径已改为 `~`。

`CUSTOMER.md` 复查：内容为 PLEIAD 理想客户画像与产品策略，不含客户名称、联系方式或个人信息。它属于内部策略文档，是否公开由维护者决定；本次保留，未发现必须移除的内容。

## 2. 仓库体积

当前 Git 跟踪文件 2308 个，跟踪内容约 342 MB，`.git` 约 257 MB。

### 2.1 跟踪体积最大的顶层目录

| 目录 | 跟踪体积 | 说明 |
| --- | ---: | --- |
| `web/` | 189.5 MB | 冠英独立站与产品图库；客户专属素材 |
| `internal/` | 57.3 MB | 其中 `internal/ui/dist` 约 49.9 MB，为嵌入的 React 构建快照 |
| `ui-web/` | 49.9 MB | 其中 `public/guanying-videos` 约 26 MB，为前端演示视频 |
| `show/` | 34.3 MB | 路演 PPT、海报、落地页快照 |
| `dist/` | 5.2 MB | `go:embed` 使用的品牌与平台静态资源，非构建临时产物 |
| `cmd/` | 4.3 MB | 入口与资源 |

### 2.2 跟踪体积最大的文件

| 文件 | 大小 |
| --- | ---: |
| `ui-web/public/guanying-videos/sophia-tk-source-factory-truck-56s.mp4` | 9.7 MB |
| `internal/ui/dist/guanying-videos/sophia-tk-source-factory-truck-56s.mp4` | 9.7 MB |
| `web/assets/products/drum/解放途威后B-冠英之星/3db5b5a13fe12c0634cd5a2dcbbe3ba.png` | 5.0 MB |
| `ui-web/public/guanying-videos/sophia-dy-canton-fair-shipping-31s.mp4` | 4.1 MB |
| `internal/ui/dist/guanying-videos/sophia-dy-canton-fair-shipping-31s.mp4` | 4.1 MB |
| `web/assets/products/drum/重汽汕德卡后/重汽汕德卡后.png` | 4.0 MB |
| `web/assets/products/disc/5200、5300/5200.5300.mp4` | 3.9 MB |
| `web/assets/products/drum/重汽汕德卡后/重汽汕德卡后-1.png` | 3.8 MB |
| `show/alphagtm/deploy/index.html` | 3.6 MB |
| `show/deck/alphaGTM-huzhou.pptx` | 3.5 MB |

### 2.3 本次已清理的重复媒体

同一批视频此前存在四份副本。本次保留 `ui-web/public/guanying-videos/` 作为唯一源，删除：

- `show/video/`（约 20 MB）
- `hackathon/materials/videos/`（约 20 MB）
- `show/alphagtm/assets/sophia-workshop-{fr,id}-local-clean.mp4`（约 6 MB，保留 `-web.mp4` 版本）

`internal/ui/dist/guanying-videos/` 仍保留一份，原因是该目录通过 `go:embed all:dist` 编进二进制，直接 `go build` 时需要可服务的演示视频。

## 3. 构建产物与生成文件

| 路径 | 状态 | 判断 |
| --- | --- | --- |
| `internal/ui/dist/` | 被跟踪，约 49.9 MB | Go 服务通过 `go:embed` 嵌入；当前 CI 在 `go build` 前不构建前端，因此必须保留。长期建议改为 CI 先构建前端并忽略该目录 |
| `dist/` | 被跟踪，约 5.2 MB | 品牌、平台、浏览器资源，不是临时产物，保留 |
| `ui-web/dist/` | 已忽略 | 前端构建中间产物，正确 |
| `release/` | 已忽略 | `build.sh` 输出，正确 |
| `show/alphagtm/deploy/index.html` | 被跟踪，3.6 MB | 单文件部署快照，含内联资源；可移到 release 或文档附件 |
| `web/assets/` | 被跟踪，约 189 MB | 客户产品素材；不建议继续放在产品主仓，见第 6 节 |

`.gitignore` 已去重整理，保留 `go:embed` 所需的 `dist/` 例外。

## 4. CI 修复与验证

### 4.1 Go 侧修复

- `internal/egolite/manual_publish_contract_test.go`：生成脚本改走 stdin，规避 Linux `E2BIG`。
- `internal/agenthub/providers.go`、`internal/egolite/runtime.go`：为子进程设置 `WaitDelay`，避免孙进程占用管道导致超时。
- `internal/db/radar_creator_comparison_test.go`：时间样本移出宿主本地日边界，消除时区漂移。
- `internal/media/media.go` 新增 `VideoProbeAvailable()`；视频相关测试在缺少 `ffprobe` 时跳过。
- `.github/workflows/ci.yml`：Go job 安装 `ffmpeg`（提供 `ffprobe`）。
- `internal/ui` 多处测试改为读取真实基线 / 动态 ID，兼容服务端种子数据与知识库增量。
- 前端源码契约测试同步到当前组件实现（BotRail 分组、工作区面板、Provider 展示等）。

### 4.2 本地验证

前端（`ui-web/`）：

```text
node --test test/*.test.mjs   -> 377 passed, 0 failed
pnpm run build                -> built successfully
```

Go（仓库根目录）：

```text
go build ./...                        -> pass
go vet ./internal/...                 -> pass
go test -p 1 -count=1 ./internal/...  -> 52 个有测试的包全部 ok，exit 0
```

## 5. PR #1 处理结论

`feat/anti-ai-flavor` 的源码改动已进入 `main`，且 `main` 更新。继续合并 PR #1 会把旧实现带回主线。本次不修改该远端分支、不删除分支；有效改动已在从 `main` 切出的干净分支提交。建议维护者在确认后关闭 PR #1，并标注 superseded。

## 6. 后续建议（按优先级）

1. P0：重写 Git 历史，清除旧提交中的手机号、个人邮箱与 `tiktok_accounts_*.json`。当前 HEAD 已干净，但历史仍可检出。需要协调所有协作者重新克隆，并 force-push。
2. P1：同一次历史重写中处理大文件。`.git` 约 257 MB，主要由 `web/assets`、重复视频与 `internal/ui/dist` 构成；可迁移到 Git LFS 或 release 附件。
3. P2：把 `web/`（客户独立站与产品图库）拆到独立仓库或私有演示仓。它不适合作为通用产品主仓的默认内容。
4. P3：让 CI 先构建 `ui-web`，再把 `internal/ui/dist` 改为生成目录，避免每次提交都携带构建快照。
5. P4：`show/` 中的 PPT、海报与单文件部署页可移入 release 附件，仓库只保留轻量截图。

## 7. 许可证

新增 `LICENSE`（Apache License 2.0，Copyright 2026 Alpha-FDE），与 Alpha-FDE 组织其他仓库一致。