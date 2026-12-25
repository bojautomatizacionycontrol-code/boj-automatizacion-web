const lessonMenuToggle = document.querySelector(".sample-menu-toggle");

lessonMenuToggle.addEventListener("click", () => {
  const expanded = lessonMenuToggle.getAttribute("aria-expanded") === "true";
  lessonMenuToggle.setAttribute("aria-expanded", String(!expanded));
  lessonMenuToggle.textContent = expanded ? "Mostrar lecciones" : "Ocultar lecciones";
});
