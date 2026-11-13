# ics-gen

> **Legacy — documentation only.** The source was removed from `main` on 2026-11-13 and is
> preserved at tag [`legacy-2026-11`](https://github.com/RamiroG8k/ics-gen/tree/legacy-2026-11).

## What it was

A zero-dependency **"Add to Calendar" widget**: a small form (title, date, time, duration,
location, description) that builds a valid `.ics` file (RFC 5545) in the browser and downloads it.
Designed to be embedded in an iframe on any site.

Written 2026-04-21, single commit. No build step, no packages — plain `<script>` tags and a global
namespace `ics_gen`.

## Module layout

```
config.js       constants only: brand, field ids, required fields, defaults
datetime.js     date/time math (now + 2h, round to 5 min, duration)
ics-builder.js  pure RFC 5545 text generation — no DOM
form.js         read + validate the form
params.js       read the iframe URL (prefill / lock / hide fields, lang, theme, autodownload)
i18n.js         translations
theme.js        theme switching
download.js     blob download
app.js          wiring
```

Every module is an IIFE hanging off `window.ics_gen`, with a header comment stating what it owns and
what it depends on. `ics-builder.js` has **no DOM access** — that separation is the reason the code
is readable a year later.

## Embedding contract (the useful part)

Query parameters on the iframe URL drive the widget:

- prefill: `title`, `date`, `time`, `duration`, `location`, `description`
- `lock` — fields the user may not edit
- `hide` — fields not shown at all
- `lang`, `theme`, `autodownload`

## What worked, worth reusing

- Pure builder separated from DOM — testable in isolation.
- `config.js` as values-only: every other module reads constants from one place.
- The iframe parameter contract (prefill / lock / hide / lang / theme / autodownload) is a sensible
  embed API for any widget.

## Why it stopped

One commit, shipped, never needed changes. It is a finished small tool rather than an abandoned
project.

## Rebuild notes

See [docs/refactor-brief.md](docs/refactor-brief.md).

## Recover the code

```bash
git clone https://github.com/RamiroG8k/ics-gen && cd ics-gen
git checkout legacy-2026-11
open index.html    # no build step
```
