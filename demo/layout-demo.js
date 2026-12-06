(() => {
  for (const toggle of document.querySelectorAll("[data-theme-toggle]")) {
    window.nicolabzTheme.initializeToggle(toggle);
  }
  for (const menu of document.querySelectorAll("[data-profile-menu]")) {
    window.nicolabzComponents.initializeDropdown(menu);
  }

  const form = document.querySelector("[data-demo-form]");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      document.querySelector("[data-form-feedback]").textContent = "Sample preferences accepted for this demonstration.";
    });
  }

  const dialog = document.querySelector("#sample-dialog");
  if (!dialog) return;
  let opener;
  for (const button of document.querySelectorAll("[data-open-dialog]")) {
    button.addEventListener("click", () => {
      opener = button;
      dialog.returnValue = "";
      dialog.showModal();
    });
  }
  dialog.addEventListener("close", () => {
    if (dialog.returnValue === "confirm") {
      document.querySelector("[data-dialog-feedback]").textContent = "Sample item accepted: " + document.querySelector("#sample-name").value;
    }
    dialog.querySelector("form").reset();
    opener?.focus();
  });
})();
