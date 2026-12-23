(() => {
  const motion = window.nicolabzMotion;
  const story = (id) => document.querySelector(`[data-story="${id}"] [data-preview]`);
  document.querySelector("[data-reduced-notice]").hidden = !motion.reducedMotion();

  // Each entry starts one animation and returns its cleanup function, so it can be replayed.
  const replayable = {
    reveal: () => motion.reveal(story("reveal")),
    "title-reveal": () => motion.revealTitle(story("title-reveal").querySelector(".nz-title-reveal")),
    "data-reveal": () => {
      const cleanups = [motion.reveal(story("data-reveal")), motion.countUp(story("data-reveal").querySelector("[data-value]"))];
      return () => cleanups.forEach((cleanup) => cleanup());
    },
    "loading-swap": () => {
      const swap = story("loading-swap").querySelector(".nz-loading-swap");
      swap.setAttribute("aria-busy", "true");
      const timer = setTimeout(() => swap.setAttribute("aria-busy", "false"), 1400);
      return () => clearTimeout(timer);
    }
  };
  const cleanups = new Map();
  function replay(name) {
    cleanups.get(name)?.();
    cleanups.set(name, replayable[name]());
  }
  Object.keys(replayable).forEach(replay);
  for (const button of document.querySelectorAll("[data-replay]")) button.addEventListener("click", () => replay(button.dataset.replay));

  motion.revealTitle(document.querySelector("#page-title"));
  motion.halo();
  motion.pinned(document.querySelector(".nz-pinned"));

  function toggleAttribute(button, name) {
    button.addEventListener("click", () => button.setAttribute(name, String(button.getAttribute(name) !== "true")));
  }
  toggleAttribute(document.querySelector("[data-demo-menu]"), "aria-expanded");
  toggleAttribute(document.querySelector("[data-demo-bell]"), "aria-pressed");

  const copy = document.querySelector("[data-demo-copy]");
  let copyTimer;
  copy.addEventListener("click", () => {
    clearTimeout(copyTimer);
    copy.dataset.state = "done";
    copy.querySelector("[data-copy-label]").textContent = "Copié";
    copyTimer = setTimeout(() => {
      delete copy.dataset.state;
      copy.querySelector("[data-copy-label]").textContent = "Copier";
    }, 1800);
  });

  const form = document.querySelector("[data-demo-validation]");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { email } = form.elements;
    const status = form.querySelector(".motion-status");
    const valid = email.checkValidity();
    email.setAttribute("aria-invalid", String(!valid));
    status.dataset.valid = String(valid);
    if (valid) {
      status.replaceChildren(document.querySelector("[data-demo-success]").content.cloneNode(true), "Adresse enregistrée.");
    } else {
      status.textContent = "Saisis une adresse e-mail valide.";
      motion.play(email, "nz-shake");
      email.focus();
    }
  });

  const shared = document.querySelector("[data-demo-shared]");
  const list = shared.querySelector("[data-shared-list]");
  const detail = shared.querySelector("[data-shared-detail]");
  const detailTile = detail.querySelector(".motion-tile");
  let opener;
  function swapViews(showDetail) {
    // A view-transition-name must be unique, so it moves from one view to the other.
    const tile = opener.querySelector(".motion-tile");
    (showDetail ? tile : detailTile).style.viewTransitionName = "nz-shared-tile";
    return motion.transition(() => {
      list.hidden = showDetail;
      detail.hidden = !showDetail;
      tile.style.viewTransitionName = showDetail ? "" : "nz-shared-tile";
      detailTile.style.viewTransitionName = showDetail ? "nz-shared-tile" : "";
    }).then(() => {
      tile.style.viewTransitionName = "";
      detailTile.style.viewTransitionName = "";
    });
  }
  list.addEventListener("click", async (event) => {
    const item = event.target.closest("[data-shared-item]");
    if (!item) return;
    opener = item;
    const tile = item.querySelector(".motion-tile");
    detailTile.className = tile.className;
    detailTile.replaceChildren(tile.firstElementChild.cloneNode(true));
    detail.querySelector("h4").textContent = item.dataset.sharedItem;
    detail.querySelector("p").textContent = item.dataset.sharedText;
    await swapViews(true);
    detail.querySelector("h4").focus({ preventScroll: true });
  });
  detail.querySelector("[data-shared-back]").addEventListener("click", async () => {
    await swapViews(false);
    opener.focus({ preventScroll: true });
  });

  const aurora = document.querySelector("[data-demo-aurora]");
  const auroraToggle = aurora.querySelector("[data-aurora-toggle]");
  auroraToggle.addEventListener("click", () => {
    const paused = aurora.toggleAttribute("data-paused");
    auroraToggle.setAttribute("aria-pressed", String(paused));
  });
})();
