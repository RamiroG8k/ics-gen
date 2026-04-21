/* ============================================================
   ics_gen — app.js
   Bootstrap + orchestration. Zero business logic.
   Depends on: every other ics_gen.* module.
   ============================================================ */

(function (ns) {
  "use strict";

  // ------------------------------------------------------------
  // 1. LOCAL STATE
  // Only thing we track: the resolved language, used to localize
  // runtime messages (success/error feedback).
  // ------------------------------------------------------------

  const state = {
    lang: ns.config.defaults.lang,
  };

  // ------------------------------------------------------------
  // 2. DOM HANDLE HELPERS (one job each)
  // ------------------------------------------------------------

  function $form() {
    return $(ns.config.dom.form);
  }
  function $message() {
    return $(ns.config.dom.message);
  }
  function $btnDownload() {
    return $(ns.config.dom.btnDownload);
  }
  function $btnCopy() {
    return $(ns.config.dom.btnCopy);
  }

  // ------------------------------------------------------------
  // 3. MESSAGE HELPERS
  // The message atom uses data-state="idle|ok|error" for styling.
  // ------------------------------------------------------------

  function writeMessageText(text) {
    $message().text(text || "");
  }

  function writeMessageState(stateName) {
    $message().attr("data-state", stateName || "idle");
  }

  function setMessage(text, stateName) {
    writeMessageText(text);
    writeMessageState(stateName);
  }

  function clearMessage() {
    setMessage("", "idle");
  }

  function showLocalized(key, stateName) {
    setMessage(ns.i18n.t(key, state.lang), stateName);
  }

  function showError(prefixKey, errorObj) {
    const prefix = ns.i18n.t(prefixKey, state.lang);
    const detail = errorObj && errorObj.message ? errorObj.message : "";
    setMessage(prefix + detail, "error");
  }

  // ------------------------------------------------------------
  // 4. VALIDATED READ — read + validate in one step
  // Returns the event object on success, or null (after showing
  // a localized error) on failure.
  // ------------------------------------------------------------

  function readValidatedEvent() {
    const ev = ns.form.read();
    const err = ns.form.validate(ev, state.lang);
    if (err) {
      setMessage(err, "error");
      return null;
    }
    return ev;
  }

  // ------------------------------------------------------------
  // 5. ACTION: DOWNLOAD
  // ------------------------------------------------------------

  function runDownload() {
    const ev = readValidatedEvent();
    if (!ev) return;

    try {
      const text = ns.ics.build(ev);
      const filename = ns.ics.buildFilename(ev.title);
      ns.download.asFile(text, filename);
      showLocalized("downloaded", "ok");
    } catch (e) {
      showError("error", e);
    }
  }

  // ------------------------------------------------------------
  // 6. ACTION: COPY TO CLIPBOARD
  // ------------------------------------------------------------

  function runCopy() {
    const ev = readValidatedEvent();
    if (!ev) return;

    let text;
    try {
      text = ns.ics.build(ev);
    } catch (e) {
      showError("error", e);
      return;
    }

    ns.download
      .toClipboard(text)
      .then(() => showLocalized("copied", "ok"))
      .catch((e) => showError("copyFail", e));
  }

  // ------------------------------------------------------------
  // 7. EVENT WIRING
  // ------------------------------------------------------------

  function handleSubmit(e) {
    e.preventDefault();
    runDownload();
  }

  function handleCopyClick() {
    runCopy();
  }

  function handleInputChange() {
    // Any user edit clears a stale success/error message.
    clearMessage();
  }

  function bindFormEvents() {
    $form().on("submit", handleSubmit);
    $btnCopy().on("click", handleCopyClick);
    $form().on(
      "input change",
      '[data-atom="input"], [data-atom="textarea"]',
      handleInputChange,
    );
  }

  // ------------------------------------------------------------
  // 8. BOOTSTRAP PIPELINE
  // Each step is a named function → the init sequence reads like
  // a table of contents.
  // ------------------------------------------------------------

  function readIncomingParams() {
    return ns.params.read();
  }

  function applyThemeFromParams(params) {
    ns.theme.apply(params.theme);
  }

  function applyLanguageFromParams(params) {
    state.lang = ns.i18n.apply(params.lang);
  }

  function applyFormDefaults() {
    ns.form.applyDefaults();
  }

  function applyParamsToForm(params) {
    ns.params.applyAll(params);
  }

  function maybeAutoDownload(params) {
    if (params.autodownload) $form().trigger("submit");
  }

  function init() {
    const params = readIncomingParams();

    applyThemeFromParams(params);
    applyLanguageFromParams(params);

    applyFormDefaults();
    applyParamsToForm(params);

    bindFormEvents();
    clearMessage();

    maybeAutoDownload(params);
  }

  // ------------------------------------------------------------
  // 9. PUBLIC API + AUTO-START
  // ------------------------------------------------------------

  ns.app = { init };

  $(init); // jQuery-ready shorthand; runs once the DOM is parsed
})((window.ics_gen = window.ics_gen || {}));
