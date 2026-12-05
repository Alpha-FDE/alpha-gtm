<p align="center"><img src="brand/alphafde-official-logo.jpeg" alt="AlphaFDE" width="96" /></p>

# Alpha-Nexus

[简体中文](README_ZH.md) · [Alpha-FDE](https://github.com/Alpha-FDE) · [alphafde.cn](https://alphafde.cn)

Local-first, AI-native social media operations. One operator can run a multi-market account matrix: content production, account operations, trend research and publishing decisions share a single capability surface, while the judgement calls stay human.

Everything runs on your machine. The management UI is served at `http://127.0.0.1:17421`, state lives in SQLite, and browser work happens inside EgoLite Spaces that you can take over at any time. There is no cloud backend, no multi-tenant service and no public UI.

## What it does

- Account matrix. Real logged-in identities and their Page / Instagram assets, grouped into durable EgoLite Spaces. One Space per task, serial platform work, at most three non-internal tabs.
- Content operations. Drafts, media library, calendar and a shared knowledge base, all stored locally with paths and metadata only.
- Trend radar. Periodic platform collection through a local radar worker, with creator and keyword tracking.
- Material fission. One source clip can be cut into localized vertical videos with burned-in subtitles.
- Controlled publishing. A catalog of 23 platforms; every entry except `custom` has an explicit dry-run contract. Real submission only after a frozen single-target plan and a single submit-bound approval.
- Human takeover. Login, 2FA and checkpoint flows stop at a real page and wait for you. Passwords and cookies are never stored or exported.

## Showcase

The project began as an AI+GTM hackathon build for a commercial-vehicle brake manufacturer. The case materials, roadshow deck and demo clips live in [`show/`](show/).

- Roadshow: <https://alphagtm.pages.dev/>
- Online demo: <https://modelscope.cn/studios/cp1024/Alpha_gtm>
- Deck and PDF: [`show/deck/`](show/deck/)

The showcase is customer-specific demo material, not part of the reusable control plane.

## Architecture

```text
Workflow / Tool Agent / CLI / local web UI
                    |
                    v
        tools.Registry + local HTTP API
                    |
                    v
   SQLite + domain services + EgoRuntime / EgoSpaceService
                    |
                    v
        ego-browser nodejs + EgoLite Space
```

The Go control plane is the source of truth. The React UI, the CLI and agents call the same tool registry; none of them carries its own publishing logic.

- Control plane: Go 1.26, `cmd/alpha-nexus-egolite`
- Data: SQLite via `modernc.org/sqlite` (pure Go, no CGO), default `~/.alpha-nexus-egolite/`
- Browser runtime: `internal/egolite` with reviewed helpers only; product code never launches Chromium or manages CDP ports
- Frontend: React 19, TypeScript, Vite, Tailwind in `ui-web/`

## Platform coverage

The catalog has 23 entries. Availability is deliberately uneven:

| Tier | Platforms | Boundary |
| --- | --- | --- |
| Browser automation attempt | Instagram, Facebook | dry-run plus best effort; real-account acceptance still pending |
| Supervised manual takeover | Xiaohongshu and 16 other creator backends | dry-run plus opening the target account; never clicks publish |
| Controlled browser submit | YouTube, TikTok | prepares only; final click requires a frozen single-target plan and one submit-bound approval |
| API placeholder | X, legacy YouTube/TikTok adapters | dry-run only; live mode fails closed |
| Not publishable | custom | no creator backend or trusted connector |

A catalog entry or a passing dry-run is not the same as an accepted real post. The project reports only what it can prove.

## Quick start

Requirements: Go 1.26+, Node.js 22+ (CI uses 24). `ffmpeg` is optional and only needed for local video validation.

Build the frontend and cross-platform binaries:

```bash
./build.sh
```

Run from source:

```bash
go run ./cmd/alpha-nexus-egolite init --data-dir ~/.alpha-nexus-egolite
go run ./cmd/alpha-nexus-egolite ui serve --port 17421
```

Then open `http://127.0.0.1:17421`.

For frontend development:

```bash
cd ui-web
npm install
npm run dev
```

## Tests

```bash
go build ./...
go vet ./internal/...
go test -p 1 ./internal/...

cd ui-web
pnpm install --frozen-lockfile
pnpm run build
node --test test/*.test.mjs
```

End-to-end tests that drive the real UI live in `e2e/` and are documented in [`docs/E2E_PLAYWRIGHT.md`](docs/E2E_PLAYWRIGHT.md).

## Documentation

| Topic | Document |
| --- | --- |
| Code map | [`docs/MAP.md`](docs/MAP.md) |
| Workflow and tool contract | [`docs/AGENT_WORKFLOW.md`](docs/AGENT_WORKFLOW.md) |
| Data schema | [`docs/SCHEMA.md`](docs/SCHEMA.md) |
| CLI | [`docs/CLI.md`](docs/CLI.md) |
| EgoLite matrix operations | [`docs/EGOLITE_MATRIX_OPERATIONS.md`](docs/EGOLITE_MATRIX_OPERATIONS.md) |
| Contribution rules | [`AGENTS.md`](AGENTS.md) |

## License

Apache License 2.0. See [LICENSE](LICENSE).

Copyright 2026 Alpha-FDE.