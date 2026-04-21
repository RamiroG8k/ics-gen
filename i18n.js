/* ============================================================
   ics_gen — i18n.js
   Translation dictionaries + DOM text application.
   Depends on: ics_gen.config
   ============================================================ */

(function (ns) {
  "use strict";

  // ------------------------------------------------------------
  // 1. DICTIONARIES
  // Keys are shared across all languages. Any missing key falls
  // back to English, then to the raw key itself.
  // ------------------------------------------------------------

  const dictionaries = {
    en: {
      heading: "📅 Add event to your calendar",
      title: "Title *",
      date: "Date *",
      time: "Time *",
      duration: "Duration (minutes) *",
      location: "Location",
      description: "Description",
      hint: "A 1-day-before reminder is added automatically.",
      download: "Download .ics",
      copy: "Copy",
      missingTitle: "Please enter a title.",
      missingDateTime: "Please pick a date and time.",
      invalidDate: "Invalid date or time.",
      minDuration: "Duration must be at least 5 minutes.",
      downloaded: "Calendar file downloaded ✅",
      copied: "ICS content copied to clipboard 📋",
      copyFail: "Copy failed: ",
      error: "Error: ",
    },

    es: {
      heading: "📅 Añadir evento a tu calendario",
      title: "Título *",
      date: "Fecha *",
      time: "Hora *",
      duration: "Duración (minutos) *",
      location: "Ubicación",
      description: "Descripción",
      hint: "Se añade automáticamente un recordatorio 1 día antes.",
      download: "Descargar .ics",
      copy: "Copiar",
      missingTitle: "Por favor, introduce un título.",
      missingDateTime: "Por favor, elige fecha y hora.",
      invalidDate: "Fecha u hora no válida.",
      minDuration: "La duración debe ser de al menos 5 minutos.",
      downloaded: "Archivo de calendario descargado ✅",
      copied: "Contenido ICS copiado al portapapeles 📋",
      copyFail: "Error al copiar: ",
      error: "Error: ",
    },

    fr: {
      heading: "📅 Ajouter un événement à votre calendrier",
      title: "Titre *",
      date: "Date *",
      time: "Heure *",
      duration: "Durée (minutes) *",
      location: "Lieu",
      description: "Description",
      hint: "Un rappel 1 jour avant est ajouté automatiquement.",
      download: "Télécharger .ics",
      copy: "Copier",
      missingTitle: "Veuillez saisir un titre.",
      missingDateTime: "Veuillez choisir une date et une heure.",
      invalidDate: "Date ou heure invalide.",
      minDuration: "La durée doit être d’au moins 5 minutes.",
      downloaded: "Fichier calendrier téléchargé ✅",
      copied: "Contenu ICS copié dans le presse-papiers 📋",
      copyFail: "Échec de la copie : ",
      error: "Erreur : ",
    },

    de: {
      heading: "📅 Termin zum Kalender hinzufügen",
      title: "Titel *",
      date: "Datum *",
      time: "Uhrzeit *",
      duration: "Dauer (Minuten) *",
      location: "Ort",
      description: "Beschreibung",
      hint: "Eine Erinnerung 1 Tag vorher wird automatisch hinzugefügt.",
      download: ".ics herunterladen",
      copy: "Kopieren",
      missingTitle: "Bitte einen Titel eingeben.",
      missingDateTime: "Bitte Datum und Uhrzeit wählen.",
      invalidDate: "Ungültiges Datum oder Uhrzeit.",
      minDuration: "Die Dauer muss mindestens 5 Minuten betragen.",
      downloaded: "Kalenderdatei heruntergeladen ✅",
      copied: "ICS-Inhalt in die Zwischenablage kopiert 📋",
      copyFail: "Kopieren fehlgeschlagen: ",
      error: "Fehler: ",
    },

    pt: {
      heading: "📅 Adicionar evento ao seu calendário",
      title: "Título *",
      date: "Data *",
      time: "Hora *",
      duration: "Duração (minutos) *",
      location: "Local",
      description: "Descrição",
      hint: "Um lembrete de 1 dia antes é adicionado automaticamente.",
      download: "Baixar .ics",
      copy: "Copiar",
      missingTitle: "Por favor, insira um título.",
      missingDateTime: "Por favor, escolha data e hora.",
      invalidDate: "Data ou hora inválida.",
      minDuration: "A duração deve ser de pelo menos 5 minutos.",
      downloaded: "Arquivo de calendário baixado ✅",
      copied: "Conteúdo ICS copiado para a área de transferência 📋",
      copyFail: "Falha ao copiar: ",
      error: "Erro: ",
    },
  };

  // ------------------------------------------------------------
  // 2. INTERNAL HELPERS (single-purpose)
  // ------------------------------------------------------------

  function getFallbackLang() {
    return ns.config.defaults.lang;
  }

  function isSupportedLang(code) {
    return ns.config.supported.langs.includes(code);
  }

  function resolveLang(code) {
    return isSupportedLang(code) ? code : getFallbackLang();
  }

  function getDictionary(lang) {
    return dictionaries[lang] || dictionaries[getFallbackLang()];
  }

  function lookupKey(lang, key) {
    const primary = getDictionary(lang);
    if (primary && primary[key] != null) return primary[key];

    const fallback = getDictionary(getFallbackLang());
    if (fallback && fallback[key] != null) return fallback[key];

    return key; // last resort: show the key itself
  }

  function setHtmlLangAttribute(lang) {
    document.documentElement.setAttribute("lang", lang);
  }

  function fillElementText($el, text) {
    $el.text(text);
  }

  function translateOne(el, lang) {
    const $el = $(el);
    const key = $el.attr("data-i18n");
    if (!key) return;
    fillElementText($el, lookupKey(lang, key));
  }

  function translateAll(lang) {
    $("[data-i18n]").each(function () {
      translateOne(this, lang);
    });
  }

  // ------------------------------------------------------------
  // 3. PUBLIC API
  // ------------------------------------------------------------

  ns.i18n = {
    /**
     * Translate a single key.
     * Fallback chain: lang → default lang → raw key.
     */
    t(key, lang) {
      return lookupKey(resolveLang(lang), key);
    },

    /**
     * Apply translations to every [data-i18n] element in the DOM
     * and update <html lang="...">.
     */
    apply(lang) {
      const resolved = resolveLang(lang);
      setHtmlLangAttribute(resolved);
      translateAll(resolved);
      return resolved;
    },

    /**
     * Expose the resolver so other modules (e.g. form validation)
     * can reuse the exact same fallback logic.
     */
    resolveLang,

    /**
     * Expose raw dictionaries for diagnostics / extension.
     */
    dictionaries,
  };
})((window.ics_gen = window.ics_gen || {}));
