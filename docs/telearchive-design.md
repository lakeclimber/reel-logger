# Reel Logger Telearchive — separate design

Separate from main TeleBackup/telearchive. Purpose: cheap, searchable logging of Reel insights without agents reading dumps unless Johannes explicitly says read.

## Rule
Collecting/logging is fine. Muse/Lumi and Winnie/Dot must not auto-read dumps, summaries or archive contents unless Johannes says to read them. This saves credits and avoids silent work.

## Flow
Instagram API/connector or manual export -> validator -> append-only JSONL/CSV log -> Slack log channel (optional receipt) -> separate Telegram archive channel/folder -> index manifest with SHA-256.

## Record schema
`captured_at`, `account`, `reel_url`, `published_at`, `views`, `likes`, `comments`, `shares`, `reposts`, `labels`, `source`, `snapshot_hash`.
No DM contents, credentials, codes, private messages, Chrome Instagram data.

## Index
Daily manifest: date, file names, row counts, min/max captured_at, SHA-256, schema version. Search by reel_url/date/label in manifest first; only fetch/open archive file after Johannes approval.

## Validation
Monotonic cumulative views per reel unless source correction is flagged; gaps retained, never interpolated as measurements; duplicate snapshot_hash rejected; timezone explicit.

## CI proposal
GitHub Actions on PR/push: `node tests/validator.test.cjs` (from PR #1) plus link check. Workflow file creation via Muse GitHub App currently blocked: 403 Resource not accessible by integration for `.github/workflows/*`; Johannes/Winnie with workflow permission must add it or grant permission.
