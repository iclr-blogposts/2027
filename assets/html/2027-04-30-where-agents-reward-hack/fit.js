/* Size this chart's iframe to its content (same-origin pages only; the post itself needs no script). */
(function () {
  function fit() {
    var f = null; try { f = window.frameElement; } catch (e) { return; }
    if (!f) return;
    var h = Math.ceil(document.documentElement.scrollHeight);
    if (Math.abs(f.getBoundingClientRect().height - h) > 1) f.style.height = h + "px";
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(document.body);
  window.addEventListener("load", fit);
  document.addEventListener("toggle", fit, true);                       // <details> tables
  document.addEventListener("click", function () { setTimeout(fit, 60); }, true);   // explorer panels
  fit();
})();
