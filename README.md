# Reel Logger — educational companion

A public documentation site and free browser-based synthetic data exercise about cumulative-count time series. Built around the public Reel Logger project by Johannes Wong.

## Run locally

Open `docs/index.html` in a browser. No login, dependencies, external scripts, analytics, remote fonts, or live Instagram requests. Edit synthetic CSV rows; validate, inject a reversal, and reset. Timestamp ordering and monotonic counts are checked, and gaps longer than three minutes are not connected.

## Scope

This is not the production collector. It contains no private code, browser sessions, credentials, API tokens, current account data, or real row-level datasets. The historical aggregate chart and isolated dashboard image are publicly published evidence, not a live counter.

## Publish

In a new public documentation-only repository commit the README and `docs/index.html`. Set Settings → Pages → Deploy from a branch → main → /docs. Leave the private production repository unchanged.

## Evidence

- [Public observed chart](https://lakeclimber.github.io/automation-lab/reel-actual-views.png)
- [Actual isolated dashboard demonstration](https://lakeclimber.github.io/automation-lab/reel-dashboard-demo.png)
- [Public method and project notes](https://lakeclimber.github.io/automation-lab/#panel-reel)

Historical snapshot: 5,045,109 observed views across 1,962 readings as of 23 December 2026, 17:53:13 MYT, as reported by published portfolio. Not an independently refreshed live metric.
