(() => {
  const motion = window.nicolabzMotion;
  const WORDS = ["Aucune", "Une", "Deux", "Trois", "Quatre"];
  const ads = document.querySelectorAll(".paper-ads .nz-check-toggle");
  const left = document.querySelector("[data-left]");
  for (const ad of ads) {
    ad.addEventListener("click", () => {
      ad.setAttribute("aria-pressed", String(ad.getAttribute("aria-pressed") !== "true"));
      const count = [...ads].filter((item) => item.getAttribute("aria-pressed") !== "true").length;
      left.textContent = WORDS[count];
      motion.play(left.parentElement, "nz-pop");
      left.nextSibling.textContent = count > 1 ? " affaires à régler" : " affaire à régler";
    });
  }

  const bars = document.querySelectorAll("[data-day]");
  const reading = document.querySelector("[data-reading]");
  for (const bar of bars) {
    bar.addEventListener("click", () => {
      for (const item of bars) item.setAttribute("aria-pressed", String(item === bar));
      const { day, value } = bar.dataset;
      reading.textContent = `${day[0].toUpperCase()}${day.slice(1)} : ${value} kWh`;
      motion.play(reading, "nz-pop");
    });
  }

  // Articles slide to their new place instead of jumping.
  const paper = document.querySelector(".paper");
  for (const [index, article] of document.querySelectorAll(".paper-grid article").entries()) article.style.viewTransitionName = `article-${index}`;
  document.querySelector(".paper-tools").addEventListener("change", (event) => {
    motion.transition(() => { paper.dataset.format = event.target.value; });
  });

  motion.revealTitle(document.querySelector(".paper h1"));
  motion.reveal();
  motion.countUp(document.querySelector("[data-value='42']"));

  document.querySelector("[data-print]").addEventListener("click", () => window.print());
})();
