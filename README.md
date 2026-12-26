# Reel Logger — educational companion

A public documentation site and free browser-based synthetic data exercise about cumulative-count time series. Built around the public Reel Logger project by Johannes Wong.

## Creator dashboard: Reel Observatory

[**Explore Reel Observatory**](https://lakeclimber.github.io/reel-logger/observatory.html) — an interactive, popularity-ranked Reel dashboard showing my approved dated Reel counts (views, likes and shares), clickable Reel cloud, sortable cards and a logarithmic chart. Import full Insights locally in browser memory, without uploading them. Trial links may have limited availability. No live Meta API or comment feed is connected.

## Run locally

Try the [free browser lab](https://lakeclimber.github.io/reel-logger/#lab), or open `docs/index.html` locally. No login, AI credits, dependencies, external scripts, analytics, remote fonts, or live Instagram requests.

1. Download [sample-observations.csv](docs/sample-observations.csv), then open it using the local CSV picker. Expect **PASS · 5 observations · 1 retained gap · latest 238 views**.
2. Read the gap: from minute 2 to 7, +44 views were observed, but their exact arrival times are unknown.
3. Click **Inject reversal**. Expect REVIEW rather than a connected chart. Reset to return to the sample.
4. Click **Download validation report** to save the actual rows and gap audit. Any input edit invalidates the prior chart and report until revalidated.

You can open your own manually recorded UTF-8 CSV (maximum 100 KB and 1,000 rows; header `minute,views`). Use elapsed whole minutes and non-negative cumulative whole-number counts. The data stays on your device; the validator never sends it to a server. PASS checks structure, monotonicity and timestamp ordering, not whether the source observations are correct. Never include credentials or private messages in an observation file.

## Regression check

Run `node tests/validator.test.cjs` (Node 18+; no packages). It tests the actual page script using a simulated DOM, including the sample, file import, report download payload, stale results, duplicated timestamps, reversal, reset, oversized files, CRLF, delayed imports and absence of network transport. Browser layout and download behavior should also be checked in a real browser before deployment.

## Scope

This is not the production collector. It contains no private production code, browser sessions, credentials, API tokens or private audience Insights. The Observatory includes a limited, owner-approved dated public Reel snapshot; the CSV lesson uses synthetic data. The historical aggregate chart and isolated dashboard image are publicly published evidence, not a live counter.

## Publish

In a new public documentation-only repository commit the README and `docs/index.html`. Set Settings → Pages → Deploy from a branch → main → /docs. Leave the private production repository unchanged.

## Evidence

- [Public observed chart](https://lakeclimber.github.io/automation-lab/reel-actual-views.png)
- [Actual isolated dashboard demonstration](https://lakeclimber.github.io/automation-lab/reel-dashboard-demo.png)
- [Public method and project notes](https://lakeclimber.github.io/automation-lab/#panel-reel)

Historical snapshot: 5,045,109 observed views across 1,962 readings as of 23 December 2026, 17:53:13 MYT, as reported by published portfolio. Not an independently refreshed live metric.
