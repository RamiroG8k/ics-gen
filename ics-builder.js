/* ============================================================
   ics_gen — ics-builder.js
   Pure ICS text generation (RFC 5545).
   No DOM, no jQuery, no side effects.
   Depends on: ics_gen.config, ics_gen.datetime
   ============================================================ */

(function (ns) {
  "use strict";

  // ------------------------------------------------------------
  // 1. PRIMITIVE HELPERS (one job each)
  // ------------------------------------------------------------

  function coerceString(v) {
    return v == null ? "" : String(v);
  }

  function hasContent(str) {
    return coerceString(str).length > 0;
  }

  function randomToken() {
    return Math.random().toString(36).slice(2, 10);
  }

  function timeToken() {
    return Date.now().toString(36);
  }

  // ------------------------------------------------------------
  // 2. TEXT ESCAPING (RFC 5545 §3.3.11)
  // Order matters: backslash must be escaped first.
  // ------------------------------------------------------------

  function escapeBackslashes(str) {
    return str.replace(/\\/g, "\\\\");
  }
  function escapeSemicolons(str) {
    return str.replace(/;/g, "\\;");
  }
  function escapeCommas(str) {
    return str.replace(/,/g, "\\,");
  }
  function escapeNewlines(str) {
    return str.replace(/\r?\n/g, "\\n");
  }

  function escapeText(value) {
    const s = coerceString(value);
    return escapeNewlines(escapeCommas(escapeSemicolons(escapeBackslashes(s))));
  }

  // ------------------------------------------------------------
  // 3. LINE FOLDING (RFC 5545 §3.1)
  // Lines longer than 75 octets must be split; continuation lines
  // start with a single space.
  // ------------------------------------------------------------

  function getMaxLineLength() {
    return ns.config.ics.lineMaxLength;
  }

  function foldLine(line) {
    const max = getMaxLineLength();
    if (line.length <= max) return line;

    const parts = [line.slice(0, max)];
    let cursor = max;

    while (cursor < line.length) {
      // Continuation lines are 1 char shorter because of the leading space
      parts.push(" " + line.slice(cursor, cursor + (max - 1)));
      cursor += max - 1;
    }
    return parts.join(ns.config.ics.lineBreak);
  }

  // ------------------------------------------------------------
  // 4. IDENTIFIERS & FILE NAMES
  // ------------------------------------------------------------

  function generateUid() {
    return timeToken() + "-" + randomToken() + ns.config.brand.uidSuffix;
  }

  function slugify(value) {
    const fallback = ns.config.output.fallbackName;
    const base = coerceString(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    return base || fallback;
  }

  // ------------------------------------------------------------
  // 5. DESCRIPTION + BRANDED CREDIT
  // Credit line is always appended inside the event DESCRIPTION.
  // ------------------------------------------------------------

  function getCreditLine() {
    return ns.config.brand.credit;
  }

  function buildDescriptionWithCredit(userDescription) {
    const credit = getCreditLine();
    if (!hasContent(userDescription)) return credit;
    return coerceString(userDescription) + "\n\n" + credit;
  }

  // ------------------------------------------------------------
  // 6. BLOCK BUILDERS
  // Each returns an array of raw (unfolded) ICS lines.
  // ------------------------------------------------------------

  function buildAlarmLines(title) {
    return [
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + escapeText(title),
      "TRIGGER:" + ns.config.ics.alarmTrigger,
      "END:VALARM",
    ];
  }

  function buildEventHeaderLines(ev) {
    const dt = ns.datetime;
    const start = dt.buildStart(ev.date, ev.time);
    const end = dt.addMinutes(start, ev.duration);
    const stamp = dt.now();

    return [
      "BEGIN:VEVENT",
      "UID:" + generateUid(),
      "DTSTAMP:" + dt.toIcsUtc(stamp),
      "DTSTART:" + dt.toIcsUtc(start),
      "DTEND:" + dt.toIcsUtc(end),
      "SUMMARY:" + escapeText(ev.title),
    ];
  }

  function buildOptionalLocationLine(ev) {
    return hasContent(ev.location)
      ? ["LOCATION:" + escapeText(ev.location)]
      : [];
  }

  function buildDescriptionLine(ev) {
    const full = buildDescriptionWithCredit(ev.description);
    return ["DESCRIPTION:" + escapeText(full)];
  }

  function buildEventLines(ev) {
    return [].concat(
      buildEventHeaderLines(ev),
      buildOptionalLocationLine(ev),
      buildDescriptionLine(ev), // always present (carries credit)
      buildAlarmLines(ev.title),
      ["END:VEVENT"],
    );
  }

  function buildCalendarHeaderLines() {
    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:" + ns.config.brand.prodId,
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
    ];
  }

  function wrapCalendar(eventLines) {
    return [].concat(buildCalendarHeaderLines(), eventLines, ["END:VCALENDAR"]);
  }

  // ------------------------------------------------------------
  // 7. FINAL ASSEMBLY
  // ------------------------------------------------------------

  function foldAllLines(lines) {
    return lines.map(foldLine);
  }

  function joinWithCrlf(lines) {
    return lines.join(ns.config.ics.lineBreak);
  }

  function build(ev) {
    const raw = wrapCalendar(buildEventLines(ev));
    const folded = foldAllLines(raw);
    return joinWithCrlf(folded);
  }

  function buildFilename(title) {
    return slugify(title) + ns.config.output.fileExtension;
  }

  // ------------------------------------------------------------
  // 8. PUBLIC API
  // ------------------------------------------------------------

  ns.ics = {
    // escaping & folding
    escapeText,
    foldLine,

    // identifiers & filenames
    generateUid,
    slugify,
    buildFilename,

    // description / credit
    buildDescriptionWithCredit,

    // block builders (useful for tests / future extensions)
    buildAlarmLines,
    buildEventLines,
    wrapCalendar,

    // top-level
    build,
  };
})((window.ics_gen = window.ics_gen || {}));
