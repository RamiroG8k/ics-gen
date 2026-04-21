/* ============================================================
   ics_gen — theme.js
   Applies the visual theme by setting data-theme on <html>.
   Depends on: ics_gen.config
   ============================================================ */

(function (ns) {
  "use strict";

  // ------------------------------------------------------------
  // 1. INTERNAL HELPERS (single-purpose)
  // ------------------------------------------------------------

  function getFallbackTheme() {
    return ns.config.defaults.theme;
  }

  function isSupportedTheme(code) {
    return ns.config.supported.themes.includes(code);
  }

  function resolveTheme(code) {
    return isSupportedTheme(code) ? code : getFallbackTheme();
  }

  function getRootElement() {
    return document.documentElement;
  }

  function writeThemeAttribute(theme) {
    getRootElement().setAttribute("data-theme", theme);
  }

  function readThemeAttribute() {
    return getRootElement().getAttribute("data-theme");
  }

  // ------------------------------------------------------------
  // 2. PUBLIC API
  // ------------------------------------------------------------

  ns.theme = {
    /**
     * Apply a theme to the document root.
     * Unsupported values fall back to the default theme.
     * @param   {string} code  requested theme code (e.g. 'dark')
     * @returns {string}       the theme that was actually applied
     */
    apply(code) {
      const resolved = resolveTheme(code);
      writeThemeAttribute(resolved);
      return resolved;
    },

    /**
     * Read the currently applied theme from the DOM.
     * @returns {string}
     */
    current() {
      return readThemeAttribute() || getFallbackTheme();
    },

    /**
     * Expose the resolver so callers can validate without applying.
     */
    resolveTheme,
  };
})((window.ics_gen = window.ics_gen || {}));
