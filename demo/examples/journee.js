(() => {
  const MINUTES = 1440;
  const CATEGORIES = {
    sleep: { name: "Sommeil", tone: 1 }, travel: { name: "Trajets", tone: 8 }, work: { name: "Travail", tone: 2 },
    meal: { name: "Repas", tone: 3 }, sport: { name: "Sport", tone: 4 }, leisure: { name: "Temps libre", tone: 5 }, home: { name: "Maison", tone: 7 }
  };
  // Each entry starts when the previous one ends.
  const WEEKDAY = [["07:00", "sleep", "Nuit"], ["07:45", "meal", "Petit déjeuner"], ["08:30", "travel", "Vélo vers le bureau"], ["12:15", "work", "Dossier client"], ["13:15", "meal", "Déjeuner"], ["17:30", "work", "Réunions"], ["18:15", "travel", "Retour par le canal"], ["19:15", "sport", "Course à pied"], ["20:30", "meal", "Dîner"], ["23:00", "leisure", "Lecture"], ["24:00", "sleep", "Nuit"]];
  const WEEKEND = [["09:00", "sleep", "Nuit"], ["10:15", "meal", "Brunch"], ["12:30", "home", "Marché et rangement"], ["13:30", "meal", "Déjeuner"], ["17:00", "leisure", "Balade"], ["19:00", "home", "Cuisine pour la semaine"], ["20:30", "meal", "Dîner à plusieurs"], ["24:00", "leisure", "Film"]];
  const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  const FIRST_DATE = 21;
  const SUN = { rise: 8 * 60 + 42, set: 16 * 60 + 57 };

  const dial = document.querySelector("[data-dial]");
  const part = (name) => document.querySelector(`[data-${name}]`);
  let day = 4;
  let minute = 10 * 60 + 25;
  let slices = [];
  let frame = 0;
  let isPlaying = false;
  const motion = window.nicolabzMotion;

  function toMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  }
  const formatTime = (value) => `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
  function formatDuration(value) {
    const hours = Math.floor(value / 60);
    const minutes = value % 60;
    if (!hours) return `${minutes} min`;
    return minutes ? `${hours} h ${String(minutes).padStart(2, "0")}` : `${hours} h`;
  }

  // Midnight is at the bottom, noon at the top.
  function point(value, radius) {
    const angle = (value / MINUTES) * 2 * Math.PI + Math.PI / 2;
    return [300 + radius * Math.cos(angle), 300 + radius * Math.sin(angle)].map((coordinate) => coordinate.toFixed(2));
  }
  function arc(start, end, radius) {
    return `M${point(start, radius)} A${radius} ${radius} 0 ${end - start > MINUTES / 2 ? 1 : 0} 1 ${point(end, radius)}`;
  }

  function readDay() {
    let start = 0;
    return (day < 5 ? WEEKDAY : WEEKEND).map(([until, category, label]) => {
      const slice = { start, end: toMinutes(until), category, label };
      start = slice.end;
      return slice;
    });
  }

  function drawDial() {
    const ticks = Array.from({ length: 24 }, (_, hour) => {
      const isLabelled = hour % 3 === 0;
      const [x1, y1] = point(hour * 60, 196);
      const [x2, y2] = point(hour * 60, 204);
      const [x, y] = point(hour * 60, 180);
      return isLabelled ? `<text class="day-hour" style="--index: ${hour / 3}" x="${x}" y="${y}">${hour}</text>` : `<line class="day-tick" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    });
    dial.innerHTML = `
      <path class="day-night" pathLength="1" d="${arc(SUN.set, SUN.rise + MINUTES, 286)}"/>
      <path class="day-light" pathLength="1" d="${arc(SUN.rise, SUN.set, 286)}"/>
      ${slices.map((slice, index) => `<path class="day-slice nz-tone-${CATEGORIES[slice.category].tone}" data-slice="${index}" pathLength="1" style="--index: ${index}" d="${arc(slice.start + 2, slice.end - 2, 243)}"/>`).join("")}
      ${ticks.join("")}
      <line class="day-hand"/><circle class="day-knob" r="9"/><circle class="day-sun" r="11"/>`;
  }

  function showTotals() {
    const totals = {};
    for (const { start, end, category } of slices) totals[category] = (totals[category] || 0) + end - start;
    const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    part("shares").innerHTML = sorted.map(([key, value]) => `<i class="nz-tone-${CATEGORIES[key].tone}" style="--nz-share: ${value};"></i>`).join("");
    part("totals").innerHTML = sorted.map(([key, value]) => `<div><dt><span class="nz-dot nz-tone-${CATEGORIES[key].tone}" aria-hidden="true"></span>${CATEGORIES[key].name}</dt><dd>${formatDuration(value)}</dd></div>`).join("");
  }

  function showMinute() {
    const index = slices.findIndex(({ end }) => minute < end);
    const slice = slices[index];
    for (const path of dial.querySelectorAll("[data-slice]")) path.toggleAttribute("data-current", Number(path.dataset.slice) === index);
    const [x1, y1] = point(minute, 212);
    const [x2, y2] = point(minute, 272);
    const hand = dial.querySelector(".day-hand");
    Object.entries({ x1, y1, x2, y2 }).forEach(([name, value]) => hand.setAttribute(name, value));
    const place = (selector, [x, y]) => { const mark = dial.querySelector(selector); mark.setAttribute("cx", x); mark.setAttribute("cy", y); return mark; };
    place(".day-knob", point(minute, 212));
    place(".day-sun", point(minute, 286)).toggleAttribute("data-night", minute < SUN.rise || minute > SUN.set);
    part("time").textContent = formatTime(minute);
    part("activity").textContent = slice.label;
    part("remaining").textContent = `encore ${formatDuration(slice.end - minute)}`;
    dial.setAttribute("aria-valuenow", String(minute));
    dial.setAttribute("aria-valuetext", `${formatTime(minute)}, ${slice.label}`);
  }

  function showDay() {
    slices = readDay();
    part("day").textContent = DAYS[day];
    part("date").textContent = `${FIRST_DATE + day} décembre`;
    for (const [index, chip] of [...part("days").children].entries()) chip.setAttribute("aria-pressed", String(index === day));
    drawDial();
    showTotals();
    showMinute();
    motion.reveal(part("totals"));
    motion.play(part("shares"), "day-grow");
    motion.revealTitle(part("day"));
  }

  function setMinute(value) {
    minute = ((Math.round(value / 5) * 5) + MINUTES) % MINUTES;
    showMinute();
  }
  /** Runs the hand along the dial; the texts are only announced on arrival. */
  function run(length, duration, ease, onEnd = () => {}) {
    stop();
    const from = minute;
    let start;
    part("time").parentElement.setAttribute("aria-live", "off");
    const tick = (now) => {
      start ??= now;
      const progress = Math.min(1, (now - start) / duration);
      minute = (Math.round(from + length * ease(progress)) + MINUTES) % MINUTES;
      showMinute();
      if (progress < 1) frame = requestAnimationFrame(tick);
      else { stop(); onEnd(); }
    };
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    part("time").parentElement.setAttribute("aria-live", "polite");
    if (isPlaying) showPlay(false);
  }
  const easeOut = (progress) => 1 - (1 - progress) ** 4;
  function glideTo(target) {
    if (motion.reducedMotion()) { setMinute(target); return; }
    const forward = (target - minute + MINUTES) % MINUTES;
    run(forward > MINUTES / 2 ? forward - MINUTES : forward, 600, easeOut);
  }
  function showPlay(value) {
    isPlaying = value;
    part("play").innerHTML = `${window.nicolabzExamples.icon(value ? "pause" : "play")} ${value ? "Arrêter" : "Dérouler la journée"}`;
  }

  function readPointer(event) {
    const box = dial.getBoundingClientRect();
    const angle = Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2);
    const value = ((angle - Math.PI / 2) / (2 * Math.PI)) * MINUTES + MINUTES;
    return (Math.round(value / 5) * 5) % MINUTES;
  }
  dial.addEventListener("pointerdown", (event) => { dial.setPointerCapture(event.pointerId); glideTo(readPointer(event)); });
  dial.addEventListener("pointermove", (event) => {
    // A tap that trembles must not cut the glide short.
    if (!dial.hasPointerCapture(event.pointerId) || Math.hypot(event.movementX, event.movementY) < 1) return;
    stop();
    setMinute(readPointer(event));
  });
  dial.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") stop();
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 60, PageDown: -60 }[event.key];
    if (event.key === "Home") setMinute(0);
    else if (event.key === "End") setMinute(MINUTES - 5);
    else if (step) setMinute(minute + step);
    else return;
    event.preventDefault();
  });

  part("days").innerHTML = DAYS.map((name) => `<button class="nz-chip" type="button" aria-label="${name}">${name[0]}</button>`).join("");
  part("days").addEventListener("click", (event) => {
    const chip = event.target.closest("button");
    if (!chip) return;
    day = [...part("days").children].indexOf(chip);
    showDay();
  });
  part("play").addEventListener("click", () => {
    if (isPlaying) { stop(); return; }
    run(MINUTES, 16000, (progress) => progress);
    showPlay(true);
  });

  showPlay(false);
  showDay();
  // The hand comes from midnight to the current time when the page opens.
  if (!motion.reducedMotion()) {
    const now = minute;
    minute = 0;
    run(now, 1500, easeOut);
  }
})();
