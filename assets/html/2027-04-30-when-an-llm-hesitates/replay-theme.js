(() => {
  function applyTheme(theme) {
    document.documentElement.style.colorScheme =
      theme === "light" || theme === "dark" ? theme : "";
  }

  const host = window.frameElement?.ownerDocument.documentElement;
  if (host) {
    const sync = () => applyTheme(host.dataset.theme);
    new MutationObserver(sync).observe(host, { attributes: true, attributeFilter: ["data-theme"] });
    sync();
  } else if (location.protocol === "http:" || location.protocol === "https:") {
    // The official site's theme switch saves "light", "dark" or "system" under this key.
    window.addEventListener("storage", (event) => {
      if (event.key === "theme") applyTheme(event.newValue);
    });
    try {
      applyTheme(window.localStorage.getItem("theme"));
    } catch (error) {
      if (error.name !== "SecurityError") throw error;
    }
  }
})();
