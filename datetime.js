/* ============================================================
   ics_gen — datetime.js
   Pure date/time helpers. No DOM, no jQuery, no side effects.
   Every function is immutable (inputs are never mutated).
   Depends on: ics_gen.config
   ============================================================ */

(function (ns) {
  "use strict";

  // ------------------------------------------------------------
  // 1. PRIMITIVE HELPERS (one job each)
  // ------------------------------------------------------------

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function cloneDate(date) {
    return new Date(date.getTime());
  }

  function isValidDate(date) {
    return date instanceof Date && !isNaN(date.getTime());
  }

  // ------------------------------------------------------------
  // 2. ARITHMETIC (immutable)
  // ------------------------------------------------------------

  function addHours(date, hours) {
    const out = cloneDate(date);
    out.setHours(out.getHours() + hours);
    return out;
  }

  function addMinutes(date, minutes) {
    const out = cloneDate(date);
    out.setMinutes(out.getMinutes() + minutes);
    return out;
  }

  function roundUpMinutes(date, step) {
    const out = cloneDate(date);
    const current = out.getMinutes();
    const rounded = Math.ceil(current / step) * step;
    out.setMinutes(rounded, 0, 0); // also zero out seconds + ms
    return out;
  }

  // ------------------------------------------------------------
  // 3. FORMATTERS
  // ------------------------------------------------------------

  function formatDateInput(date) {
    // YYYY-MM-DD  (for <input type="date">, local time)
    return (
      date.getFullYear() +
      "-" +
      pad2(date.getMonth() + 1) +
      "-" +
      pad2(date.getDate())
    );
  }

  function formatTimeInput(date) {
    // HH:MM  (for <input type="time">, local time)
    return pad2(date.getHours()) + ":" + pad2(date.getMinutes());
  }

  function toIcsUtc(date) {
    // YYYYMMDDTHHMMSSZ  (RFC 5545 UTC form)
    return (
      date.getUTCFullYear() +
      pad2(date.getUTCMonth() + 1) +
      pad2(date.getUTCDate()) +
      "T" +
      pad2(date.getUTCHours()) +
      pad2(date.getUTCMinutes()) +
      pad2(date.getUTCSeconds()) +
      "Z"
    );
  }

  // ------------------------------------------------------------
  // 4. PARSERS
  // ------------------------------------------------------------

  function buildStart(dateStr, timeStr) {
    // Combines form values into a local-time Date.
    // Returns an invalid Date if inputs are malformed — callers
    // should check with isValidDate().
    return new Date(`${dateStr}T${timeStr}`);
  }

  // ------------------------------------------------------------
  // 5. HIGH-LEVEL COMPOSITIONS
  // ------------------------------------------------------------

  function now() {
    return new Date();
  }

  function computeDefaultStart() {
    const offset = ns.config.defaults.startOffsetHours;
    const step = ns.config.defaults.roundToMinutes;
    const future = addHours(now(), offset);
    return roundUpMinutes(future, step);
  }

  // ------------------------------------------------------------
  // 6. PUBLIC API
  // ------------------------------------------------------------

  ns.datetime = {
    // primitives
    pad2,
    cloneDate,
    isValidDate,

    // arithmetic
    addHours,
    addMinutes,
    roundUpMinutes,

    // formatters
    formatDateInput,
    formatTimeInput,
    toIcsUtc,

    // parsers
    buildStart,

    // compositions
    now,
    computeDefaultStart,
  };
})((window.ics_gen = window.ics_gen || {}));
