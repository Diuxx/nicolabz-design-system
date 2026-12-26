(() => {
  // Position is the share of the whole track; altitudes are rounded.
  const STOPS = [["paris", "06:45", 35], ["lyon", "08:48", 170], ["modane", "11:02", 1057], ["turin", "12:40", 240], ["milan", "14:45", 120], ["venise", "17:12", 2]];
  const RELIEF = [[0, 35], [.08, 60], [.17, 190], [.24, 172], [.3, 260], [.36, 620], [.42, 1040], [.445, 1057], [.49, 700], [.55, 330], [.6, 239], [.68, 180], [.78, 122], [.88, 60], [.95, 8], [1, 2]];
  const HIGHEST = 1057;
  const VIEW = 1000;

  const part = (name) => document.querySelector(`[data-${name}]`);
  const trip = document.querySelector(".trip");
  const scroller = part("scroll");
  const train = part("train");
  const stops = STOPS.map(([id, time, altitude]) => ({ element: document.getElementById(id), link: document.querySelector(`.trip-hud a[href="#${id}"]`), minutes: toMinutes(time), altitude }));

  function toMinutes(time) {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  }
  const mix = (from, to, ratio) => from + (to - from) * ratio;
  /** Reads a smooth value between the points of a sorted [position, value] list. */
  function interpolate(points, position) {
    const index = Math.max(1, points.findIndex(([x]) => x >= position));
    const [x1, y1] = points[index - 1];
    const [x2, y2] = points[index];
    const ratio = Math.min(1, Math.max(0, (position - x1) / (x2 - x1)));
    return mix(y1, y2, ratio * ratio * (3 - 2 * ratio));
  }
  const altitudeAt = (position) => interpolate(RELIEF, position);
  /** Share of the page height, from the top. */
  const railAt = (position) => .8 - .27 * (altitudeAt(position) / HIGHEST);

  function drawRelief() {
    const points = Array.from({ length: 401 }, (_, index) => `${(index / 400) * VIEW} ${(railAt(index / 400) * VIEW).toFixed(1)}`);
    part("ground").setAttribute("viewBox", `0 0 ${VIEW} ${VIEW}`);
    part("ground").innerHTML = `<path class="trip-hill" d="M0 ${VIEW}L${points.join("L")}L${VIEW} ${VIEW}Z"/><path class="trip-rail" d="M${points.join("L")}"/>`;

    // Distant summits follow the same relief, with sharper ridges.
    const ridge = Array.from({ length: 61 }, (_, index) => {
      const position = index / 60;
      const height = 90 + 560 * (altitudeAt(position) / HIGHEST) + (index % 2 ? 90 : 0) + ((index * 37) % 60);
      return `${position * VIEW} ${(VIEW - height).toFixed(0)}`;
    });
    part("far").setAttribute("viewBox", `0 0 ${VIEW} ${VIEW}`);
    part("far").innerHTML = `<path d="M0 ${VIEW}L${ridge.join("L")}L${VIEW} ${VIEW}Z"/>`;
  }

  let lengths = null;
  function measure() {
    const track = scroller.scrollWidth;
    const screen = scroller.clientWidth;
    lengths = { track, screen, range: track - screen, height: trip.clientHeight, trainWidth: train.clientWidth, offsets: stops.map(({ element }) => element.offsetLeft) };
    // The far layer moves at 45% of the speed of the track.
    part("far").style.width = `${screen + lengths.range * .45}px`;
    update();
  }

  function update() {
    const { track, screen, range, height, trainWidth, offsets } = lengths;
    const progress = range ? scroller.scrollLeft / range : 0;
    // The train crosses the screen while the track scrolls, so that it leaves and arrives at a station.
    const trainLeft = mix(screen * .07, screen * .93 - trainWidth, progress);
    const front = (scroller.scrollLeft + trainLeft + trainWidth) / track;
    const back = (scroller.scrollLeft + trainLeft) / track;
    const rise = (railAt(front) - railAt(back)) * height;
    train.style.transformOrigin = "0 100%";
    train.style.transform = `translate(${trainLeft}px, ${railAt(back) * height - train.clientHeight}px) rotate(${Math.atan2(rise, trainWidth)}rad)`;
    part("far").style.transform = `translateX(${-scroller.scrollLeft * .45}px)`;

    const arrivals = offsets.map((offset, index) => (index === offsets.length - 1 ? 1 : offset / Math.max(1, range)));
    const readAt = (key) => Math.round(interpolate(stops.map((stop, index) => [arrivals[index], stop[key]]), progress));
    const minutes = readAt("minutes");
    const noonDistance = Math.abs(progress - .5) * 2;
    trip.style.setProperty("--progress", progress.toFixed(4));
    trip.style.setProperty("--sun-drop", (noonDistance ** 2).toFixed(4));
    trip.style.setProperty("--light", (1 - noonDistance ** 2 * .75).toFixed(3));
    trip.style.setProperty("--dusk", (noonDistance ** 3).toFixed(3));
    part("clock").textContent = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
    part("altitude").textContent = `${readAt("altitude")} m`;

    const middle = scroller.scrollLeft + screen * .5;
    const current = progress > .995 ? stops.length - 1 : offsets.findLastIndex((offset) => offset <= middle);
    for (const [index, { link }] of stops.entries()) {
      if (index === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }

  // Automatic ride: slower around each station, stopped by any gesture.
  const RIDE_SECONDS = 24;
  let ride = 0;
  function showRide() {
    part("play").innerHTML = `${window.nicolabzExamples.icon(ride ? "pause" : "play")} ${ride ? "Arrêter" : "Faire le trajet"}`;
  }
  function stopRide() {
    if (!ride) return;
    cancelAnimationFrame(ride);
    ride = 0;
    showRide();
  }
  function startRide() {
    let position = scroller.scrollLeft >= lengths.range - 2 ? 0 : scroller.scrollLeft;
    let before = performance.now();
    const tick = (now) => {
      const nearest = Math.min(...lengths.offsets.map((offset) => Math.abs(offset - position))) / lengths.screen;
      const speed = .45 + .9 * Math.min(1, nearest * 3);
      position += (Math.min(100, now - before) / 1000) * (lengths.range / RIDE_SECONDS) * speed;
      before = now;
      scroller.scrollLeft = position;
      if (position >= lengths.range) stopRide();
      else ride = requestAnimationFrame(tick);
    };
    ride = requestAnimationFrame(tick);
    showRide();
  }
  part("play").addEventListener("click", () => (ride ? stopRide() : startRide()));
  for (const type of ["wheel", "pointerdown", "keydown"]) scroller.addEventListener(type, stopRide, { passive: true });

  let isQueued = false;
  let rest = 0;
  scroller.addEventListener("scroll", () => {
    train.dataset.moving = "";
    clearTimeout(rest);
    rest = setTimeout(() => delete train.dataset.moving, 160);
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(() => { isQueued = false; update(); });
  });
  // A mouse wheel only scrolls down: use it to move forward.
  scroller.addEventListener("wheel", (event) => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    event.preventDefault();
    scroller.scrollLeft += event.deltaY;
  }, { passive: false });
  const isStill = window.matchMedia("(prefers-reduced-motion: reduce)");
  for (const { element, link } of stops) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      stopRide();
      scroller.scrollTo({ left: element.offsetLeft, behavior: isStill.matches ? "auto" : "smooth" });
    });
  }

  drawRelief();
  measure();
  showRide();
  window.nicolabzMotion.reveal();
  window.addEventListener("resize", measure);
})();
