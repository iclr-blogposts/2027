"use strict";

if (window.frameElement) {
  const parentDocument = window.parent.document;
  const parentRoot = parentDocument.documentElement;
  const parentArticle = parentDocument.querySelector("d-article");
  const fontStylesheet = parentDocument.querySelector('link[rel="stylesheet"][href^="https://fonts.googleapis.com/"]');
  if (fontStylesheet) document.head.append(fontStylesheet.cloneNode());
  const root = document.documentElement;

  function matchTheme() {
    const dark = parentRoot.getAttribute("data-theme") === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    const theme = window.parent.getComputedStyle(parentRoot);
    root.style.setProperty("--surface", theme.getPropertyValue("--global-bg-color").trim());
    root.style.setProperty("--text", theme.getPropertyValue("--global-text-color").trim());
    root.style.setProperty("--line", theme.getPropertyValue("--global-divider-color").trim());
    if (parentArticle) {
      root.style.setProperty("--font", window.parent.getComputedStyle(parentArticle).fontFamily);
    }
  }

  matchTheme();
  new MutationObserver(matchTheme).observe(parentRoot, { attributes: true, attributeFilter: ["data-theme", "class"] });

  function resizeFrame() {
    const height = Math.ceil(document.body.getBoundingClientRect().height);
    window.frameElement.style.height = height + "px";
  }

  new ResizeObserver(resizeFrame).observe(document.body);
  resizeFrame();
}

document.querySelectorAll(".chart").forEach((chart) => {
  const toggle = chart.closest(".plot").querySelector("input");
  const bars = chart.querySelectorAll("[data-rate]");

  function updateScale() {
    const showTeacher = toggle?.checked ?? false;
    const limit = Number(showTeacher ? chart.dataset.referenceLimit : chart.dataset.limit);

    chart.classList.toggle("show-teacher", showTeacher);
    for (const bar of bars) {
      const rate = Number(bar.dataset.rate);
      const visible = !bar.classList.contains("teacher") || showTeacher;
      const height = rate && visible ? `max(1px, ${rate / limit * 100}%)` : "0px";
      bar.style.setProperty("--bar-height", height);
    }

    if (toggle) {
      chart.querySelector(".teacher").setAttribute("aria-hidden", String(!showTeacher));
    }
  }

  toggle?.addEventListener("change", updateScale);
  updateScale();
});

const carousel = document.querySelector(".carousel");
if (carousel) {
  const slides = Array.from(carousel.querySelectorAll(".response-pair"));
  const status = carousel.querySelector("output");
  let active = 0;

  function step(direction) {
    slides[active].hidden = true;
    active = (active + direction + slides.length) % slides.length;
    slides[active].hidden = false;
    status.value = `${active + 1} / ${slides.length}`;
  }

  carousel.querySelector(".previous").addEventListener("click", () => step(-1));
  carousel.querySelector(".next").addEventListener("click", () => step(1));
  carousel.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  });
}
