(() => {
  const controls = window.nicolabzControls;
  controls.initializeStepper(document.querySelector(".nz-stepper"));
  controls.initializeCombobox(document.querySelector(".nz-combobox"), {
    items: [
      { id: "tls", label: "Toulouse · Centre" },
      { id: "set", label: "Sète · Port" },
      { id: "mpl", label: "Montpellier · Gare" },
      { id: "par", label: "Paris · Gare de Lyon" },
      { id: "lys", label: "Lyon · Part-Dieu" }
    ],
    empty: "Aucune destination trouvée.",
    loading: "Chargement…",
    invalid: "Sélectionner une destination de la liste."
  });
  controls.initializeImagePicker(document.querySelector(".nz-image-picker"), {
    maxBytes: 5 * 1024 * 1024,
    loading: "Lecture de l’image…",
    invalid: "Choisir une image valide de 5 Mio maximum."
  });
  const dropInput = document.querySelector("#demo-drop-input");
  const dropResult = document.querySelector("#demo-drop-result");
  function describeFiles(files) {
    dropResult.textContent = files.length === 1 ? files[0].name : "Choisir un seul fichier.";
  }
  controls.initializeDropzone(document.querySelector("#demo-drop"), {
    onActivate: () => dropInput.click(),
    onDrop: (transfer) => describeFiles(transfer.files),
    onInvalid: () => describeFiles([])
  });
  dropInput.addEventListener("change", () => describeFiles(dropInput.files));
  const rowStatus = document.querySelector("[data-row-status]");
  document.querySelector("[data-demo-detail]").addEventListener("click", () => {
    rowStatus.textContent = "Dossier Documents · 12 fichiers.";
  });
  document.querySelector("[data-demo-favorite]").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const favorite = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(favorite));
    rowStatus.textContent = favorite ? "Ajouté aux favoris." : "Retiré des favoris.";
  });
  const calendar = document.querySelector("#demo-calendar");
  window.nicolabzCalendar.initializeCalendar(calendar);
  calendar.addEventListener("nz-calendar-change", (event) => {
    document.querySelector("#demo-calendar-result").textContent = "Date sélectionnée : " + event.detail.value;
  });
  const monthPicker = document.querySelector("#demo-month-picker");
  window.nicolabzMonthPicker.initializeMonthPicker(monthPicker);
  monthPicker.addEventListener("nz-month-change", (event) => {
    document.querySelector("#demo-month-result").textContent = "Mois sélectionné : " + event.detail.value;
  });
  for (const toggle of document.querySelectorAll("[data-demo-check]")) {
    toggle.addEventListener("click", () => toggle.setAttribute("aria-pressed", String(toggle.getAttribute("aria-pressed") !== "true")));
  }
  const scene = document.querySelector("[data-demo-scene]");
  function describeLevel(amount) {
    if (amount < 0) return ["negative", "Déficit"];
    if (amount <= 50) return ["warning", "Vigilance"];
    return amount < 100 ? ["neutral", "Neutre"] : ["positive", "Confortable"];
  }
  scene.querySelector("input").addEventListener("input", (event) => {
    const [level, label] = describeLevel(Number(event.target.value));
    scene.querySelector("[data-scene-value]").textContent = `${event.target.value} €`;
    scene.querySelector("[data-level]").dataset.level = level;
    scene.querySelector("[data-scene-level]").textContent = label;
  });
  const bars = document.querySelectorAll("[data-demo-bar]");
  for (const bar of bars) {
    bar.addEventListener("click", () => {
      for (const item of bars) item.setAttribute("aria-pressed", String(item === bar));
      document.querySelector("[data-bar-result]").textContent = bar.getAttribute("aria-label");
    });
  }
  const sheet = document.querySelector("#demo-sheet");
  document.querySelector("[data-open-sheet]").addEventListener("click", () => sheet.showModal());
  for (const row of document.querySelectorAll("[data-demo-row-toggle]")) {
    row.addEventListener("click", () => {
      const selected = row.getAttribute("aria-pressed") !== "true";
      row.setAttribute("aria-pressed", String(selected));
      row.querySelector("[data-row-indicator]").textContent = selected ? "Sélectionné" : "Non sélectionné";
    });
  }
  const toastRegion = document.querySelector("[data-toast-region]");
  document.body.append(toastRegion);
  document.querySelector("[data-show-action-toast]").addEventListener("click", () => {
    window.nicolabzComponents.showToast(toastRegion, "Document archivé.", {
      replace: true,
      dismissLabel: "Fermer",
      action: {
        label: "Annuler",
        onClick() {
          window.nicolabzComponents.showToast(toastRegion, "Document restauré.", {
            replace: true, duration: 4000, dismissLabel: "Fermer"
          });
        }
      }
    });
  });
  for (const table of document.querySelectorAll("table.nz-table[data-sortable], table.nz-table[data-filterable]")) {
    window.nicolabzComponents.initializeTable(table);
  }
  for (const tabs of document.querySelectorAll("[data-tabs]")) window.nicolabzComponents.initializeTabs(tabs);
  for (const tooltip of document.querySelectorAll("[data-tooltip]")) window.nicolabzComponents.initializeTooltip(tooltip);
  for (const dropdown of document.querySelectorAll("[data-dropdown]")) window.nicolabzComponents.initializeDropdown(dropdown);
  const dialog = document.querySelector("#demo-dialog");
  document.querySelector("[data-open-dialog]").addEventListener("click", () => dialog.showModal());
  const formDialog = document.querySelector("#demo-form-dialog");
  document.querySelector("[data-open-form-dialog]").addEventListener("click", () => formDialog.showModal());
  formDialog.addEventListener("close", () => {
    if (formDialog.returnValue === "confirm") {
      document.querySelector("[data-dialog-feedback]").textContent = `Projet : ${document.querySelector("#dialog-project-name").value}`;
    }
    formDialog.returnValue = "";
  });
  const messages = {
    info: "Information : une mise à jour est disponible.",
    success: "Succès : les changements sont enregistrés.",
    warning: "Attention : vérifie les informations.",
    error: "Erreur : la sauvegarde a échoué."
  };
  document.querySelector("#toast-position").addEventListener("change", (event) => {
    toastRegion.classList.toggle("nz-toast-region-end", event.target.value === "end");
    toastRegion.classList.toggle("nz-toast-region-top", event.target.value === "top");
  });
  for (const button of document.querySelectorAll("[data-toast-variant]")) {
    button.addEventListener("click", () => {
      const variant = button.dataset.toastVariant;
      window.nicolabzComponents.showToast(toastRegion, messages[variant], { variant, dismissLabel: "Fermer" });
    });
  }
  document.querySelector("[data-show-timed-toast]").addEventListener("click", () => {
    window.nicolabzComponents.showToast(toastRegion, "Information : notification temporaire.", {
      duration: 5000,
      dismissLabel: "Fermer"
    });
  });
  for (const link of document.querySelectorAll("[data-page-link]")) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      for (const item of document.querySelectorAll("[data-page-link]")) {
        if (item === link) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
      }
      for (const row of document.querySelectorAll("tr[data-page]")) row.hidden = row.dataset.page !== link.dataset.pageLink;
    });
  }
  window.nicolabzSelectMenu.initializeSelectMenus();
  window.nicolabzComponents.initializeFloatingCard(document.querySelector("[data-demo-floating]"), document.querySelector("#demo-floating-card"));
  window.nicolabzComponents.initializeHistoryRow(document.querySelector("[data-demo-history]"));
  const chips = document.querySelectorAll("[data-demo-chip]");
  for (const chip of chips) {
    chip.addEventListener("click", () => {
      for (const item of chips) item.setAttribute("aria-pressed", String(item === chip));
    });
  }
  window.nicolabzTheme.initializePalettePicker(document.querySelector(".nz-theme-picker"));
  const form = document.querySelector("#demo-form");
  const formFeedback = document.querySelector("#form-feedback");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const projectName = String(new FormData(form).get("name") ?? "").trim();
    if (!projectName) {
      formFeedback.textContent = "Renseigne ton nom.";
      return;
    }
    formFeedback.textContent = `Démo : « ${projectName} » est prêt à être configuré.`;
  });
})();
