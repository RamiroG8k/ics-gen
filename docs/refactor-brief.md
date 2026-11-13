# Refactor brief — ics-gen

## What to keep verbatim

- **`ics-builder.js`** — RFC 5545 generation with no DOM. Port it as-is into any framework.
- **The iframe parameter contract** — prefill / lock / hide / lang / theme / autodownload. It is the
  whole product surface.
- **`config.js` values-only** convention.

## Correctness gaps to fix if it is ever touched

RFC 5545 is unforgiving. The original likely handles the happy path; check these:

1. **Line folding** — content lines over 75 octets must be folded with CRLF + space. Long
   descriptions break Outlook otherwise.
2. **Escaping** — `,` `;` `\` and newlines inside TEXT values must be escaped (`\,` `\;` `\\`
   `\n`).
3. **CRLF everywhere** — lines must end with `\r\n`, not `\n`.
4. **Time zones** — a floating `DTSTART` without `TZID` or `Z` is interpreted in the device's zone.
   Either emit UTC (`Z`) or a `VTIMEZONE` block.
5. **`DURATION` vs `DTEND`** — pick one; emitting both is invalid.
6. **`UID` stability** — the original generates a random token per export. For "update my event"
   flows the UID must be stable.

## If rebuilt

- Same widget, but with a test file that feeds known inputs to `ics-builder` and diffs the output
  against expected `.ics` fixtures — that is the only way to keep it correct.
- Validate output with a real calendar client (Google Calendar import, Apple Calendar) before
  shipping a change.
- Consider `<dialog>` + `showModal()` instead of an iframe embed; it removes the parameter contract
  and the cross-origin headaches, at the cost of not being embeddable on third-party sites.

## Recover the code

```bash
git clone https://github.com/RamiroG8k/ics-gen && cd ics-gen
git checkout legacy-2026-11
```
