(function () {
  "use strict";

  var DATA_URL = "data/self_distillation_wordle_data.csv";
  var DATA_VERSION = "20260730-1";
  var STORAGE_KEY = "self-distillation-wordle-previous-answer";
  var KEYBOARD_ROWS = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
  ];
  var STATUS_PRIORITY = {
    absent: 1,
    present: 2,
    correct: 3,
  };
  var instanceCounter = 0;

  function createElement(tagName, className, text) {
    var node = document.createElement(tagName);
    if (className) {
      node.className = className;
    }
    if (text != null) {
      node.textContent = text;
    }
    return node;
  }

  function readPreviousAnswer() {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function rememberAnswer(answerKey) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, answerKey);
    } catch (error) {
      // Storage is a convenience; the in-memory previous answer still works.
    }
  }

  async function loadMethodData() {
    var csvText;
    if (typeof window.SelfDistillationEmbeddedWordleData === "string") {
      csvText = window.SelfDistillationEmbeddedWordleData;
    } else {
      var response = await fetch(DATA_URL + "?v=" + DATA_VERSION, {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error("Could not load " + DATA_URL + " (" + response.status + ")");
      }
      csvText = await response.text();
    }
    return window.SelfDistillationWordleCore.loadMethodDataFromCsv(csvText);
  }

  function keyStatusMap(guesses) {
    var statuses = {};
    guesses.forEach(function (submitted) {
      submitted.guess.split("").forEach(function (letter, index) {
        var status = submitted.evaluation[index];
        if (!statuses[letter] || STATUS_PRIORITY[status] > STATUS_PRIORITY[statuses[letter]]) {
          statuses[letter] = status;
        }
      });
    });
    return statuses;
  }

  function renderBoard(state) {
    var board = createElement("div", "sd-wordle-board");
    board.setAttribute("role", "grid");
    board.setAttribute("aria-label", "Six-row acronym board");
    board.setAttribute("aria-rowcount", "6");
    board.setAttribute("aria-colcount", "4");

    for (var rowIndex = 0; rowIndex < 6; rowIndex += 1) {
      var submitted = state.guesses[rowIndex] || null;
      var isCurrent =
        !submitted &&
        rowIndex === state.guesses.length &&
        state.phase === "acronym_playing";
      var letters = submitted
        ? submitted.guess.split("")
        : isCurrent
          ? state.currentGuess.split("")
          : [];
      var evaluation = submitted ? submitted.evaluation : [];
      var row = createElement(
        "div",
        "sd-wordle-row" +
          (submitted ? " is-submitted" : "") +
          (isCurrent ? " is-current" : "")
      );
      row.setAttribute("role", "row");
      row.setAttribute("aria-rowindex", String(rowIndex + 1));
      if (submitted) {
        row.setAttribute(
          "aria-label",
          "Guess " + (rowIndex + 1) + ": " + submitted.summary
        );
      } else if (isCurrent && state.currentGuess) {
        row.setAttribute(
          "aria-label",
          "Current guess: " + state.currentGuess.split("").join(" ")
        );
      } else {
        row.setAttribute("aria-label", "Empty guess row " + (rowIndex + 1));
      }

      for (var columnIndex = 0; columnIndex < 4; columnIndex += 1) {
        var status = evaluation[columnIndex] || "";
        var tile = createElement(
          "div",
          "sd-wordle-tile" +
            (letters[columnIndex] ? " has-letter" : "") +
            (status ? " is-" + status : "")
        );
        tile.setAttribute("role", "gridcell");
        tile.setAttribute("aria-colindex", String(columnIndex + 1));
        tile.setAttribute("aria-hidden", "true");

        var letter = createElement(
          "span",
          "sd-wordle-tile-letter",
          letters[columnIndex] || ""
        );
        tile.appendChild(letter);
        if (status) {
          var marks = {
            correct: "✓",
            present: "↔",
            absent: "×",
          };
          tile.appendChild(
            createElement("span", "sd-wordle-tile-mark", marks[status])
          );
        }
        row.appendChild(tile);
      }
      board.appendChild(row);
    }
    return board;
  }

  function renderLegend() {
    var legend = createElement("div", "sd-wordle-legend");
    legend.setAttribute("aria-label", "Guess result legend");
    [
      ["correct", "✓", "Correct position"],
      ["present", "↔", "Present elsewhere"],
      ["absent", "×", "Absent"],
    ].forEach(function (item) {
      var entry = createElement("span", "sd-wordle-legend-item");
      var swatch = createElement(
        "span",
        "sd-wordle-legend-swatch is-" + item[0],
        item[1]
      );
      swatch.setAttribute("aria-hidden", "true");
      entry.appendChild(swatch);
      entry.appendChild(document.createTextNode(item[2]));
      legend.appendChild(entry);
    });
    return legend;
  }

  function renderKeyboard(state, onKey) {
    var keyboard = createElement("div", "sd-wordle-keyboard");
    keyboard.setAttribute("aria-label", "On-screen keyboard");
    var statuses = keyStatusMap(state.guesses);

    KEYBOARD_ROWS.forEach(function (keys) {
      var row = createElement("div", "sd-wordle-keyboard-row");
      keys.forEach(function (key) {
        var isAction = key === "ENTER" || key === "BACKSPACE";
        var status = statuses[key] || "";
        var label = key === "ENTER"
          ? "Submit guess"
          : key === "BACKSPACE"
            ? "Delete letter"
            : "Letter " + key + (status ? ", " + status : "");
        var button = createElement(
          "button",
          "sd-wordle-key" +
            (isAction ? " is-action" : "") +
            (status ? " is-" + status : ""),
          key === "BACKSPACE" ? "⌫" : key === "ENTER" ? "Enter" : key
        );
        button.type = "button";
        button.setAttribute("aria-label", label);
        button.setAttribute("data-wordle-key", key);
        if (key === "ENTER") {
          button.disabled = state.currentGuess.length !== 4;
        }
        if (key === "BACKSPACE") {
          button.disabled = state.currentGuess.length === 0;
        }
        button.addEventListener("click", function () {
          onKey(key, true);
        });
        row.appendChild(button);
      });
      keyboard.appendChild(row);
    });
    return keyboard;
  }

  function renderHints(state) {
    if (
      !state.hints.teacherConditioning &&
      !state.hints.distributionalObjective
    ) {
      return null;
    }
    var panel = createElement("aside", "sd-wordle-hints");
    panel.setAttribute("aria-label", "Revealed hints");

    if (state.hints.teacherConditioning) {
      var teacherHint = createElement("div", "sd-wordle-hint");
      teacherHint.appendChild(
        createElement("h4", "sd-wordle-hint-heading", "Teacher conditioning")
      );
      teacherHint.appendChild(
        createElement("p", "", state.method.teacherConditioning)
      );
      panel.appendChild(teacherHint);
    }

    if (state.hints.distributionalObjective) {
      var objectiveHint = createElement("div", "sd-wordle-hint");
      objectiveHint.appendChild(
        createElement("h4", "sd-wordle-hint-heading", "Distributional objective")
      );
      objectiveHint.appendChild(
        createElement("p", "", state.method.distributionalObjective)
      );
      panel.appendChild(objectiveHint);
    }
    return panel;
  }

  function renderResult(state, instanceId, onPlayAgain) {
    var result = createElement("section", "sd-wordle-result");
    var resultTitleId = instanceId + "-result-title";
    result.setAttribute("tabindex", "-1");
    result.setAttribute("aria-labelledby", resultTitleId);

    var eyebrowText = state.outcome === "acronym_solved"
      ? "Solved"
      : "Answer revealed";
    result.appendChild(
      createElement("p", "sd-wordle-result-eyebrow", eyebrowText)
    );

    var resultHeader = createElement("div", "sd-wordle-result-header");
    var title = createElement(
      "h3",
      "sd-wordle-result-title",
      state.method.displayAcronym
    );
    title.id = resultTitleId;
    resultHeader.appendChild(title);
    resultHeader.appendChild(
      createElement("span", "sd-wordle-result-title-separator", "—")
    );
    resultHeader.appendChild(
      createElement(
        "span",
        "sd-wordle-result-long-name",
        state.method.expansion
      )
    );
    result.appendChild(resultHeader);

    result.appendChild(
      createElement(
        "p",
        "sd-wordle-description",
        state.method.shortDescription
      )
    );
    var paperTitle = createElement("p", "sd-wordle-paper-title");
    paperTitle.appendChild(
      createElement("span", "sd-wordle-paper-label", "Paper: ")
    );
    paperTitle.appendChild(document.createTextNode(state.method.paperTitle));
    result.appendChild(paperTitle);

    var link = createElement("a", "sd-wordle-paper-link", "Read the paper");
    link.href = state.method.paperUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    var another = createElement(
      "button",
      "sd-wordle-button sd-wordle-play-again",
      "Play another method"
    );
    another.type = "button";
    another.addEventListener("click", onPlayAgain);

    var actions = createElement("div", "sd-wordle-result-actions");
    actions.appendChild(link);
    var separator = createElement("span", "sd-wordle-action-separator", "·");
    separator.setAttribute("aria-hidden", "true");
    actions.appendChild(separator);
    actions.appendChild(another);
    result.appendChild(actions);
    return result;
  }

  function mount(mountPoint, methods) {
    instanceCounter += 1;
    var instanceId = "sd-wordle-" + instanceCounter;
    var frame = createElement("div", "sd-wordle-frame");
    var live = createElement("div", "sd-wordle-sr-only");
    live.setAttribute("aria-live", "polite");
    live.setAttribute("aria-atomic", "true");
    mountPoint.innerHTML = "";
    mountPoint.appendChild(frame);
    mountPoint.appendChild(live);

    var previousAnswer = readPreviousAnswer();
    var state = null;
    var lastPhase = null;
    var submitting = false;

    function selectNewMethod() {
      var previous = state ? state.method.answerKey : previousAnswer;
      var method = window.SelfDistillationWordleCore.selectWeightedMethod(
        methods,
        previous
      );
      if (!method) {
        throw new Error("No valid enabled Wordle methods are available");
      }
      state = window.SelfDistillationWordleCore.createGameState(method, previous);
      previousAnswer = method.answerKey;
      rememberAnswer(method.answerKey);
      lastPhase = null;
      render();
    }

    function announce(message) {
      live.textContent = "";
      window.requestAnimationFrame(function () {
        live.textContent = message || "";
      });
    }

    function submitAcronym() {
      if (submitting || state.phase !== "acronym_playing") {
        return;
      }
      submitting = true;
      var result = window.SelfDistillationWordleCore.submitAcronymGuess(state);
      state = result.state;
      submitting = false;
      render();
      announce(state.announcement);
    }

    function handleKey(key, restoreKeyFocus) {
      if (state.phase !== "acronym_playing" || submitting) {
        return;
      }
      var focusKey = restoreKeyFocus ? key : null;
      if (key === "ENTER") {
        submitAcronym();
        return;
      }
      if (key === "BACKSPACE") {
        if (state.currentGuess.length > 0) {
          state = Object.assign({}, state, {
            currentGuess: state.currentGuess.slice(0, -1),
          });
          render(focusKey);
        }
        return;
      }
      if (/^[A-Z]$/.test(key) && state.currentGuess.length < 4) {
        state = Object.assign({}, state, {
          currentGuess: state.currentGuess + key,
        });
        render(focusKey);
      }
    }

    function render(focusKey) {
      var previousPhase = lastPhase;
      lastPhase = state.phase;
      frame.innerHTML = "";

      var shell = createElement("section", "sd-wordle");
      shell.setAttribute("aria-labelledby", instanceId + "-title");
      shell.setAttribute("tabindex", "0");
      var title = createElement(
        "h3",
        "sd-wordle-title sd-wordle-sr-only",
        "Self-Distillation Wordle"
      );
      title.id = instanceId + "-title";
      shell.appendChild(title);
      shell.appendChild(
        createElement(
          "p",
          "sd-wordle-intro",
          "Guess the four-letter method."
        )
      );
      shell.appendChild(renderLegend());

      shell.appendChild(renderBoard(state));
      if (state.phase === "acronym_playing") {
        shell.appendChild(renderKeyboard(state, handleKey));
      }

      var hints = renderHints(state);
      if (hints) {
        shell.appendChild(hints);
      }

      if (state.phase === "result") {
        shell.appendChild(renderResult(state, instanceId, selectNewMethod));
      }

      frame.appendChild(shell);

      window.requestAnimationFrame(function () {
        if (focusKey) {
          var keyButton = frame.querySelector(
            '[data-wordle-key="' + focusKey + '"]'
          );
          if (keyButton && !keyButton.disabled) {
            keyButton.focus();
          }
        } else if (
          state.phase === "acronym_playing" &&
          previousPhase === "acronym_playing"
        ) {
          shell.focus();
        } else if (state.phase === "result" && previousPhase !== "result") {
          var resultCard = frame.querySelector(".sd-wordle-result");
          if (resultCard) {
            resultCard.focus();
          }
        }
      });
    }

    function onPhysicalKeydown(event) {
      if (
        !state ||
        state.phase !== "acronym_playing" ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }
      var target = event.target;
      if (
        target &&
        target.closest &&
        target.closest(
          "a, button, input, textarea, select, [contenteditable='true']"
        )
      ) {
        return;
      }

      var key = event.key.length === 1
        ? event.key.toUpperCase()
        : event.key === "Enter"
          ? "ENTER"
          : event.key === "Backspace" || event.key === "Delete"
            ? "BACKSPACE"
            : "";
      if (key === "ENTER" || key === "BACKSPACE" || /^[A-Z]$/.test(key)) {
        event.preventDefault();
        handleKey(key, false);
      }
    }

    document.addEventListener("keydown", onPhysicalKeydown);
    selectNewMethod();
  }

  async function mountAll(root) {
    var mounts = Array.prototype.slice.call(
      root.querySelectorAll("[data-self-distillation-wordle]")
    );
    if (mounts.length === 0) {
      return;
    }

    mounts.forEach(function (mountPoint) {
      mountPoint.innerHTML =
        '<div class="sd-wordle-loading" role="status">Loading methods…</div>';
    });

    try {
      if (!window.SelfDistillationWordleCore) {
        throw new Error("Wordle core logic did not load");
      }
      var methods = await loadMethodData();
      if (methods.length === 0) {
        throw new Error("No valid enabled Wordle methods remain after validation");
      }
      mounts.forEach(function (mountPoint) {
        mount(mountPoint, methods);
      });
    } catch (error) {
      if (window.console && console.error) {
        console.error("Self-Distillation Wordle failed to load:", error);
      }
      mounts.forEach(function (mountPoint) {
        mountPoint.innerHTML =
          '<p class="sd-wordle-error" role="alert">The method game is unavailable right now. Please try again later.</p>';
      });
    }
  }

  window.SelfDistillationWordle = {
    loadMethodData: loadMethodData,
    mountAll: mountAll,
  };
})();
