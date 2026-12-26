(() => {
  const EGGS_PER_PERSON = 2;
  const NBSP = "\u00a0";
  const plural = (count, one, many) => `<b>${count}${NBSP}${count > 1 ? many : one}</b>`;
  // "layers" lists what is already in the pan; "minutes" adds a timer.
  const STEPS = [
    { layers: [], text: (n) => `Sortez ${plural(n * EGGS_PER_PERSON, "œuf", "œufs")}, ${plural(n, "poivron", "poivrons")}, un oignon et <b>${n * 200}${NBSP}g</b> de tomates.` },
    { layers: ["onion"], minutes: 5, text: () => "Faites fondre l’oignon à feu doux." },
    { layers: ["onion", "pepper"], minutes: 10, text: (n) => `Ajoutez ${n > 1 ? "les poivrons" : "le poivron"} en lanières.` },
    { layers: ["onion", "pepper", "sauce"], minutes: 15, text: () => "Versez les tomates et le cumin. Laissez épaissir." },
    { layers: ["onion", "pepper", "sauce", "well"], text: (n) => `Creusez ${plural(n * EGGS_PER_PERSON, "puits", "puits")} à la cuillère.` },
    { layers: ["onion", "pepper", "sauce", "well", "egg"], minutes: 6, text: () => "Cassez les œufs et couvrez. Le jaune doit rester coulant." },
    { layers: ["onion", "pepper", "sauce", "well", "egg", "herb"], text: () => "Parsemez de persil. Servez dans la poêle." }
  ];

  const part = (name) => document.querySelector(`[data-${name}]`);
  const portions = document.querySelector("#portions");
  const timer = { total: 0, left: 0, tick: null };
  let step = 0;
  const motion = window.nicolabzMotion;

  // The same positions at every visit: the pan must not change between two steps.
  function scatter(count, radius, seed) {
    return Array.from({ length: count }, (_, index) => {
      const angle = index * 2.399963 + seed;
      const distance = radius * Math.sqrt((index + .5) / count);
      return { x: 300 + distance * Math.cos(angle), y: 300 + distance * Math.sin(angle), turn: (index * 67 + seed * 40) % 360 };
    });
  }
  function eggPositions(count) {
    const inner = count > 6 ? 2 : 0;
    const ring = (size, radius, offset) => Array.from({ length: size }, (_, index) => {
      const angle = (index / size) * 2 * Math.PI + offset;
      return { x: 300 + radius * Math.cos(angle), y: 300 + radius * Math.sin(angle) };
    });
    return [...ring(count - inner, count > 4 ? 140 : 100, -.6), ...ring(inner, 48, .3)];
  }

  function drawPan() {
    const eggs = eggPositions(portions.valueAsNumber * EGGS_PER_PERSON);
    const layer = (name, shapes) => `<g class="pan-layer" data-layer="${name}">${shapes.map((shape, index) => shape.replace(" ", ` style="--index: ${index}" `)).join("")}</g>`;
    const curve = (name, length) => ({ x, y, turn }) => `<path class="${name}" d="M${-length} 0q${length} ${-length * .8} ${length * 2} 0" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(0)})"/>`;
    part("pan").innerHTML = `
      <rect class="pan-handle" x="-330" y="268" width="420" height="64" rx="32" transform="rotate(-38 300 300)"/>
      <circle class="pan-edge" cx="300" cy="300" r="262"/><circle class="pan-inside" cx="300" cy="300" r="238"/>
      ${layer("sauce", [`<circle class="pan-sauce" cx="300" cy="300" r="226"/>`, ...scatter(26, 205, 1).map(({ x, y }, index) => `<circle class="pan-chunk" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${12 + (index % 4) * 4}"/>`)])}
      ${layer("onion", scatter(24, 200, 2).map(curve("pan-onion", 17)))}
      ${layer("pepper", scatter(21, 195, 4).map(curve("pan-pepper", 27)))}
      ${layer("well", eggs.map(({ x, y }) => `<circle class="pan-well" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="47"/>`))}
      ${layer("egg", eggs.flatMap(({ x, y }) => [`<ellipse class="pan-white" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="50" ry="44"/>`, `<circle class="pan-yolk" cx="${(x + 4).toFixed(1)}" cy="${(y - 3).toFixed(1)}" r="19"/>`]))}
      <g class="pan-bubbles">${scatter(12, 190, 3).map(({ x, y }, index) => `<circle class="pan-bubble example-loop" style="--index: ${index}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${8 + (index % 3) * 4}"/>`).join("")}</g>
      ${layer("herb", scatter(34, 205, 6).map(({ x, y, turn }) => `<ellipse class="pan-herb" rx="9" ry="4" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(0)})"/>`))}
      <g class="pan-steam">${[190, 300, 410].map((x, index) => `<path class="example-loop" style="--index: ${index}" d="M${x} 330q-34-40 0-80t0-80t0-80"/>`).join("")}</g>`;
  }

  function showLayers() {
    const { layers, minutes } = STEPS[step];
    part("pan").toggleAttribute("data-hot", Boolean(minutes));
    part("pan").toggleAttribute("data-simmering", Boolean(minutes) && layers.includes("sauce"));
    for (const layer of part("pan").querySelectorAll("[data-layer]")) layer.toggleAttribute("data-off", !layers.includes(layer.dataset.layer));
    const names = { onion: "oignon", pepper: "poivron", sauce: "sauce tomate", egg: "œufs", herb: "persil" };
    const visible = layers.map((name) => names[name]).filter(Boolean);
    part("pan").setAttribute("aria-label", visible.length ? `Dans la poêle : ${visible.join(", ")}.` : "La poêle est vide.");
  }

  function showTimer() {
    const elapsed = timer.total ? (1 - timer.left / timer.total) * 100 : 0;
    part("ring").style.setProperty("--nz-ring", `conic-gradient(var(--color-text) ${elapsed}%, color-mix(in srgb, var(--color-text) 18%, transparent) 0)`);
    part("clock").textContent = `${Math.floor(timer.left / 60)}:${String(timer.left % 60).padStart(2, "0")}`;
    const label = timer.tick ? "Pause" : timer.left === 0 ? "Relancer" : timer.left < timer.total ? "Reprendre" : "Lancer le minuteur";
    part("timer-toggle").innerHTML = `${window.nicolabzExamples.icon(timer.tick ? "pause" : "play")} ${label}`;
  }
  function stopTimer() {
    clearInterval(timer.tick);
    timer.tick = null;
  }
  function toggleTimer() {
    if (timer.tick) stopTimer();
    else {
      if (timer.left === 0) timer.left = timer.total;
      const end = Date.now() + timer.left * 1000;
      timer.tick = setInterval(() => {
        // A hidden tab slows intervals down: the clock gives the remaining time.
        timer.left = Math.max(0, Math.round((end - Date.now()) / 1000));
        if (timer.left === 0) { stopTimer(); motion.play(part("timer"), "nz-shake"); }
        showTimer();
      }, 250);
    }
    showTimer();
  }

  function showText(isNewStep) {
    const text = STEPS[step].text(portions.valueAsNumber);
    // Quantities hold a non-breaking space, so that a word here is never a broken tag.
    part("sentence").innerHTML = isNewStep ? text.split(" ").map((word, index) => `<span class="nz-title-word" style="--nz-motion-index: ${index}">${word}</span>`).join(" ") : text;
  }
  function goTo(index) {
    if (index < 0 || index >= STEPS.length) return;
    step = index;
    stopTimer();
    timer.total = timer.left = (STEPS[step].minutes || 0) * 60;
    part("timer").toggleAttribute("data-idle", !timer.total);
    part("count").textContent = step === 0 ? "Avant de commencer" : `Étape ${step} sur ${STEPS.length - 1}`;
    part("previous").disabled = step === 0;
    part("next").disabled = step === STEPS.length - 1;
    for (const [position, button] of [...part("steps").querySelectorAll("button")].entries()) {
      button.toggleAttribute("data-done", position <= step);
      if (position === step) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    }
    showText(true);
    showLayers();
    showTimer();
    motion.play(part("pan"), "recipe-toss");
  }

  part("steps").innerHTML = STEPS.map((_, index) => `<li><button type="button" aria-label="${index ? `Étape ${index}` : "Ingrédients"}"></button></li>`).join("");
  part("steps").addEventListener("click", (event) => {
    const item = event.target.closest("li");
    if (item) goTo([...part("steps").children].indexOf(item));
  });
  part("previous").addEventListener("click", () => goTo(step - 1));
  part("next").addEventListener("click", () => goTo(step + 1));
  part("timer-toggle").addEventListener("click", toggleTimer);
  document.addEventListener("keydown", (event) => {
    if (event.target.matches("input, summary")) return;
    if (event.key === "ArrowRight") goTo(step + 1);
    if (event.key === "ArrowLeft") goTo(step - 1);
  });
  window.nicolabzControls.initializeStepper(part("portions"));
  portions.addEventListener("change", () => {
    portions.value = Math.min(4, Math.max(1, Math.round(portions.valueAsNumber) || 1));
    drawPan();
    showLayers();
    showText(false);
  });

  drawPan();
  goTo(0);
})();
