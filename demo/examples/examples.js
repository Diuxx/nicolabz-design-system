/* Loaded in <head>, right after theme.js. Builds the "Exemples" menu and gives each page its own palette. */
(() => {
  const EXAMPLES = [
    { file: "journee.html", title: "Journée", hint: "Un cadran de 24 heures", icon: "clock" },
    { file: "recette.html", title: "Recette", hint: "Une étape à la fois", icon: "coffee" },
    { file: "potager.html", title: "Potager", hint: "Un plan qui suit les mois", icon: "sun" },
    { file: "gazette.html", title: "Gazette", hint: "La maison en journal", icon: "book-open" },
    { file: "voyage.html", title: "Voyage", hint: "Un trajet qui défile", icon: "train-front" },
    { file: "../workspace.html", title: "Espace de travail", hint: "Le style de Cortex", icon: "message-square" }
  ];
  const root = document.documentElement;
  // The visitor's saved palette stays stored for the gallery and is not applied here.
  root.dataset.palette = root.dataset.examplePalette;

  const icon = (name) => `<svg class="nz-icon" aria-hidden="true"><use href="../../src/icons/icons.svg#${name}"></use></svg>`;

  function menuMarkup() {
    const links = EXAMPLES.map(({ file, title, hint, icon: name }) => {
      const current = location.pathname.endsWith(`/${file}`) ? ' aria-current="page"' : "";
      return `<a href="${file}"${current}>${icon(name)}<span>${title}<small>${hint}</small></span></a>`;
    });
    return `
      <details class="nz-dropdown">
        <summary class="nz-button nz-button-secondary">${icon("layers")} Exemples</summary>
        <div class="nz-dropdown-panel">${links.join("")}<hr><a href="../index.html">${icon("boxes")}<span>Tous les composants</span></a></div>
      </details>`;
  }

  const TOGGLE = `
      <button class="nz-round-button nz-round-button-soft" type="button" data-theme-light-label="Activer le thème clair" data-theme-dark-label="Activer le thème sombre">
        <span data-theme-moon>${icon("moon")}</span><span data-theme-sun hidden>${icon("sun")}</span>
      </button>`;

  // Pages with a movement that never ends offer a way to stop it.
  const PAUSE = `
      <button class="nz-round-button nz-round-button-soft nz-press example-pause" type="button" aria-label="Figer les animations" aria-pressed="false">
        <span class="nz-icon-swap">${icon("pause")}${icon("play")}</span>
      </button>`;

  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.querySelector("[data-examples-menu]");
    const isAmbient = bar.hasAttribute("data-ambient");
    bar.innerHTML = menuMarkup() + (isAmbient ? PAUSE : "") + TOGGLE;
    window.nicolabzComponents.initializeDropdown(bar.querySelector("details"));
    bar.querySelector(".example-pause")?.addEventListener("click", (event) => {
      const isPaused = root.toggleAttribute("data-paused");
      event.currentTarget.setAttribute("aria-pressed", String(isPaused));
    });
    window.nicolabzTheme.initializeToggle(bar.querySelector(":scope > button:last-child"));
  });

  window.nicolabzExamples = { icon };
})();
