(() => {
  const key = "boj-tema-nivel-2";
  const root = document.documentElement;
  const systemTheme = matchMedia("(prefers-color-scheme: dark)");

  function applyPreference(theme) {
    if (theme === "light" || theme === "dark") {
      root.dataset.theme = theme;
    } else {
      delete root.dataset.theme;
    }
  }

  try {
    applyPreference(localStorage.getItem(key));
  } catch {
    // El selector también funciona si el navegador bloquea el almacenamiento.
  }

  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-thm]")) return;
    const activeTheme = root.dataset.theme ?? (systemTheme.matches ? "dark" : "light");
    const nextTheme = activeTheme === "dark" ? "light" : "dark";
    applyPreference(nextTheme);
    try {
      localStorage.setItem(key, nextTheme);
    } catch {
      // Se conserva el tema elegido mientras la lección está abierta.
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) applyPreference(event.newValue);
  });
})();
