# Reel Logger Telearchive — separate design

Separate from main TeleBackup/telearchive. Purpose: cheap, searchable logging of Reel insights without agents reading dumps unless Johannes explicitly says read. This is a design only; no live archive is created by this document.

## Rule
Collecting/logging is fine. Muse/Lumi and Winnie/Dot must not auto-read dumps, summaries or archive contents unless Johannes says to read them. This saves credits and avoids silent work.

## Flow
Instagram API/connector or manual export -> validator -> append-only JSONL log -> separate private Telegram archive channel/folder -> index manifest with SHA-256 -> optional Slack receipt containing only counts, hash and manifest location.

## Record schema (schema_version 3)
Required identity/provenance:
- `schema_version`, `snapshot_id`, `account`, `reel_url`, `published_at_utc`, `captured_at_utc`, `source`, `source_snapshot_id`, `platform_scope`, `period_scope`, `verification_status`, `snapshot_hash`
- `platform_scope` (e.g. `instagram_reel`, `facebook_crosspost`, `combined_platforms`) is separate from `period_scope` (e.g. `lifetime`, `last_30_days`, `trial_period`). Comparisons require both scopes to match; never conflate platform with period.
- `verification_status`: `unverified`, `validated`, `receipt_verified`, or `correction_pending`.

Metrics (integers or `null`):
- `views`, `reach`, `likes`, `comments`, `shares`, `saves`, `reposts`, `labels`
- Use `null` for unavailable/not-returned metrics. Never convert missing data to `0`; `0` means the source explicitly reported zero.
- Keep raw source values separate from derived values; derived fields must name their formula/version.

Correction handling:
- `is_correction`, `corrects_snapshot_id`, `correction_reason`, `source_corrected_at_utc`
- Corrections are append-only: never overwrite the original snapshot. A correction must reference the snapshot it replaces for analysis and explain whether the source restated history, changed scope, or fixed an export error.

No DM contents, credentials, codes, private messages, Chrome Instagram data.

## Timestamps
Store `captured_at_utc` and `published_at_utc` in ISO 8601 UTC with `Z`. If a source only gives local time, retain `source_timezone` and the original timestamp text, then derive UTC explicitly; do not silently assume a timezone.

## Index
Daily manifest: date, file names, row counts, min/max `captured_at_utc`, platform/period scopes present, verification counts, SHA-256, schema version. Search by reel_url/date/label/platform_scope/period_scope in the manifest first; only fetch/open an archive file after Johannes approval.

## Telegram receipt and retry safeguards
- Upload with a deterministic file name containing date, schema version and SHA-256 prefix.
- Record `telegram_chat_id`, `telegram_message_id`, `telegram_file_id`, `uploaded_at_utc`, `upload_attempts`, `receipt_status` in the manifest only after Telegram returns a receipt.
- Idempotency key = stable immutable `batch_hash` (SHA-256 over canonical JSON manifest: sorted keys, UTF-8, no insignificant whitespace; includes schema_version, ordered snapshot_ids, platform_scope, period_scope, per-record snapshot_hash). Receipt-verified manifests never edit; changes supersede as a new batch. Before retrying, check the manifest/receipt ledger for that key; if a receipt exists, do not upload again.
- Retry only transient network/5xx/rate-limit failures with bounded exponential backoff and jitter; stop on auth/permission errors and report BLOCKED.
- A file is not `receipt_verified` until the returned Telegram file/message identifiers and byte size/hash check are recorded. Failed or uncertain uploads stay `receipt_status: uncertain` and must be reconciled before any duplicate upload.
- Restore/search test: periodically verify a sampled archived file can be located from the manifest, downloaded, hash-checked and parsed. Record the test result without agents reading unrelated dumps.

## Validation
Cumulative counters may only be checked for non-decrease between equivalent platform_scope AND equivalent cumulative period_scope snapshots; never across period windows, platform mixes, or corrections — a decrease flags `correction_pending`, never silently rewritten; gaps retained, never interpolated as measurements; duplicate `snapshot_hash` rejected; nulls preserved; negative metrics rejected; timestamps must parse as UTC; labels normalised but original source labels retained.

## 50/50 quality rubric
Score out of 50: accuracy 10, provenance/dedup 10, actual upload receipts 10, restore/search tests 10, verified safe recovery/privacy/free operation 10. Do not call the archive validated until evidence exists for each category.

## CI proposal
GitHub Actions on PR/push: validator tests plus link check. Workflow file creation via Muse GitHub App is currently blocked by workflow permission; no CI is claimed for this PR. Johannes/Winnie with workflow permission must add it or grant permission.

