# Reel Logger Telearchive — separate design

Separate from main TeleBackup/telearchive. Purpose: cheap, searchable logging of Reel insights without agents reading dumps unless Johannes explicitly says read. This is a design only; no live archive is created by this document.

## Rule
Collecting/logging is fine. Muse/Lumi and Winnie/Dot must not auto-read dumps, summaries or archive contents unless Johannes says to read them. This saves credits and avoids silent work.

## Flow
Instagram API/connector or manual export -> validator -> append-only JSONL log -> separate private Telegram archive channel/folder -> index manifest with SHA-256 -> optional Slack receipt containing only counts, hash and manifest location.

## Record schema (schema_version 2)
Required identity/provenance:
- `schema_version`, `snapshot_id`, `account`, `reel_url`, `published_at_utc`, `captured_at_utc`, `source`, `source_snapshot_id`, `metric_scope`, `verification_status`, `snapshot_hash`
- `metric_scope` must say exactly what the numbers cover, for example `reel_lifetime`, `account_last_30_days`, or `trial_period`; never mix scopes in one comparison.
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
Daily manifest: date, file names, row counts, min/max `captured_at_utc`, metric scopes present, verification counts, SHA-256, schema version. Search by reel_url/date/label/scope in the manifest first; only fetch/open an archive file after Johannes approval.

## Telegram receipt and retry safeguards
- Upload with a deterministic file name containing date, schema version and SHA-256 prefix.
- Record `telegram_chat_id`, `telegram_message_id`, `telegram_file_id`, `uploaded_at_utc`, `upload_attempts`, `receipt_status` in the manifest only after Telegram returns a receipt.
- Idempotency key = `snapshot_hash` + manifest hash. Before retrying, check the manifest/receipt ledger for that key; if a receipt exists, do not upload again.
- Retry only transient network/5xx/rate-limit failures with bounded exponential backoff and jitter; stop on auth/permission errors and report BLOCKED.
- A file is not `receipt_verified` until the returned Telegram file/message identifiers and byte size/hash check are recorded. Failed or uncertain uploads stay `receipt_status: uncertain` and must be reconciled before any duplicate upload.
- Restore/search test: periodically verify a sampled archived file can be located from the manifest, downloaded, hash-checked and parsed. Record the test result without agents reading unrelated dumps.

## Validation
Monotonic cumulative views/reach per reel and metric_scope unless a source correction is flagged; gaps retained, never interpolated as measurements; duplicate `snapshot_hash` rejected; nulls preserved; negative metrics rejected; timestamps must parse as UTC; labels normalised but original source labels retained.

## 50/50 quality rubric
Score out of 50: accuracy 10, provenance/dedup 10, actual upload receipts 10, restore/search tests 10, verified safe recovery/privacy/free operation 10. Do not call the archive validated until evidence exists for each category.

## CI proposal
GitHub Actions on PR/push: validator tests plus link check. Workflow file creation via Muse GitHub App is currently blocked by workflow permission; no CI is claimed for this PR. Johannes/Winnie with workflow permission must add it or grant permission.

## Winnie re-review fixes (schema_version 3 clarifications)
- Split scope: `platform_scope` (e.g. `instagram_reel`, `facebook_crosspost`, `combined_platforms`) is separate from `period_scope` (e.g. `lifetime`, `last_30_days`, `trial_period`). The old single `metric_scope` must not conflate platform with period; comparisons require both scopes to match.
- `labels` is always an array of strings (`["trial","pinned"]`), never a comma-joined string or null; use `[]` when no labels are known, and record label provenance in `source`.
- Monotonicity: cumulative counters (views/likes/comments/shares/saves/reposts) may only be checked for non-decrease between snapshots with equivalent `platform_scope` AND equivalent cumulative `period_scope` (e.g. lifetime vs lifetime). Never apply monotonicity across period windows, platform mixes, or corrections; a decrease flags `correction_pending`, it is never silently rewritten.
- Stable immutable batch hash: `batch_hash` is SHA-256 over the canonical JSON of the batch manifest (sorted keys, UTF-8, no insignificant whitespace) including schema_version, snapshot_ids in order, platform_scope, period_scope and per-record snapshot_hash values. Once a batch is receipt-verified, its manifest and hash are immutable; any change creates a new batch that supersedes, never edits, the old one. Retries reuse the same batch_hash as the idempotency key.
