/* ============================================================
   ics_gen — params.js
   Reads the iframe URL and orchestrates form prefill / lock /
   hide. Also surfaces lang / theme / autodownload for app.js.
   Depends on: ics_gen.config, ics_gen.form,
               ics_gen.i18n, ics_gen.theme
   ============================================================ */

(function (ns) {
  "use strict";

  // ------------------------------------------------------------
  // 1. PRIMITIVE HELPERS (one job each)
  // ------------------------------------------------------------

  function getQueryString() {
    return window.location.search;
  }

  function createSearchParams() {
    return new URLSearchParams(getQueryString());
  }

  function readRaw(searchParams, key) {
    const value = searchParams.get(key);
    return value == null ? null : value.trim();
  }

  function isNonEmpty(value) {
    return value != null && value !== "";
  }

  function csvToList(value) {
    return (value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function isKnownField(id) {
    return ns.config.fieldIds.includes(id);
  }

  function filterKnownFields(list) {
    return list.filter(isKnownField);
  }

  // ------------------------------------------------------------
  // 2. FIELD-LEVEL EXTRACTION
  // Each prefill field has its own reader in case we later need
  // per-field normalization (e.g. duration → integer).
  // ------------------------------------------------------------

  function readPrefillValues(searchParams) {
    const out = {};
    ns.config.queryKeys.prefill.forEach((key) => {
      out[key] = readRaw(searchParams, key);
    });
    return out;
  }

  // ------------------------------------------------------------
  // 3. FLAG / OPTION EXTRACTION
  // ------------------------------------------------------------

  function readLockList(searchParams) {
    const raw = readRaw(searchParams, ns.config.queryKeys.lock);
    return filterKnownFields(csvToList(raw));
  }

  function readHideList(searchParams) {
    const raw = readRaw(searchParams, ns.config.queryKeys.hide);
    return filterKnownFields(csvToList(raw));
  }

  function readAutodownload(searchParams) {
    return readRaw(searchParams, ns.config.queryKeys.autodownload) === "1";
  }

  function readLangCode(searchParams) {
    const raw = readRaw(searchParams, ns.config.queryKeys.lang);
    return ns.i18n.resolveLang(raw);
  }

  function readThemeCode(searchParams) {
    const raw = readRaw(searchParams, ns.config.queryKeys.theme);
    return ns.theme.resolveTheme(raw);
  }

  // ------------------------------------------------------------
  // 4. PUBLIC READER — merges everything into one params object
  // ------------------------------------------------------------

  function read() {
    const sp = createSearchParams();
    return {
      prefill: readPrefillValues(sp),
      lock: readLockList(sp),
      hide: readHideList(sp),
      autodownload: readAutodownload(sp),
      lang: readLangCode(sp),
      theme: readThemeCode(sp),
    };
  }

  // ------------------------------------------------------------
  // 5. APPLIERS — each does one thing to the form
  // ------------------------------------------------------------

  function applyPrefill(params) {
    const values = params.prefill || {};
    Object.keys(values).forEach((field) => {
      if (isNonEmpty(values[field]) && isKnownField(field)) {
        ns.form.setValue(field, values[field]);
      }
    });
  }

  function applyLocks(params) {
    (params.lock || []).forEach((field) => ns.form.lockField(field));
  }

  function applyHides(params) {
    (params.hide || []).forEach((field) => ns.form.hideField(field));
  }

  // ------------------------------------------------------------
  // 6. ORCHESTRATOR
  // Order matters: prefill → lock → hide.
  // (Hiding last so a locked-but-hidden field still carries its
  // prefilled value into the generated ICS.)
  // ------------------------------------------------------------

  function applyAll(params) {
    applyPrefill(params);
    applyLocks(params);
    applyHides(params);
    return params;
  }

  // ------------------------------------------------------------
  // 7. PUBLIC API
  // ------------------------------------------------------------

  ns.params = {
    // reading
    read,

    // applying
    applyPrefill,
    applyLocks,
    applyHides,
    applyAll,
  };
})((window.ics_gen = window.ics_gen || {}));
