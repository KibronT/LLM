/* Runs in <head> so the right theme is applied before first paint.
   Only the light/dark preference is stored. No chat content is ever saved. */
(function () {
    var theme = null;
    try { theme = localStorage.getItem("luca-theme"); } catch (e) { /* storage blocked */ }
    if (theme !== "light" && theme !== "dark") {
        theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark" : "light";
    }
    document.documentElement.setAttribute("data-theme", theme);
})();
