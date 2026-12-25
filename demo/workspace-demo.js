(() => {
  const { initializeFloatingCard, initializeHistoryRow, initializeTree, trackKeyboard } = window.nicolabzComponents;
  const root = document.documentElement;
  const views = document.querySelectorAll("[data-view]");
  const viewLinks = document.querySelectorAll(".nz-side-nav a, .nz-workspace-controls a");

  function showView() {
    const current = [...views].find((view) => "#" + view.id === location.hash) || views[0];
    for (const view of views) view.hidden = view !== current;
    for (const link of viewLinks) {
      if (link.hash === "#" + current.id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }
  // Links only switch the view: the page never jumps to an anchor.
  for (const link of viewLinks) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      history.pushState(null, "", link.hash);
      showView();
    });
  }
  window.addEventListener("popstate", showView);
  showView();

  window.nicolabzTheme.initializeToggle(document.querySelector("[data-theme-toggle]"));
  window.nicolabzSelectMenu.initializeSelectMenus();
  trackKeyboard();
  for (const row of document.querySelectorAll("[data-history-row]")) initializeHistoryRow(row);
  initializeTree(document.querySelector("[data-tree]"));
  for (const trigger of document.querySelectorAll("[data-card]")) {
    initializeFloatingCard(trigger, document.getElementById(trigger.dataset.card));
  }

  const paletteSelect = document.querySelector("[data-palette-select]");
  paletteSelect.value = root.dataset.palette || "cortex";
  paletteSelect.addEventListener("change", () => window.nicolabzTheme.setPalette(paletteSelect.value));

  const historyButton = document.querySelector("[data-history]");
  historyButton.addEventListener("click", () => {
    const panel = document.getElementById(historyButton.getAttribute("aria-controls"));
    panel.hidden = !panel.hidden;
    historyButton.setAttribute("aria-expanded", String(!panel.hidden));
  });

  document.querySelector("[data-new-chat]").addEventListener("click", () => {
    document.querySelector(".nz-chat-log").hidden = true;
    document.querySelector(".nz-chat-empty").hidden = false;
  });

  for (const form of document.querySelectorAll("[data-chat-form]")) {
    form.addEventListener("submit", (event) => event.preventDefault());
  }

  for (const button of document.querySelectorAll("[data-goto]")) {
    button.addEventListener("click", () => {
      button.closest(".nz-columns").dataset.step = button.dataset.goto;
      if (!button.classList.contains("nz-column-row")) return;
      for (const row of button.parentElement.querySelectorAll(".nz-column-row")) row.removeAttribute("aria-current");
      button.setAttribute("aria-current", "true");
    });
  }
})();
