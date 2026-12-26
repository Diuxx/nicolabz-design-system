(() => {
  const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  const COLUMNS = 4;
  // Months are numbered from 1. The months between sowing and harvest are growth.
  const BEDS = [
    { name: "Tomates", tone: 6, shape: "tall", sow: [4, 5], harvest: [7, 8, 9], tip: "Un tuteur par pied, et un arrosage au pied le matin." },
    { name: "Haricots", tone: 1, shape: "tall", sow: [5, 6], harvest: [7, 8, 9], tip: "Cueillir tous les deux jours pour en avoir plus longtemps." },
    { name: "Courges", tone: 3, shape: "round", sow: [5], harvest: [9, 10], tip: "Laisser sécher le pédoncule avant de couper." },
    { name: "Ail", tone: 5, shape: "spike", sow: [11], harvest: [6, 7], tip: "Planter la pointe en haut, à deux doigts de profondeur." },
    { name: "Fraises", tone: 6, shape: "low", sow: [3], harvest: [5, 6, 7], tip: "Pailler avant les premiers fruits." },
    { name: "Salades", tone: 1, shape: "low", sow: [3, 4], harvest: [5, 6, 7, 8, 9], tip: "En semer une ligne toutes les trois semaines." },
    { name: "Courgettes", tone: 3, shape: "round", sow: [5], harvest: [7, 8, 9], tip: "Deux pieds suffisent pour quatre personnes." },
    { name: "Poireaux", tone: 2, shape: "spike", sow: [4], harvest: [10, 11, 12, 1, 2], tip: "Butter la terre pour garder le fût blanc." },
    { name: "Carottes", tone: 3, shape: "spike", sow: [3, 4, 5], harvest: [7, 8, 9, 10], tip: "Éclaircir quand elles ont trois feuilles." },
    { name: "Radis", tone: 6, shape: "low", sow: [3, 4], harvest: [5, 6], tip: "Prêts en quatre semaines, à arroser souvent." },
    { name: "Choux", tone: 4, shape: "round", sow: [5, 6], harvest: [10, 11, 12], tip: "Un filet les protège des papillons." },
    { name: "Mâche", tone: 1, shape: "low", sow: [8, 9], harvest: [11, 12, 1, 2], tip: "Semer à la volée et tasser la terre." }
  ];
  const PHASES = { sow: "À semer", grow: "En croissance", harvest: "À récolter", rest: "Au repos" };

  const part = (name) => document.querySelector(`[data-${name}]`);
  const map = part("map");
  let month = 7;
  let selected = 0;
  let filter = null;
  let shown = {};
  const motion = window.nicolabzMotion;

  const next = (value) => (value % 12) + 1;
  function phaseOf(bed, value) {
    if (bed.sow.includes(value)) return "sow";
    if (bed.harvest.includes(value)) return "harvest";
    for (let current = next(bed.sow.at(-1)); current !== bed.harvest[0]; current = next(current)) if (current === value) return "grow";
    return "rest";
  }
  /** From 0 (bare soil) to 1 (ready to pick). */
  function growth(bed) {
    const phase = phaseOf(bed, month);
    if (phase === "rest") return 0;
    if (phase === "sow") return .28;
    if (phase === "harvest") return 1;
    const span = (bed.harvest[0] - bed.sow.at(-1) + 12) % 12;
    return .35 + .5 * (((month - bed.sow.at(-1) + 12) % 12) / span);
  }

  const iso = (x, y, z = 0) => [(x - y) * 86.6, (x + y) * 50 - z];
  const polygon = (name, points) => `<polygon class="${name}" points="${points.map((point) => point.map((value) => value.toFixed(1)).join(",")).join(" ")}"/>`;
  function box(x, y, width, depth, height, names) {
    const top = [iso(x, y, height), iso(x + width, y, height), iso(x + width, y + depth, height), iso(x, y + depth, height)];
    const bottom = [iso(x, y), iso(x + width, y), iso(x + width, y + depth), iso(x, y + depth)];
    return polygon(names[1], [top[3], top[2], bottom[2], bottom[3]]) + polygon(names[2], [top[2], top[1], bottom[1], bottom[2]]) + polygon(names[0], top);
  }

  const SHAPES = {
    tall: `<path class="plant-stem" d="M0 0V-62"/><circle class="plant-leaf" cx="-7" cy="-20" r="10"/><circle class="plant-light" cx="8" cy="-34" r="11"/><circle class="plant-leaf" cx="-5" cy="-50" r="10"/><g data-fruit><circle class="plant-fruit" cx="-9" cy="-30" r="5.5"/><circle class="plant-fruit" cx="9" cy="-19" r="5.5"/><circle class="plant-fruit" cx="5" cy="-49" r="5"/></g>`,
    round: `<ellipse class="plant-leaf" cx="-11" cy="-7" rx="15" ry="9"/><ellipse class="plant-light" cx="11" cy="-10" rx="15" ry="9"/><g data-fruit><ellipse class="plant-fruit" cx="1" cy="-10" rx="13" ry="10"/></g>`,
    spike: `<path class="plant-stem" d="M0 0q-3-20-13-31M0 0V-40M0 0q3-20 13-31M0 0q-1-14-19-17M0 0q1-14 19-17"/><g data-fruit><ellipse class="plant-fruit" cx="0" cy="-3" rx="5.5" ry="7"/></g>`,
    low: `<ellipse class="plant-leaf" cx="-6" cy="-5" rx="11" ry="7"/><ellipse class="plant-leaf" cx="7" cy="-5" rx="11" ry="7"/><ellipse class="plant-light" cx="0" cy="-10" rx="10" ry="7"/><g data-fruit><circle class="plant-fruit" cx="-6" cy="-3" r="4.5"/><circle class="plant-fruit" cx="8" cy="-6" r="4.5"/></g>`
  };

  function drawBed(bed, index) {
    const x = (index % COLUMNS) * 1.22;
    const y = Math.floor(index / COLUMNS) * 1.22;
    const plants = [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]].map(([dx, dy]) => {
      const [left, top] = iso(x + dx, y + dy, 16);
      return `<g transform="translate(${left.toFixed(1)} ${top.toFixed(1)})"><g class="plant example-loop" data-shape="${bed.shape}">${SHAPES[bed.shape]}</g></g>`;
    });
    return `<g class="bed nz-tone-${bed.tone}" role="button" tabindex="0" data-bed="${index}" style="--index: ${index}"><g class="bed-body">${box(x, y, 1, 1, 16, ["bed-top", "bed-left", "bed-right"])}${plants.join("")}</g></g>`;
  }
  function drawMap() {
    const lawn = box(-.32, -.32, 5.3, 4.08, 0, ["garden-lawn", "garden-lawn-edge", "garden-lawn-edge"]);
    const edge = box(-.32, -.32, 5.3, 4.08, -18, ["garden-lawn-edge", "garden-lawn-edge", "garden-lawn-edge"]);
    map.innerHTML = `<g transform="translate(-54 0)">${edge}${lawn}${BEDS.map(drawBed).join("")}</g>`;
  }

  const SEASONS = ["winter", "winter", "summer", "summer", "summer", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"];
  /** Snow, falling leaves or butterflies, spread the same way at every visit. */
  function showAir() {
    const season = SEASONS[month - 1];
    if (part("air").dataset.air === season) return;
    part("air").dataset.air = season;
    const count = season === "summer" ? 3 : 22;
    const wings = `<svg viewBox="-12 -10 24 20"><path d="M0 0C-4-12-13-9-11-2-10 3-4 3 0 0-5 3-8 9-4 9-1 9 0 4 0 0"/><path d="M0 0C4-12 13-9 11-2 10 3 4 3 0 0 5 3 8 9 4 9 1 9 0 4 0 0"/></svg>`;
    part("air").innerHTML = Array.from({ length: count }, (_, index) => `<i class="example-loop" style="--index: ${index}; left: ${season === "summer" ? 30 + index * 17 : (index * 37) % 100}%">${season === "summer" ? wings : ""}</i>`).join("");
  }

  function showCard() {
    const bed = BEDS[selected];
    const calendar = MONTHS.map((name, index) => {
      const phase = phaseOf(bed, index + 1);
      return `<li data-phase="${phase}"${index + 1 === month ? ' aria-current="true"' : ""} aria-label="${name} : ${PHASES[phase]}">${name[0]}</li>`;
    });
    part("card").innerHTML = `
      <header><span class="nz-icon-badge nz-tone-${bed.tone}">${window.nicolabzExamples.icon("sun")}</span><div><h2>${bed.name}</h2><p>${PHASES[phaseOf(bed, month)]}</p></div></header>
      <ol class="garden-calendar">${calendar.join("")}</ol>
      <p>${bed.tip}</p>`;
  }

  function show() {
    const phases = BEDS.map((bed) => phaseOf(bed, month));
    const isWinter = month === 12 || month <= 2;
    map.style.setProperty("--lawn", isWinter ? "26%" : month === 3 || month >= 10 ? "52%" : "70%");
    for (const [index, element] of map.querySelectorAll("[data-bed]").entries()) {
      const size = growth(BEDS[index]);
      element.setAttribute("aria-label", `${BEDS[index].name}, ${PHASES[phases[index]].toLowerCase()}`);
      element.setAttribute("aria-pressed", String(index === selected));
      element.toggleAttribute("data-dimmed", Boolean(filter) && phases[index] !== filter);
      for (const plant of element.querySelectorAll(".plant")) plant.style.scale = size * 1.55;
      for (const fruit of element.querySelectorAll("[data-fruit]")) fruit.style.display = phases[index] === "harvest" ? "" : "none";
    }
    const count = (phase) => phases.filter((value) => value === phase).length;
    part("month-name").textContent = MONTHS[month - 1];
    part("month-name").style.setProperty("--letters", MONTHS[month - 1].length);
    part("summary").textContent = `${MONTHS[month - 1]} : ${count("sow")} à semer, ${count("harvest")} à récolter`;
    part("month").setAttribute("aria-valuetext", MONTHS[month - 1]);
    showCard();
    showAir();
    if (shown.month && shown.month !== month) motion.play(part("month-name"), "garden-turn");
    if (shown.month && shown.selected !== selected) motion.play(part("card"), "nz-pop");
    shown = { month, selected };
  }

  function selectFrom(event) {
    const bed = event.target.closest("[data-bed]");
    if (!bed) return;
    selected = Number(bed.dataset.bed);
    show();
  }
  map.addEventListener("click", selectFrom);
  map.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    selectFrom(event);
  });
  part("month").addEventListener("input", (event) => { month = event.target.valueAsNumber + 1; show(); });
  part("filters").addEventListener("click", (event) => {
    const chip = event.target.closest("[data-filter]");
    if (!chip) return;
    filter = filter === chip.dataset.filter ? null : chip.dataset.filter;
    for (const item of part("filters").children) item.setAttribute("aria-pressed", String(item.dataset.filter === filter));
    show();
  });

  drawMap();
  if (!motion.reducedMotion()) {
    // Plants grow from the ground once their bed is in place.
    const garden = document.querySelector(".garden");
    garden.dataset.entering = "";
    for (const plant of map.querySelectorAll(".plant")) plant.style.scale = 0;
    void garden.offsetWidth;
    setTimeout(() => delete garden.dataset.entering, 2000);
  }
  show();
})();
