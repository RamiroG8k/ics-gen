/* ============================================================
   ics_gen — download.js
   Side-effect module: file download + clipboard copy.
   Depends on: ics_gen.config
   ============================================================ */

(function (ns) {
  "use strict";

  // ------------------------------------------------------------
  // 1. BLOB + OBJECT URL HELPERS
  // ------------------------------------------------------------

  function getMimeType() {
    return ns.config.output.mimeType;
  }

  function createIcsBlob(text) {
    return new Blob([text], { type: getMimeType() });
  }

  function createObjectUrl(blob) {
    return URL.createObjectURL(blob);
  }

  function revokeObjectUrl(url) {
    URL.revokeObjectURL(url);
  }

  // ------------------------------------------------------------
  // 2. ANCHOR-BASED DOWNLOAD
  // jQuery-built anchor; appended for Firefox compatibility,
  // clicked, then removed. URL revoked asynchronously so the
  // browser has time to pick it up.
  // ------------------------------------------------------------

  function buildDownloadAnchor(url, filename) {
    return $("<a>", {
      href: url,
      download: filename,
      rel: "noopener",
    });
  }

  function triggerAnchorClick($anchor) {
    $anchor.appendTo("body");
    $anchor[0].click();
    $anchor.remove();
  }

  function scheduleUrlRevoke(url) {
    setTimeout(() => revokeObjectUrl(url), 1000);
  }

  // ------------------------------------------------------------
  // 3. PUBLIC: FILE DOWNLOAD
  // ------------------------------------------------------------

  function asFile(text, filename) {
    const blob = createIcsBlob(text);
    const url = createObjectUrl(blob);
    const $anchor = buildDownloadAnchor(url, filename);

    triggerAnchorClick($anchor);
    scheduleUrlRevoke(url);
  }

  // ------------------------------------------------------------
  // 4. CLIPBOARD — MODERN PATH
  // ------------------------------------------------------------

  function hasAsyncClipboard() {
    return !!(navigator.clipboard && window.isSecureContext);
  }

  function writeViaAsyncClipboard(text) {
    return navigator.clipboard.writeText(text);
  }

  // ------------------------------------------------------------
  // 5. CLIPBOARD — LEGACY FALLBACK
  // Needed for non-HTTPS contexts and very old browsers.
  // ------------------------------------------------------------

  function buildHiddenTextarea(text) {
    return $("<textarea>", { "aria-hidden": "true" })
      .css({
        position: "fixed",
        top: "-1000px",
        left: "-1000px",
        opacity: "0",
      })
      .val(text);
  }

  function selectTextareaContents($textarea) {
    $textarea.appendTo("body");
    $textarea[0].focus();
    $textarea[0].select();
  }

  function execCopyCommand() {
    // Returns true on success; false if the command is unsupported
    // or blocked by the browser.
    return document.execCommand("copy");
  }

  function writeViaLegacyClipboard(text) {
    const $ta = buildHiddenTextarea(text);
    selectTextareaContents($ta);
    let success = false;
    try {
      success = execCopyCommand();
    } finally {
      $ta.remove();
    }
    return success
      ? Promise.resolve()
      : Promise.reject(new Error("execCommand copy not supported"));
  }

  // ------------------------------------------------------------
  // 6. PUBLIC: CLIPBOARD
  // Returns a Promise in every branch → callers can use
  // .then / .catch uniformly regardless of the path taken.
  // ------------------------------------------------------------

  function toClipboard(text) {
    return hasAsyncClipboard()
      ? writeViaAsyncClipboard(text)
      : writeViaLegacyClipboard(text);
  }

  // ------------------------------------------------------------
  // 7. PUBLIC API
  // ------------------------------------------------------------

  ns.download = {
    asFile,
    toClipboard,
  };
})((window.ics_gen = window.ics_gen || {}));
