# Cloudflare Vite Startup Latency MRE

This repository is a minimal, standalone repro scaffold for investigating dev startup latency in `@cloudflare/vite-plugin`.

It is intentionally isolated from the original app environment:

- no workspace dependencies
- no app-specific framework code
- no private source code

## What This Repro Captures

The Vite config prints startup markers and per-plugin `configureServer` timings.

The key comparison is:

- `MRE_MODE=remote` (default path)
- `MRE_MODE=local` (forces `experimental.remoteBindings = false`)

## Files

- `vite.config.ts`: startup instrumentation and mode toggle
- `wrangler.jsonc`: minimal Worker setup with D1 binding placeholder
- `src/worker.ts`: tiny Worker route for binding visibility check
- `src/main.ts` + `index.html`: tiny client entry

## Prerequisites

- Node.js 20+
- npm 10+
- Cloudflare auth if testing remote binding behavior (`wrangler login`)

## Setup

1. Install dependencies:

```bash
npm install
```

2. (Optional but recommended for realistic remote-binding path) Update D1 placeholders in `wrangler.jsonc`:

- `database_name`
- `database_id`
- `preview_database_id`

## Run

Single-shot runs auto-exit after printing startup milestones.

```bash
npm run dev:once:remote
npm run dev:once:local
```

Verbose debug variants:

```bash
npm run dev:debug:remote
npm run dev:debug:local
```

## Expected Signal

If the issue reproduces in your environment, you should see:

- materially slower startup in `dev:once:remote`
- significantly faster startup in `dev:once:local`
- timing concentration around Cloudflare plugin startup in console logs

## Output to Share

Capture and share:

- full terminal output for both remote/local runs
- package versions from `package.json`
- your `wrangler.jsonc` binding shape (without secrets)

## Zipping for Sharing

To produce a zip file from this folder:

```bash
cd ..
zip -r cloudflare-vite-startup-latency-mre.zip cloudflare-vite-startup-latency
```

You can also initialize this folder as its own Git repository:

```bash
git init
git add .
git commit -m "Add isolated Cloudflare Vite startup latency MRE"
```
