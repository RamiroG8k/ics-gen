/* ============================================================
   ics_gen — form.js
   DOM form I/O, defaults, validation, locking, hiding.
   Depends on: ics_gen.config, ics_gen.datetime, ics_gen.i18n
   ============================================================ */

(function (ns) {
  "use strict";

  // ------------------------------------------------------------
  // 1. INTERNAL HELPERS (single-purpose)
  // ------------------------------------------------------------

  function safeTrim(v) {
    return (v == null ? "" : String(v)).trim();
  }

  function parseIntSafe(value, fallback) {
    const n = parseInt(value, 10);
    return Number.isFinite(n) ? n : fallback;
  }

  function isKnownField(id) {
    return ns.config.fieldIds.includes(id);
  }

  function fieldSelector(id) {
    return "#" + id;
  }

  function labelSelector(id) {
    return "#" + ns.config.dom.labelPrefix + id;
  }

  function $field(id) {
    return $(fieldSelector(id));
  }

  function $label(id) {
    return $(labelSelector(id));
  }

  // ------------------------------------------------------------
  // 2. READ / WRITE PRIMITIVES
  // ------------------------------------------------------------

  function getRawValue(id) {
    return $field(id).val();
  }

  function setFieldValue(id, value) {
    if (!isKnownField(id)) return;
    $field(id).val(value);
  }

  function readTrimmedField(id) {
    return safeTrim(getRawValue(id));
  }

  function readDurationField() {
    const fallback = ns.config.defaults.durationMinutes;
    return parseIntSafe(getRawValue("duration"), fallback);
  }

  // ------------------------------------------------------------
  // 3. HIGH-LEVEL READ (whole form → event object)
  // ------------------------------------------------------------

  function read() {
    return {
      title: readTrimmedField("title"),
      date: readTrimmedField("date"),
      time: readTrimmedField("time"),
      duration: readDurationField(),
      location: readTrimmedField("location"),
      description: readTrimmedField("description"),
    };
  }

  // ------------------------------------------------------------
  // 4. VALIDATION (returns localized message or null)
  // Each rule is its own function → easy to extend / reorder.
  // ------------------------------------------------------------

  function ruleTitlePresent(ev) {
    return ev.title ? null : "missingTitle";
  }

  function ruleDateTimePresent(ev) {
    return ev.date && ev.time ? null : "missingDateTime";
  }

  function ruleDateTimeValid(ev) {
    const start = ns.datetime.buildStart(ev.date, ev.time);
    return ns.datetime.isValidDate(start) ? null : "invalidDate";
  }

  function ruleMinDuration(ev) {
    const min = ns.config.defaults.minDurationMinutes;
    return ev.duration >= min ? null : "minDuration";
  }

  function getValidationRules() {
    // Order matters: cheapest / most user-actionable first.
    return [
      ruleTitlePresent,
      ruleDateTimePresent,
      ruleDateTimeValid,
      ruleMinDuration,
    ];
  }

  function firstFailedKey(ev) {
    const rules = getValidationRules();
    for (let i = 0; i < rules.length; i++) {
      const key = rules[i](ev);
      if (key) return key;
    }
    return null;
  }

  function validate(ev, lang) {
    const key = firstFailedKey(ev);
    return key ? ns.i18n.t(key, lang) : null;
  }

  // ------------------------------------------------------------
  // 5. DEFAULTS (today + now+2h rounded + default duration)
  // ------------------------------------------------------------

  function applyDateDefault(date) {
    setFieldValue("date", ns.datetime.formatDateInput(date));
  }

  function applyTimeDefault(date) {
    setFieldValue("time", ns.datetime.formatTimeInput(date));
  }

  function applyDurationDefault() {
    setFieldValue("duration", ns.config.defaults.durationMinutes);
  }

  function applyDefaults() {
    const start = ns.datetime.computeDefaultStart();
    applyDateDefault(start);
    applyTimeDefault(start);
    applyDurationDefault();
  }

  // ------------------------------------------------------------
  // 6. LOCK (read-only) — driven by data-locked attribute
  // ------------------------------------------------------------

  function markLockedAttribute($el) {
    $el.attr("data-locked", "");
    $el.prop("readonly", true);
    $el.attr("aria-readonly", "true");
  }

  function lockField(id) {
    if (!isKnownField(id)) return;
    markLockedAttribute($field(id));
  }

  // ------------------------------------------------------------
  // 7. HIDE — driven by data-hidden attribute
  // Hides the label AND the field (or its row column when in a row).
  // ------------------------------------------------------------

  function markHiddenAttribute($el) {
    $el.attr("data-hidden", "");
  }

  function findRowColumn($el) {
    // When a field sits inside a [data-atom="row"], hide the whole column
    // so the flex layout collapses cleanly.
    const $fieldGroup = $el.closest('[data-atom="field-group"]');
    const $row = $fieldGroup.parent('[data-atom="row"]');
    return $row.length ? $fieldGroup : $el;
  }

  function hideField(id) {
    if (!isKnownField(id)) return;

    const $f = $field(id);
    const $l = $label(id);

    markHiddenAttribute($l);
    markHiddenAttribute(findRowColumn($f));
  }

  // ------------------------------------------------------------
  // 8. PUBLIC API
  // ------------------------------------------------------------

  ns.form = {
    // read / write
    read,
    setValue: setFieldValue,

    // validation
    validate,

    // defaults
    applyDefaults,

    // field state
    lockField,
    hideField,
  };
})((window.ics_gen = window.ics_gen || {}));
