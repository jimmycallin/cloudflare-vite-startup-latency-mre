# Cloudflare Vite Plugin Startup Latency Reproduction

This repository demonstrates a dev-startup latency issue in `@cloudflare/vite-plugin`.

The main teaching goal of this repro is to show, step by step, how startup time changes when the same app is run in two modes:

- `remote` bindings mode
- `local` bindings mode

With the current configuration, `remote` mode can be much slower than `local` mode.

## What You Will Learn From This Repro

1. How to measure startup phases consistently with explicit timing markers.
2. How to run an apples-to-apples comparison between remote and local bindings.
3. How to collect evidence that is useful for Cloudflare issue triage.

## Repository Structure

- `vite.config.ts`
: Adds startup instrumentation and mode toggles.
- `wrangler.jsonc`
: Defines bindings used by the repro (including remote AI binding).
- `src/worker.ts`
: Minimal Worker endpoint so bindings are exercised.
- `src/main.ts` and `index.html`
: Minimal client surface.

## Prerequisites

- Node.js 20+
- npm 10+
- Cloudflare login for remote-binding behavior:

```bash
wrangler login
```

## Setup

Install dependencies:

```bash
npm install
```

## How To Reproduce (Primary Flow)

Run each command separately and keep the terminal output.

1. Remote mode run:

```bash
npm run dev:once:remote
```

2. Local mode run:

```bash
npm run dev:once:local
```

These one-shot scripts auto-exit and print timing markers such as:

- `[mre-startup] http:listening +...ms`
- `VITE ... ready in ... ms`

## How To Read The Results

Focus on these two numbers from each run:

1. `http:listening`
2. `ready in`

If the issue reproduces, you should see:

- remote mode: clearly higher values
- local mode: clearly lower values

This indicates the latency is connected to remote-binding startup behavior rather than generic Vite startup cost.

## Optional Diagnostic Runs

For extra logs:

```bash
npm run dev:debug:remote
npm run dev:debug:local
```

## What To Share In A Bug Report

Include:

1. Full output from `dev:once:remote` and `dev:once:local`.
2. The two key timing values from each run.
3. Versions from `package.json`.
4. `wrangler.jsonc` binding configuration (with secrets redacted if applicable).

## Suggested Iteration Pattern

When investigating additional cases, add bindings one by one and rerun both commands after each change. This helps identify which binding configurations amplify startup latency.

## Create A Zip Bundle

```bash
cd ..
zip -r cloudflare-vite-startup-latency-mre.zip cloudflare-vite-startup-latency
```
