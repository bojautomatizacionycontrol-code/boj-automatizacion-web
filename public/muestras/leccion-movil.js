(() => {
  const menuToggle = document.querySelector(".sample-menu-toggle");
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.textContent = expanded ? "Mostrar lecciones" : "Ocultar lecciones";
  });

  const lesson = document.querySelector("#main");
  const page = document.documentElement;
  let dock;
  const dockSize = new ResizeObserver(([entry]) => {
    const height = Math.ceil(entry.target.getBoundingClientRect().height);
    page.style.setProperty("--sample-dock-height", height + "px");
  });

  function observeDock() {
    const nextDock = lesson.querySelector(".dock");
    if (nextDock === dock) return;
    dockSize.disconnect();
    dock = nextDock;
    if (dock) dockSize.observe(dock, { box: "border-box" });
  }

  // The simulator replaces the control bar when it reloads an exercise.
  new MutationObserver(observeDock).observe(lesson, { childList: true });
  observeDock();
})();
