(function () {
  "use strict";

  var ASSET_VERSION = "20260807-2";
  var REFERENCE_COLOR = "#9B8BC4";
  var CAP_COLOR = "#C3A252";
  var referencePatternCounter = 0;
  var coreStoryCounter = 0;

  var SOURCES = {
    "figures/AntiSD/antisd_grpo_motivation.svg": "motivation",
    "figures/AntiSD/antisd_math_diagnostic.svg": "antisd-diagnostic",
    "figures/AntiSD/antisd_instruct_math_diagnostic.svg": "antisd-instruct-diagnostic",
    "figures/AntiSD/math_main_dynamics.svg": "math-main",
    "figures/AntiSD/math_instruct_2507_main_dynamics.svg": "math-instruct-main",
    "figures/AntiSD/group_anagrams_main_dynamics.svg": "anagrams-main",
    "figures/AntiSD/group_anagrams_training_dynamics.svg": "anagrams-training",
    "figures/AntiSD/group_anagrams_evaluation_dynamics.svg": "anagrams-evaluation",
    "figures/AntiSD/group_anagrams_evaluation_dynamics.svg#pi-context": "anagrams-context",
    "figures/AntiSD/group_anagrams_pi_context.svg": "anagrams-context",
    "figures/AntiSD/group_anagrams_thinking_length.svg": "anagrams-thinking-length",
    "figures/AntiSD/pooled_advantages.svg": "pooled-advantages",
    "figures/AntiSD/math_contrastive_ablation.svg": "math-contrastive-ablation",
    "figures/AntiSD/group_anagrams_contrastive_ablation.svg": "anagrams-contrastive-ablation",
    "figures/SDPO/sdpo_suppresses_uncertainty.svg": "sdpo-uncertainty",
    "figures/AntiSD/antisd_promotes_uncertainty.svg": "antisd-uncertainty",
    "figures/AntiSD/contrastive_token_signal.svg": "contrastive-tokens",
    "figures/AntiSD/antisd_reactivated_thinking.svg": "reactivated-thinking",
    "figures/AntiSD/core_story_opener.svg": "core-story-opener",
    "figures/AntiSD/contrastive_hero.svg": "contrastive-hero",
    "figures/AntiSD/attraction_repulsion_animation.svg": "behavior-cancellation",
    "figures/AntiSD/chemistry_main_dynamics.svg": "chemistry-main",
    "figures/AntiSD/chemistry_training_dynamics.svg": "chemistry-training",
    "figures/AntiSD/chemistry_evaluation_dynamics.svg": "chemistry-evaluation",
  };

  var DATA_FILES = {
    motivation: "data/plot_data/antisd_grpo_motivation.csv",
    "antisd-diagnostic": "data/plot_data/antisd_math_diagnostic.csv",
    "math-training": "data/plot_data/math_training_dynamics.csv",
    "math-evaluation": "data/plot_data/math_evaluation_dynamics.csv",
    "math-instruct-training": "data/plot_data/math_instruct_2507_training_dynamics.csv",
    "math-instruct-evaluation": "data/plot_data/math_instruct_2507_evaluation_dynamics.csv",
    "anagrams-main": "data/plot_data/group_anagrams_training_dynamics.csv",
    "anagrams-training": "data/plot_data/group_anagrams_training_dynamics.csv",
    "anagrams-evaluation": "data/plot_data/group_anagrams_evaluation_dynamics.csv",
    "anagrams-context": "data/plot_data/group_anagrams_evaluation_dynamics.csv",
    "anagrams-thinking-length": "data/plot_data/group_anagrams_thinking_length.csv",
    "pooled-advantages": "data/plot_data/pooled_advantages.csv",
    "math-contrastive-ablation": "data/plot_data/math_contrastive_ablation.csv",
    "anagrams-contrastive-ablation": "data/plot_data/group_anagrams_contrastive_ablation.csv",
    "sdpo-uncertainty": "data/plot_data/sdpo_uncertainty_excerpts.json",
    "antisd-uncertainty": "data/plot_data/antisd_uncertainty_excerpts.json",
    "contrastive-tokens": "data/plot_data/contrastive_token_signal.json",
    "reactivated-thinking": "data/plot_data/antisd_reactivated_thinking.json",
    "chemistry-main": "data/plot_data/chemistry_training_dynamics.csv",
    "chemistry-training": "data/plot_data/chemistry_training_dynamics.csv",
    "chemistry-evaluation": "data/plot_data/chemistry_evaluation_dynamics.csv",
  };

  var PLOT_TEXT = {
    "sdpo-uncertainty": {
      title: "Solution-conditioned distillation suppresses reasoning behavior",
    },
    "antisd-uncertainty": {
      title: "Reversing the sign of the teacher signal promotes the same reasoning behavior",
    },
    "contrastive-tokens": {
      title: "Contrastive can cancel shared behavioral shifts",
    },
    "reactivated-thinking": {
      title: "Repulsive activates a dormant thinking mode",
    },
    "core-story-opener": {
      title: "Separating correction from checking behavior",
    },
    "contrastive-hero": {
      title: "A solution-conditioned teacher moves the student along two axes at once",
    },
    "behavior-cancellation": {
      title: "How self-distillation changes reasoning behavior",
    },
    motivation: {
      title: "Without GRPO, training and validation diverge",
    },
    "antisd-diagnostic": {
      title: "Repulsive self-distillation activates dormant thinking",
    },
    "antisd-instruct-diagnostic": {
      title: "Repulsion from a correct-solution teacher does not improve an instruct-only model",
    },
    "math-main": {
      title: "Repulsive briefly recovers thinking-mode behavior",
    },
    "math-instruct-main": {
      title: "Contrastive improves an instruct-only model",
    },
    "anagrams-main": {
      title: "Contrastive improves an already-thinking model",
    },
    "anagrams-training": {
      title: "Group anagrams: one-sided objectives saturate the response budget",
    },
    "anagrams-evaluation": {
      title: "Group anagrams: Contrastive remains stable",
    },
    "anagrams-context": {
      title: "Group anagrams: PI context changes the learned behavior",
    },
    "anagrams-thinking-length": {
      title: "Group anagrams: the thinking context decides how much the model reasons",
    },
    "pooled-advantages": {
      title: "Contrastive credit assignment: pooling and permutation",
    },
    "math-contrastive-ablation": {
      title: "Math: contrastive coefficients interpolate between behavioral regimes",
    },
    "anagrams-contrastive-ablation": {
      title: "Group anagrams: contrastive coefficient ablation",
    },
    "chemistry-main": {
      title: "Chemistry: repulsive objectives collapse; Contrastive stays stable and short",
    },
    "chemistry-training": {
      title: "Chemistry: repulsive objectives saturate the 16k cap and collapse",
    },
    "chemistry-evaluation": {
      title: "Chemistry: Contrastive leads on in-domain accuracy at short response length",
    },
  };

  var METHOD_STYLES = {
    // PI-context arms of the thinking-length figure. All three are contrastive
    // (1/2, 1/2); only the demonstration context differs.
    "PI · own/keep": { label: "Own rollout, thinking kept", color: "#65B5A6" },
    "PI · own/remove": { label: "Own rollout, thinking removed", color: "#E47B71" },
    "PI · expert/remove": { label: "Expert, thinking removed", color: "#78A6D0" },
    ANTI: { label: "Positive-Repulsive with GRPO", color: "#E47B71" },
    "ANTI-NO-GRPO": {
      label: "Positive-Repulsive without GRPO",
      color: "#E47B71",
      dash: "7 4",
    },
    "Negative · (0, 1)": { label: "Negative-Repulsive", color: "#E47B71" },
    "Mix · (0.4, 0.6)": { label: "Contrastive (0.4, 0.6)", color: "#72B0BB" },
    "Mix · (0.5, 0.5)": { label: "Contrastive", color: "#65B5A6" },
    "Mix · (0.6, 0.4)": { label: "Contrastive (0.6, 0.4)", color: "#86BD86" },
    "SD · (1, 0)": { label: "Positive-Attractive", color: "#A7C66B" },
    "AntiSD · (-1, 0)": { label: "Positive-Repulsive", color: "#E47B71" },
    "GRPO · 2e-6": { label: "GRPO", color: "#383838" },
    "pool-1": { label: "Pool 1 (token-level)", color: "#65B5A6" },
    "pool-permuted": {
      label: "Permuted advantages",
      color: "#727272",
      dash: "4 3",
    },
    "pool-10": { label: "Pool 10", color: "#78A6D0" },
    "pool-100": { label: "Pool 100", color: "#A38AC7" },
    "pool-1000": { label: "Pool 1,000", color: "#D69AB7" },
    "pool-full": { label: "Full response", color: "#E47B71" },
  };

  var METHOD_SETS = {
    main: [
      "GRPO · 2e-6",
      "AntiSD · (-1, 0)",
      "Negative · (0, 1)",
      "Mix · (0.5, 0.5)",
      "SD · (1, 0)",
    ],
    contrastive: [
      "SD · (1, 0)",
      "Mix · (0.6, 0.4)",
      "Mix · (0.5, 0.5)",
      "Mix · (0.4, 0.6)",
      "Negative · (0, 1)",
    ],
    piContext: [
      "PI · own/keep",
      "PI · own/remove",
      "PI · expert/remove",
    ],
    pooling: ["pool-1", "pool-10", "pool-100", "pool-1000", "pool-full", "pool-permuted"],
  };

  var SVG_NS = "http://www.w3.org/2000/svg";
  var REFERENCE_LABEL_GAP = 6;

  function svgElement(name, attributes) {
    var element = document.createElementNS(SVG_NS, name);
    Object.keys(attributes || {}).forEach(function (key) {
      element.setAttribute(key, attributes[key]);
    });
    return element;
  }

  function parseCsv(text) {
    var rows = [];
    var row = [];
    var cell = "";
    var quoted = false;
    for (var i = 0; i < text.length; i += 1) {
      var char = text.charAt(i);
      if (quoted) {
        if (char === '"' && text.charAt(i + 1) === '"') {
          cell += '"';
          i += 1;
        } else if (char === '"') {
          quoted = false;
        } else {
          cell += char;
        }
      } else if (char === '"') {
        quoted = true;
      } else if (char === ",") {
        row.push(cell);
        cell = "";
      } else if (char === "\n") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else if (char !== "\r") {
        cell += char;
      }
    }
    if (cell !== "" || row.length > 0) {
      row.push(cell);
      rows.push(row);
    }
    var headers = rows.shift() || [];
    return rows.filter(function (values) {
      return values.some(function (value) { return value !== ""; });
    }).map(function (values) {
      var item = {};
      headers.forEach(function (header, index) {
        item[header] = values[index] == null ? "" : values[index];
      });
      return item;
    });
  }

  function numberOrNull(value) {
    if (value == null || value === "") {
      return null;
    }
    var parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function normalizeRows(rows) {
    return rows.map(function (row) {
      [
        "step",
        "checkpoint",
        "training_accuracy",
        "validation_accuracy",
        "training_response_length",
        "validation_response_length",
        "evaluation_accuracy",
        "evaluation_response_length",
        "accuracy",
        "response_length",
        "response_length_clip_ratio",
        "training_response_length_clip_ratio",
        "think_tag_close_fraction",
        "training_think_tag_close_fraction",
        "think_len",
        "think_len_smoothed",
        "no_close_frac",
      ].forEach(function (field) {
        if (field in row) {
          row[field] = numberOrNull(row[field]);
        }
      });
      row.is_collapse_stop = row.is_collapse_stop === "True";
      if ("remove_thinking" in row) {
        row.remove_thinking = row.remove_thinking === "True";
      }
      return row;
    });
  }

  function formatPercent(value) {
    return Math.round(value * 100) + "%";
  }

  function formatTokens(value) {
    if (value === 0) {
      return "0";
    }
    if (Math.abs(value) >= 1000) {
      var digits = value % 1000 === 0 ? 0 : 1;
      return (value / 1000).toFixed(digits) + "k";
    }
    return Math.round(value).toString();
  }

  function formatValue(value, format) {
    if (format === "percent") {
      return formatPercent(value);
    }
    if (format === "tokens") {
      return Math.round(value).toLocaleString() + " tokens";
    }
    return String(value);
  }

  function tickLabel(value, format) {
    if (format === "percent") {
      return formatPercent(value);
    }
    if (format === "tokens") {
      return formatTokens(value);
    }
    return String(value);
  }

  function niceTokenStep(maxValue) {
    var rough = maxValue / 7;
    var power = Math.pow(10, Math.floor(Math.log10(Math.max(rough, 1))));
    var fraction = rough / power;
    var niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
    return niceFraction * power;
  }

  function adaptiveYScale(series, references, format) {
    var values = [];
    series.forEach(function (item) {
      item.points.forEach(function (point) { values.push(point.y); });
    });
    (references || []).forEach(function (reference) { values.push(reference.value); });
    var maxValue = Math.max.apply(null, values.concat([0]));

    if (format === "percent") {
      var percentStep = maxValue <= 0.5 ? 0.1 : maxValue <= 0.8 ? 0.2 : 0.25;
      var percentTop = Math.min(1, Math.ceil(maxValue / percentStep) * percentStep);
      if (maxValue > 1) {
        percentTop = Math.ceil(maxValue / percentStep) * percentStep;
      }
      var percentTicks = [];
      for (var percent = 0; percent <= percentTop + 1e-9; percent += percentStep) {
        percentTicks.push(Number(percent.toFixed(4)));
      }
      return {
        domain: [-0.02, percentTop + (percentTop >= 1 ? 0.05 : 0.03)],
        ticks: percentTicks,
      };
    }

    var tokenStep = niceTokenStep(maxValue);
    var tokenTop = Math.max(tokenStep, Math.ceil(maxValue / tokenStep) * tokenStep);
    var tokenTicks = [];
    for (var tokens = 0; tokens <= tokenTop; tokens += tokenStep) {
      tokenTicks.push(tokens);
    }
    return {
      domain: [-tokenTop * 0.03, tokenTop * 1.05],
      ticks: tokenTicks,
    };
  }

  function focusedPercentScale(series) {
    var values = [];
    series.forEach(function (item) {
      item.points.forEach(function (point) {
        if (Number.isFinite(point.y)) values.push(point.y);
      });
    });
    if (!values.length) return { domain: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1] };

    var minimum = Math.min.apply(null, values);
    var maximum = Math.max.apply(null, values);
    var span = maximum - minimum;
    var step = span <= 0.15 ? 0.025 : span <= 0.3 ? 0.05 : 0.1;
    var lower = Math.max(0, Math.floor((minimum - step * 0.35) / step) * step);
    var upper = Math.min(1, Math.ceil((maximum + step * 0.35) / step) * step);
    if (upper - lower < step * 2) {
      lower = Math.max(0, lower - step);
      upper = Math.min(1, upper + step);
    }
    var ticks = [];
    for (var value = lower; value <= upper + 1e-9; value += step) {
      ticks.push(Number(value.toFixed(4)));
    }
    return {
      domain: [Math.max(0, lower - step * 0.1), Math.min(1, upper + step * 0.1)],
      ticks: ticks,
    };
  }

  function makePath(points, xScale, yScale) {
    return points.map(function (point, index) {
      return (index === 0 ? "M" : "L") + xScale(point.x).toFixed(2) + "," + yScale(point.y).toFixed(2);
    }).join(" ");
  }

  function pointsWithinRange(points, start, end) {
    function interpolateAt(x) {
      var exact = points.filter(function (point) { return point.x === x; })[0];
      if (exact) return { x: exact.x, y: exact.y, stop: exact.stop };
      for (var index = 1; index < points.length; index += 1) {
        var before = points[index - 1];
        var after = points[index];
        if (before.x < x && after.x > x) {
          var fraction = (x - before.x) / (after.x - before.x);
          return { x: x, y: before.y + fraction * (after.y - before.y), stop: false };
        }
      }
      return null;
    }
    var selected = points.filter(function (point) {
      return point.x >= start && point.x <= end;
    });
    var startPoint = interpolateAt(start);
    var endPoint = interpolateAt(end);
    if (startPoint && (!selected.length || selected[0].x !== start)) selected.unshift(startPoint);
    if (endPoint && (!selected.length || selected[selected.length - 1].x !== end)) selected.push(endPoint);
    return selected;
  }

  function methodSeries(rows, methodIds, xField, yField, options) {
    var series = [];
    methodIds.forEach(function (methodId) {
      var points = rows.filter(function (row) {
        return row.series_type === "method" && row.method_id === methodId && row[yField] != null;
      }).sort(function (a, b) {
        return a[xField] - b[xField];
      }).map(function (row) {
        return { x: row[xField], y: row[yField], stop: row.is_collapse_stop };
      });
      if (points.length === 0) {
        return;
      }
      var style = METHOD_STYLES[methodId];
      series.push({
        methodId: methodId,
        label: options && options.labelOverrides && options.labelOverrides[methodId]
          ? options.labelOverrides[methodId]
          : style.label,
        color: style.color,
        points: points,
        dash: style.dash || (options && options.dash),
        metricLabel: options && options.metricLabel,
      });
    });
    return series;
  }

  function trimMethodSeriesAtYFloor(seriesList, methodId, floor) {
    return seriesList.map(function (series) {
      if (series.methodId !== methodId) return series;
      var visible = [];
      for (var index = 0; index < series.points.length; index += 1) {
        var point = series.points[index];
        if (point.y >= floor) {
          visible.push(point);
          continue;
        }
        if (visible.length > 0) {
          var previous = visible[visible.length - 1];
          var fraction = (floor - previous.y) / (point.y - previous.y);
          visible.push({
            x: previous.x + fraction * (point.x - previous.x),
            y: floor,
            stop: false,
          });
        }
        break;
      }
      return Object.assign({}, series, { points: visible });
    });
  }

  function setHighlights(root, methodIds) {
    root.classList.add("has-highlight");
    root.querySelectorAll(".plot-line, .collapse-marker, .plot-reference-band, .plot-reference-hatch-line").forEach(function (mark) {
      mark.classList.toggle("is-highlighted", methodIds.indexOf(mark.getAttribute("data-method-id")) !== -1);
    });
    root.querySelectorAll(".plot-style-key[data-highlight-id]").forEach(function (key) {
      key.classList.toggle("is-highlighted", methodIds.indexOf(key.getAttribute("data-highlight-id")) !== -1);
    });
    root.querySelectorAll(".plot-phase-label").forEach(function (label) {
      label.classList.toggle("is-highlighted", methodIds.indexOf(label.getAttribute("data-phase-id")) !== -1);
    });
  }

  function setHighlight(root, methodId) {
    setHighlights(root, [methodId]);
  }

  function clearHighlight(root) {
    root.classList.remove("has-highlight");
    root.querySelectorAll(".plot-line, .collapse-marker, .plot-reference-band, .plot-reference-hatch-line").forEach(function (mark) {
      mark.classList.remove("is-highlighted");
    });
    root.querySelectorAll(".plot-style-key[data-highlight-id]").forEach(function (key) {
      key.classList.remove("is-highlighted");
    });
    root.querySelectorAll(".plot-phase-label").forEach(function (label) {
      label.classList.remove("is-highlighted");
    });
  }

  function addHoverAndFocus(element, onEnter, onLeave) {
    element.addEventListener("mouseenter", onEnter);
    element.addEventListener("mouseleave", onLeave);
    element.addEventListener("focus", onEnter);
    element.addEventListener("blur", onLeave);
  }

  function articleDocument() {
    try {
      if (window.frameElement && window.parent.document) return window.parent.document;
    } catch (error) {
    }
    return document;
  }

  function headingLevel(node) {
    var match = /^h([1-6])$/i.exec(node.tagName || "");
    return match ? Number(match[1]) : 0;
  }

  function narrativeScope(elements) {
    var frame = window.frameElement;
    function querySelectorAll(selector) {
      var found = [];
      elements.forEach(function (element) {
        if (element.matches && element.matches(selector)) found.push(element);
        if (element.querySelectorAll) {
          found = found.concat(Array.prototype.slice.call(element.querySelectorAll(selector)));
        }
        if (frame && (element === frame || (element.contains && element.contains(frame)))) {
          found = found.concat(Array.prototype.slice.call(document.querySelectorAll(selector)));
        }
      });
      return found;
    }
    return {
      elements: elements,
      querySelectorAll: querySelectorAll,
      querySelector: function (selector) { return querySelectorAll(selector)[0] || null; },
    };
  }

  function sectionById(articleRoot, id) {
    var target = articleRoot.getElementById
      ? articleRoot.getElementById(id)
      : articleRoot.querySelector("#" + id);
    var level = target ? headingLevel(target) : 0;
    if (!level) return target;
    var elements = [];
    var node = target.nextElementSibling;
    while (node) {
      if (headingLevel(node) && headingLevel(node) <= level) break;
      elements.push(node);
      node = node.nextElementSibling;
    }
    return narrativeScope(elements);
  }

  function keepTooltipInView(tooltip) {
    tooltip.style.transform = "";
    var rect = tooltip.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var gap = 2;
    var shiftX = 0;
    if (rect.left < gap) {
      shiftX = gap - rect.left;
    } else if (rect.right > window.innerWidth - gap) {
      shiftX = window.innerWidth - gap - rect.right;
    }
    var shiftY = rect.top < gap ? gap - rect.top : 0;
    if (!shiftX && !shiftY) return;
    tooltip.style.transform = "translate(calc(-50% + "
      + (shiftX / rect.width * 100).toFixed(2) + "%), calc(-100% - 8px + "
      + (shiftY / rect.height * 100).toFixed(2) + "%))";
  }

  function renderPanel(root, host, panel) {
    var panelElement = document.createElement("div");
    panelElement.className = "interactive-panel";
    panelElement.setAttribute("data-panel-title", panel.title);
    panelElement.id = "plot-" + root.getAttribute("data-plot-type") + "-" + panel.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    var title = document.createElement("div");
    title.className = "interactive-panel-title";
    title.textContent = panel.title;
    panelElement.appendChild(title);

    var width = panel.width || 420;
    var height = panel.height || 220;
    var margin = panel.margin || { top: 12, right: 18, bottom: 48, left: 62 };
    var plotWidth = width - margin.left - margin.right;
    var plotHeight = height - margin.top - margin.bottom;
    var xScale = function (value) {
      return margin.left + (value - panel.xDomain[0]) / (panel.xDomain[1] - panel.xDomain[0]) * plotWidth;
    };
    var logY = panel.logY === true;
    var yLo = panel.yDomain[0];
    var yHi = panel.yDomain[1];
    var yLoT = logY ? Math.log10(Math.max(yLo, 1e-6)) : yLo;
    var yHiT = logY ? Math.log10(Math.max(yHi, 1e-6)) : yHi;
    var yScale = function (value) {
      var t = logY ? Math.log10(Math.max(value, 1e-6)) : value;
      return margin.top + plotHeight - (t - yLoT) / (yHiT - yLoT) * plotHeight;
    };
    var secondaryAxis = panel.secondaryAxis;
    var secondaryYScale = secondaryAxis ? function (value) {
      return margin.top + plotHeight
        - (value - secondaryAxis.yDomain[0])
        / (secondaryAxis.yDomain[1] - secondaryAxis.yDomain[0])
        * plotHeight;
    } : null;

    var svg = svgElement("svg", {
      class: "interactive-chart",
      viewBox: "0 0 " + width + " " + height,
      role: "img",
      "aria-label": panel.title + " by training checkpoint",
    });
    var desc = svgElement("desc", {});
    desc.textContent = panel.description || panel.title;
    svg.appendChild(desc);

    svg.appendChild(svgElement("line", {
      class: "axis-line",
      x1: margin.left,
      x2: margin.left + plotWidth,
      y1: margin.top + plotHeight,
      y2: margin.top + plotHeight,
    }));
    svg.appendChild(svgElement("line", {
      class: "axis-line",
      x1: margin.left,
      x2: margin.left,
      y1: margin.top,
      y2: margin.top + plotHeight,
    }));

    panel.xTicks.forEach(function (tick) {
      var x = xScale(tick);
      svg.appendChild(svgElement("line", {
        class: "tick-line",
        x1: x,
        x2: x,
        y1: margin.top + plotHeight,
        y2: margin.top + plotHeight + 5,
      }));
      var label = svgElement("text", {
        class: "tick-label",
        x: x,
        y: margin.top + plotHeight + 20,
        "text-anchor": "middle",
      });
      label.textContent = tick;
      svg.appendChild(label);
    });

    panel.yTicks.forEach(function (tick) {
      var y = yScale(tick);
      svg.appendChild(svgElement("line", {
        class: "tick-line",
        x1: margin.left - 5,
        x2: margin.left,
        y1: y,
        y2: y,
      }));
      var label = svgElement("text", {
        class: "tick-label",
        x: margin.left - 9,
        y: y + 4,
        "text-anchor": "end",
      });
      label.textContent = tickLabel(tick, panel.format);
      svg.appendChild(label);
    });

    var xLabel = svgElement("text", {
      class: "axis-label",
      x: margin.left + plotWidth / 2,
      y: height - 5,
      "text-anchor": "middle",
    });
    xLabel.textContent = panel.xLabel;
    svg.appendChild(xLabel);

    var yLabel = svgElement("text", {
      class: "axis-label",
      x: 15,
      y: margin.top + plotHeight / 2,
      transform: "rotate(-90 15 " + (margin.top + plotHeight / 2) + ")",
      "text-anchor": "middle",
    });
    yLabel.textContent = panel.yLabel;
    svg.appendChild(yLabel);

    if (secondaryAxis) {
      var secondaryX = margin.left + plotWidth;
      svg.appendChild(svgElement("line", {
        class: "axis-line secondary-axis-line",
        x1: secondaryX,
        x2: secondaryX,
        y1: margin.top,
        y2: margin.top + plotHeight,
        style: "stroke: " + secondaryAxis.color,
      }));
      secondaryAxis.yTicks.forEach(function (tick) {
        var secondaryY = secondaryYScale(tick);
        svg.appendChild(svgElement("line", {
          class: "tick-line",
          x1: secondaryX,
          x2: secondaryX + 5,
          y1: secondaryY,
          y2: secondaryY,
          style: "stroke: " + secondaryAxis.color,
        }));
        var secondaryTick = svgElement("text", {
          class: "tick-label",
          x: secondaryX + 9,
          y: secondaryY + 4,
          "text-anchor": "start",
          style: "fill: " + secondaryAxis.color,
        });
        secondaryTick.textContent = tickLabel(tick, secondaryAxis.format);
        svg.appendChild(secondaryTick);
      });
      if (secondaryAxis.yLabel) {
        var secondaryLabel = svgElement("text", {
          class: "axis-label",
          x: width - 11,
          y: margin.top + plotHeight / 2,
          transform: "rotate(90 " + (width - 11) + " " + (margin.top + plotHeight / 2) + ")",
          "text-anchor": "middle",
          style: "fill: " + secondaryAxis.color,
        });
        secondaryLabel.textContent = secondaryAxis.yLabel;
        svg.appendChild(secondaryLabel);
      }
    }

    var referenceControllers = {};
    var phaseLabels = [];
    (panel.phaseBands || []).forEach(function (phase) {
      var phaseStart = xScale(phase.start);
      var phaseEnd = xScale(phase.end);
      var phaseRect = svgElement("rect", {
        class: "plot-phase-band",
        x: phaseStart,
        y: margin.top,
        width: Math.max(1, phaseEnd - phaseStart),
        height: plotHeight,
        fill: phase.color,
        opacity: phase.opacity == null ? 0.55 : phase.opacity,
      });
      if (phase.description) {
        var phaseTitle = svgElement("title");
        phaseTitle.textContent = phase.description;
        phaseRect.appendChild(phaseTitle);
      }
      svg.appendChild(phaseRect);

      if (phase.labelLines && phase.labelLines.length) {
        var phaseLabel = svgElement("text", {
          class: "plot-phase-label",
          x: (phaseStart + phaseEnd) / 2,
          y: margin.top + 11,
          "text-anchor": "middle",
          "dominant-baseline": "hanging",
          style: phase.labelColor ? "fill: " + phase.labelColor : "",
        });
        if (phase.phaseId) {
          phaseLabel.setAttribute("data-phase-id", phase.phaseId);
          phaseLabel.setAttribute("tabindex", "0");
          phaseLabel.setAttribute("role", "button");
          phaseLabel.setAttribute("aria-label", "Highlight " + phase.labelLines.join(" ") + " across all panels");
          addHoverAndFocus(
            phaseLabel,
            function () { setHighlight(root, phase.phaseId); },
            function () { clearHighlight(root); }
          );
        }
        phase.labelLines.forEach(function (line, index) {
          var tspan = svgElement("tspan", {
            x: (phaseStart + phaseEnd) / 2,
            dy: index === 0 ? 0 : 15,
          });
          tspan.textContent = line;
          phaseLabel.appendChild(tspan);
        });
        phaseLabels.push(phaseLabel);
      }
    });
    (panel.xReferences || []).forEach(function (reference) {
      var xStart = xScale(reference.start);
      var xEnd = xScale(reference.end);
      var patternId = "plot-reference-hatch-" + referencePatternCounter++;
      var defs = svgElement("defs");
      var pattern = svgElement("pattern", {
        id: patternId,
        width: 8,
        height: 8,
        patternUnits: "userSpaceOnUse",
        patternTransform: "rotate(45)",
      });
      pattern.appendChild(svgElement("line", {
        class: "plot-reference-hatch-line",
        x1: 0,
        x2: 0,
        y1: 0,
        y2: 8,
        stroke: reference.color || REFERENCE_COLOR,
        "stroke-width": 0.8,
        opacity: 0.34,
        "data-method-id": reference.highlightId || "",
        "vector-effect": "non-scaling-stroke",
      }));
      defs.appendChild(pattern);
      svg.appendChild(defs);
      var referenceBand = svgElement("rect", {
        class: "plot-reference-band",
        x: xStart,
        y: margin.top,
        width: Math.max(1, xEnd - xStart),
        height: plotHeight,
        fill: "url(#" + patternId + ")",
        "data-method-id": reference.highlightId || "",
      });
      svg.appendChild(referenceBand);
      if (reference.label) {
        var xReferenceLabel = svgElement("text", {
          class: "reference-label plot-reference-label",
          x: xStart + 5,
          y: margin.top + 5,
          "text-anchor": "start",
          "dominant-baseline": "hanging",
        });
        xReferenceLabel.textContent = reference.label;
        svg.appendChild(xReferenceLabel);
      }
    });
    phaseLabels.forEach(function (phaseLabel) {
      svg.appendChild(phaseLabel);
    });
    (panel.references || []).forEach(function (reference) {
      var y = yScale(reference.value);
      var referenceLine = svgElement("line", {
        class: "plot-reference-line",
        x1: margin.left,
        x2: margin.left + plotWidth,
        y1: y,
        y2: y,
        stroke: reference.color || REFERENCE_COLOR,
        "stroke-width": 2,
        "stroke-dasharray": reference.dash || "7 5",
        opacity: 0.72,
        "vector-effect": "non-scaling-stroke",
      });
      svg.appendChild(referenceLine);
      var label = svgElement("text", {
        class: "reference-label plot-reference-label",
        x: reference.labelX == null ? margin.left + plotWidth - 3 : xScale(reference.labelX),
        y: y + (reference.labelDy == null ? REFERENCE_LABEL_GAP : reference.labelDy),
        "text-anchor": reference.labelAnchor || "end",
        "dominant-baseline": reference.labelBaseline || "hanging",
        style: "fill: " + (reference.color || REFERENCE_COLOR),
      });
      label.textContent = reference.label;
      svg.appendChild(label);
      if (reference.referenceId) {
        referenceControllers[reference.referenceId] = {
          show: function (valueLabel) {
            referenceLine.classList.add("is-highlighted");
            label.classList.add("is-highlighted");
            tooltip.innerHTML = "<strong>" + reference.label + "</strong><br>" + (valueLabel || formatValue(reference.value, panel.format));
            tooltip.style.display = "block";
            tooltip.style.left = "82%";
            tooltip.style.top = (y / height * 100) + "%";
            keepTooltipInView(tooltip);
          },
          hide: function () {
            referenceLine.classList.remove("is-highlighted");
            label.classList.remove("is-highlighted");
            tooltip.style.display = "none";
          },
        };
      }
    });

    var tooltip = document.createElement("div");
    tooltip.className = "plot-tooltip";
    panelElement.appendChild(tooltip);

    var pointControllers = {};
    var rangeControllers = {};
    panel.series.forEach(function (series) {
      var highlightId = series.highlightId || series.methodId;
      var seriesYScale = series.yAxis === "right" ? secondaryYScale : yScale;
      var seriesFormat = series.yAxis === "right" ? secondaryAxis.format : panel.format;
      var interactionPoints = series.interactionPoints || series.points;
      var pathData = makePath(series.points, xScale, seriesYScale);
      var line = svgElement("path", {
        class: "plot-line",
        d: pathData,
        stroke: series.color,
        "data-method-id": highlightId,
      });
      if (series.dash) {
        line.setAttribute("stroke-dasharray", series.dash);
        line.setAttribute("opacity", "0.5");
        line.setAttribute("stroke-width", "2");
      }
      svg.appendChild(line);

      var stopMarkers = [];
      series.points.filter(function (point) { return point.stop; }).forEach(function (point) {
        var stopMarker = svgElement("circle", {
          class: "collapse-marker",
          cx: xScale(point.x),
          cy: seriesYScale(point.y),
          r: 4.5,
          stroke: series.color,
          "data-method-id": highlightId,
        });
        stopMarker._plotPoint = point;
        stopMarkers.push(stopMarker);
        svg.appendChild(stopMarker);
      });

      var narrativeRange = svgElement("path", {
        class: "plot-narrative-range",
        d: "",
        stroke: series.color,
        visibility: "hidden",
      });
      svg.appendChild(narrativeRange);
      stopMarkers.forEach(function (stopMarker) { svg.appendChild(stopMarker); });

      var marker = svgElement("circle", {
        class: "hover-marker",
        cx: 0,
        cy: 0,
        r: 4,
        stroke: series.color,
        visibility: "hidden",
      });
      svg.appendChild(marker);

      function showPoint(nearest, valueLabel, narrativeLabel) {
        if (!nearest) {
          return;
        }
        setHighlight(root, highlightId);
        marker.setAttribute("cx", xScale(nearest.x));
        marker.setAttribute("cy", seriesYScale(nearest.y));
        marker.setAttribute("visibility", "visible");
        var metric = series.metricLabel ? " · " + series.metricLabel : "";
        tooltip.innerHTML = "<strong>" + (narrativeLabel || series.label) + "</strong>" + metric + "<br>" + panel.xTooltipLabel + " " + nearest.x + " · " + (valueLabel || formatValue(nearest.y, seriesFormat));
        tooltip.style.display = "block";
        tooltip.style.left = (xScale(nearest.x) / width * 100) + "%";
        tooltip.style.top = (seriesYScale(nearest.y) / height * 100) + "%";
        keepTooltipInView(tooltip);
      }

      function hidePoint() {
        marker.setAttribute("visibility", "hidden");
        tooltip.style.display = "none";
      }

      pointControllers[series.controllerId || series.methodId] = {
        showAt: function (xValue, valueLabel, narrativeLabel) {
          var nearest = interactionPoints.reduce(function (best, point) {
            return !best || Math.abs(point.x - xValue) < Math.abs(best.x - xValue) ? point : best;
          }, null);
          showPoint(nearest, valueLabel, narrativeLabel);
        },
        hide: hidePoint,
      };
      rangeControllers[series.controllerId || series.methodId] = {
        show: function (start, end) {
          var rangePoints = pointsWithinRange(series.points, start, end);
          narrativeRange.setAttribute("d", makePath(rangePoints, xScale, seriesYScale));
          narrativeRange.setAttribute("visibility", rangePoints.length ? "visible" : "hidden");
          stopMarkers.forEach(function (stopMarker) {
            var point = stopMarker._plotPoint;
            stopMarker.classList.toggle("is-highlighted", point.x >= start && point.x <= end);
          });
        },
        hide: function () {
          narrativeRange.setAttribute("visibility", "hidden");
          stopMarkers.forEach(function (stopMarker) {
            stopMarker.classList.remove("is-highlighted");
          });
        },
      };

      var hitLine = svgElement("path", {
        class: "plot-hit-line",
        d: pathData,
        "data-method-id": highlightId,
        tabindex: "0",
        "aria-label": series.label + " " + panel.title,
      });
      hitLine.addEventListener("pointerenter", function () {
        setHighlight(root, highlightId);
      });
      hitLine.addEventListener("pointermove", function (event) {
        var rect = svg.getBoundingClientRect();
        var viewX = (event.clientX - rect.left) / rect.width * width;
        var dataX = panel.xDomain[0] + (viewX - margin.left) / plotWidth * (panel.xDomain[1] - panel.xDomain[0]);
        var nearest = interactionPoints.reduce(function (best, point) {
          return !best || Math.abs(point.x - dataX) < Math.abs(best.x - dataX) ? point : best;
        }, null);
        if (!nearest) {
          return;
        }
        showPoint(nearest);
      });
      hitLine.addEventListener("pointerleave", function () {
        clearHighlight(root);
        hidePoint();
      });
      hitLine.addEventListener("focus", function () {
        setHighlight(root, highlightId);
      });
      hitLine.addEventListener("blur", function () {
        clearHighlight(root);
      });
      svg.appendChild(hitLine);
    });

    var comparisonGroup = svgElement("g", {
      visibility: "hidden",
      "pointer-events": "none",
      opacity: 0.72,
    });
    var comparisonLine = svgElement("line", {
      stroke: "#383838",
      "stroke-width": 1.1,
      "vector-effect": "non-scaling-stroke",
    });
    var comparisonTop = svgElement("path", {
      fill: "none",
      stroke: "#383838",
      "stroke-width": 1.1,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "vector-effect": "non-scaling-stroke",
    });
    var comparisonBottom = svgElement("path", {
      fill: "none",
      stroke: "#383838",
      "stroke-width": 1.1,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "vector-effect": "non-scaling-stroke",
    });
    comparisonGroup.appendChild(comparisonLine);
    comparisonGroup.appendChild(comparisonTop);
    comparisonGroup.appendChild(comparisonBottom);
    svg.appendChild(comparisonGroup);

    function seriesAt(methodId) {
      return panel.series.filter(function (series) {
        return (series.controllerId || series.methodId) === methodId;
      })[0];
    }

    function pointAt(series, xValue) {
      var points = series ? pointsWithinRange(series.points, xValue, xValue) : [];
      return points[0] || null;
    }

    panelElement._showNarrativePoint = function (methodId, xValue, valueLabel, narrativeLabel) {
      if (pointControllers[methodId]) {
        pointControllers[methodId].showAt(xValue, valueLabel, narrativeLabel);
      }
    };
    panelElement._showNarrativeReference = function (referenceId, valueLabel) {
      if (referenceControllers[referenceId]) {
        referenceControllers[referenceId].show(valueLabel);
      }
    };
    panelElement._showNarrativeRange = function (methodId, start, end) {
      if (rangeControllers[methodId]) {
        rangeControllers[methodId].show(start, end);
      }
    };
    panelElement._showNarrativeComparison = function (firstMethodId, secondMethodId, xValue) {
      var firstSeries = seriesAt(firstMethodId);
      var secondSeries = seriesAt(secondMethodId);
      var firstPoint = pointAt(firstSeries, xValue);
      var secondPoint = pointAt(secondSeries, xValue);
      if (!firstPoint || !secondPoint) return;
      var x = xScale(xValue);
      var lineTop = Math.min(yScale(firstPoint.y), yScale(secondPoint.y));
      var lineBottom = Math.max(yScale(firstPoint.y), yScale(secondPoint.y));
      var gap = Math.min(5.5, Math.max(2.5, (lineBottom - lineTop) * 0.17));
      var top = lineTop + gap;
      var bottom = lineBottom - gap;
      var head = Math.min(4, Math.max(2, (bottom - top) / 4));
      comparisonLine.setAttribute("x1", x);
      comparisonLine.setAttribute("x2", x);
      comparisonLine.setAttribute("y1", top);
      comparisonLine.setAttribute("y2", bottom);
      comparisonTop.setAttribute("d", "M" + (x - head) + "," + (top + head) + " L" + x + "," + top + " L" + (x + head) + "," + (top + head));
      comparisonBottom.setAttribute("d", "M" + (x - head) + "," + (bottom - head) + " L" + x + "," + bottom + " L" + (x + head) + "," + (bottom - head));
      comparisonGroup.setAttribute("visibility", "visible");
    };
    panelElement._hideNarrativeMarks = function () {
      Object.keys(pointControllers).forEach(function (methodId) {
        pointControllers[methodId].hide();
      });
      Object.keys(referenceControllers).forEach(function (referenceId) {
        referenceControllers[referenceId].hide();
      });
      Object.keys(rangeControllers).forEach(function (methodId) {
        rangeControllers[methodId].hide();
      });
      comparisonGroup.setAttribute("visibility", "hidden");
    };

    panelElement.insertBefore(svg, tooltip);
    host.appendChild(panelElement);
  }

  function renderLegend(root, host, methodIds, styleKeys, labelOverrides, highlightOverrides) {
    host.innerHTML = "";
    methodIds.forEach(function (methodId) {
      var style = METHOD_STYLES[methodId];
      var item = document.createElement("button");
      item.type = "button";
      item.className = "plot-legend-item";
      var displayLabel = labelOverrides && labelOverrides[methodId] ? labelOverrides[methodId] : style.label;
      item.setAttribute("aria-label", "Highlight " + displayLabel);
      var swatch = document.createElement("span");
      swatch.className = "plot-legend-swatch" + (style.dash ? " is-dashed" : "");
      swatch.style.setProperty("--swatch", style.color);
      var label = document.createElement("span");
      label.textContent = displayLabel;
      item.appendChild(swatch);
      item.appendChild(label);
      var highlightIds = highlightOverrides && highlightOverrides[methodId];
      item.addEventListener("mouseenter", function () { highlightIds ? setHighlights(root, highlightIds) : setHighlight(root, methodId); });
      item.addEventListener("mouseleave", function () { clearHighlight(root); });
      item.addEventListener("focus", function () { highlightIds ? setHighlights(root, highlightIds) : setHighlight(root, methodId); });
      item.addEventListener("blur", function () { clearHighlight(root); });
      host.appendChild(item);
    });
    (styleKeys || []).forEach(function (key) {
      var item = document.createElement(key.methodId ? "button" : "span");
      if (key.methodId) item.type = "button";
      item.className = "plot-style-key" + (key.methodId ? " is-interactive" : "");
      var swatch = document.createElement("span");
      swatch.className = "plot-legend-swatch"
        + (key.dashed ? " is-dashed" : "")
        + (key.hatched ? " is-hatched" : "");
      swatch.style.setProperty("--swatch", key.color || "#777777");
      var label = document.createElement("span");
      label.textContent = key.label;
      item.appendChild(swatch);
      item.appendChild(label);
      if (key.methodId) {
        item.setAttribute("data-highlight-id", key.methodId);
        item.setAttribute("aria-label", "Highlight " + key.label);
        item.addEventListener("mouseenter", function () { setHighlight(root, key.methodId); });
        item.addEventListener("mouseleave", function () { clearHighlight(root); });
        item.addEventListener("focus", function () { setHighlight(root, key.methodId); });
        item.addEventListener("blur", function () { clearHighlight(root); });
      }
      host.appendChild(item);
    });
  }

  function makeOptionTabs(options, value, onChange, ariaLabel, visibleLabel) {
    var group = document.createElement("div");
    group.className = "plot-option-tabs";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", ariaLabel);
    if (visibleLabel) {
      var groupLabel = document.createElement("span");
      groupLabel.className = "plot-option-tabs-label";
      groupLabel.textContent = visibleLabel;
      group.appendChild(groupLabel);
    }
    options.forEach(function (option) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "plot-option-tab";
      button.textContent = option.label;
      button.setAttribute("aria-pressed", String(option.value === value));
      button.addEventListener("click", function () {
        Array.prototype.slice.call(group.querySelectorAll(".plot-option-tab")).forEach(function (tab) {
          tab.setAttribute("aria-pressed", String(tab === button));
        });
        onChange(option.value);
      });
      group.appendChild(button);
    });
    return group;
  }

  function renderMotivation(root, rows, panelsHost, legendHost) {
    var methods = ["ANTI", "ANTI-NO-GRPO"];
    var thinkingBaseline = rows.filter(function (row) { return row.method_id === "thinking_accuracy_baseline"; })[0];
    var panels = [
      {
        title: "Training score", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 50], yDomain: [-0.02, 0.82], xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 0.2, 0.4, 0.6, 0.8], format: "percent",
        series: methodSeries(rows, methods, "step", "training_accuracy"),
      },
      {
        title: "AIME25 accuracy", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 50], yDomain: [-0.02, 0.82], xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 0.2, 0.4, 0.6, 0.8], format: "percent",
        references: [{ value: thinkingBaseline.validation_accuracy, label: "Qwen3-4B thinking · 69.2%", color: REFERENCE_COLOR, dash: "6 4", referenceId: "thinking-baseline" }],
        series: methodSeries(rows, methods, "step", "validation_accuracy"),
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  // Split one method's curve into coloured phase segments, interpolating a point
  // on every boundary so neighbouring colours meet exactly. Both repulsion
  // diagnostics use it: the hybrid one below has three phases, the instruct-only
  // one two. A phase `start` / `end` of null means the first / last measured step.
  function phaseSegments(base, phases, rawHoverOnly) {
    function interpolateAt(x) {
      var exact = base.points.filter(function (point) { return point.x === x; })[0];
      if (exact) return exact;
      for (var index = 1; index < base.points.length; index += 1) {
        var before = base.points[index - 1];
        var after = base.points[index];
        if (before.x < x && after.x > x) {
          var fraction = (x - before.x) / (after.x - before.x);
          return { x: x, y: before.y + fraction * (after.y - before.y), stop: false };
        }
      }
      return null;
    }
    function segment(start, end) {
      var points = base.points.filter(function (point) {
        return point.x >= start && point.x <= end;
      });
      var startPoint = interpolateAt(start);
      var endPoint = interpolateAt(end);
      if (startPoint && (!points.length || points[0].x !== start)) points.unshift(startPoint);
      if (endPoint && (!points.length || points[points.length - 1].x !== end)) points.push(endPoint);
      return points;
    }
    var firstStep = base.points[0].x;
    var lastStep = base.points[base.points.length - 1].x;
    return phases.map(function (phase) {
      var start = phase.start == null ? firstStep : phase.start;
      var end = phase.end == null ? lastStep : phase.end;
      var built = {
        methodId: base.methodId, label: base.label, color: phase.color,
        highlightId: phase.highlightId, controllerId: phase.highlightId,
        points: segment(start, end), start: start, end: end,
      };
      if (rawHoverOnly) {
        built.interactionPoints = base.points.filter(function (point) {
          return point.x >= start && point.x <= end;
        });
      }
      return built;
    });
  }

  function renderAntisdDiagnostic(root, rows, panelsHost, legendHost) {
    var methods = ["AntiSD · (-1, 0)"];
    var diagnosticLabel = "Repulsive";
    var firstThinkingTag = {
      start: 14.5, end: 30, color: "#A38AC7", highlightId: "antisd-thinking-regime",
    };
    var phases = [
      { color: "#C3A252", highlightId: "antisd-phase-away", start: null, end: 14.5 },
      { color: "#65B5A6", highlightId: "antisd-phase-thinking", start: 14.5, end: 20 },
      { color: "#E47B71", highlightId: "antisd-phase-truncation", start: 20, end: null },
    ];
    function phaseSeries(field, rawHoverOnly) {
      var base = methodSeries(rows, methods, "checkpoint", field)[0];
      base.label = diagnosticLabel;
      return phaseSegments(base, phases, rawHoverOnly);
    }
    var cap = rows.filter(function (row) {
      return row.method_id === "training_response_length_cap";
    })[0];
    var thinking = rows.filter(function (row) {
      return row.method_id === "thinking_accuracy_baseline";
    })[0];
    var truncationSeries = methodSeries(
      rows, methods, "checkpoint", "training_response_length_clip_ratio",
      { metricLabel: "Fraction truncated" }
    )[0];
    truncationSeries.color = "#A38AC7";
    truncationSeries.dash = "5 3";
    truncationSeries.yAxis = "right";
    truncationSeries.controllerId = "antisd-truncation";
    truncationSeries.highlightId = "antisd-truncation";
    var panels = [
      {
        title: "Training score", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        width: 420, height: 300,
        xDomain: [0, 30], yDomain: [-0.02, 1.03], xTicks: [0, 10, 20, 30], yTicks: [0, 0.25, 0.5, 0.75, 1], format: "percent",
        phaseBands: [
          {
            start: 0, end: 14.5, color: "#F4E8C8", opacity: 0, labelColor: "#927A32",
            phaseId: "antisd-phase-away",
            labelLines: ["moving away from", "correct solution"],
            description: "Until step 14: moving away from the correct solution produces a slight drop.",
          },
          {
            start: 14.5, end: 20, color: "#DDEFE8", opacity: 0, labelColor: "#3C8F7F",
            phaseId: "antisd-phase-thinking",
            labelLines: ["model starts", "<thinking>"],
            description: "Until step 20: thinking mode is continuously activated, producing a rapid increase.",
          },
          {
            start: 20, end: 30, color: "#F4D9D5", opacity: 0, labelColor: "#C85E55",
            phaseId: "antisd-phase-truncation",
            labelLines: ["truncation", "dominates"],
            description: "After step 20: length truncation produces a rapid drop.",
          },
        ],
        xReferences: [firstThinkingTag],
        series: phaseSeries("training_accuracy"),
      },
      {
        title: "Evaluation score", yLabel: "Macro accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        width: 300, height: 300, margin: { top: 12, right: 14, bottom: 48, left: 58 },
        xDomain: [0, 30], yDomain: [-0.02, 1.03], xTicks: [0, 10, 20, 30], yTicks: [0, 0.25, 0.5, 0.75, 1], format: "percent",
        xReferences: [firstThinkingTag],
        references: [{ value: thinking.evaluation_accuracy, label: "thinking baseline", color: REFERENCE_COLOR, labelDy: -6, labelBaseline: "auto", referenceId: "thinking-baseline" }],
        series: phaseSeries("evaluation_accuracy", true),
      },
      {
        title: "Training response length", yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        width: 420, height: 180, margin: { top: 8, right: 52, bottom: 42, left: 62 },
        xDomain: [0, 30], yDomain: [-1000, 30500], xTicks: [0, 10, 20, 30], yTicks: [0, 5000, 10000, 15000, 20000, 25000, 30000], format: "tokens",
        secondaryAxis: {
          yDomain: [-0.02, 1.03], yTicks: [0, 0.25, 0.5, 0.75, 1],
          format: "percent", color: "#A38AC7",
        },
        xReferences: [firstThinkingTag],
        references: [{ value: cap.training_response_length, label: "28k training cap", color: CAP_COLOR, labelX: 0.6, labelAnchor: "start", referenceId: "training-cap" }],
        series: phaseSeries("training_response_length").concat([truncationSeries]),
      },
      {
        title: "Training think-tag closure", yLabel: "Fraction of responses", xLabel: "Training step", xTooltipLabel: "Step",
        width: 300, height: 180, margin: { top: 8, right: 14, bottom: 42, left: 58 },
        xDomain: [0, 30], yDomain: [-0.02, 1.03], xTicks: [0, 10, 20, 30], yTicks: [0, 0.25, 0.5, 0.75, 1], format: "percent",
        xReferences: [firstThinkingTag],
        series: phaseSeries("training_think_tag_close_fraction"),
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods, [
      { label: "Thinking regime", hatched: true, color: "#A38AC7", methodId: "antisd-thinking-regime" },
      { label: "Fraction truncated", dashed: true, color: "#A38AC7", methodId: "antisd-truncation" },
    ], { "AntiSD · (-1, 0)": diagnosticLabel }, {
      "AntiSD · (-1, 0)": ["antisd-phase-away", "antisd-phase-thinking", "antisd-phase-truncation"],
    });
    var phaseSwatch = legendHost.querySelector(".plot-legend-swatch");
    if (phaseSwatch) phaseSwatch.classList.add("is-phase-gradient");
  }

  // The instruct-only counterpart to renderAntisdDiagnostic: the same repulsion
  // from a correct-solution teacher, run from Qwen3-4B-Instruct-2507, which has
  // no thinking mode to wake. Two phases instead of three -- nothing switches
  // on, so the flat stretch runs straight into the truncation collapse -- and no
  // think-tag panel, since the closure fraction stays at zero throughout. The
  // series live in the instruct main-dynamics CSVs, which carry this arm even
  // though that figure's five-method comparison leaves it out.
  function renderAntisdInstructDiagnostic(root, trainingRows, evaluationRows, panelsHost, legendHost) {
    var methods = ["AntiSD · (-1, 0)"];
    var diagnosticLabel = "Repulsive";
    // Training logs run to step 36, but accuracy is identically zero with fully
    // truncated responses from step 29 on. Cutting at 30 drops only that flat
    // tail and keeps the x-axis aligned with the hybrid diagnostic's.
    var maxStep = 30;
    var phaseBoundary = 22.5;  // accuracy leaves its plateau between 22 and 23
    var phases = [
      { color: "#C3A252", highlightId: "antisd-instruct-phase-flat", start: null, end: phaseBoundary },
      { color: "#E47B71", highlightId: "antisd-instruct-phase-truncation", start: phaseBoundary, end: null },
    ];
    // Neither CSV marks this arm as collapsing -- both stop it by step count --
    // so the open circle at the end of each curve is set here instead.
    function visibleRows(rows, lastStep) {
      return rows.filter(function (row) {
        return row.series_type !== "method" || row.checkpoint <= lastStep;
      }).map(function (row) {
        var visibleRow = Object.assign({}, row);
        if (row.series_type === "method" && row.checkpoint === lastStep) {
          visibleRow.is_collapse_stop = true;
        }
        return visibleRow;
      });
    }
    var training = visibleRows(trainingRows, maxStep);
    var evaluation = visibleRows(evaluationRows.filter(function (row) {
      return row.benchmark === "mean" && row.max_response_length === "28k";
    }), maxStep);
    function phaseSeries(rows, field, rawHoverOnly) {
      var base = methodSeries(rows, methods, "checkpoint", field)[0];
      base.label = diagnosticLabel;
      return phaseSegments(base, phases, rawHoverOnly);
    }
    var cap = training.filter(function (row) {
      return row.method_id === "training_response_length_cap";
    })[0];
    var truncationSeries = methodSeries(
      training, methods, "checkpoint", "training_response_length_clip_ratio",
      { metricLabel: "Fraction truncated" }
    )[0];
    truncationSeries.color = "#A38AC7";
    truncationSeries.dash = "5 3";
    truncationSeries.yAxis = "right";
    truncationSeries.controllerId = "antisd-instruct-truncation";
    truncationSeries.highlightId = "antisd-instruct-truncation";
    var panels = [
      {
        title: "Training score", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        width: 420, height: 300,
        xDomain: [0, 30], yDomain: [-0.02, 1.03], xTicks: [0, 10, 20, 30], yTicks: [0, 0.25, 0.5, 0.75, 1], format: "percent",
        phaseBands: [
          {
            start: 0, end: phaseBoundary, color: "#F4E8C8", opacity: 0, labelColor: "#927A32",
            phaseId: "antisd-instruct-phase-flat",
            labelLines: ["moving away from", "correct solution"],
            description: "Until step 22: accuracy holds its starting level while responses lengthen.",
          },
          {
            start: phaseBoundary, end: 30, color: "#F4D9D5", opacity: 0, labelColor: "#C85E55",
            phaseId: "antisd-instruct-phase-truncation",
            labelLines: ["truncation", "dominates"],
            description: "After step 22: length truncation produces a rapid drop.",
          },
        ],
        series: phaseSeries(training, "training_accuracy"),
      },
      {
        title: "Evaluation score", yLabel: "Macro accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        width: 300, height: 300, margin: { top: 12, right: 14, bottom: 48, left: 58 },
        xDomain: [0, 30], yDomain: [-0.02, 1.03], xTicks: [0, 10, 20, 30], yTicks: [0, 0.25, 0.5, 0.75, 1], format: "percent",
        series: phaseSeries(evaluation, "evaluation_accuracy", true),
      },
      {
        title: "Training response length", yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        width: 360, height: 300, margin: { top: 12, right: 52, bottom: 48, left: 62 },
        xDomain: [0, 30], yDomain: [-1000, 30500], xTicks: [0, 10, 20, 30], yTicks: [0, 5000, 10000, 15000, 20000, 25000, 30000], format: "tokens",
        secondaryAxis: {
          yDomain: [-0.02, 1.03], yTicks: [0, 0.25, 0.5, 0.75, 1],
          format: "percent", color: "#A38AC7",
        },
        references: [{ value: cap.training_response_length, label: "28k training cap", color: CAP_COLOR, labelX: 0.6, labelAnchor: "start", referenceId: "training-cap" }],
        series: phaseSeries(training, "training_response_length").concat([truncationSeries]),
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods, [
      { label: "Fraction truncated", dashed: true, color: "#A38AC7", methodId: "antisd-instruct-truncation" },
    ], { "AntiSD · (-1, 0)": diagnosticLabel }, {
      "AntiSD · (-1, 0)": ["antisd-instruct-phase-flat", "antisd-instruct-phase-truncation"],
    });
    var phaseSwatch = legendHost.querySelector(".plot-legend-swatch");
    if (phaseSwatch) phaseSwatch.classList.add("is-phase-gradient");
  }

  function renderMathTraining(root, rows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.main;
    var reference = rows.filter(function (row) { return row.method_id === "training_response_length_cap"; })[0];
    var panels = [
      {
        title: "Training score", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 80], yDomain: [-0.02, 0.85], xTicks: [0, 20, 40, 60, 80], yTicks: [0, 0.2, 0.4, 0.6, 0.8], format: "percent",
        series: methodSeries(rows, methods, "checkpoint", "training_accuracy"),
      },
      {
        title: "Response length", yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 80], yDomain: [-1000, 30500], xTicks: [0, 20, 40, 60, 80], yTicks: [0, 5000, 10000, 15000, 20000, 25000, 30000], format: "tokens",
        references: [{ value: reference.training_response_length, label: "28k training cap", color: CAP_COLOR }],
        series: methodSeries(rows, methods, "checkpoint", "training_response_length"),
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  function benchmarkLabel(value) {
    var labels = { mean: "Mean", aime24: "AIME24", aime25: "AIME25", aime26: "AIME26", amc23: "AMC23", hmmt25: "HMMT25", math500: "MATH-500" };
    return labels[value] || value;
  }

  function renderMathEvaluation(root, rows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.main;
    var selected = rows.filter(function (row) {
      return row.benchmark === state.benchmark
        && row.max_response_length === state.maxResponseLength;
    });
    var reference = selected.filter(function (row) { return row.method_id === "thinking_baseline"; })[0];
    var responseCap = selected.filter(function (row) { return row.method_id === "evaluation_response_length_cap"; })[0];
    var accuracySeries = methodSeries(selected, methods, "checkpoint", "evaluation_accuracy");
    var responseSeries = methodSeries(selected, methods, "checkpoint", "evaluation_response_length");
    var thinkSeries = methodSeries(selected, methods, "checkpoint", "think_tag_close_fraction");
    var clipSeries = methodSeries(selected, methods, "checkpoint", "response_length_clip_ratio");
    var accuracyReference = [{ value: reference.evaluation_accuracy, label: "thinking baseline", color: REFERENCE_COLOR, referenceId: "thinking-baseline" }];
    var responseReference = [
      { value: reference.evaluation_response_length, label: "thinking baseline", color: REFERENCE_COLOR, referenceId: "thinking-baseline" },
      { value: responseCap.evaluation_response_length, label: responseCap.method, color: CAP_COLOR, dash: "7 5" },
    ];
    var thinkReference = [{ value: reference.think_tag_close_fraction, label: "thinking close-tag baseline", color: REFERENCE_COLOR, dash: "7 5", referenceId: "thinking-baseline" }];
    var clipReference = [{ value: reference.response_length_clip_ratio, label: "thinking clipping baseline", color: REFERENCE_COLOR, dash: "7 5" }];
    var accuracyScale = adaptiveYScale(accuracySeries, accuracyReference, "percent");
    var responseScale = adaptiveYScale(responseSeries, responseReference, "tokens");
    var thinkScale = adaptiveYScale(thinkSeries, thinkReference, "percent");
    var clipScale = adaptiveYScale(clipSeries, clipReference, "percent");
    var panels = [
      {
        title: "Evaluation accuracy", yLabel: "Macro accuracy", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, 80], yDomain: accuracyScale.domain, xTicks: [0, 20, 40, 60, 80], yTicks: accuracyScale.ticks, format: "percent",
        references: accuracyReference,
        series: accuracySeries,
      },
      {
        title: "Evaluation response length", yLabel: "Tokens", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, 80], yDomain: responseScale.domain, xTicks: [0, 20, 40, 60, 80], yTicks: responseScale.ticks, format: "tokens",
        references: responseReference,
        series: responseSeries,
      },
      {
        title: "Think-tag closure", yLabel: "Fraction of generations", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, 80], yDomain: thinkScale.domain, xTicks: [0, 20, 40, 60, 80], yTicks: thinkScale.ticks, format: "percent",
        references: thinkReference,
        series: thinkSeries,
      },
      {
        title: "Response-length clipping", yLabel: "Fraction clipped", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, 80], yDomain: clipScale.domain, xTicks: [0, 20, 40, 60, 80], yTicks: clipScale.ticks, format: "percent",
        references: clipReference,
        series: clipSeries,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  function renderMathMain(root, trainingRows, evaluationRows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.main.filter(function (methodId) {
      return methodId !== "AntiSD · (-1, 0)";
    });
    var labelOverrides = {
      "Negative · (0, 1)": "Repulsive",
      "SD · (1, 0)": "Attractive",
    };
    var thinkingRegime = { start: 14.5, end: 30, color: "#A38AC7" };
    var trainingCap = trainingRows.filter(function (row) {
      return row.method_id === "training_response_length_cap";
    })[0];
    var thinkingTraining = trainingRows.filter(function (row) {
      return row.method_id === "thinking_training_baseline";
    })[0];
    var evaluation = evaluationRows.filter(function (row) {
      return row.benchmark === state.benchmark
        && row.max_response_length === "28k";
    });
    var thinking = evaluation.filter(function (row) {
      return row.method_id === "thinking_baseline";
    })[0];
    var trainingAccuracy = methodSeries(
      trainingRows, methods, "checkpoint", "training_accuracy", { labelOverrides: labelOverrides }
    );
    var evaluationAccuracy = methodSeries(
      evaluation, methods, "checkpoint", "evaluation_accuracy", { labelOverrides: labelOverrides }
    );
    var trainingLength = methodSeries(
      trainingRows, methods, "checkpoint", "training_response_length", { labelOverrides: labelOverrides }
    );
    var thinkingClosure = methodSeries(
      trainingRows, methods, "checkpoint", "training_think_tag_close_fraction", { labelOverrides: labelOverrides }
    );
    var evaluationAccuracyReferences = [
      {
        value: thinking.evaluation_accuracy,
        label: "thinking baseline",
        color: REFERENCE_COLOR,
        referenceId: "thinking-baseline",
      },
    ];
    var trainingLengthReferences = [
      {
        value: trainingCap.training_response_length,
        label: "28k training and evaluation cap",
        color: CAP_COLOR,
        dash: "7 5",
        referenceId: "training-cap",
      },
    ];
    var thinkingReferences = [
      {
        value: thinkingTraining.training_think_tag_close_fraction,
        label: "thinking baseline",
        color: REFERENCE_COLOR,
        dash: "7 5",
        referenceId: "thinking-baseline",
      },
    ];
    var evaluationAccuracyScale = adaptiveYScale(
      evaluationAccuracy, evaluationAccuracyReferences, "percent"
    );
    var trainingLengthScale = adaptiveYScale(
      trainingLength, trainingLengthReferences, "tokens"
    );
    var panels = [
      {
        title: "Training score", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 80], yDomain: [-0.02, 0.85], xTicks: [0, 20, 40, 60, 80], yTicks: [0, 0.2, 0.4, 0.6, 0.8], format: "percent",
        xReferences: [thinkingRegime],
        series: trainingAccuracy,
      },
      {
        title: "Evaluation score", yLabel: "Macro accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 80], yDomain: evaluationAccuracyScale.domain, xTicks: [0, 20, 40, 60, 80], yTicks: evaluationAccuracyScale.ticks, format: "percent",
        xReferences: [thinkingRegime],
        references: evaluationAccuracyReferences,
        series: evaluationAccuracy,
      },
      {
        title: "Training response length", yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 80], yDomain: trainingLengthScale.domain, xTicks: [0, 20, 40, 60, 80], yTicks: trainingLengthScale.ticks, format: "tokens",
        xReferences: [thinkingRegime],
        references: trainingLengthReferences,
        series: trainingLength,
      },
      {
        title: "Training think-tag closure", yLabel: "Fraction of responses", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 80], yDomain: [-0.02, 1.03], xTicks: [0, 20, 40, 60, 80], yTicks: [0, 0.25, 0.5, 0.75, 1], format: "percent",
        xReferences: [thinkingRegime],
        references: thinkingReferences,
        series: thinkingClosure,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods, null, labelOverrides);
  }

  function renderMathInstructMain(root, trainingRows, evaluationRows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.main.filter(function (methodId) {
      return methodId !== "AntiSD · (-1, 0)";
    });
    var labelOverrides = {
      "Negative · (0, 1)": "Repulsive",
      "SD · (1, 0)": "Attractive",
    };
    var collapsingMethods = {
      "Negative · (0, 1)": true,
    };
    var visibleTrainingRows = trainingRows.filter(function (row) {
      if (row.series_type !== "method") return true;
      if (row.checkpoint > 60) return false;
      return !collapsingMethods[row.method_id] || row.checkpoint <= 30;
    }).map(function (row) {
      var visibleRow = Object.assign({}, row);
      if (collapsingMethods[row.method_id] && row.checkpoint === 30) {
        visibleRow.is_collapse_stop = true;
      }
      return visibleRow;
    });
    var trainingCap = visibleTrainingRows.filter(function (row) {
      return row.method_id === "training_response_length_cap";
    })[0];
    var evaluation = evaluationRows.filter(function (row) {
      if (row.benchmark !== state.benchmark
        || row.max_response_length !== "28k"
        || row.checkpoint > 60) return false;
      return !collapsingMethods[row.method_id] || row.checkpoint <= 30;
    }).map(function (row) {
      var visibleRow = Object.assign({}, row);
      if (collapsingMethods[row.method_id] && row.checkpoint === 30) {
        visibleRow.is_collapse_stop = true;
      }
      return visibleRow;
    });
    var trainingAccuracy = methodSeries(
      visibleTrainingRows, methods, "checkpoint", "training_accuracy", { labelOverrides: labelOverrides }
    );
    var evaluationAccuracy = methodSeries(
      evaluation, methods, "checkpoint", "evaluation_accuracy", { labelOverrides: labelOverrides }
    );
    var trainingLength = methodSeries(
      visibleTrainingRows, methods, "checkpoint", "training_response_length", { labelOverrides: labelOverrides }
    );
    var trainingTruncation = methodSeries(
      visibleTrainingRows, methods, "checkpoint", "training_response_length_clip_ratio", { labelOverrides: labelOverrides }
    );
    var trainingLengthReferences = [{
      value: trainingCap.training_response_length,
      label: "28k training and evaluation cap",
      color: CAP_COLOR,
      dash: "7 5",
      referenceId: "training-cap",
    }];
    var evaluationAccuracyScale = focusedPercentScale(evaluationAccuracy.map(function (series) {
      return Object.assign({}, series, {
        points: series.points.filter(function (point) { return !point.stop; }),
      });
    }));
    evaluationAccuracy = trimMethodSeriesAtYFloor(
      evaluationAccuracy,
      "Negative · (0, 1)",
      evaluationAccuracyScale.domain[0]
    );
    var trainingLengthScale = adaptiveYScale(
      trainingLength, trainingLengthReferences, "tokens"
    );
    var panels = [
      {
        title: "Training score", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 60], yDomain: [-0.02, 0.92], xTicks: [0, 20, 40, 60], yTicks: [0, 0.2, 0.4, 0.6, 0.8], format: "percent",
        series: trainingAccuracy,
      },
      {
        title: "Evaluation score", yLabel: "Macro accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 60], yDomain: evaluationAccuracyScale.domain, xTicks: [0, 20, 40, 60], yTicks: evaluationAccuracyScale.ticks, format: "percent",
        series: evaluationAccuracy,
      },
      {
        title: "Training response length", yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 60], yDomain: trainingLengthScale.domain, xTicks: [0, 20, 40, 60], yTicks: trainingLengthScale.ticks, format: "tokens",
        references: trainingLengthReferences,
        series: trainingLength,
      },
      {
        title: "Training length truncation", yLabel: "Fraction truncated", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 60], yDomain: [-0.02, 1.03], xTicks: [0, 20, 40, 60], yTicks: [0, 0.25, 0.5, 0.75, 1], format: "percent",
        series: trainingTruncation,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods, null, labelOverrides);
  }

  function anagramRows(rows, state) {
    return rows.filter(function (row) {
      return row.positive_source === state.positiveSource
        && row.remove_thinking === state.removeThinking;
    });
  }

  function renderAnagramsTraining(root, rows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.main;
    var selected = anagramRows(rows, state);
    var reference = selected.filter(function (row) {
      return row.method_id === "training_response_length_cap";
    })[0];
    var accuracySeries = methodSeries(selected, methods, "checkpoint", "training_accuracy");
    var responseSeries = methodSeries(selected, methods, "checkpoint", "training_response_length");
    var responseReference = [{ value: reference.training_response_length, label: "24k training cap", color: CAP_COLOR, dash: "7 5", referenceId: "training-cap" }];
    var accuracyScale = {
      domain: [-0.02, 1.03],
      ticks: [0, 0.2, 0.4, 0.6, 0.8, 1],
    };
    var responseScale = adaptiveYScale(responseSeries, responseReference, "tokens");
    var panels = [
      {
        title: "Training score", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 50], yDomain: accuracyScale.domain, xTicks: [0, 10, 20, 30, 40, 50], yTicks: accuracyScale.ticks, format: "percent",
        series: accuracySeries,
      },
      {
        title: "Training response length", yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 50], yDomain: responseScale.domain, xTicks: [0, 10, 20, 30, 40, 50], yTicks: responseScale.ticks, format: "tokens",
        references: responseReference,
        series: responseSeries,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  function renderAnagramsMain(root, trainingRows, evaluationRows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.main.filter(function (methodId) {
      return methodId !== "AntiSD · (-1, 0)";
    });
    var labelOverrides = {
      "Negative · (0, 1)": "Repulsive",
      "SD · (1, 0)": "Attractive",
    };
    var training = anagramRows(trainingRows, state);
    var evaluation = anagramRows(evaluationRows, state);
    var trainingCap = training.filter(function (row) {
      return row.method_id === "training_response_length_cap";
    })[0];
    var thinking = evaluation.filter(function (row) {
      return row.method_id === "thinking_baseline";
    })[0];
    var trainingAccuracy = methodSeries(
      training, methods, "checkpoint", "training_accuracy", { labelOverrides: labelOverrides }
    );
    var evaluationAccuracy = methodSeries(
      evaluation, methods, "checkpoint", "evaluation_accuracy", { labelOverrides: labelOverrides }
    );
    var trainingLength = methodSeries(
      training, methods, "checkpoint", "training_response_length", { labelOverrides: labelOverrides }
    );
    var trainingTruncation = methodSeries(
      training, methods, "checkpoint", "training_response_length_clip_ratio", { labelOverrides: labelOverrides }
    );
    var evaluationAccuracyReferences = [{
      value: thinking.evaluation_accuracy,
      label: "thinking baseline",
      color: REFERENCE_COLOR,
      referenceId: "thinking-baseline",
    }];
    var trainingLengthReferences = [{
      value: trainingCap.training_response_length,
      label: "24k training cap",
      color: CAP_COLOR,
      dash: "7 5",
      referenceId: "training-cap",
    }];
    var trainingLengthScale = adaptiveYScale(
      trainingLength, trainingLengthReferences, "tokens"
    );
    var panels = [
      {
        title: "Training score", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 50], yDomain: [-0.02, 1.03], xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 0.2, 0.4, 0.6, 0.8, 1], format: "percent",
        series: trainingAccuracy,
      },
      {
        title: "Evaluation score", yLabel: "Macro accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 50], yDomain: [-0.02, 0.85], xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 0.2, 0.4, 0.6, 0.8], format: "percent",
        references: evaluationAccuracyReferences,
        series: evaluationAccuracy,
      },
      {
        title: "Training response length", yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 50], yDomain: trainingLengthScale.domain, xTicks: [0, 10, 20, 30, 40, 50], yTicks: trainingLengthScale.ticks, format: "tokens",
        references: trainingLengthReferences,
        series: trainingLength,
      },
      {
        title: "Training length truncation", yLabel: "Fraction truncated", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 50], yDomain: [-0.02, 1.03], xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 0.25, 0.5, 0.75, 1], format: "percent",
        series: trainingTruncation,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods, null, labelOverrides);
  }

  function renderAnagramsEvaluation(root, rows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.main;
    var showThinkTagClosure = root.getAttribute("data-plot-type") === "anagrams-context";
    var selected = anagramRows(rows, state);
    var baseline = selected.filter(function (row) { return row.method_id === "thinking_baseline"; })[0];
    var cap = selected.filter(function (row) { return row.method_id === "evaluation_response_length_cap"; })[0];
    var accuracySeries = methodSeries(selected, methods, "checkpoint", "evaluation_accuracy");
    var responseSeries = methodSeries(selected, methods, "checkpoint", "evaluation_response_length");
    var thinkSeries = methodSeries(selected, methods, "checkpoint", "think_tag_close_fraction");
    var clipSeries = methodSeries(selected, methods, "checkpoint", "response_length_clip_ratio");
    var accuracyReference = [{ value: baseline.evaluation_accuracy, label: "thinking baseline", color: REFERENCE_COLOR, referenceId: "thinking-baseline" }];
    var responseReference = [
      { value: baseline.evaluation_response_length, label: "thinking baseline", color: REFERENCE_COLOR, referenceId: "thinking-baseline" },
      { value: cap.evaluation_response_length, label: cap.method, color: CAP_COLOR, dash: "7 5", referenceId: "evaluation-cap" },
    ];
    var accuracyScale = {
      domain: [-0.02, 0.85],
      ticks: [0, 0.2, 0.4, 0.6, 0.8],
    };
    var responseScale = adaptiveYScale(responseSeries, responseReference, "tokens");
    var panels = [
      {
        title: "Evaluation accuracy", yLabel: "Macro accuracy", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, 50], yDomain: accuracyScale.domain, xTicks: [0, 10, 20, 30, 40, 50], yTicks: accuracyScale.ticks, format: "percent",
        references: accuracyReference,
        series: accuracySeries,
      },
      {
        title: "Evaluation response length", yLabel: "Tokens", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, 50], yDomain: responseScale.domain, xTicks: [0, 10, 20, 30, 40, 50], yTicks: responseScale.ticks, format: "tokens",
        references: responseReference,
        series: responseSeries,
      },
    ];
    if (showThinkTagClosure) {
      panels.push({
        title: "Think-tag closure", yLabel: "Fraction of generations", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, 50], yDomain: [-0.02, 1.03], xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 0.25, 0.5, 0.75, 1], format: "percent",
        references: [{ value: baseline.think_tag_close_fraction, label: "thinking baseline", color: REFERENCE_COLOR, dash: "7 5" }],
        series: thinkSeries,
      });
      panels.push({
        title: "Response-length clipping", yLabel: "Fraction clipped", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, 50], yDomain: [-0.02, 1.03], xTicks: [0, 10, 20, 30, 40, 50], yTicks: [0, 0.25, 0.5, 0.75, 1], format: "percent",
        references: [{ value: baseline.response_length_clip_ratio, label: "thinking baseline", color: REFERENCE_COLOR, dash: "7 5" }],
        series: clipSeries,
      });
    }
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  var CHEMISTRY_X_MAX = 80;
  var CHEMISTRY_X_TICKS = [0, 20, 40, 60, 80];
  var CHEMISTRY_LEN_DOMAIN = [200, 20000];
  var CHEMISTRY_LEN_TICKS = [200, 500, 1000, 2000, 5000, 10000, 20000];

  function markCollapsedTails(selected, series) {
    var collapsed = {};
    selected.forEach(function (row) {
      if (row.is_collapse_stop === true || row.is_collapse_stop === "True") {
        collapsed[row.method_id] = true;
      }
    });
    series.forEach(function (s) {
      if (collapsed[s.methodId] && s.points.length > 0) {
        s.points[s.points.length - 1].stop = true;
      }
    });
  }

  function renderChemistryMain(root, trainingRows, evaluationRows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.main;
    var trainSel = trainingRows.filter(function (row) { return row.series_type === "method"; });
    var evalSel = evaluationRows.filter(function (row) {
      return row.series_type === "method" && row.benchmark === "sciknoweval";
    });
    var trainingAccuracy = methodSeries(trainSel, methods, "checkpoint", "training_accuracy");
    var evaluationAccuracy = methodSeries(evalSel, methods, "checkpoint", "evaluation_accuracy");
    var trainingLength = methodSeries(trainSel, methods, "checkpoint", "training_response_length");
    var trainingTruncation = methodSeries(trainSel, methods, "checkpoint", "training_response_length_clip_ratio");
    markCollapsedTails(evalSel, evaluationAccuracy);
    markCollapsedTails(trainSel, trainingLength);
    markCollapsedTails(trainSel, trainingTruncation);
    var trainingLenReference = [{ value: 16384, label: "16k training cap", color: CAP_COLOR, dash: "7 5", referenceId: "training-cap" }];
    var panels = [
      {
        title: "Training score",
        yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, CHEMISTRY_X_MAX], yDomain: [-0.02, 0.85],
        xTicks: CHEMISTRY_X_TICKS, yTicks: [0, 0.2, 0.4, 0.6, 0.8],
        format: "percent",
        series: trainingAccuracy,
      },
      {
        title: "Evaluation accuracy",
        yLabel: "Accuracy (mean@4)", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, CHEMISTRY_X_MAX], yDomain: [-0.02, 0.85],
        xTicks: CHEMISTRY_X_TICKS, yTicks: [0, 0.2, 0.4, 0.6, 0.8],
        format: "percent",
        series: evaluationAccuracy,
      },
      {
        title: "Training response length",
        yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, CHEMISTRY_X_MAX], yDomain: CHEMISTRY_LEN_DOMAIN,
        xTicks: CHEMISTRY_X_TICKS, yTicks: CHEMISTRY_LEN_TICKS,
        format: "tokens", logY: true,
        references: trainingLenReference,
        series: trainingLength,
      },
      {
        title: "Training length truncation",
        yLabel: "Fraction truncated", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, CHEMISTRY_X_MAX], yDomain: [-0.02, 1.03],
        xTicks: CHEMISTRY_X_TICKS, yTicks: [0, 0.25, 0.5, 0.75, 1],
        format: "percent",
        series: trainingTruncation,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  function renderChemistryTraining(root, rows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.main;
    var selected = rows.filter(function (row) { return row.series_type === "method"; });
    var accuracySeries = methodSeries(selected, methods, "checkpoint", "training_accuracy");
    var responseSeries = methodSeries(selected, methods, "checkpoint", "training_response_length");
    var responseReference = [{ value: 16384, label: "16k training cap", color: CAP_COLOR, dash: "7 5", referenceId: "training-cap" }];
    var panels = [
      {
        title: "Training score",
        yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, CHEMISTRY_X_MAX], yDomain: [-0.02, 1.02],
        xTicks: CHEMISTRY_X_TICKS, yTicks: [0, 0.2, 0.4, 0.6, 0.8, 1.0],
        format: "percent",
        series: accuracySeries,
      },
      {
        title: "Response length",
        yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, CHEMISTRY_X_MAX], yDomain: CHEMISTRY_LEN_DOMAIN,
        xTicks: CHEMISTRY_X_TICKS, yTicks: CHEMISTRY_LEN_TICKS,
        format: "tokens", logY: true,
        references: responseReference,
        series: responseSeries,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  function renderChemistryEvaluation(root, rows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.main;
    var selected = rows.filter(function (row) {
      return row.series_type === "method" && row.benchmark === "sciknoweval";
    });
    var accuracySeries = methodSeries(selected, methods, "checkpoint", "evaluation_accuracy");
    var responseSeries = methodSeries(selected, methods, "checkpoint", "evaluation_response_length");
    markCollapsedTails(selected, accuracySeries);
    markCollapsedTails(selected, responseSeries);
    var responseReference = [{ value: 16384, label: "16k evaluation cap", color: CAP_COLOR, dash: "7 5", referenceId: "evaluation-cap" }];
    var panels = [
      {
        title: "Evaluation accuracy",
        yLabel: "Accuracy (mean@4)", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, CHEMISTRY_X_MAX], yDomain: [-0.02, 0.85],
        xTicks: CHEMISTRY_X_TICKS, yTicks: [0, 0.2, 0.4, 0.6, 0.8],
        format: "percent",
        series: accuracySeries,
      },
      {
        title: "Evaluation response length",
        yLabel: "Tokens", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, CHEMISTRY_X_MAX], yDomain: CHEMISTRY_LEN_DOMAIN,
        xTicks: CHEMISTRY_X_TICKS, yTicks: CHEMISTRY_LEN_TICKS,
        format: "tokens", logY: true,
        references: responseReference,
        series: responseSeries,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  function renderPooledAdvantages(root, rows, panelsHost, legendHost) {
    var methods = METHOD_SETS.pooling;
    var accuracySeries = methodSeries(rows, methods, "checkpoint", "training_accuracy");
    var responseSeries = methodSeries(rows, methods, "checkpoint", "training_response_length");
    var accuracyScale = adaptiveYScale(accuracySeries, [], "percent");
    var responseScale = adaptiveYScale(responseSeries, [], "tokens");
    var panels = [
      {
        title: "Training score", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 50], yDomain: accuracyScale.domain, xTicks: [0, 10, 20, 30, 40, 50], yTicks: accuracyScale.ticks, format: "percent",
        series: accuracySeries,
      },
      {
        title: "Training response length", yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, 50], yDomain: responseScale.domain, xTicks: [0, 10, 20, 30, 40, 50], yTicks: responseScale.ticks, format: "tokens",
        series: responseSeries,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  function renderThinkingLength(root, rows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.piContext;
    // The static figure plots the smoothed series; the raw toggle exposes the
    // per-step values behind it so the smoothing cannot hide anything.
    var lengthField = state.smoothing === "raw" ? "think_len" : "think_len_smoothed";
    var lengthSeries = methodSeries(rows, methods, "step", lengthField);
    var closeSeries = methodSeries(rows, methods, "step", "no_close_frac");
    var lengthScale = adaptiveYScale(lengthSeries, [], "tokens");
    var panels = [
      {
        title: "Thinking length",
        yLabel: "Tokens before </think>",
        xLabel: "Training step",
        xTooltipLabel: "Step",
        xDomain: [0, 68],
        yDomain: lengthScale.domain,
        xTicks: [0, 10, 20, 30, 40, 50, 60],
        yTicks: lengthScale.ticks,
        format: "tokens",
        series: lengthSeries,
      },
      {
        // Deliberately kept on a fixed, generous axis: the series never leaves ~0,
        // and a flat line here is what rules out truncation as the explanation.
        title: "Generations that never close",
        yLabel: "Fraction of generations",
        xLabel: "Training step",
        xTooltipLabel: "Step",
        xDomain: [0, 68],
        yDomain: [0, 0.1],
        xTicks: [0, 10, 20, 30, 40, 50, 60],
        yTicks: [0, 0.025, 0.05, 0.075, 0.1],
        format: "percent",
        series: closeSeries,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  function renderContrastiveAblation(root, rows, state, panelsHost, legendHost) {
    var methods = METHOD_SETS.contrastive;
    var isMath = root.getAttribute("data-plot-type") === "math-contrastive-ablation";
    var benchmark = isMath ? state.benchmark : "mean";
    var training = rows.filter(function (row) { return row.split === "train"; });
    var evaluation = rows.filter(function (row) {
      return row.split === "eval" && row.benchmark === benchmark;
    });
    var trainingCap = training.filter(function (row) {
      return row.method_id === "training_response_length_cap";
    })[0];
    var thinkingBaseline = evaluation.filter(function (row) {
      return row.method_id === "thinking_baseline";
    })[0];
    var evaluationCap = evaluation.filter(function (row) {
      return row.method_id === "evaluation_response_length_cap";
    })[0];
    var trainingAccuracy = methodSeries(training, methods, "checkpoint", "accuracy");
    var trainingLength = methodSeries(training, methods, "checkpoint", "response_length");
    var evaluationAccuracy = methodSeries(evaluation, methods, "checkpoint", "accuracy");
    var evaluationLength = methodSeries(evaluation, methods, "checkpoint", "response_length");
    var trainingLengthReferences = [
      { value: trainingCap.response_length, label: trainingCap.method, color: CAP_COLOR, dash: "7 5" },
    ];
    var evaluationAccuracyReferences = [
      { value: thinkingBaseline.accuracy, label: "thinking baseline", color: REFERENCE_COLOR },
    ];
    var evaluationLengthReferences = [
      { value: thinkingBaseline.response_length, label: "thinking baseline", color: REFERENCE_COLOR },
      { value: evaluationCap.response_length, label: evaluationCap.method, color: CAP_COLOR, dash: "7 5" },
    ];
    var trainingAccuracyScale = adaptiveYScale(trainingAccuracy, [], "percent");
    var trainingLengthScale = adaptiveYScale(trainingLength, trainingLengthReferences, "tokens");
    var evaluationAccuracyScale = adaptiveYScale(evaluationAccuracy, evaluationAccuracyReferences, "percent");
    var evaluationLengthScale = adaptiveYScale(evaluationLength, evaluationLengthReferences, "tokens");
    var maxStep = isMath ? 80 : 50;
    var ticks = isMath ? [0, 20, 40, 60, 80] : [0, 10, 20, 30, 40, 50];
    var panels = [
      {
        title: "Training score", yLabel: "Accuracy", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, maxStep], yDomain: trainingAccuracyScale.domain, xTicks: ticks, yTicks: trainingAccuracyScale.ticks, format: "percent",
        series: trainingAccuracy,
      },
      {
        title: "Training response length", yLabel: "Tokens", xLabel: "Training step", xTooltipLabel: "Step",
        xDomain: [0, maxStep], yDomain: trainingLengthScale.domain, xTicks: ticks, yTicks: trainingLengthScale.ticks, format: "tokens",
        references: trainingLengthReferences,
        series: trainingLength,
      },
      {
        title: "Evaluation accuracy", yLabel: "Macro accuracy", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, maxStep], yDomain: evaluationAccuracyScale.domain, xTicks: ticks, yTicks: evaluationAccuracyScale.ticks, format: "percent",
        references: evaluationAccuracyReferences,
        series: evaluationAccuracy,
      },
      {
        title: "Evaluation response length", yLabel: "Tokens", xLabel: "Training checkpoint", xTooltipLabel: "Checkpoint",
        xDomain: [0, maxStep], yDomain: evaluationLengthScale.domain, xTicks: ticks, yTicks: evaluationLengthScale.ticks, format: "tokens",
        references: evaluationLengthReferences,
        series: evaluationLength,
      },
    ];
    panelsHost.innerHTML = "";
    panels.forEach(function (panel) { renderPanel(root, panelsHost, panel); });
    renderLegend(root, legendHost, methods);
  }

  // ---- token-level advantage figure (SDPO suppresses uncertainty verbalization) ----
  var TA_SUPPRESS = [228, 123, 113];   // #E47B71
  var TA_PROMOTE = [120, 166, 208];    // #78A6D0
  var TA_SAT = 4.0;                    // nats at which shading saturates

  function taShade(value, saturation) {
    var sat = saturation || TA_SAT;
    var magnitude = Math.min(1, Math.abs(value) / sat);
    if (Math.abs(value) < 0.3) return "transparent";
    var base = value < 0 ? TA_SUPPRESS : TA_PROMOTE;
    var mix = base.map(function (channel) {
      return Math.round(255 + (channel - 255) * magnitude);
    });
    return "rgb(" + mix.join(",") + ")";
  }

  // A token carries its own leading space (" polynomial"). Putting that space inside the
  // highlighted span makes it a wrap opportunity *within* the span under white-space:
  // pre-wrap, so the browser may break right after it -- stranding a highlighted space at
  // the end of one line and the word on the next. Emitting the padding as bare text nodes
  // keeps every break opportunity between spans, so a token's glyphs never split across
  // lines; it also makes the highlight hug the glyphs, matching the static figure.
  // Returns false for whitespace-only tokens, which get no span at all.
  function taAppendToken(parent, rawText, span) {
    var parts = /^(\s*)([\s\S]*?)(\s*)$/.exec(rawText.replace(/\n/g, " "));
    var lead = parts[1], core = parts[2], tail = parts[3];
    if (lead) parent.appendChild(document.createTextNode(lead));
    if (core) {
      span.textContent = core;
      parent.appendChild(span);
    }
    if (tail) parent.appendChild(document.createTextNode(tail));
    return Boolean(core);
  }

  function taCreateAdvantageBar() {
    var wrapper = document.createElement("span");
    wrapper.className = "token-advantage-bar-wrap";
    wrapper.setAttribute(
      "aria-label",
      "Token advantage: penalized on the left, rewarded on the right"
    );

    var track = document.createElement("span");
    track.className = "token-advantage-bar";
    var fill = document.createElement("span");
    fill.className = "token-advantage-bar-fill";
    track.appendChild(fill);

    var labels = document.createElement("span");
    labels.className = "token-advantage-bar-labels";
    var badLabel = document.createElement("span");
    badLabel.className = "is-bad";
    badLabel.textContent = "penalized";
    var goodLabel = document.createElement("span");
    goodLabel.className = "is-good";
    goodLabel.textContent = "rewarded";
    labels.appendChild(badLabel);
    labels.appendChild(goodLabel);

    wrapper.appendChild(track);
    wrapper.appendChild(labels);
    return { node: wrapper, fill: fill };
  }

  function renderTokenAdvantage(mountPoint, payload, type) {
    var root = document.createElement("div");
    root.className = "interactive-plot-shell";
    root.setAttribute("data-plot-type", type);

    var heading = document.createElement("div");
    heading.className = "plot-heading";
    heading.textContent = PLOT_TEXT[type].title;
    root.appendChild(heading);
    if (PLOT_TEXT[type].subtitle) {
      var subtitle = document.createElement("p");
      subtitle.className = "plot-subtitle";
      subtitle.textContent = PLOT_TEXT[type].subtitle;
      root.appendChild(subtitle);
    }

    var body = document.createElement("div");
    body.className = "token-advantage";
    root.appendChild(body);

    var readout = document.createElement("div");
    readout.className = "token-advantage-readout is-compact";
    var readoutToken = document.createElement("span");
    readoutToken.className = "token-advantage-readout-token";
    var advantageBar = taCreateAdvantageBar();
    var barFill = advantageBar.fill;
    readout.appendChild(readoutToken);
    readout.appendChild(advantageBar.node);

    var spans = [];
    var selectedEntry = null;
    function setReadout(token, value) {
      readoutToken.textContent = "“" + String(token).trim() + "”";
      var pct = Math.min(1, Math.abs(value) / TA_SAT) * 50;
      barFill.dataset.direction = value < 0 ? "negative" : "positive";
      barFill.style.width = pct + "%";
      barFill.style.background = value < 0 ? "#E47B71" : "#78A6D0";
      barFill.style.left = value < 0 ? (50 - pct) + "%" : "50%";
    }

    function shadeAll() {
      spans.forEach(function (entry) {
        entry.node.style.background = taShade(entry.value);
      });
    }

    function selectEntry(entry) {
      if (!entry) return;
      if (selectedEntry) {
        selectedEntry.node.classList.remove("is-selected");
        selectedEntry.node.setAttribute("aria-pressed", "false");
      }
      selectedEntry = entry;
      selectedEntry.node.classList.add("is-selected");
      selectedEntry.node.setAttribute("aria-pressed", "true");
      setReadout(selectedEntry.token, selectedEntry.value);
    }

    (payload.excerpts || []).forEach(function (excerpt) {
      if (excerpt.label) {
        var label = document.createElement("div");
        label.className = "token-advantage-label";
        label.textContent = excerpt.label;
        body.appendChild(label);
      }
      var para = document.createElement("p");
      para.className = "token-advantage-text";
      excerpt.tokens.forEach(function (token, index) {
        var value = excerpt.A[index];
        var entry = { token: token, value: value };
        var span = document.createElement("span");
        span.className = "token-advantage-token";
        entry.node = span;
        span.style.background = taShade(value);
        span.tabIndex = 0;
        span.setAttribute("role", "button");
        span.setAttribute("aria-pressed", "false");
        span.setAttribute("aria-label",
          token.trim() + ": " + value.toFixed(2) + " nats");
        if (!selectedEntry && token.trim() === String(excerpt.marker).trim()) {
          selectedEntry = entry;
        }
        function show() { setReadout(token, value); }
        function hide() {
          if (selectedEntry) setReadout(selectedEntry.token, selectedEntry.value);
        }
        span.addEventListener("mouseenter", show);
        span.addEventListener("mouseleave", hide);
        span.addEventListener("focus", show);
        span.addEventListener("blur", hide);
        span.addEventListener("click", function () { selectEntry(entry); });
        span.addEventListener("keydown", function (event) {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          selectEntry(entry);
        });
        taAppendToken(para, token, span);
        spans.push(entry);
      });
      body.appendChild(para);
    });

    body.appendChild(readout);

    if (!selectedEntry) selectedEntry = spans[0] || null;
    selectEntry(selectedEntry);
    shadeAll();

    mountPoint.innerHTML = "";
    mountPoint.appendChild(root);
  }

  // ---- reactivated thinking: a non-thinking rollout AntiSD fills with a trace ----
  // The chat template pre-fills an empty <think></think> (drawn once, constant). At
  // step 20 the model ignores it, reasons anyway, and emits its OWN </think> before
  // answering -- a second closing tag, foregrounded as the reactivation signal. The
  // per-state accent colour matches the diagnostic figure's phases (gold -> teal).
  function renderReactivatedThinking(mountPoint, payload, type) {
    var root = document.createElement("div");
    root.className = "interactive-plot-shell";
    root.setAttribute("data-plot-type", type);

    var heading = document.createElement("div");
    heading.className = "plot-heading";
    heading.textContent = PLOT_TEXT[type].title;
    root.appendChild(heading);
    if (PLOT_TEXT[type].subtitle) {
      var subtitle = document.createElement("p");
      subtitle.className = "plot-subtitle";
      subtitle.textContent = PLOT_TEXT[type].subtitle;
      root.appendChild(subtitle);
    }

    var container = document.createElement("div");
    container.className = "reactivated-thinking";
    root.appendChild(container);

    var states = payload.states || [];
    var ellipsis = payload.ellipsis || "…";
    // longest-first so a cue nested in another matches as the whole phrase
    var highlights = (payload.highlights || []).slice().sort(function (a, b) {
      return b.length - a.length;
    });

    // Fill a node with text, styling the abridgement ellipses and deliberation cues.
    function appendHighlighted(node, text) {
      var remaining = String(text);
      while (remaining.length) {
        var best = -1;
        var bestPhrase = null;
        for (var h = 0; h < highlights.length; h++) {
          var idx = remaining.indexOf(highlights[h]);
          if (idx !== -1 && (best === -1 || idx < best)) {
            best = idx;
            bestPhrase = highlights[h];
          }
        }
        if (best === -1) {
          node.appendChild(document.createTextNode(remaining));
          return;
        }
        if (best > 0) {
          node.appendChild(document.createTextNode(remaining.slice(0, best)));
        }
        var cue = document.createElement("span");
        cue.className = "rt-cue";
        cue.textContent = bestPhrase;
        node.appendChild(cue);
        remaining = remaining.slice(best + bestPhrase.length);
      }
    }
    // **bold** markup -> a bold span (used for the model's final answers), still
    // applying cue highlighting inside.
    function appendRich(node, text) {
      String(text).split(/(\*\*[^*]+\*\*)/).forEach(function (seg) {
        if (seg.length >= 4 && seg.slice(0, 2) === "**" && seg.slice(-2) === "**") {
          var strong = document.createElement("strong");
          strong.className = "rt-bold";
          appendHighlighted(strong, seg.slice(2, -2));
          node.appendChild(strong);
        } else if (seg) {
          appendHighlighted(node, seg);
        }
      });
    }
    // Rollouts are stored as block lists so the model's own structure survives the
    // abridgement: "p" paragraphs, "math" display lines, and "gap" for an elided
    // span (drawn as a rule, not an inline ellipsis).
    function renderBlocks(node, blocks) {
      node.innerHTML = "";
      (blocks || []).forEach(function (block) {
        if (!block) return;
        if (block.kind === "gap") {
          var gap = document.createElement("div");
          gap.className = "rt-gap";
          gap.setAttribute("role", "separator");
          gap.setAttribute("aria-label", "omitted text");
          gap.textContent = ellipsis;
          node.appendChild(gap);
          return;
        }
        var el = document.createElement("p");
        el.className = "rt-block rt-block-" + (block.kind || "p");
        appendRich(el, block.text || "");
        node.appendChild(el);
      });
      return (blocks || []).length;
    }

    // --- three-stage checkpoint slider ---
    var sliderControl = document.createElement("div");
    sliderControl.className = "rt-slider-control";
    var slider = document.createElement("input");
    slider.type = "range";
    slider.className = "rt-slider";
    slider.min = "0";
    slider.max = String(Math.max(0, states.length - 1));
    slider.step = "1";
    slider.setAttribute("aria-label", "Training checkpoint");
    var sliderLabels = document.createElement("div");
    sliderLabels.className = "rt-slider-labels";
    var sliderLabelButtons = [];
    states.forEach(function (state, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "rt-slider-label";
      // Step number only; the phase reads off the rollout itself. It stays in the
      // slider's aria-valuetext so the checkpoint is still described non-visually.
      var stepLabel = document.createElement("span");
      stepLabel.className = "rt-slider-step";
      stepLabel.textContent = "Step " + state.checkpoint;
      button.appendChild(stepLabel);
      button.addEventListener("click", function () { select(index); });
      sliderLabels.appendChild(button);
      sliderLabelButtons.push(button);
    });
    slider.addEventListener("input", function () { select(Number(slider.value)); });
    sliderControl.appendChild(slider);
    sliderControl.appendChild(sliderLabels);
    container.appendChild(sliderControl);

    // --- prompt turn ---
    var userTurn = document.createElement("div");
    userTurn.className = "rt-turn rt-user";
    var userRole = document.createElement("span");
    userRole.className = "rt-role";
    userRole.textContent = "prompt";
    var question = document.createElement("p");
    question.className = "rt-question";
    question.textContent = String(payload.question).trim();
    userTurn.appendChild(userRole);
    userTurn.appendChild(question);
    container.appendChild(userTurn);

    // --- response turn ---
    var asstTurn = document.createElement("div");
    asstTurn.className = "rt-turn rt-assistant";
    var asstRole = document.createElement("span");
    asstRole.className = "rt-role";
    asstRole.textContent = "response";
    asstTurn.appendChild(asstRole);

    // The non-thinking template pre-fills an empty <think></think>; it is identical in
    // both states, so it is drawn once as a muted, constant line.
    var prefill = document.createElement("div");
    prefill.className = "rt-prefill";
    var prefillTag = document.createElement("span");
    prefillTag.className = "rt-tag rt-tag-prefill";
    prefillTag.textContent = payload.prefill || "<think></think>";
    prefill.appendChild(prefillTag);
    if (payload.prefill_note) {
      var prefillNote = document.createElement("span");
      prefillNote.className = "rt-note";
      prefillNote.textContent = payload.prefill_note;
      prefill.appendChild(prefillNote);
    }
    asstTurn.appendChild(prefill);

    // Reactivated reasoning, shown only when the state carries a trace. It ends in the
    // model's OWN </think>: a second closing tag, foregrounded as the reactivation signal.
    var reasoningBlock = document.createElement("div");
    reasoningBlock.className = "rt-reasoning";
    var reasoningBody = document.createElement("div");
    reasoningBody.className = "rt-reasoning-body";
    reasoningBlock.appendChild(reasoningBody);
    asstTurn.appendChild(reasoningBlock);

    var closeRow = document.createElement("div");
    closeRow.className = "rt-close-row";
    var closeTag = document.createElement("span");
    closeTag.className = "rt-tag rt-tag-close";
    closeTag.textContent = "</think>";
    var closeNote = document.createElement("span");
    closeNote.className = "rt-note";
    closeRow.appendChild(closeTag);
    closeRow.appendChild(closeNote);
    asstTurn.appendChild(closeRow);

    var answer = document.createElement("div");
    answer.className = "rt-answer";
    asstTurn.appendChild(answer);

    // Final boxed answer, checked against the ground truth: the wrong -> right ->
    // no-answer arc the caption describes, made visible in the rollout itself.
    var verdict = document.createElement("div");
    verdict.className = "rt-verdict";
    var boxed = document.createElement("span");
    boxed.className = "rt-boxed";
    var verdictNote = document.createElement("span");
    verdictNote.className = "rt-note";
    verdict.appendChild(boxed);
    verdict.appendChild(verdictNote);
    asstTurn.appendChild(verdict);
    container.appendChild(asstTurn);

    var status = document.createElement("p");
    status.className = "rt-status";
    container.appendChild(status);

    function select(index) {
      var state = states[index];
      if (!state) return;
      container.style.setProperty("--rt-accent", state.color || "#65B5A6");
      slider.value = String(index);
      slider.setAttribute(
        "aria-valuetext",
        "Step " + state.checkpoint + ": " + state.phase
      );
      sliderLabelButtons.forEach(function (b, i) {
        var on = i === index;
        b.setAttribute("aria-current", on ? "step" : "false");
        b.classList.toggle("is-active", on);
      });
      var hasReasoning = (state.reasoning_blocks || []).length > 0;
      reasoningBlock.style.display = hasReasoning ? "" : "none";
      closeRow.style.display = hasReasoning ? "" : "none";
      if (hasReasoning) {
        renderBlocks(reasoningBody, state.reasoning_blocks);
        closeNote.textContent = state.close_note || "";
      }

      renderBlocks(answer, state.answer_blocks);
      answer.classList.toggle("is-truncated", Boolean(state.truncated));
      if (state.truncated && state.trunc_note) {
        var trunc = document.createElement("p");
        trunc.className = "rt-note rt-note-block";
        trunc.textContent = state.trunc_note;
        answer.appendChild(trunc);
      }

      var truth = payload.ground_truth || "";
      verdict.style.display = state.boxed || state.truncated ? "" : "none";
      verdict.classList.toggle("is-correct", Boolean(state.correct));
      boxed.textContent = state.boxed || "no answer";
      boxed.classList.toggle("is-empty", !state.boxed);
      verdictNote.textContent = state.correct
        ? "✓ correct"
        : "✗ ground truth: " + truth;

      status.textContent = state.status
        || ("response length: " + Number(state.resp_len).toLocaleString("en-US") + " tokens");
    }

    var defaultKey = payload.default_state
      || (states.length ? states[states.length - 1].key : null);
    var activeIndex = 0;
    states.forEach(function (state, index) {
      if (state.key === defaultKey) activeIndex = index;
    });
    select(activeIndex);

    mountPoint.innerHTML = "";
    mountPoint.appendChild(root);
  }

  // ---- objective slider: negative-only <-> contrastive <-> positive-only. The position
  // is the positive weight lambda, matching the article's parameterization. Shared by the
  // contrastive token figure and the hero diagram so both read the same control. ----
  function createObjectiveSlider(options) {
    var opts = options || {};
    var onChange = opts.onChange || function () {};
    var state = {
      positiveWeight: opts.initialWeight == null ? 0.5 : opts.initialWeight,
    };
    var narrativeObjectiveLinks = {};

    var slider = document.createElement("div");
    slider.className = "contrastive-signal-slider";
    var sliderStatus = document.createElement("div");
    sliderStatus.className = "contrastive-signal-status";
    var sliderStatusLabel = document.createElement("span");
    sliderStatusLabel.textContent = "Objective";
    var sliderStatusValue = document.createElement("span");
    sliderStatusValue.className = "contrastive-signal-status-value";
    sliderStatus.appendChild(sliderStatusLabel);
    sliderStatus.appendChild(sliderStatusValue);

    var sliderRail = document.createElement("div");
    sliderRail.className = "contrastive-signal-rail";
    var sliderTrack = document.createElement("div");
    sliderTrack.className = "contrastive-signal-track";
    sliderTrack.setAttribute("aria-hidden", "true");
    var sliderThumb = document.createElement("button");
    sliderThumb.type = "button";
    sliderThumb.className = "contrastive-signal-thumb";
    sliderThumb.setAttribute("role", "slider");
    sliderThumb.setAttribute("aria-label", "Training objective");
    sliderThumb.setAttribute("aria-valuemin", "0");
    sliderThumb.setAttribute("aria-valuemax", "1");
    sliderRail.appendChild(sliderTrack);
    sliderRail.appendChild(sliderThumb);

    var sliderLabelRow = document.createElement("div");
    sliderLabelRow.className = "contrastive-signal-label-row";
    var sliderLabels = document.createElement("div");
    sliderLabels.className = "contrastive-signal-labels";
    var sliderButtons = [];
    [
      { label: "Attractive", value: 1 },
      { label: "Contrastive", value: 0.5 },
      { label: "Repulsive", value: 0 },
    ].forEach(function (option) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = option.label;
      button.setAttribute("aria-pressed", String(option.value === state.positiveWeight));
      button.addEventListener("click", function () {
        state.positiveWeight = option.value;
        applySignal();
      });
      sliderLabels.appendChild(button);
      sliderButtons.push({ node: button, value: option.value });
    });
    sliderLabelRow.appendChild(sliderLabels);
    slider.appendChild(sliderStatus);
    slider.appendChild(sliderRail);
    slider.appendChild(sliderLabelRow);

    // The readout stays on lambda across the whole rail, so it never jumps between a
    // number and a name as the thumb crosses a snap point. The name belongs to the
    // label buttons underneath, which already mark those three points.
    function objectiveLabel() {
      return "\u03bb = " + state.positiveWeight.toFixed(2);
    }

    // Screen readers get the name too, where there is one.
    function objectiveName() {
      if (state.positiveWeight === 0) return "Repulsive";
      if (state.positiveWeight === 0.5) return "Contrastive";
      if (state.positiveWeight === 1) return "Attractive";
      return "";
    }

    function objectiveKey() {
      if (state.positiveWeight === 0) return "negative";
      if (state.positiveWeight === 0.5) return "balanced";
      if (state.positiveWeight === 1) return "positive";
      return "";
    }

    function clamp(value, minimum, maximum) {
      return Math.max(minimum, Math.min(maximum, value));
    }

    function sliderGeometry() {
      var railRect = sliderRail.getBoundingClientRect();
      var trackRect = sliderTrack.getBoundingClientRect();
      // the axis runs positive-only (left) to negative-only (right)
      return {
        railLeft: railRect.left,
        railWidth: railRect.width,
        trackLeft: trackRect.left - railRect.left,
        trackRight: trackRect.right - railRect.left,
        trackWidth: trackRect.width,
      };
    }

    function thumbLeft(offset, geometry) {
      return (offset / geometry.railWidth * 100) + "%";
    }

    function positionThumb() {
      var geometry = sliderGeometry();
      if (!geometry.trackWidth || !geometry.railWidth) return;
      sliderThumb.style.left = thumbLeft(
        geometry.trackRight - state.positiveWeight * geometry.trackWidth,
        geometry
      );
    }

    function setWeight(value) {
      state.positiveWeight = value;
      applySignal();
    }

    function applySignal(preserveThumbPosition) {
      sliderStatusValue.textContent = objectiveLabel();
      // reported value is the negative weight, so it grows left-to-right
      sliderThumb.setAttribute("aria-valuenow", (1 - state.positiveWeight).toFixed(2));
      var name = objectiveName();
      sliderThumb.setAttribute(
        "aria-valuetext",
        name ? name + " · " + objectiveLabel() : objectiveLabel()
      );
      sliderButtons.forEach(function (button) {
        button.node.setAttribute(
          "aria-pressed",
          String(button.value === state.positiveWeight)
        );
      });
      var activeObjective = objectiveKey();
      Object.keys(narrativeObjectiveLinks).forEach(function (key) {
        narrativeObjectiveLinks[key].forEach(function (link) {
          link.classList.toggle("is-active", key === activeObjective);
        });
      });
      onChange(state);
      if (!preserveThumbPosition) positionThumb();
    }

    sliderTrack.addEventListener("click", function (event) {
      var trackRect = sliderTrack.getBoundingClientRect();
      state.positiveWeight = clamp((trackRect.right - event.clientX) / trackRect.width, 0, 1);
      applySignal();
    });

    var draggingThumb = false;

    sliderThumb.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      draggingThumb = true;
      sliderThumb.classList.add("is-dragging");
      sliderThumb.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    sliderThumb.addEventListener("pointermove", function (event) {
      if (!draggingThumb) return;
      var geometry = sliderGeometry();
      if (!geometry.trackWidth || !geometry.railWidth) return;
      var pointerX = event.clientX - geometry.railLeft;
      state.positiveWeight = clamp(
        (geometry.trackRight - pointerX) / geometry.trackWidth,
        0,
        1
      );
      applySignal(true);
      sliderThumb.style.left = thumbLeft(
        clamp(pointerX, geometry.trackLeft, geometry.trackRight),
        geometry
      );
    });

    function finishThumbDrag(event) {
      if (!draggingThumb) return;
      draggingThumb = false;
      sliderThumb.classList.remove("is-dragging");
      if (sliderThumb.hasPointerCapture(event.pointerId)) {
        sliderThumb.releasePointerCapture(event.pointerId);
      }
      applySignal();
    }

    sliderThumb.addEventListener("pointerup", finishThumbDrag);
    sliderThumb.addEventListener("pointercancel", finishThumbDrag);

    sliderThumb.addEventListener("keydown", function (event) {
      var handled = true;
      if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        state.positiveWeight = Math.max(0, state.positiveWeight - 0.05);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        state.positiveWeight = Math.min(1, state.positiveWeight + 0.05);
      } else if (event.key === "Home") {
        state.positiveWeight = 1;
      } else if (event.key === "End") {
        state.positiveWeight = 0;
      } else {
        handled = false;
      }
      if (!handled) return;
      event.preventDefault();
      applySignal();
    });

    function bindNarrativeLinks() {
      var linkDocument = articleDocument();
      [
        { key: "negative", selector: 'a[href="#contrastive-objective-negative"]', value: 0 },
        { key: "balanced", selector: 'a[href="#contrastive-objective-balanced"]', value: 0.5 },
        { key: "positive", selector: 'a[href="#contrastive-objective-positive"]', value: 1 },
      ].forEach(function (objective) {
        var links = Array.prototype.slice.call(linkDocument.querySelectorAll(objective.selector));
        narrativeObjectiveLinks[objective.key] = links;
        links.forEach(function (link) {
          link.addEventListener("click", function (event) {
            event.preventDefault();
            setWeight(objective.value);
          });
        });
      });
    }

    if (opts.bindNarrativeLinks) {
      var linkDocument = articleDocument();
      if (linkDocument !== document && linkDocument.readyState === "loading") {
        linkDocument.addEventListener("DOMContentLoaded", function () {
          bindNarrativeLinks();
          applySignal();
        });
      } else {
        bindNarrativeLinks();
      }
    }

    // Called once the slider is in the document: rail geometry is only measurable there.
    function start() {
      applySignal();
      if (typeof ResizeObserver !== "undefined") {
        var sliderResizeObserver = new ResizeObserver(positionThumb);
        sliderResizeObserver.observe(sliderRail);
      } else {
        window.addEventListener("resize", positionThumb);
      }
    }

    return {
      node: slider,
      state: state,
      start: start,
      apply: applySignal,
      setWeight: setWeight,
      objectiveLabel: objectiveLabel,
      objectiveName: objectiveName,
      objectiveKey: objectiveKey,
    };
  }

  // ---- contrastive token signal: the two teachers side by side, and their sum ----
  var CT_SAT = 5.0;

  function renderContrastiveTokens(mountPoint, payload, type) {
    var root = document.createElement("div");
    root.className = "interactive-plot-shell";
    root.setAttribute("data-plot-type", type);

    var heading = document.createElement("div");
    heading.className = "plot-heading";
    heading.textContent = PLOT_TEXT[type].title;
    root.appendChild(heading);
    if (PLOT_TEXT[type].subtitle) {
      var subtitle = document.createElement("p");
      subtitle.className = "plot-subtitle";
      subtitle.textContent = PLOT_TEXT[type].subtitle;
      root.appendChild(subtitle);
    }

    var slider = createObjectiveSlider({
      bindNarrativeLinks: true,
      onChange: function () {
        spans.forEach(function (entry) {
          entry.node.style.background = taShade(valueOf(entry), CT_SAT);
        });
        setReadout(selectedEntry || fallback);
      },
    });

    var body = document.createElement("div");
    body.className = "token-advantage";
    root.appendChild(body);

    var readout = document.createElement("div");
    readout.className = "token-advantage-readout is-compact";
    var readoutToken = document.createElement("span");
    readoutToken.className = "token-advantage-readout-token";
    var advantageBar = taCreateAdvantageBar();
    var barFill = advantageBar.fill;
    readout.appendChild(readoutToken);
    readout.appendChild(advantageBar.node);

    var spans = [];
    var fallback = null;
    var selectedEntry = null;

    function valueOf(entry) {
      var weight = slider.state.positiveWeight;
      return weight * entry.pos + (1 - weight) * entry.neg;
    }

    function setReadout(entry) {
      if (!entry) return;
      readoutToken.textContent = "“" + String(entry.token).trim() + "”";
      var value = valueOf(entry);
      var pct = Math.min(1, Math.abs(value) / CT_SAT) * 50;
      barFill.dataset.direction = value < 0 ? "negative" : "positive";
      barFill.style.width = pct + "%";
      barFill.style.background = value < 0 ? "#E47B71" : "#78A6D0";
      barFill.style.left = value < 0 ? (50 - pct) + "%" : "50%";
    }

    function selectEntry(entry) {
      if (!entry) return;
      if (selectedEntry) {
        selectedEntry.node.classList.remove("is-selected");
        selectedEntry.node.setAttribute("aria-pressed", "false");
      }
      selectedEntry = entry;
      selectedEntry.node.classList.add("is-selected");
      selectedEntry.node.setAttribute("aria-pressed", "true");
      setReadout(selectedEntry);
    }

    (payload.excerpts || []).forEach(function (excerpt) {
      var label = document.createElement("div");
      label.className = "token-advantage-label";
      label.textContent = excerpt.label;
      body.appendChild(label);

      var para = document.createElement("p");
      para.className = "token-advantage-text";
      excerpt.tokens.forEach(function (token, index) {
        var entry = {
          token: token,
          pos: excerpt.pos[index],
          neg: excerpt.neg[index],
        };
        var span = document.createElement("span");
        span.className = "token-advantage-token";
        entry.node = span;
        span.tabIndex = 0;
        span.setAttribute("role", "button");
        span.setAttribute("aria-pressed", "false");
        span.setAttribute("aria-label",
          token.trim() + ": Attractive " + entry.pos.toFixed(2)
          + ", Repulsive " + entry.neg.toFixed(2) + " nats");
        // the strongest token of the first excerpt is what the readout rests on
        if (!fallback || Math.abs(entry.pos + entry.neg) > Math.abs(fallback.pos + fallback.neg)) {
          fallback = entry;
        }
        function show() { setReadout(entry); }
        function hide() {
          setReadout(selectedEntry || fallback);
        }
        span.addEventListener("mouseenter", show);
        span.addEventListener("mouseleave", hide);
        span.addEventListener("focus", show);
        span.addEventListener("blur", hide);
        span.addEventListener("click", function () { selectEntry(entry); });
        span.addEventListener("keydown", function (event) {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          selectEntry(entry);
        });
        taAppendToken(para, token, span);
        spans.push(entry);
      });
      body.appendChild(para);
    });

    body.appendChild(readout);
    root.appendChild(slider.node);

    mountPoint.innerHTML = "";
    mountPoint.appendChild(root);
    selectEntry(fallback || spans[0]);
    slider.start();
  }

  // ---- contrastive hero: the two teachers as update vectors, and what their sum keeps ----
  // Geometry mirrors the static figure: the student sits at the origin of a
  // correctness (vertical) / behavior (horizontal) plane, and both teachers sit the
  // same distance to the behavioral side, which is why that component cancels.
  var CH_ORIGIN = [300, 300];
  // Shared arrow insets: the shaft stops short of the origin dot and of the head.
  var CH_INSET_TAIL = 10;
  // Distance from the arrowhead apex back to where the shaft stops. The head is
  // ~0.354 units wide per unit of depth, so at 6 it is wider than the 3-wide
  // resultant stroke and hides the shaft end and its round cap completely.
  var CH_HEAD_BURY = 6;
  var CH_INSET_TIP = 10.5 + CH_HEAD_BURY;
  // Every marker's apex sits CH_TIP_GAP short of the vector tip, so guides that should
  // meet an arrowhead are pulled back by the same amount.
  var CH_TIP_GAP = CH_INSET_TIP - CH_HEAD_BURY;
  var CH_ARM = [175, -148]; // student -> positive teacher
  var chInstanceCounter = 0;

  function chWeights(state) {
    return { alpha: state.positiveWeight, beta: 1 - state.positiveWeight };
  }

  // Repulsion from the negative teacher says only "not that teacher", so a fan of directions
  // qualifies. The teacher sits at a fixed point, so the fan's angles are fixed too; only its
  // radius tracks the arrow length. The fan is centred on the repulsion arrow itself, which
  // points along (-CH_ARM[0], CH_ARM[1]) — directly away from the negative teacher.
  var CH_FAN_HALF_WIDTH = 47.5;
  var CH_FAN_CENTER = (Math.atan2(CH_ARM[1], -CH_ARM[0]) * 180 / Math.PI + 360) % 360;
  var CH_FAN_EDGES = [CH_FAN_CENTER - CH_FAN_HALF_WIDTH, CH_FAN_CENTER + CH_FAN_HALF_WIDTH];

  // The resultant arrow is tinted to match the slider rail sitting underneath it
  // (linear-gradient #A7C66B -> #65B5A6 -> #E47B71, positive weight on the left), so the arrow
  // and the thumb always read the same objective.
  var CH_RESULT_STOPS = [
    [0, [228, 123, 113]],   // #E47B71 · Negative-Repulsive
    [0.5, [101, 181, 166]], // #65B5A6 · Contrastive
    [1, [167, 198, 107]],   // #A7C66B · Positive-Attractive
  ];

  function chResultColor(state) {
    var weight = Math.max(0, Math.min(1, state.positiveWeight));
    var lower = CH_RESULT_STOPS[0];
    var upper = CH_RESULT_STOPS[CH_RESULT_STOPS.length - 1];
    for (var i = 0; i < CH_RESULT_STOPS.length - 1; i += 1) {
      if (weight >= CH_RESULT_STOPS[i][0] && weight <= CH_RESULT_STOPS[i + 1][0]) {
        lower = CH_RESULT_STOPS[i];
        upper = CH_RESULT_STOPS[i + 1];
        break;
      }
    }
    var span = upper[0] - lower[0];
    var t = span > 0 ? (weight - lower[0]) / span : 0;
    var channels = lower[1].map(function (value, index) {
      return Math.round(value + (upper[1][index] - value) * t);
    });
    return "rgb(" + channels.join(", ") + ")";
  }

  function chPoint(deg, r) {
    var a = deg * Math.PI / 180;
    return [CH_ORIGIN[0] + Math.cos(a) * r, CH_ORIGIN[1] + Math.sin(a) * r];
  }

  function chWedge(edges, radius) {
    if (radius < 24) return null;
    var a = chPoint(edges[0], radius);
    var b = chPoint(edges[1], radius);
    return "M" + CH_ORIGIN[0] + "," + CH_ORIGIN[1]
      + " L" + a[0].toFixed(1) + "," + a[1].toFixed(1)
      + " A" + radius.toFixed(1) + "," + radius.toFixed(1) + " 0 0,1 "
      + b[0].toFixed(1) + "," + b[1].toFixed(1) + " Z";
  }

  // Where a vector's arrowhead apex lands, as opposed to its mathematical tip.
  function chHeadPoint(vector) {
    var length = Math.sqrt(vector[0] * vector[0] + vector[1] * vector[1]);
    if (length < 0.001) return [CH_ORIGIN[0], CH_ORIGIN[1]];
    var scale = Math.max(0, length - CH_TIP_GAP) / length;
    return [CH_ORIGIN[0] + vector[0] * scale, CH_ORIGIN[1] + vector[1] * scale];
  }

  // Arrow shafts stop short at both ends so the student dot and the arrowhead breathe.
  function chArrow(vector, startInset, endInset) {
    var length = Math.sqrt(vector[0] * vector[0] + vector[1] * vector[1]);
    if (length < startInset + endInset + 8) return null;
    var ux = vector[0] / length;
    var uy = vector[1] / length;
    return "M" + (CH_ORIGIN[0] + ux * startInset).toFixed(1)
      + "," + (CH_ORIGIN[1] + uy * startInset).toFixed(1)
      + " L" + (CH_ORIGIN[0] + ux * (length - endInset)).toFixed(1)
      + "," + (CH_ORIGIN[1] + uy * (length - endInset)).toFixed(1);
  }

  function renderContrastiveHero(mountPoint, type) {
    var uid = "ch" + (chInstanceCounter += 1);
    var root = document.createElement("div");
    root.className = "interactive-plot-shell contrastive-hero";
    root.setAttribute("data-plot-type", type);

    var heading = document.createElement("div");
    heading.className = "plot-heading";
    heading.textContent = PLOT_TEXT[type].title;
    root.appendChild(heading);
    if (PLOT_TEXT[type].subtitle) {
      var subtitle = document.createElement("p");
      subtitle.className = "plot-subtitle";
      subtitle.textContent = PLOT_TEXT[type].subtitle;
      root.appendChild(subtitle);
    }

    var stage = document.createElement("div");
    stage.className = "ch-stage";
    stage.innerHTML =
      '<svg class="ch-figure" viewBox="0 0 760 560" role="img">'
      + '<defs>'
      + '<marker id="' + uid + '-pos" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="7.8" refX="5" refY="3.9" orient="auto"><path d="M0,0 L11,3.9 L0,7.8 Z" fill="#A7C66B"></path></marker>'
      + '<marker id="' + uid + '-neg" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="7.8" refX="5" refY="3.9" orient="auto"><path d="M0,0 L11,3.9 L0,7.8 Z" fill="#E47B71"></path></marker>'
      + '<marker id="' + uid + '-res" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="9.2" refX="7" refY="4.6" orient="auto"><path d="M0,0 L13,4.6 L0,9.2 Z" fill="#65B5A6" data-ch="res-head"></path></marker>'
      + '<marker id="' + uid + '-pos-s" markerUnits="userSpaceOnUse" markerWidth="7" markerHeight="5" refX="6.7" refY="2.5" orient="auto"><path d="M0,0 L7,2.5 L0,5 Z" fill="#A7C66B"></path></marker>'
      + '<marker id="' + uid + '-neg-s" markerUnits="userSpaceOnUse" markerWidth="7" markerHeight="5" refX="6.7" refY="2.5" orient="auto"><path d="M0,0 L7,2.5 L0,5 Z" fill="#E47B71"></path></marker>'
      // Both axes are bipolar, so each end gets a head; -axis-r is the mirrored copy for marker-start.
      + '<marker id="' + uid + '-axis" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="6.4" refX="8.6" refY="3.2" orient="auto"><path d="M0,0 L9,3.2 L0,6.4 Z" fill="#30302D"></path></marker>'
      + '<marker id="' + uid + '-axis-r" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="6.4" refX="0.4" refY="3.2" orient="auto"><path d="M9,0 L0,3.2 L9,6.4 Z" fill="#30302D"></path></marker>'
      + '</defs>'
      + '<g class="ch-axes">'
      + '<path d="M40,300 H730" marker-start="url(#' + uid + '-axis-r)" marker-end="url(#' + uid + '-axis)"></path>'
      + '<path d="M300,40 V500" marker-start="url(#' + uid + '-axis-r)" marker-end="url(#' + uid + '-axis)"></path>'
      + '</g>'
      + '<g class="ch-teacher-guides">'
      + '<path class="ch-dashed" d="M475,152 V448"></path>'
      + '<path class="ch-dashed" d="M300,152 H475"></path>'
      + '<path class="ch-dashed" d="M300,448 H475"></path>'
      + '<path class="ch-tick" d="M388,146 V158"></path>'
      + '<path class="ch-tick" d="M388,442 V454"></path>'
      + '</g>'
      // Repulsion only specifies "not the negative teacher". Every direction in the fan shares
      // the same leftward behavioral component, but the correctness component is not pinned down.
      + '<g class="ch-repulsion-fan" data-ch="fan" opacity="0">'
      + '<path class="ch-fan-wedge" data-ch="fan-wedge"></path>'
      + '</g>'
      + '<line class="ch-component is-behavior" data-ch="behavior-bar" x1="300" y1="300" x2="300" y2="300"></line>'
      + '<g class="ch-drops">'
      + '<line data-ch="drop-x" x1="300" y1="300" x2="300" y2="300"></line>'
      + '<line data-ch="drop-y" x1="300" y1="300" x2="300" y2="300"></line>'
      + '</g>'
      + '<g class="ch-parallels" data-ch="parallels">'
      + '<line class="is-pos" data-ch="par-pos" x1="300" y1="300" x2="300" y2="300"></line>'
      + '<line class="is-neg" data-ch="par-neg" x1="300" y1="300" x2="300" y2="300"></line>'
      + '</g>'
      + '<path class="ch-vector is-pos" data-ch="vec-pos" marker-end="url(#' + uid + '-pos)"></path>'
      + '<path class="ch-vector is-neg" data-ch="vec-neg" marker-end="url(#' + uid + '-neg)"></path>'
      + '<path class="ch-vector is-result" data-ch="vec-res" marker-end="url(#' + uid + '-res)"></path>'
      + '<circle class="ch-dot is-student" cx="300" cy="300" r="5"></circle>'
      + '<circle class="ch-dot is-pos" cx="475" cy="152" r="5.5"></circle>'
      + '<circle class="ch-dot is-neg" cx="475" cy="448" r="5.5"></circle>'
      + '<circle class="ch-dot is-tip" data-ch="tip" cx="300" cy="300" r="4"></circle>'
      + '<g class="ch-labels">'
      + '<text class="ch-label is-pos" x="491" y="148">positive teacher</text>'
      + '<text class="ch-sub ch-em" x="491" y="167">conditioned on a correct solution</text>'
      + '<text class="ch-label is-neg" x="491" y="444">negative teacher</text>'
      + '<text class="ch-sub ch-em" x="491" y="463">conditioned on an incorrect solution</text>'
      + '<text class="ch-label is-student" x="286" y="325" text-anchor="end">student</text>'
      + '<text class="ch-sub ch-em" x="310" y="56">correct answer</text>'
      + '<text class="ch-sub ch-em" x="310" y="492">incorrect answer</text>'
      + '<text class="ch-sub ch-em" x="40" y="290">verbalized uncertainty</text>'
      + '<text class="ch-sub ch-em" x="730" y="290" text-anchor="end">concise and confident</text>'
      + '<text class="ch-axis-name" x="730" y="326" text-anchor="end">behavioral shift</text>'
      + '<text class="ch-axis-name" x="284" y="40" text-anchor="end" transform="rotate(-90 284 40)">correctness</text>'
      + '</g>'
      + '<g class="ch-cancel" data-ch="cancel">'
      + '<path d="M306,516 H372" marker-end="url(#' + uid + '-pos-s)"></path>'
      + '<path d="M294,516 H228" marker-end="url(#' + uid + '-neg-s)"></path>'
      + '<text class="ch-sub" x="300" y="538" text-anchor="middle">a contrastive objective cancels the behavioral shifts</text>'
      + '</g>'
      + '</svg>';
    root.appendChild(stage);

    var svg = stage.querySelector(".ch-figure");
    function node(name) { return stage.querySelector('[data-ch="' + name + '"]'); }
    var parts = {
      vecPos: node("vec-pos"),
      vecNeg: node("vec-neg"),
      vecRes: node("vec-res"),
      resHead: node("res-head"),
      parallels: node("parallels"),
      parPos: node("par-pos"),
      parNeg: node("par-neg"),
      dropX: node("drop-x"),
      dropY: node("drop-y"),
      fan: node("fan"),
      fanWedge: node("fan-wedge"),
      behaviorBar: node("behavior-bar"),
      tip: node("tip"),
      cancel: node("cancel"),
    };

    function signed(value) {
      var rounded = Math.abs(value) < 0.005 ? 0 : value;
      return (rounded > 0 ? "+" : rounded < 0 ? "−" : "") + Math.abs(rounded).toFixed(2);
    }

    function setPath(element, definition) {
      if (definition) {
        element.setAttribute("d", definition);
        element.removeAttribute("visibility");
      } else {
        element.setAttribute("visibility", "hidden");
      }
    }

    function setLine(element, from, to) {
      element.setAttribute("x1", from[0].toFixed(1));
      element.setAttribute("y1", from[1].toFixed(1));
      element.setAttribute("x2", to[0].toFixed(1));
      element.setAttribute("y2", to[1].toFixed(1));
    }

    function update(state) {
      var w = chWeights(state);
      var posVector = [CH_ARM[0] * w.alpha, CH_ARM[1] * w.alpha];
      var negVector = [-CH_ARM[0] * w.beta, CH_ARM[1] * w.beta];
      var resVector = [posVector[0] + negVector[0], posVector[1] + negVector[1]];
      var posTip = [CH_ORIGIN[0] + posVector[0], CH_ORIGIN[1] + posVector[1]];
      var negTip = [CH_ORIGIN[0] + negVector[0], CH_ORIGIN[1] + negVector[1]];
      var resTip = [CH_ORIGIN[0] + resVector[0], CH_ORIGIN[1] + resVector[1]];

      // All three share start/end insets so a resultant that coincides with a
      // component overlaps it exactly rather than showing a doubled arrowhead.
      setPath(parts.vecPos, chArrow(posVector, CH_INSET_TAIL, CH_INSET_TIP));
      setPath(parts.vecNeg, chArrow(negVector, CH_INSET_TAIL, CH_INSET_TIP));
      setPath(parts.vecRes, chArrow(resVector, CH_INSET_TAIL, CH_INSET_TIP));

      // The guides close the parallelogram on the arrowheads, so they meet the arrows
      // rather than starting a head-length beyond them.
      var posHead = chHeadPoint(posVector);
      var negHead = chHeadPoint(negVector);
      var resHeadPoint = chHeadPoint(resVector);
      setLine(parts.parPos, posHead, resHeadPoint);
      setLine(parts.parNeg, negHead, resHeadPoint);
      // With one component at zero the parallelogram collapses onto the surviving
      // arrow, leaving a guide line lying along it in the other colour. Fade the
      // guides out as either component vanishes.
      parts.parallels.setAttribute(
        "opacity", Math.min(1, Math.min(w.alpha, w.beta) / 0.12).toFixed(2));
      setLine(parts.dropX, resTip, [resTip[0], CH_ORIGIN[1]]);
      setLine(parts.dropY, resTip, [CH_ORIGIN[0], resTip[1]]);
      setLine(parts.behaviorBar, CH_ORIGIN, [resTip[0], CH_ORIGIN[1]]);
      // The fan tracks the repulsion arrow and vanishes at pure attraction.
      var negLength = Math.sqrt(negVector[0] * negVector[0] + negVector[1] * negVector[1]);
      setPath(parts.fanWedge, chWedge(CH_FAN_EDGES, negLength));
      parts.fan.setAttribute("opacity", w.beta.toFixed(2));
      parts.tip.setAttribute("cx", resTip[0].toFixed(1));
      parts.tip.setAttribute("cy", resTip[1].toFixed(1));

      // Units are teacher displacements: correctness is alpha + beta, behavior alpha - beta.
      var correctness = w.alpha + w.beta;
      var behavior = w.alpha - w.beta;
      var cancelled = Math.abs(behavior) < 0.005;
      root.classList.toggle("is-cancelled", cancelled);
      root.classList.toggle("is-degraded", correctness < 0);

      // Shaft, head, and tip dot are one object, so they take the slider colour together.
      var resultColor = chResultColor(state);
      parts.vecRes.style.stroke = resultColor;
      parts.resHead.style.fill = resultColor;
      parts.tip.style.fill = resultColor;
      parts.behaviorBar.setAttribute(
        "data-side",
        behavior > 0 ? "positive" : behavior < 0 ? "negative" : "none"
      );
      parts.cancel.setAttribute("data-visible", cancelled ? "true" : "false");

      svg.setAttribute(
        "aria-label",
        "Update diagram for " + (slider.objectiveName() || slider.objectiveLabel())
        + ". Answer-correctness component "
        + signed(correctness) + " teacher steps, reasoning-style component " + signed(behavior)
        + (cancelled ? ": the teachers' shared preference for concise, confident responses cancels." : ".")
      );
    }

    var slider = createObjectiveSlider({ initialWeight: 0.5, onChange: update });
    root.appendChild(slider.node);

    mountPoint.innerHTML = "";
    mountPoint.appendChild(root);
    slider.start();
  }

  function renderCoreStoryOpener(mountPoint, type) {
    coreStoryCounter += 1;
    var uid = "core-story-" + coreStoryCounter;
    var descriptionId = uid + "-description";
    var root = document.createElement("div");
    root.className = "interactive-plot-shell core-story-opener";
    root.setAttribute("data-plot-type", type);
    root.setAttribute("data-stage", "attractive");
    root.setAttribute("data-layout", "inline");
    root.setAttribute("role", "group");
    root.setAttribute("aria-describedby", descriptionId);
    root.innerHTML =
      '<p class="visually-hidden" id="' + descriptionId + '">'
      + 'Animated visual abstract built around the fixed student answer 2 plus 2 equals 5. Both teacher-signal regions prefer Final answer and dislike Let me think, while the correct-answer teacher also corrects the final 5 to 4. Attractive follows the correct-answer teacher, Repulsive moves away from the incorrect-answer teacher, and Contrastive combines both directions so their shared behavioral preference cancels and fades while the correction from 5 to 4 remains. The response-length plot includes the response cap reached by Repulsive training.'
      + '</p>'
      + '<header class="cso-header" aria-hidden="true">'
      + '<span class="cso-kicker">Visual abstract</span>'
      + '<div class="cso-stage-copy">'
      + '<div class="cso-stage-title">'
      + '<span class="is-attractive">Attractive Self-Distillation</span>'
      + '<span class="is-repulsive">Repulsive Self-Distillation</span>'
      + '<span class="is-contrastive">Contrastive Self-Distillation</span>'
      + '</div>'
      + '</div>'
      + '</header>'
      + '<div class="cso-viewport">'
      + '<div class="cso-canvas" aria-hidden="true">'
      + '<section class="cso-connected-graph">'
      + '<div class="cso-token-row is-correct-row">'
      + '<div class="cso-node cso-preference-label is-correct"><span class="cso-inside-label">Context</span><span class="cso-inside-value">Correct answer</span></div>'
      + '<div class="cso-teacher-signal-band is-attractive"><span>Attractive teacher signal</span></div>'
      + '<div class="cso-node cso-behavior-node is-preferred">Final answer</div>'
      + '<div class="cso-node cso-behavior-node is-disliked is-secondary">Let me think</div>'
      + '<div class="cso-node cso-candidate is-correction cso-col-final">4</div>'
      + '</div>'
      + '<div class="cso-token-row is-student-row">'
      + '<div class="cso-student-band"><span class="cso-inside-label">Student generation</span></div>'
      + '<div class="cso-node cso-prompt-node"><span class="cso-inside-label">Prompt</span><span class="cso-inside-value">What is 2 + 2?</span></div>'
      + '<div class="cso-node cso-token cso-col-first-two">2</div>'
      + '<div class="cso-node cso-token cso-col-plus">+</div>'
      + '<div class="cso-node cso-token cso-col-second-two">2</div>'
      + '<div class="cso-node cso-token cso-col-equals">=</div>'
      + '<div class="cso-node cso-token is-error cso-col-final">5</div>'
      + '</div>'
      + '<div class="cso-token-row is-incorrect-row">'
      + '<div class="cso-node cso-preference-label is-incorrect"><span class="cso-inside-label">Context</span><span class="cso-inside-value">Incorrect answer</span></div>'
      + '<div class="cso-teacher-signal-band is-repulsive"><span>Repulsive teacher signal</span></div>'
      + '<div class="cso-node cso-behavior-node is-preferred">Final answer</div>'
      + '<div class="cso-node cso-behavior-node is-disliked is-secondary">Let me think</div>'
      + '</div>'
      + '<svg class="cso-preference-links" viewBox="0 0 560 246" focusable="false">'
      + '<path class="is-primary-top" d="M269 90 V58"></path>'
      + '<path class="is-primary-bottom" d="M269 144 V170"></path>'
      + '<path class="is-correction-link" d="M493 58 V90"></path>'
      + '<path class="is-ghost-top" d="M269 90 V76 C269 69 281 64 293 64 H357 C364 64 369 62 369 58"></path>'
      + '<path class="is-ghost-bottom" d="M269 144 V152 C269 161 281 165 293 165 H357 C364 165 369 167 369 170"></path>'
      + '</svg>'
      + '</section>'
      + '<section class="cso-dynamics">'
      + '<div class="cso-mini-chart">'
      + '<span>Accuracy</span>'
      + '<svg viewBox="0 0 220 105" focusable="false">'
      + '<path class="cso-axis" d="M24 10 V88 H210"></path>'
      + '<path class="cso-curve is-attractive" d="M24 72 C86 71 150 56 204 42"></path>'
      + '<path class="cso-curve is-repulsive" d="M24 72 C62 78 86 57 108 31 C128 14 147 24 158 48 C171 83 185 88 204 88"></path>'
      + '<path class="cso-curve is-contrastive" d="M24 72 C72 62 127 38 204 18"></path>'
      + '</svg>'
      + '</div>'
      + '<div class="cso-mini-chart">'
      + '<span>Response length</span>'
      + '<svg viewBox="0 0 220 105" focusable="false">'
      + '<path class="cso-axis" d="M24 10 V88 H210"></path>'
      + '<path class="cso-cap-line" d="M24 18 H204"></path>'
      + '<text class="cso-cap-label" x="204" y="14" text-anchor="end">response cap</text>'
      + '<path class="cso-curve is-attractive" d="M24 72 C72 72 130 76 204 80"></path>'
      + '<path class="cso-curve is-repulsive" d="M24 72 C70 70 92 60 112 38 C130 17 163 18 204 18"></path>'
      + '<path class="cso-curve is-contrastive" d="M24 72 C76 72 130 66 204 58"></path>'
      + '<text class="cso-progress-label" x="117" y="102" text-anchor="middle">training progress</text>'
      + '</svg>'
      + '</div>'
      + '</section>'
      + '</div>'
      + '</div>'
      + '<footer class="cso-controls">'
      + '<div class="cso-phase-buttons" role="group" aria-label="Choose visual abstract phase">'
      + '<button type="button" data-cso-stage="attractive" aria-pressed="true">Attractive Self-Distillation</button>'
      + '<button type="button" data-cso-stage="repulsive" aria-pressed="false">Repulsive Self-Distillation</button>'
      + '<button type="button" data-cso-stage="contrastive" aria-pressed="false">Contrastive Self-Distillation</button>'
      + '</div>'
      + '<button class="cso-play-toggle" type="button" aria-pressed="false">Pause animation</button>'
      + '</footer>';

    mountPoint.innerHTML = "";
    mountPoint.appendChild(root);

    var viewport = root.querySelector(".cso-viewport");
    var canvas = root.querySelector(".cso-canvas");
    var responsiveFrame = null;
    var responsiveMeasureFrame = null;
    var lastResponsiveWidth = -1;

    function updateResponsiveLayout() {
      var currentWidth = viewport.clientWidth;
      if (Math.abs(currentWidth - lastResponsiveWidth) < 0.5) return;
      lastResponsiveWidth = currentWidth;
      if (responsiveFrame !== null) {
        window.cancelAnimationFrame(responsiveFrame);
      }
      if (responsiveMeasureFrame !== null) {
        window.cancelAnimationFrame(responsiveMeasureFrame);
      }
      responsiveFrame = window.requestAnimationFrame(function () {
        responsiveFrame = null;
        if (!document.documentElement.contains(root)) return;
        var availableWidth = currentWidth;
        root.setAttribute(
          "data-layout",
          availableWidth <= 620 ? "stacked" : "inline"
        );
        canvas.style.transform = "none";
        viewport.style.height = "auto";
        responsiveMeasureFrame = window.requestAnimationFrame(function () {
          responsiveMeasureFrame = null;
          var naturalWidth = canvas.offsetWidth;
          var naturalHeight = canvas.offsetHeight;
          var scale = naturalWidth > 0
            ? Math.min(1, availableWidth / naturalWidth)
            : 1;
          canvas.style.transform = "scale(" + scale.toFixed(4) + ")";
          viewport.style.height = Math.ceil(naturalHeight * scale) + "px";
        });
      });
    }

    if (typeof ResizeObserver === "function") {
      var responsiveObserver = new ResizeObserver(updateResponsiveLayout);
      responsiveObserver.observe(viewport);
    } else {
      window.addEventListener("resize", updateResponsiveLayout);
    }
    updateResponsiveLayout();

    var stages = ["attractive", "repulsive", "contrastive"];
    var stageIndex = 0;
    var stageTimer = null;
    var isVisible = false;
    var isPaused = false;
    var stageButtons = Array.prototype.slice.call(
      root.querySelectorAll("[data-cso-stage]")
    );
    var playToggle = root.querySelector(".cso-play-toggle");
    var motionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : { matches: false };

    function stopLoop() {
      if (stageTimer !== null) {
        window.clearTimeout(stageTimer);
        stageTimer = null;
      }
    }

    function canPlay() {
      return isVisible && !isPaused && !motionQuery.matches && !document.hidden;
    }

    function scheduleNextStage() {
      stopLoop();
      if (!canPlay()) return;
      stageTimer = window.setTimeout(function () {
        setStage((stageIndex + 1) % stages.length);
        scheduleNextStage();
      }, 5000);
    }

    function setStage(nextIndex) {
      stageIndex = nextIndex;
      root.setAttribute("data-stage", stages[stageIndex]);
      for (var i = 0; i < stageButtons.length; i += 1) {
        stageButtons[i].setAttribute(
          "aria-pressed", i === stageIndex ? "true" : "false"
        );
      }
    }

    function setPaused(nextPaused) {
      isPaused = nextPaused;
      playToggle.setAttribute("aria-pressed", isPaused ? "true" : "false");
      playToggle.textContent = isPaused ? "Play animation" : "Pause animation";
      if (isPaused) stopLoop();
      else scheduleNextStage();
    }

    for (var i = 0; i < stageButtons.length; i += 1) {
      (function (button, buttonIndex) {
        button.addEventListener("click", function () {
          setStage(buttonIndex);
          scheduleNextStage();
        });
      })(stageButtons[i], i);
    }

    playToggle.addEventListener("click", function () {
      setPaused(!isPaused);
    });

    if (motionQuery.matches) {
      setStage(2);
      isPaused = true;
      playToggle.hidden = true;
    }

    if (typeof IntersectionObserver === "function") {
      var observer = new IntersectionObserver(function (entries) {
        isVisible = entries.some(function (entry) {
          return entry.isIntersecting && entry.intersectionRatio >= 0.2;
        });
        if (isVisible) scheduleNextStage();
        else stopLoop();
      }, { threshold: [0, 0.2] });
      observer.observe(root);
    } else {
      isVisible = true;
      scheduleNextStage();
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopLoop();
      else scheduleNextStage();
    });

  }

  function renderBehaviorCancellation(mountPoint, type) {
    var root = document.createElement("div");
    root.className = "interactive-plot-shell story-overview-v3";
    root.setAttribute("data-plot-type", type);
    root.setAttribute("data-stage", "sdpo");
    root.setAttribute("role", "img");
    root.setAttribute(
      "aria-label",
      "Animated overview of the article. Positive-Attractive rewards correct facts while suppressing reasoning. Positive-Repulsive rewards reasoning but pushes away from correct facts. Contrastive combines positive and negative teachers, retaining factual correctness while reasoning steadily improves."
    );
    root.innerHTML =
      '<div class="story-v3-phases" aria-hidden="true">'
      + '<div class="story-v3-phase is-sdpo"><span>1</span><b>Positive-Attractive</b><em>facts ↑ · reasoning ↓</em></div>'
      + '<div class="story-v3-phase is-antisd"><span>2</span><b>Positive-Repulsive</b><em>reasoning ↑ · facts ↓</em></div>'
      + '<div class="story-v3-phase is-contrast"><span>3</span><b>Contrastive</b><em>facts ✓ · reasoning ↑</em></div>'
      + '</div>'
      + '<div class="story-v3-panels">'
      + '<section class="story-v3-token-panel">'
      + '<h3>Token-level credit</h3>'
      + '<div class="story-v3-token-stage">'
      + '<div class="story-v3-teacher is-positive"><span>positive teacher</span><i></i></div>'
      + '<p class="story-v3-response"><code><mark class="is-reasoning">Wait</mark>, let me <mark class="is-checking">verify</mark>: 6 × 7 = <mark class="is-fact">42</mark>.</code></p>'
      + '<div class="story-v3-teacher is-negative"><i></i><span>negative teacher</span></div>'
      + '</div>'
      + '<div class="story-v3-credit-labels"><span class="is-penalized">penalized</span><span class="is-rewarded">rewarded</span></div>'
      + '<p class="story-v3-token-note is-sdpo">Correctness is rewarded; uncertainty and checking are suppressed.</p>'
      + '<p class="story-v3-token-note is-antisd">The reversed signal rewards reasoning, but also repels the correct fact.</p>'
      + '<p class="story-v3-token-note is-contrast">Positive and negative teachers bracket the student: shared behavioral pressure cancels, while correctness-specific credit remains.</p>'
      + '</section>'
      + '<section class="story-v3-chart-panel">'
      + '<h3>Training dynamics</h3>'
      + '<svg class="story-v3-chart" viewBox="0 0 390 225" role="img" aria-label="Qualitative response-length and accuracy dynamics across the three objectives">'
      + '<line class="story-v3-axis" x1="42" y1="174" x2="356" y2="174"></line>'
      + '<line class="story-v3-axis" x1="42" y1="28" x2="42" y2="174"></line>'
      + '<text class="story-v3-axis-label" x="199" y="211" text-anchor="middle">training progress</text>'
      + '<g class="story-v3-curves is-sdpo">'
      + '<path class="is-accuracy" d="M42 145 C105 91 190 64 334 55"></path>'
      + '<circle class="is-accuracy" cx="334" cy="55" r="3.5"></circle>'
      + '<text class="is-accuracy-label" x="326" y="58" text-anchor="end">accuracy</text>'
      + '<path class="is-length" d="M42 95 C125 112 225 139 334 146"></path>'
      + '<circle class="is-length" cx="334" cy="146" r="3.5"></circle>'
      + '<text class="is-length-label" x="326" y="149" text-anchor="end">response length</text>'
      + '</g>'
      + '<g class="story-v3-curves is-antisd">'
      + '<path class="is-accuracy" d="M42 73 C124 84 226 121 334 151"></path>'
      + '<circle class="is-accuracy" cx="334" cy="151" r="3.5"></circle>'
      + '<text class="is-accuracy-label" x="326" y="154" text-anchor="end">accuracy</text>'
      + '<path class="is-length" d="M42 144 C126 129 224 74 334 39"></path>'
      + '<circle class="is-length" cx="334" cy="39" r="3.5"></circle>'
      + '<text class="is-length-label" x="326" y="42" text-anchor="end">response length</text>'
      + '</g>'
      + '<g class="story-v3-curves is-contrast">'
      + '<path class="is-accuracy" d="M42 145 C126 119 223 76 334 46"></path>'
      + '<circle class="is-accuracy" cx="334" cy="46" r="3.5"></circle>'
      + '<text class="is-accuracy-label" x="326" y="49" text-anchor="end">accuracy</text>'
      + '<path class="is-length" d="M42 133 C130 124 232 105 334 90"></path>'
      + '<circle class="is-length" cx="334" cy="90" r="3.5"></circle>'
      + '<text class="is-length-label" x="326" y="93" text-anchor="end">response length</text>'
      + '</g>'
      + '</svg>'
      + '<p class="story-v3-chart-note is-sdpo">Capability improves as responses become shorter and more confident.</p>'
      + '<p class="story-v3-chart-note is-antisd">Reasoning grows rapidly, but factual accuracy deteriorates.</p>'
      + '<p class="story-v3-chart-note is-contrast">Accuracy and reasoning improve together without runaway length growth.</p>'
      + '</section>'
      + '</div>';

    var stageIndex = 0;
    var stages = ["sdpo", "antisd", "contrast"];
    var reducedMotion = window.matchMedia
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function applyStage(index) {
      stageIndex = index;
      root.setAttribute("data-stage", stages[index]);
    }

    if (reducedMotion) {
      root.setAttribute("data-stage", "contrast");
    } else {
      window.setTimeout(function () {
        if (document.documentElement.contains(root)) applyStage(1);
      }, 4000);
      window.setTimeout(function () {
        if (document.documentElement.contains(root)) applyStage(2);
      }, 8000);
    }

    mountPoint.innerHTML = "";
    mountPoint.appendChild(root);
  }

  async function mount(mountPoint) {
    var type = mountPoint.getAttribute("data-interactive-plot");
    var fallbackSource = mountPoint.getAttribute("data-fallback-source");
    mountPoint.innerHTML = '<div class="plot-loading">Loading plot…</div>';
    try {
      if (type === "contrastive-hero") {
        renderContrastiveHero(mountPoint, type);
        return;
      }
      if (type === "core-story-opener") {
        renderCoreStoryOpener(mountPoint, type);
        return;
      }
      if (type === "behavior-cancellation") {
        renderBehaviorCancellation(mountPoint, type);
        return;
      }
      if (type === "sdpo-uncertainty" || type === "antisd-uncertainty"
          || type === "contrastive-tokens" || type === "reactivated-thinking") {
        var jsonText;
        if (
          window.SelfDistillationEmbeddedData
          && Object.prototype.hasOwnProperty.call(window.SelfDistillationEmbeddedData, type)
        ) {
          jsonText = window.SelfDistillationEmbeddedData[type];
        } else {
          var jsonResponse = await fetch(DATA_FILES[type] + "?v=" + ASSET_VERSION);
          if (!jsonResponse.ok) {
            throw new Error("Could not load plot data");
          }
          jsonText = await jsonResponse.text();
        }
        var parsed = JSON.parse(jsonText);
        if (type === "contrastive-tokens") {
          renderContrastiveTokens(mountPoint, parsed, type);
        } else if (type === "reactivated-thinking") {
          renderReactivatedThinking(mountPoint, parsed, type);
        } else {
          renderTokenAdvantage(mountPoint, parsed, type);
        }
        return;
      }
      async function loadCsvText(plotType) {
        if (
          window.SelfDistillationEmbeddedData
          && Object.prototype.hasOwnProperty.call(window.SelfDistillationEmbeddedData, plotType)
        ) {
          return window.SelfDistillationEmbeddedData[plotType];
        }
        var response = await fetch(DATA_FILES[plotType] + "?v=" + ASSET_VERSION);
        if (!response.ok) {
          throw new Error("Could not load plot data");
        }
        return response.text();
      }
      var rows;
      // Figures that stitch a training CSV and an evaluation CSV into one payload.
      // main added math-instruct-main and the chemistry work added chemistry-main to
      // the same dispatch; a table keeps them from colliding again.
      var COMBINED = {
        "math-main": ["math-training", "math-evaluation"],
        "math-instruct-main": ["math-instruct-training", "math-instruct-evaluation"],
        "antisd-instruct-diagnostic": ["math-instruct-training", "math-instruct-evaluation"],
        "anagrams-main": ["anagrams-training", "anagrams-evaluation"],
        "chemistry-main": ["chemistry-training", "chemistry-evaluation"],
      };
      if (COMBINED[type]) {
        var combinedCsv = await Promise.all([
          loadCsvText(COMBINED[type][0]),
          loadCsvText(COMBINED[type][1]),
        ]);
        rows = {
          training: normalizeRows(parseCsv(combinedCsv[0])),
          evaluation: normalizeRows(parseCsv(combinedCsv[1])),
        };
      } else {
        var csvText = await loadCsvText(type);
        rows = normalizeRows(parseCsv(csvText));
      }
      var root = document.createElement("div");
      root.className = "interactive-plot-shell";
      root.setAttribute("data-plot-type", type);
      var heading = document.createElement("div");
      heading.className = "plot-heading";
      heading.textContent = PLOT_TEXT[type].title;
      root.appendChild(heading);
      if (PLOT_TEXT[type].subtitle) {
        var subtitle = document.createElement("p");
        subtitle.className = "plot-subtitle";
        subtitle.textContent = PLOT_TEXT[type].subtitle;
        root.appendChild(subtitle);
      }
      var controls = document.createElement("div");
      controls.className = "plot-controls";
      var panels = document.createElement("div");
      panels.className = "interactive-panels";
      panels.style.setProperty("--plot-columns", "2");
      var legend = document.createElement("div");
      legend.className = "plot-legend";
      legend.setAttribute("aria-label", "Plot legend");
      root.appendChild(controls);
      root.appendChild(panels);
      root.appendChild(legend);
      mountPoint.innerHTML = "";
      mountPoint.appendChild(root);

      if (type === "motivation") {
        controls.remove();
        renderMotivation(root, rows, panels, legend);
        return;
      }
      if (type === "antisd-diagnostic") {
        controls.remove();
        renderAntisdDiagnostic(root, rows, panels, legend);
        return;
      }
      if (type === "antisd-instruct-diagnostic") {
        controls.remove();
        panels.style.setProperty("--plot-columns", "3");
        renderAntisdInstructDiagnostic(root, rows.training, rows.evaluation, panels, legend);
        return;
      }

      var state = {
        benchmark: "mean",
        maxResponseLength: "28k",
        positiveSource: "own",
        removeThinking: false,
        smoothing: "smoothed",
      };
      var rerender = function () {
        clearHighlight(root);
        if (type === "math-main") {
          renderMathMain(root, rows.training, rows.evaluation, state, panels, legend);
        } else if (type === "math-instruct-main") {
          renderMathInstructMain(root, rows.training, rows.evaluation, state, panels, legend);
        } else if (type === "anagrams-main") {
          renderAnagramsMain(root, rows.training, rows.evaluation, state, panels, legend);
        } else if (type === "anagrams-training") {
          renderAnagramsTraining(root, rows, state, panels, legend);
        } else if (type === "anagrams-evaluation" || type === "anagrams-context") {
          renderAnagramsEvaluation(root, rows, state, panels, legend);
        } else if (type === "pooled-advantages") {
          renderPooledAdvantages(root, rows, panels, legend);
        } else if (type === "anagrams-thinking-length") {
          renderThinkingLength(root, rows, state, panels, legend);
        } else if (type === "chemistry-main") {
          renderChemistryMain(root, rows.training, rows.evaluation, state, panels, legend);
        } else if (type === "chemistry-training") {
          renderChemistryTraining(root, rows, state, panels, legend);
        } else if (type === "chemistry-evaluation") {
          renderChemistryEvaluation(root, rows, state, panels, legend);
        } else {
          renderContrastiveAblation(root, rows, state, panels, legend);
        }
      };
      if (type === "math-main" || type === "math-instruct-main" || type === "math-contrastive-ablation") {
        var benchmarks = ["mean", "aime24", "aime25", "aime26", "amc23", "hmmt25", "math500"];
        controls.appendChild(makeOptionTabs(benchmarks.map(function (value) {
          return { value: value, label: benchmarkLabel(value) };
        }), state.benchmark, function (value) {
          state.benchmark = value;
          rerender();
        }, "Benchmark"));
      }
      if (type === "anagrams-context") {
        controls.appendChild(makeOptionTabs([
          { value: "own|false", label: "Own · keep thinking" },
          { value: "own|true", label: "Own · remove thinking" },
          { value: "expert|true", label: "Expert · remove thinking" },
        ], "own|false", function (value) {
          var setting = value.split("|");
          state.positiveSource = setting[0];
          state.removeThinking = setting[1] === "true";
          rerender();
        }, "PI context", "PI context:"));
      }
      if (type === "anagrams-thinking-length") {
        controls.appendChild(makeOptionTabs([
          { value: "smoothed", label: "5-step average" },
          { value: "raw", label: "Per step" },
        ], state.smoothing, function (value) {
          state.smoothing = value;
          rerender();
        }, "Smoothing", "Curve:"));
      }
      if (controls.children.length === 0) {
        controls.remove();
      }
      rerender();
    } catch (error) {
      mountPoint.innerHTML = "";
      var image = document.createElement("img");
      image.className = "plot-fallback";
      image.src = fallbackSource;
      image.alt = "Static plot fallback";
      mountPoint.appendChild(image);
    }
  }

  function bindMotivationNarrative(articleRoot) {
    var section = sectionById(articleRoot, "motivation-separating-antisd-from-grpo");
    if (!section) {
      return;
    }
    var plotRoot = section.querySelector(".interactive-plot-shell");
    var methodIdsByLabel = {
      "AntiSD with GRPO": "ANTI",
      "AntiSD without GRPO": "ANTI-NO-GRPO",
      "Positive-Repulsive with GRPO": "ANTI",
      "Positive-Repulsive without GRPO": "ANTI-NO-GRPO",
    };

    Array.prototype.slice.call(section.querySelectorAll("strong")).forEach(function (strong) {
      var label = strong.textContent.trim().replace(/:$/, "");
      var methodId = methodIdsByLabel[label];
      if (!methodId) {
        return;
      }
      strong.classList.add("plot-narrative-method");
      strong.style.setProperty("--narrative-color", METHOD_STYLES[methodId].color);
      strong.setAttribute("tabindex", "0");
      strong.setAttribute("role", "button");
      strong.setAttribute("aria-label", "Highlight " + METHOD_STYLES[methodId].label + " in the plot");
      if (plotRoot) {
        addHoverAndFocus(
          strong,
          function () { setHighlight(plotRoot, methodId); },
          function () { clearHighlight(plotRoot); }
        );
      }
    });

    if (!plotRoot) {
      return;
    }

    var pointLinks = {
      ANTI: {
        "31.6%": { panel: "Training score", step: 1 },
        "79.7%": { panel: "Training score", step: 50 },
        "23.3%": { panel: "AIME25 accuracy", step: 0 },
        "64.2%": { panel: "AIME25 accuracy", step: 50 },
        "69.2%": { panel: "AIME25 accuracy", reference: "thinking-baseline" },
      },
      "ANTI-NO-GRPO": {
        "30.9%": { panel: "Training score", step: 1 },
        "1.6%": { panel: "Training score", step: 50 },
        "23.3%": { panel: "AIME25 accuracy", step: 0 },
        "59.2%": { panel: "AIME25 accuracy", step: 50 },
      },
    };

    Array.prototype.slice.call(section.querySelectorAll("li")).forEach(function (item) {
      var itemMethodId = Object.keys(methodIdsByLabel).reduce(function (found, label) {
        return found || (item.textContent.indexOf(label) !== -1 ? methodIdsByLabel[label] : null);
      }, null);
      if (!itemMethodId) {
        return;
      }
      Array.prototype.slice.call(item.querySelectorAll("strong")).forEach(function (strong) {
        var link = pointLinks[itemMethodId][strong.textContent.trim()];
        if (!link) {
          return;
        }
        var panel = plotRoot.querySelector('[data-panel-title="' + link.panel + '"]');
        if (!panel) {
          return;
        }
        strong.classList.add("plot-narrative-value");
        strong.style.setProperty(
          "--narrative-color",
          link.reference ? REFERENCE_COLOR : METHOD_STYLES[itemMethodId].color
        );
        strong.setAttribute("tabindex", "0");
        strong.setAttribute("role", "button");
        strong.setAttribute("aria-label", "Show " + strong.textContent.trim() + " in the " + link.panel + " plot");
        addHoverAndFocus(
          strong,
          function () {
            if (link.reference) {
              panel._showNarrativeReference(link.reference, strong.textContent.trim());
            } else {
              panel._showNarrativePoint(itemMethodId, link.step, strong.textContent.trim());
            }
          },
          function () {
            panel._hideNarrativeMarks();
            clearHighlight(plotRoot);
          }
        );
      });
    });
  }

  function bindAntisdDiagnosticNarrative(articleRoot) {
    var section = sectionById(articleRoot, "moving-away-from-the-teacher");
    if (!section) return;
    var plotRoot = section.querySelector('[data-plot-type="antisd-diagnostic"]');
    if (!plotRoot) return;
    var phasesByText = {
      "model is pushed away from a correct but overly confident policy": {
        id: "antisd-phase-away",
        color: "#C3A252",
        explanation: true,
      },
      "training accuracy initially falls": {
        id: "antisd-phase-away",
        color: "#C3A252",
        panels: ["Training score"],
        start: 0,
        end: 14.5,
      },
      "model seems to enter the thinking regime": {
        id: "antisd-phase-thinking",
        color: "#65B5A6",
        explanation: true,
      },
      "sudden increase in accuracy": {
        id: "antisd-phase-thinking",
        color: "#65B5A6",
        panels: ["Training score", "Evaluation score"],
        start: 14.5,
        end: 20,
      },
      "responses lengthen": {
        id: "antisd-phase-thinking",
        color: "#65B5A6",
        panels: ["Training response length"],
        start: 14.5,
        end: 20,
      },
      "it even uses think-tags": {
        id: "antisd-phase-thinking",
        color: "#65B5A6",
        panels: ["Training think-tag closure"],
        start: 14.5,
        end: 20,
      },
      "response truncation takes over": {
        id: "antisd-phase-truncation",
        color: "#E47B71",
        explanation: true,
      },
      "responses reach the 28k-token budget": {
        id: "antisd-phase-truncation",
        color: "#E47B71",
        panels: ["Training response length"],
        start: 20,
        end: 30,
      },
      "training and evaluation scores collapse": {
        id: "antisd-phase-truncation",
        color: "#E47B71",
        panels: ["Training score", "Evaluation score"],
        start: 20,
        end: 30,
      },
    };
    function clearObservationMarks() {
      Array.prototype.slice.call(plotRoot.querySelectorAll(".interactive-panel")).forEach(function (panel) {
        panel.classList.remove("has-local-range-highlight");
        if (panel._hideNarrativeMarks) panel._hideNarrativeMarks();
      });
    }
    Array.prototype.slice.call(section.querySelectorAll("a")).forEach(function (trigger) {
      var phase = phasesByText[trigger.textContent.trim()];
      if (!phase) return;
      trigger.classList.add(phase.explanation ? "plot-narrative-explanation" : "plot-narrative-observation");
      trigger.style.setProperty("--narrative-color", phase.color);
      trigger.setAttribute(
        "aria-label",
        trigger.textContent.trim() + (phase.explanation
          ? ": highlight this phase in the Repulsive plots"
          : ": highlight this observation in the Repulsive plots")
      );
      addHoverAndFocus(
        trigger,
        function () {
          clearObservationMarks();
          clearHighlight(plotRoot);
          if (phase.explanation) {
            setHighlight(plotRoot, phase.id);
            return;
          }
          phase.panels.forEach(function (panelTitle) {
            var panel = plotRoot.querySelector('[data-panel-title="' + panelTitle + '"]');
            if (!panel) return;
            panel.classList.add("has-local-range-highlight");
            panel._showNarrativeRange(phase.id, phase.start, phase.end);
          });
        },
        function () {
          clearObservationMarks();
          clearHighlight(plotRoot);
        }
      );
    });
  }

  function bindExperimentMethodLabels(articleRoot) {
    var sections = [
      sectionById(articleRoot, "waking-a-dormant-reasoning-prior-math"),
      sectionById(articleRoot, "improving-an-instruct-only-model-math"),
    ].filter(Boolean);
    if (sections.length === 0) {
      return;
    }
    var methodIdsByLabel = {
      "AntiSD": "AntiSD · (-1, 0)",
      "Positive-Repulsive": "AntiSD · (-1, 0)",
      "Negative-only": "Negative · (0, 1)",
      "Negative-Repulsive": "Negative · (0, 1)",
      "Repulsive": "Negative · (0, 1)",
      "Contrastive": "Mix · (0.5, 0.5)",
      "Contrastive self-distillation": "Mix · (0.5, 0.5)",
      "Balanced contrastive": "Mix · (0.5, 0.5)",
      "Positive-only": "SD · (1, 0)",
      "Positive-Attractive": "SD · (1, 0)",
      "Attractive": "SD · (1, 0)",
      "GRPO": "GRPO · 2e-6",
    };
    sections.forEach(function (section) {
      var plotRoots = Array.prototype.slice.call(section.querySelectorAll(".interactive-plot-shell"));
      if (plotRoots.length === 0) return;
      Array.prototype.slice.call(section.querySelectorAll("strong")).forEach(function (strong) {
        var methodId = methodIdsByLabel[strong.textContent.trim()];
        if (!methodId) {
          return;
        }
        strong.classList.add("plot-narrative-method");
        strong.style.setProperty("--narrative-color", METHOD_STYLES[methodId].color);
        strong.setAttribute("tabindex", "0");
        strong.setAttribute("role", "button");
        strong.setAttribute("aria-label", "Highlight " + METHOD_STYLES[methodId].label + " in the plots");
        addHoverAndFocus(
          strong,
          function () {
            plotRoots.forEach(function (plotRoot) { setHighlight(plotRoot, methodId); });
          },
          function () {
            plotRoots.forEach(function (plotRoot) { clearHighlight(plotRoot); });
          }
        );
      });
    });
  }

  function bindMathNarrativeValues(articleRoot) {
    var section = sectionById(articleRoot, "waking-a-dormant-reasoning-prior-math");
    if (!section) {
      return;
    }
    var plotRoot = section.querySelector('[data-plot-type="math-main"]');
    if (!plotRoot) {
      return;
    }
    var linksByValue = {
      "37.7%": { panel: "Evaluation score", methodId: "GRPO · 2e-6", step: 0, narrativeLabel: "non-thinking initialization", color: REFERENCE_COLOR },
      "0.0%": { panel: "Training think-tag closure", methodId: "GRPO · 2e-6", step: 0, narrativeLabel: "non-thinking initialization", color: REFERENCE_COLOR },
      "72.3%": { panel: "Evaluation score", reference: "thinking-baseline" },
      "99.6%": { panel: "Training think-tag closure", reference: "thinking-baseline" },
      "69.0%": { panel: "Evaluation score", methodId: "Negative · (0, 1)", step: 20 },
      "18.8k tokens": { panel: "Training response length", methodId: "Negative · (0, 1)", step: 20 },
      "71.3%": { panel: "Training think-tag closure", methodId: "Negative · (0, 1)", step: 20 },
      "56.6%": { panel: "Evaluation score", methodId: "Mix · (0.5, 0.5)", step: 80 },
      "49.4%": { panel: "Evaluation score", methodId: "GRPO · 2e-6", step: 80 },
    };

    Array.prototype.slice.call(section.querySelectorAll("strong")).forEach(function (strong) {
      var valueLabel = strong.textContent.trim();
      var link = linksByValue[valueLabel];
      if (!link) {
        return;
      }
      var panel = plotRoot.querySelector('[data-panel-title="' + link.panel + '"]');
      if (!panel) {
        return;
      }
      var color = link.color || (link.reference ? REFERENCE_COLOR : METHOD_STYLES[link.methodId].color);
      strong.classList.add("plot-narrative-value");
      strong.style.setProperty("--narrative-color", color);
      strong.setAttribute("tabindex", "0");
      strong.setAttribute("role", "button");
      strong.setAttribute("aria-label", "Show " + valueLabel + " in the " + link.panel + " plot");
      addHoverAndFocus(
        strong,
        function () {
          if (link.reference) {
            panel._showNarrativeReference(link.reference, valueLabel);
          } else {
            setHighlight(plotRoot, link.methodId);
            panel._showNarrativePoint(link.methodId, link.step, valueLabel, link.narrativeLabel);
          }
        },
        function () {
          panel._hideNarrativeMarks();
          clearHighlight(plotRoot);
        }
      );
    });
  }

  function bindMathNarrativePhases(articleRoot) {
    var section = sectionById(articleRoot, "waking-a-dormant-reasoning-prior-math");
    if (!section) return;
    var plotRoot = section.querySelector('[data-plot-type="math-main"]');
    if (!plotRoot) return;
    var negativeMethodId = "Negative · (0, 1)";
    var positiveMethodId = "SD · (1, 0)";
    var contrastiveMethodId = "Mix · (0.5, 0.5)";
    var phaseLinks = {
      "negative-immediate": {
        methodId: negativeMethodId,
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: [{ panel: "Training score", start: 1, end: 13 }],
      },
      "negative-thinking": {
        methodId: negativeMethodId,
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: [
          { panel: "Training score", start: 14, end: 20 },
          { panel: "Evaluation score", start: 14, end: 20 },
        ],
      },
      "negative-collapse": {
        methodId: negativeMethodId,
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: [
          { panel: "Training score", start: 21, end: 30 },
          { panel: "Evaluation score", start: 21, end: 30 },
          { panel: "Training response length", start: 21, end: 30 },
        ],
      },
      "negative-baseline": {
        color: REFERENCE_COLOR,
        reference: { panel: "Evaluation score", id: "thinking-baseline" },
      },
      "positive-training": {
        methodId: positiveMethodId,
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [{ panel: "Training score", start: 1, end: 80 }],
      },
      "positive-evaluation": {
        methodId: positiveMethodId,
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [{ panel: "Evaluation score", start: 0, end: 80 }],
      },
      "positive-length": {
        methodId: positiveMethodId,
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [{ panel: "Training response length", start: 1, end: 80 }],
      },
      "contrastive-consistent": {
        methodId: contrastiveMethodId,
        color: METHOD_STYLES[contrastiveMethodId].color,
        ranges: [
          { panel: "Training score", start: 1, end: 80 },
          { panel: "Evaluation score", start: 0, end: 80 },
        ],
      },
      "contrastive-length": {
        methodId: contrastiveMethodId,
        color: METHOD_STYLES[contrastiveMethodId].color,
        ranges: [{ panel: "Training response length", start: 1, end: 80 }],
      },
    };
    var phaseKeysByText = {
      "improves immediately": "negative-immediate",
      "switches the model out of its configured non-thinking mode": "negative-thinking",
      "does not outperform the thinking-mode baseline": "negative-baseline",
      "collapse under response truncation": "negative-collapse",
      "improves the training score": "positive-training",
      "evaluation remains roughly constant": "positive-evaluation",
      "responses become slightly concise and shorter": "positive-length",
      "improves training and evaluation consistently": "contrastive-consistent",
      "response length grows gradually without approaching truncation": "contrastive-length",
    };

    function clearPhaseMarks() {
      Array.prototype.slice.call(plotRoot.querySelectorAll(".interactive-panel")).forEach(function (panel) {
        if (panel._hideNarrativeMarks) panel._hideNarrativeMarks();
      });
      plotRoot.classList.remove("has-range-highlight");
    }

    Array.prototype.slice.call(section.querySelectorAll("em")).forEach(function (trigger) {
      var phaseKey = phaseKeysByText[trigger.textContent.trim()];
      var phase = phaseLinks[phaseKey];
      if (!phase) return;
      trigger.classList.add("plot-narrative-phase");
      trigger.style.setProperty("--narrative-color", phase.color);
      trigger.setAttribute("tabindex", "0");
      trigger.setAttribute("role", "button");
      trigger.setAttribute("aria-label", "Highlight this phase in the math plots");
      addHoverAndFocus(
        trigger,
        function () {
          clearPhaseMarks();
          if (phase.reference) {
            var referencePanel = plotRoot.querySelector('[data-panel-title="' + phase.reference.panel + '"]');
            if (referencePanel) referencePanel._showNarrativeReference(phase.reference.id);
            return;
          }
          plotRoot.classList.add("has-range-highlight");
          phase.ranges.forEach(function (range) {
            var panel = plotRoot.querySelector('[data-panel-title="' + range.panel + '"]');
            if (panel) panel._showNarrativeRange(range.methodId || phase.methodId, range.start, range.end);
          });
          if (phase.comparison) {
            var comparisonPanel = plotRoot.querySelector('[data-panel-title="' + phase.comparison.panel + '"]');
            if (comparisonPanel) {
              comparisonPanel._showNarrativeComparison(
                phase.comparison.firstMethodId,
                phase.comparison.secondMethodId,
                phase.comparison.step
              );
            }
          }
        },
        clearPhaseMarks
      );
    });
  }

  function bindMathInstructNarrativePhases(articleRoot) {
    var section = sectionById(articleRoot, "improving-an-instruct-only-model-math");
    if (!section) return;
    var plotRoot = section.querySelector('[data-plot-type="math-instruct-main"]');
    if (!plotRoot) return;
    var negativeMethodId = "Negative · (0, 1)";
    var positiveMethodId = "SD · (1, 0)";
    var contrastiveMethodId = "Mix · (0.5, 0.5)";
    var phases = {
      "briefly reaches strong training and evaluation scores": {
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: [
          { panel: "Training score", methodId: negativeMethodId, start: 1, end: 20 },
          { panel: "Evaluation score", methodId: negativeMethodId, start: 0, end: 20 },
        ],
      },
      "rapid response growth drives it to collapse under truncation": {
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: [
          { panel: "Training score", methodId: negativeMethodId, start: 21, end: 30 },
          { panel: "Evaluation score", methodId: negativeMethodId, start: 20, end: 30 },
          { panel: "Training response length", methodId: negativeMethodId, start: 21, end: 30 },
          { panel: "Training length truncation", methodId: negativeMethodId, start: 21, end: 30 },
        ],
      },
      "improves the training score": {
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [{ panel: "Training score", methodId: positiveMethodId, start: 1, end: 60 }],
      },
      "evaluation remains roughly constant": {
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [{ panel: "Evaluation score", methodId: positiveMethodId, start: 0, end: 60 }],
      },
      "responses stay short": {
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [{ panel: "Training response length", methodId: positiveMethodId, start: 1, end: 60 }],
      },
      "improves training and evaluation consistently": {
        color: METHOD_STYLES[contrastiveMethodId].color,
        ranges: [
          { panel: "Training score", methodId: contrastiveMethodId, start: 1, end: 60 },
          { panel: "Evaluation score", methodId: contrastiveMethodId, start: 0, end: 60 },
        ],
      },
      "response length grows gradually without approaching truncation": {
        color: METHOD_STYLES[contrastiveMethodId].color,
        ranges: [
          { panel: "Training response length", methodId: contrastiveMethodId, start: 1, end: 60 },
          { panel: "Training length truncation", methodId: contrastiveMethodId, start: 1, end: 60 },
        ],
      },
    };

    function clearMarks() {
      Array.prototype.slice.call(plotRoot.querySelectorAll(".interactive-panel")).forEach(function (panel) {
        if (panel._hideNarrativeMarks) panel._hideNarrativeMarks();
      });
      plotRoot.classList.remove("has-range-highlight");
    }

    Array.prototype.slice.call(section.querySelectorAll("em")).forEach(function (trigger) {
      var phase = phases[trigger.textContent.trim()];
      if (!phase) return;
      trigger.classList.add("plot-narrative-phase");
      trigger.style.setProperty("--narrative-color", phase.color);
      trigger.setAttribute("tabindex", "0");
      trigger.setAttribute("role", "button");
      trigger.setAttribute("aria-label", "Highlight this phase in the Instruct-only math plots");
      addHoverAndFocus(
        trigger,
        function () {
          clearMarks();
          plotRoot.classList.add("has-range-highlight");
          phase.ranges.forEach(function (range) {
            var panel = plotRoot.querySelector('[data-panel-title="' + range.panel + '"]');
            if (panel) panel._showNarrativeRange(range.methodId, range.start, range.end);
          });
          if (phase.comparison) {
            var comparisonPanel = plotRoot.querySelector('[data-panel-title="' + phase.comparison.panel + '"]');
            if (comparisonPanel) {
              comparisonPanel._showNarrativeComparison(
                phase.comparison.firstMethodId,
                phase.comparison.secondMethodId,
                phase.comparison.step
              );
            }
          }
        },
        clearMarks
      );
    });
  }

  function bindReasoningGymNarrativeValues(articleRoot) {
    var section = sectionById(articleRoot, "improving-an-already-thinking-model-reasoning-gym");
    if (!section) {
      return;
    }
    var plotRoot = section.querySelector('[data-plot-type="anagrams-main"]');
    if (!plotRoot) {
      return;
    }
    var methodIdsByLabel = {
      "AntiSD": "AntiSD · (-1, 0)",
      "Positive-Repulsive": "AntiSD · (-1, 0)",
      "Negative-only": "Negative · (0, 1)",
      "negative-only": "Negative · (0, 1)",
      "Negative-Repulsive": "Negative · (0, 1)",
      "Repulsive": "Negative · (0, 1)",
      "Contrastive": "Mix · (0.5, 0.5)",
      "Balanced contrastive distillation": "Mix · (0.5, 0.5)",
      "Balanced contrastive self-distillation": "Mix · (0.5, 0.5)",
      "balanced contrastive distillation": "Mix · (0.5, 0.5)",
      "Positive-only": "SD · (1, 0)",
      "Positive-Attractive": "SD · (1, 0)",
      "Attractive": "SD · (1, 0)",
      "GRPO": "GRPO · 2e-6",
    };
    var valueLinks = {
      "24k-token response budget": { root: plotRoot, panel: "Training response length", reference: "training-cap", valueLabel: "24k tokens", color: CAP_COLOR, colorize: true },
      "24k training cap": { root: plotRoot, panel: "Training response length", reference: "training-cap", valueLabel: "24k tokens", color: CAP_COLOR },
      "47.8%": { root: plotRoot, panel: "Evaluation score", reference: "thinking-baseline" },
      "85.5%": { root: plotRoot, panel: "Training score", methodId: "Mix · (0.5, 0.5)", step: 50 },
      "86.8%": { root: plotRoot, panel: "Training score", methodId: "GRPO · 2e-6", step: 50 },
      "75.7%": { root: plotRoot, panel: "Evaluation score", methodId: "Mix · (0.5, 0.5)", step: 50 },
      "76.9%": { root: plotRoot, panel: "Evaluation score", methodId: "GRPO · 2e-6", step: 50 },
    };
    Array.prototype.slice.call(section.querySelectorAll("strong")).forEach(function (strong) {
      var label = strong.textContent.trim();
      var methodId = methodIdsByLabel[label];
      if (methodId) {
        strong.classList.add("plot-narrative-method");
        strong.style.setProperty("--narrative-color", METHOD_STYLES[methodId].color);
        strong.setAttribute("tabindex", "0");
        strong.setAttribute("role", "button");
        strong.setAttribute("aria-label", "Highlight " + METHOD_STYLES[methodId].label + " in the plots");
        addHoverAndFocus(
          strong,
          function () {
            setHighlight(plotRoot, methodId);
          },
          function () {
            clearHighlight(plotRoot);
          }
        );
        return;
      }
      var link = valueLinks[label];
      if (!link) {
        return;
      }
      var panel = link.root.querySelector('[data-panel-title="' + link.panel + '"]');
      if (!panel) {
        return;
      }
      strong.classList.add("plot-narrative-value");
      if (link.colorize) {
        strong.classList.add("plot-narrative-reference-value");
      }
      strong.style.setProperty("--narrative-color", link.color || (link.methodId ? METHOD_STYLES[link.methodId].color : (link.methodIds ? "#727272" : REFERENCE_COLOR)));
      strong.setAttribute("tabindex", "0");
      strong.setAttribute("role", "button");
      strong.setAttribute("aria-label", "Show " + label + " in the " + link.panel + " plot");
      addHoverAndFocus(
        strong,
        function () {
          if (link.reference) {
            panel._showNarrativeReference(link.reference, link.valueLabel || label);
          } else {
            var methodIds = link.methodIds || [link.methodId];
            methodIds.forEach(function (linkedMethodId) {
              panel._showNarrativePoint(linkedMethodId, link.step, link.valueLabel || label);
            });
            setHighlights(link.root, methodIds);
          }
        },
        function () {
          panel._hideNarrativeMarks();
          clearHighlight(link.root);
        }
      );
    });
  }

  function bindReasoningGymNarrativePhases(articleRoot) {
    var section = sectionById(articleRoot, "improving-an-already-thinking-model-reasoning-gym");
    if (!section) return;
    var plotRoot = section.querySelector('[data-plot-type="anagrams-main"]');
    if (!plotRoot) return;
    var negativeMethodId = "Negative · (0, 1)";
    var positiveMethodId = "SD · (1, 0)";
    var contrastiveMethodId = "Mix · (0.5, 0.5)";
    var grpoMethodId = "GRPO · 2e-6";
    var phaseLinks = {
      "negative-early": {
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: [
          { panel: "Training score", methodId: negativeMethodId, start: 1, end: 12 },
          { panel: "Training score", methodId: grpoMethodId, start: 1, end: 12 },
        ],
      },
      "negative-collapse": {
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: [
          { panel: "Training score", methodId: negativeMethodId, start: 13, end: 30 },
          { panel: "Evaluation score", methodId: negativeMethodId, start: 13, end: 30 },
          { panel: "Training response length", methodId: negativeMethodId, start: 13, end: 30 },
          { panel: "Training length truncation", methodId: negativeMethodId, start: 13, end: 30 },
        ],
      },
      "positive-length": {
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [
          { panel: "Training response length", methodId: positiveMethodId, start: 1, end: 50 },
        ],
      },
      "positive-scores": {
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [
          { panel: "Training score", methodId: positiveMethodId, start: 1, end: 50 },
          { panel: "Evaluation score", methodId: positiveMethodId, start: 0, end: 50 },
        ],
      },
      "contrastive-consistent": {
        color: METHOD_STYLES[contrastiveMethodId].color,
        ranges: [
          { panel: "Training score", methodId: contrastiveMethodId, start: 1, end: 50 },
          { panel: "Evaluation score", methodId: contrastiveMethodId, start: 0, end: 50 },
        ],
      },
      "contrastive-length": {
        color: METHOD_STYLES[contrastiveMethodId].color,
        ranges: [
          { panel: "Training response length", methodId: contrastiveMethodId, start: 1, end: 50 },
        ],
      },
    };
    var phaseKeysByText = {
      "improves slightly through step 12, at roughly the same rate as GRPO": "negative-early",
      "collapses under truncation": "negative-collapse",
      "training responses become shorter": "positive-length",
      "training and evaluation scores improve": "positive-scores",
      "improves training and evaluation consistently": "contrastive-consistent",
      "response length grows gradually and remains well below the budget": "contrastive-length",
    };

    function clearPhaseMarks() {
      Array.prototype.slice.call(plotRoot.querySelectorAll(".interactive-panel")).forEach(function (panel) {
        if (panel._hideNarrativeMarks) panel._hideNarrativeMarks();
      });
      plotRoot.classList.remove("has-range-highlight");
    }

    Array.prototype.slice.call(section.querySelectorAll("em")).forEach(function (trigger) {
      var phase = phaseLinks[phaseKeysByText[trigger.textContent.trim()]];
      if (!phase) return;
      trigger.classList.add("plot-narrative-phase");
      trigger.style.setProperty("--narrative-color", phase.color);
      trigger.setAttribute("tabindex", "0");
      trigger.setAttribute("role", "button");
      trigger.setAttribute("aria-label", "Highlight this phase in the Reasoning Gym plots");
      addHoverAndFocus(
        trigger,
        function () {
          clearPhaseMarks();
          plotRoot.classList.add("has-range-highlight");
          phase.ranges.forEach(function (range) {
            var panel = plotRoot.querySelector('[data-panel-title="' + range.panel + '"]');
            if (panel) panel._showNarrativeRange(range.methodId, range.start, range.end);
          });
        },
        clearPhaseMarks
      );
    });
  }

  // Subsection scope helper: `## …` headings become their own <section>, but
  // `### …` headings are just <h3> siblings of the paragraphs that follow, so
  // querySelectorAll on the heading alone finds nothing. Collect every element
  // from the heading to the next h3 (or end of parent) and aggregate their
  // <strong>/<em> descendants and the enclosed interactive plot shell.
  function subsectionScope(articleRoot, headingId) {
    var heading = articleRoot.getElementById
      ? articleRoot.getElementById(headingId)
      : articleRoot.querySelector("#" + headingId);
    if (!heading) return null;
    var elements = [];
    var node = heading.nextElementSibling;
    while (node) {
      if (headingLevel(node) && headingLevel(node) <= 3) break;
      elements.push(node);
      node = node.nextElementSibling;
    }
    var scope = narrativeScope(elements);
    return {
      heading: heading,
      elements: elements,
      strongs: scope.querySelectorAll("strong"),
      ems: scope.querySelectorAll("em"),
      plotRoot: scope.querySelector(".interactive-plot-shell"),
    };
  }

  // Shared wiring for an additional-results phrase that highlights curve
  // segments: every range in `phase.ranges` is drawn on its panel of
  // `plotRoot` and the rest of the figure dims for as long as the phrase is
  // hovered or focused. `phase.prepare` runs first, for figures whose panels
  // only exist after a tab switch.
  function bindPhaseTrigger(trigger, phase, plotRoot, ariaLabel) {
    function clearPhaseMarks() {
      Array.prototype.slice.call(plotRoot.querySelectorAll(".interactive-panel")).forEach(function (panel) {
        if (panel._hideNarrativeMarks) panel._hideNarrativeMarks();
      });
      plotRoot.classList.remove("has-range-highlight");
    }
    trigger.classList.add("plot-narrative-phase");
    if (phase.color) {
      trigger.style.setProperty("--narrative-color", phase.color);
    }
    trigger.setAttribute("tabindex", "0");
    trigger.setAttribute("role", "button");
    trigger.setAttribute("aria-label", ariaLabel);
    addHoverAndFocus(
      trigger,
      function () {
        clearPhaseMarks();
        if (phase.prepare) phase.prepare();
        plotRoot.classList.add("has-range-highlight");
        phase.ranges.forEach(function (range) {
          var panel = plotRoot.querySelector('[data-panel-title="' + range.panel + '"]');
          if (panel) panel._showNarrativeRange(range.methodId, range.start, range.end);
        });
      },
      clearPhaseMarks
    );
  }

  function bindPoolingNarrativeValues(articleRoot) {
    var scope = subsectionScope(articleRoot, "pooling-advantages");
    if (!scope) {
      return;
    }
    var plotRoot = scope.plotRoot;
    if (!plotRoot) {
      return;
    }
    var methodIdsByLabel = {
      "Fine-grained, local credit assignment": ["pool-1"],
      "Moderate pool sizes": ["pool-10"],
      "Small pool sizes": ["pool-10"],
      "Small pools": ["pool-1", "pool-10"],
      "larger pools": ["pool-100", "pool-1000", "pool-full"],
      "Pooling the entire response": ["pool-full"],
      "permutation": ["pool-permuted"],
      "permutation baseline": ["pool-permuted"],
    };
    var methodColorsByLabel = {
      "Small pools": "#78A6D0",
      "larger pools": "#A38AC7",
      "permutation": "#727272",
    };
    var valueLinks = {
      "62.2%": { panel: "Training score", methodId: "pool-permuted", step: 50 },
      "6.1k-token": { panel: "Training response length", methodId: "pool-permuted", step: 50, valueLabel: "6.1k tokens" },
      "85.5%": { panel: "Training score", methodId: "pool-1", step: 50 },
      "12.2k tokens": { panel: "Training response length", methodId: "pool-1", step: 50 },
    };
    var phaseLinks = {
      // The ordering claim itself: every pooling width on the training score,
      // which leaves the permutation control as the only dimmed curve.
      "pooling-ladder": {
        color: METHOD_STYLES["pool-100"].color,
        ranges: ["pool-1", "pool-10", "pool-100", "pool-1000", "pool-full"].map(function (methodId) {
          return { panel: "Training score", methodId: methodId, start: 1, end: 50 };
        }),
      },
      "pool-full-flat": {
        color: METHOD_STYLES["pool-full"].color,
        ranges: [{ panel: "Training score", methodId: "pool-full", start: 1, end: 50 }],
      },
      // Both "slightly slower" and "token-efficient" are comparisons against
      // token-level pooling, so pool-1 is highlighted alongside pool-10.
      "pool-10-slower": {
        color: METHOD_STYLES["pool-10"].color,
        ranges: [
          { panel: "Training score", methodId: "pool-10", start: 1, end: 50 },
          { panel: "Training score", methodId: "pool-1", start: 1, end: 50 },
        ],
      },
      "pool-10-efficient": {
        color: METHOD_STYLES["pool-10"].color,
        ranges: [
          { panel: "Training response length", methodId: "pool-10", start: 1, end: 50 },
          { panel: "Training response length", methodId: "pool-1", start: 1, end: 50 },
        ],
      },
    };
    var phaseKeysByText = {
      "progressive degradation": "pooling-ladder",
      "leads to no improvement in the training score": "pool-full-flat",
      "learns only slightly more slowly": "pool-10-slower",
      "more token-efficient": "pool-10-efficient",
    };

    scope.ems.forEach(function (trigger) {
      var phase = phaseLinks[phaseKeysByText[trigger.textContent.trim()]];
      if (!phase) return;
      bindPhaseTrigger(trigger, phase, plotRoot, "Highlight this observation in the pooling plots");
    });

    scope.strongs.forEach(function (strong) {
      var label = strong.textContent.trim();
      var phase = phaseLinks[phaseKeysByText[label]];
      if (phase) {
        bindPhaseTrigger(strong, phase, plotRoot, "Highlight this observation in the pooling plots");
        return;
      }
      var methodIds = methodIdsByLabel[label];
      if (methodIds) {
        var methodColor = methodColorsByLabel[label] || (methodIds.length === 1 ? METHOD_STYLES[methodIds[0]].color : "#727272");
        strong.classList.add("plot-narrative-method");
        strong.style.setProperty("--narrative-color", methodColor);
        strong.setAttribute("tabindex", "0");
        strong.setAttribute("role", "button");
        strong.setAttribute("aria-label", "Highlight the corresponding curves in the plot");
        addHoverAndFocus(
          strong,
          function () { setHighlights(plotRoot, methodIds); },
          function () { clearHighlight(plotRoot); }
        );
        return;
      }
      var link = valueLinks[label];
      if (!link) {
        return;
      }
      var panel = plotRoot.querySelector('[data-panel-title="' + link.panel + '"]');
      if (!panel) {
        return;
      }
      strong.classList.add("plot-narrative-value");
      strong.style.setProperty("--narrative-color", METHOD_STYLES[link.methodId].color);
      strong.setAttribute("tabindex", "0");
      strong.setAttribute("role", "button");
      strong.setAttribute("aria-label", "Show " + label + " in the " + link.panel + " plot");
      addHoverAndFocus(
        strong,
        function () {
          setHighlight(plotRoot, link.methodId);
          panel._showNarrativePoint(link.methodId, link.step, link.valueLabel || label);
        },
        function () {
          panel._hideNarrativeMarks();
          clearHighlight(plotRoot);
        }
      );
    });
  }

  function bindChemistryNarrativeValues(articleRoot) {
    var scope = subsectionScope(articleRoot, "a-non-reasoning-task-chemistry");
    if (!scope) return;
    var plotRoot = scope.plotRoot;
    if (!plotRoot) return;
    var methodIdsByLabel = {
      "AntiSD": "AntiSD · (-1, 0)",
      "Positive-Repulsive": "AntiSD · (-1, 0)",
      "Negative-only": "Negative · (0, 1)",
      "negative-only": "Negative · (0, 1)",
      "Negative-Repulsive": "Negative · (0, 1)",
      "Positive-only": "SD · (1, 0)",
      "Positive-Attractive": "SD · (1, 0)",
      "SDPO": "SD · (1, 0)",
      "Balanced contrastive": "Mix · (0.5, 0.5)",
      "balanced contrastive": "Mix · (0.5, 0.5)",
      "Contrastive": "Mix · (0.5, 0.5)",
      "GRPO": "GRPO · 2e-6",
    };
    var valueLinks = {
      "16k response budget": { panel: "Training response length", reference: "training-cap", valueLabel: "16k tokens", color: CAP_COLOR },
      "67.0%": { panel: "Evaluation accuracy", methodId: "SD · (1, 0)", step: 20 },
      "72.7%": { panel: "Evaluation accuracy", methodId: "Mix · (0.5, 0.5)", step: 60 },
      "70.8%": { panel: "Evaluation accuracy", methodId: "GRPO · 2e-6", step: 60 },
    };
    scope.strongs.forEach(function (strong) {
      var label = strong.textContent.trim();
      var methodId = methodIdsByLabel[label];
      if (methodId) {
        strong.classList.add("plot-narrative-method");
        strong.style.setProperty("--narrative-color", METHOD_STYLES[methodId].color);
        strong.setAttribute("tabindex", "0");
        strong.setAttribute("role", "button");
        strong.setAttribute("aria-label", "Highlight " + METHOD_STYLES[methodId].label + " in the plots");
        addHoverAndFocus(
          strong,
          function () { setHighlight(plotRoot, methodId); },
          function () { clearHighlight(plotRoot); }
        );
        return;
      }
      var link = valueLinks[label];
      if (!link) {
        return;
      }
      var panel = plotRoot.querySelector('[data-panel-title="' + link.panel + '"]');
      if (!panel) {
        return;
      }
      var color = link.color || (link.reference ? REFERENCE_COLOR : METHOD_STYLES[link.methodId].color);
      strong.classList.add("plot-narrative-value");
      strong.style.setProperty("--narrative-color", color);
      strong.setAttribute("tabindex", "0");
      strong.setAttribute("role", "button");
      strong.setAttribute("aria-label", "Show " + label + " in the " + link.panel + " plot");
      addHoverAndFocus(
        strong,
        function () {
          if (link.reference) {
            panel._showNarrativeReference(link.reference, link.valueLabel || label);
          } else {
            panel._showNarrativePoint(link.methodId, link.step, link.valueLabel || label);
            setHighlight(plotRoot, link.methodId);
          }
        },
        function () {
          panel._hideNarrativeMarks();
          clearHighlight(plotRoot);
        }
      );
    });
  }

  function bindChemistryNarrativePhases(articleRoot) {
    var scope = subsectionScope(articleRoot, "a-non-reasoning-task-chemistry");
    if (!scope) return;
    var plotRoot = scope.plotRoot;
    if (!plotRoot) return;
    var antiMethodId = "AntiSD · (-1, 0)";
    var negativeMethodId = "Negative · (0, 1)";
    var positiveMethodId = "SD · (1, 0)";
    var contrastiveMethodId = "Mix · (0.5, 0.5)";
    var grpoMethodId = "GRPO · 2e-6";
    var phaseLinks = {
      "anti-length-blowup": {
        color: METHOD_STYLES[antiMethodId].color,
        ranges: [
          { panel: "Training response length", methodId: antiMethodId, start: 0, end: 42 },
          { panel: "Training length truncation", methodId: antiMethodId, start: 0, end: 42 },
        ],
      },
      "anti-score-degrade": {
        color: METHOD_STYLES[antiMethodId].color,
        ranges: [
          { panel: "Training score", methodId: antiMethodId, start: 20, end: 42 },
          { panel: "Evaluation accuracy", methodId: antiMethodId, start: 20, end: 40 },
        ],
      },
      "anti-step-42": {
        color: METHOD_STYLES[antiMethodId].color,
        ranges: [
          { panel: "Evaluation accuracy", methodId: antiMethodId, start: 40, end: 40 },
        ],
      },
      "negative-length-fast": {
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: [
          { panel: "Training response length", methodId: negativeMethodId, start: 0, end: 37 },
          { panel: "Training length truncation", methodId: negativeMethodId, start: 0, end: 37 },
        ],
      },
      "negative-stable-early": {
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: [
          { panel: "Training score", methodId: negativeMethodId, start: 0, end: 33 },
        ],
      },
      "positive-peak-fast": {
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [
          { panel: "Evaluation accuracy", methodId: positiveMethodId, start: 0, end: 20 },
        ],
      },
      "positive-plateaus": {
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [
          { panel: "Evaluation accuracy", methodId: positiveMethodId, start: 20, end: 80 },
        ],
      },
      "positive-short": {
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: [
          { panel: "Training response length", methodId: positiveMethodId, start: 0, end: 80 },
          { panel: "Training length truncation", methodId: positiveMethodId, start: 0, end: 80 },
        ],
      },
      "contrastive-leads": {
        color: METHOD_STYLES[contrastiveMethodId].color,
        ranges: [
          { panel: "Evaluation accuracy", methodId: contrastiveMethodId, start: 0, end: 80 },
        ],
      },
      "contrastive-length-flat": {
        color: METHOD_STYLES[contrastiveMethodId].color,
        ranges: [
          { panel: "Training response length", methodId: contrastiveMethodId, start: 0, end: 80 },
          { panel: "Training length truncation", methodId: contrastiveMethodId, start: 0, end: 80 },
        ],
      },
      "grpo-improves": {
        color: METHOD_STYLES[grpoMethodId].color,
        ranges: [
          { panel: "Evaluation accuracy", methodId: grpoMethodId, start: 0, end: 80 },
        ],
      },
    };
    var phaseKeysByText = {
      "response length explosion": "anti-length-blowup",
      "training and evaluation score degradation": "anti-score-degrade",
      "step 42": "anti-step-42",
      "increases response length even faster": "negative-length-fast",
      "remains stable until step 33": "negative-stable-early",
      "peaks quickly at 67.0%": "positive-peak-fast",
      "plateaus": "positive-plateaus",
      "remaining short throughout": "positive-short",
      "improves consistently throughout training": "contrastive-leads",
      "keeping responses around 300 tokens": "contrastive-length-flat",
      "also improves evaluation accuracy": "grpo-improves",
    };

    function clearPhaseMarks() {
      Array.prototype.slice.call(plotRoot.querySelectorAll(".interactive-panel")).forEach(function (panel) {
        if (panel._hideNarrativeMarks) panel._hideNarrativeMarks();
      });
      plotRoot.classList.remove("has-range-highlight");
    }

    scope.ems.forEach(function (trigger) {
      var phase = phaseLinks[phaseKeysByText[trigger.textContent.trim()]];
      if (!phase) return;
      trigger.classList.add("plot-narrative-phase");
      trigger.style.setProperty("--narrative-color", phase.color);
      trigger.setAttribute("tabindex", "0");
      trigger.setAttribute("role", "button");
      trigger.setAttribute("aria-label", "Highlight this phase in the chemistry plots");
      addHoverAndFocus(
        trigger,
        function () {
          clearPhaseMarks();
          plotRoot.classList.add("has-range-highlight");
          phase.ranges.forEach(function (range) {
            var panel = plotRoot.querySelector('[data-panel-title="' + range.panel + '"]');
            if (panel) panel._showNarrativeRange(range.methodId, range.start, range.end);
          });
        },
        clearPhaseMarks
      );
    });
  }

  // The subsection now carries a single figure — thinking length under the
  // three PI contexts — so every trigger points at that plot. Triggers are
  // deliberately left uncolored: the three arms are the same objective under
  // different privileged context, so tinting the prose per arm reads as a
  // method distinction that isn't there. The dotted underline carries the
  // affordance instead.
  function bindPositiveSourceNarrativeValues(articleRoot) {
    var scope = subsectionScope(articleRoot, "positive-source-and-thinking-context");
    if (!scope || !scope.plotRoot) return;
    var plotRoot = scope.plotRoot;

    var ownKeepMethodId = "PI · own/keep";
    var ownRemoveMethodId = "PI · own/remove";
    var expertRemoveMethodId = "PI · expert/remove";
    var LENGTH_PANEL = "Thinking length";
    var CLOSE_PANEL = "Generations that never close";

    // Steps are pinned to where each number is read off the smoothed curve;
    // own/keep stops at step 66, the other two arms run to 68.
    var valueLinks = {
      "12,833": { panel: LENGTH_PANEL, methodId: ownKeepMethodId, step: 66 },
      "1,123": { panel: LENGTH_PANEL, methodId: ownRemoveMethodId, step: 62 },
      "636": { panel: LENGTH_PANEL, methodId: expertRemoveMethodId, step: 62 },
    };

    function armRanges(panel, start, end) {
      return [ownKeepMethodId, ownRemoveMethodId, expertRemoveMethodId].map(function (methodId) {
        return { panel: panel, methodId: methodId, start: start, end: end };
      });
    }

    // Trend phrases: a band over the steps the sentence is talking about. The
    // arms only separate after step 10, so every per-arm trend starts there.
    var phaseLinks = {
      "shared-start": { ranges: armRanges(LENGTH_PANEL, 1, 10) },
      "own-keep-doubles": {
        ranges: [{ panel: LENGTH_PANEL, methodId: ownKeepMethodId, start: 10, end: 68 }],
      },
      "own-remove-falls": {
        ranges: [{ panel: LENGTH_PANEL, methodId: ownRemoveMethodId, start: 10, end: 68 }],
      },
      "expert-remove-falls": {
        ranges: [{ panel: LENGTH_PANEL, methodId: expertRemoveMethodId, start: 10, end: 68 }],
      },
      "no-close-stays-rare": { ranges: armRanges(CLOSE_PANEL, 1, 68) },
      "arms-diverge": { ranges: armRanges(LENGTH_PANEL, 10, 68) },
    };
    var phaseKeysByText = {
      "6.0k-6.2k": "shared-start",
      "roughly doubles": "own-keep-doubles",
      "82%": "own-remove-falls",
      "-89%": "expert-remove-falls",
      "peaking at 2%": "no-close-stays-rare",
      "how much the model reasons": "arms-diverge",
    };

    scope.ems.concat(scope.strongs).forEach(function (trigger) {
      var label = trigger.textContent.trim();

      var phase = phaseLinks[phaseKeysByText[label]];
      if (phase) {
        bindPhaseTrigger(trigger, phase, plotRoot, "Highlight this observation on the thinking-length plot");
        return;
      }

      var link = valueLinks[label];
      if (!link) return;
      // Panels are rebuilt whenever the smoothing tab changes, so the panel is
      // looked up on hover rather than captured here.
      var panelAt = function () {
        return plotRoot.querySelector('[data-panel-title="' + link.panel + '"]');
      };
      trigger.classList.add("plot-narrative-value");
      trigger.setAttribute("tabindex", "0");
      trigger.setAttribute("role", "button");
      trigger.setAttribute("aria-label", "Show " + label + " on the thinking-length plot");
      addHoverAndFocus(
        trigger,
        function () {
          var panel = panelAt();
          if (!panel) return;
          setHighlight(plotRoot, link.methodId);
          panel._showNarrativePoint(link.methodId, link.step, label);
        },
        function () {
          var panel = panelAt();
          if (panel) panel._hideNarrativeMarks();
          clearHighlight(plotRoot);
        }
      );
    });
  }

  function bindContrastiveAblationNarrative(articleRoot) {
    var scope = subsectionScope(articleRoot, "contrastive-parameter-ablation");
    if (!scope || !scope.plotRoot) return;
    var plotRoot = scope.plotRoot;
    var positiveMethodId = "SD · (1, 0)";
    var positiveTiltMethodId = "Mix · (0.6, 0.4)";
    var balancedMethodId = "Mix · (0.5, 0.5)";
    var negativeTiltMethodId = "Mix · (0.4, 0.6)";
    var negativeMethodId = "Negative · (0, 1)";
    var methodIdsByLabel = {
      "Positive-only": positiveMethodId,
      "Positive-Attractive": positiveMethodId,
      "(0.6, 0.4)": positiveTiltMethodId,
      "Balanced contrastive": balancedMethodId,
      "Contrastive": balancedMethodId,
      "(0.5, 0.5)": balancedMethodId,
      "(0.4, 0.6)": negativeTiltMethodId,
      "Negative-only": negativeMethodId,
      "Negative-Repulsive": negativeMethodId,
    };
    // The two one-sided regimes are described as pairs, so each phrase
    // highlights both members of its pair.
    function pairRanges(panel, methodIds, start, end) {
      return methodIds.map(function (methodId) {
        return { panel: panel, methodId: methodId, start: start, end: end };
      });
    }
    var positivePair = [positiveMethodId, positiveTiltMethodId];
    var negativePair = [negativeTiltMethodId, negativeMethodId];
    var phaseLinks = {
      "positive-side-short": {
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: pairRanges("Training response length", positivePair, 1, 80),
      },
      "positive-side-flat": {
        color: METHOD_STYLES[positiveMethodId].color,
        ranges: pairRanges("Evaluation accuracy", positivePair, 0, 80),
      },
      "negative-side-length": {
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: pairRanges("Training response length", negativePair, 1, 30)
          .concat(pairRanges("Evaluation response length", negativePair, 0, 30)),
      },
      // Ends at the collapse stop, so the range also lights the stop markers.
      "negative-side-collapse": {
        color: METHOD_STYLES[negativeMethodId].color,
        ranges: pairRanges("Training score", negativePair, 20, 30)
          .concat(pairRanges("Evaluation accuracy", negativePair, 20, 30)),
      },
      "balanced-improves": {
        color: METHOD_STYLES[balancedMethodId].color,
        ranges: [{ panel: "Evaluation accuracy", methodId: balancedMethodId, start: 0, end: 80 }],
      },
      "balanced-length": {
        color: METHOD_STYLES[balancedMethodId].color,
        ranges: [
          { panel: "Training response length", methodId: balancedMethodId, start: 1, end: 80 },
          { panel: "Evaluation response length", methodId: balancedMethodId, start: 0, end: 80 },
        ],
      },
    };
    var valueLinks = {
      "65.7%": { panel: "Evaluation accuracy", methodId: negativeTiltMethodId, step: 30 },
    };
    var phaseKeysByText = {
      "remain in the short-response regime": "positive-side-short",
      "little evaluation improvement": "positive-side-flat",
      "responses grow rapidly": "negative-side-length",
      "eventually collapse": "negative-side-collapse",
      "evaluation continues improving": "balanced-improves",
      "response length grows gradually": "balanced-length",
    };

    scope.ems.forEach(function (trigger) {
      var phase = phaseLinks[phaseKeysByText[trigger.textContent.trim()]];
      if (!phase) return;
      bindPhaseTrigger(trigger, phase, plotRoot, "Highlight this observation in the coefficient-sweep plots");
    });

    scope.strongs.forEach(function (strong) {
      var label = strong.textContent.trim();
      var link = valueLinks[label];
      if (link) {
        // Panels are rebuilt whenever the benchmark tab changes, so the panel
        // is looked up on hover rather than captured here.
        var panelAt = function () {
          return plotRoot.querySelector('[data-panel-title="' + link.panel + '"]');
        };
        strong.classList.add("plot-narrative-value");
        strong.style.setProperty("--narrative-color", METHOD_STYLES[link.methodId].color);
        strong.setAttribute("tabindex", "0");
        strong.setAttribute("role", "button");
        strong.setAttribute("aria-label", "Show " + label + " in the " + link.panel + " plot");
        addHoverAndFocus(
          strong,
          function () {
            var panel = panelAt();
            if (!panel) return;
            setHighlight(plotRoot, link.methodId);
            panel._showNarrativePoint(link.methodId, link.step, label);
          },
          function () {
            var panel = panelAt();
            if (panel) panel._hideNarrativeMarks();
            clearHighlight(plotRoot);
          }
        );
        return;
      }
      var methodId = methodIdsByLabel[label];
      if (!methodId) return;
      strong.classList.add("plot-narrative-method");
      strong.style.setProperty("--narrative-color", METHOD_STYLES[methodId].color);
      strong.setAttribute("tabindex", "0");
      strong.setAttribute("role", "button");
      strong.setAttribute("aria-label", "Highlight " + METHOD_STYLES[methodId].label + " in the plots");
      addHoverAndFocus(
        strong,
        function () { setHighlight(plotRoot, methodId); },
        function () { clearHighlight(plotRoot); }
      );
    });
  }

  async function mountAll(root) {
    var mounts = Array.prototype.slice.call(root.querySelectorAll("[data-interactive-plot]"));
    await Promise.all(mounts.map(mount));
    var articleRoot = root === document ? articleDocument() : root;
    if (articleRoot !== root && articleRoot.readyState === "loading") {
      await new Promise(function (resolve) {
        articleRoot.addEventListener("DOMContentLoaded", resolve, { once: true });
      });
    }
    root = articleRoot;
    bindMotivationNarrative(root);
    bindAntisdDiagnosticNarrative(root);
    bindExperimentMethodLabels(root);
    bindMathNarrativeValues(root);
    bindMathNarrativePhases(root);
    bindMathInstructNarrativePhases(root);
    bindReasoningGymNarrativeValues(root);
    bindReasoningGymNarrativePhases(root);
    bindChemistryNarrativeValues(root);
    bindChemistryNarrativePhases(root);
    bindPoolingNarrativeValues(root);
    bindPositiveSourceNarrativeValues(root);
    bindContrastiveAblationNarrative(root);
  }

  window.SelfDistillationPlots = {
    typeForSource: function (source) { return SOURCES[source] || null; },
    mountAll: mountAll,
  };
})();
