(function (root, factory) {
  "use strict";

  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SelfDistillationWordleCore = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var ANSWER_PATTERN = /^[A-Z]{4}$/;
  var METHOD_CATEGORIES = {
    direct: true,
    multimodal: true,
    hybrid: true,
  };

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

    if (quoted) {
      throw new Error("CSV ended inside a quoted field");
    }
    if (cell !== "" || row.length > 0) {
      row.push(cell);
      rows.push(row);
    }
    if (rows.length === 0) {
      return [];
    }

    var headers = rows.shift().map(function (header, index) {
      var normalized = String(header || "").trim();
      return index === 0 ? normalized.replace(/^\uFEFF/, "") : normalized;
    });

    return rows.filter(function (values) {
      return values.some(function (value) {
        return String(value || "").trim() !== "";
      });
    }).map(function (values) {
      var parsed = {};
      headers.forEach(function (header, index) {
        parsed[header] = values[index] == null ? "" : values[index];
      });
      return parsed;
    });
  }

  function parseBoolean(value) {
    var normalized = String(value == null ? "" : value).trim().toLowerCase();
    if (normalized === "true") {
      return true;
    }
    if (normalized === "false") {
      return false;
    }
    return null;
  }

  function normalizeExpansion(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map(function (word) {
        return word === "distilled" || word === "distillation"
          ? "distill"
          : word;
      })
      .join(" ");
  }

  function loadMethodDataFromCsv(text, warningHandler) {
    var warn = typeof warningHandler === "function"
      ? warningHandler
      : function (message) {
        if (typeof console !== "undefined" && console.warn) {
          console.warn(message);
        }
      };
    var rows = parseCsv(text);
    var methods = [];
    var seenAnswers = {};

    rows.forEach(function (row, index) {
      var rowNumber = index + 2;
      var enabled = parseBoolean(row.enabled);
      if (enabled !== true) {
        return;
      }

      var answerKey = String(row.answer_key || "").trim().toUpperCase();
      var displayAcronym = String(row.display_acronym || "").trim();
      var expansion = String(row.expansion || "").trim();
      var paperTitle = String(row.paper_title || "").trim();
      var paperUrl = String(row.paper_url || "").trim();
      var teacherConditioning = String(row.teacher_conditioning || "").trim();
      var distributionalObjective = String(row.distributional_objective || "").trim();
      var shortDescription = String(row.short_description || "").trim();
      var category = String(row.method_category || "").trim().toLowerCase();
      var isHybrid = parseBoolean(row.is_hybrid);
      var selectionWeight = Number(row.selection_weight);
      var errors = [];

      if (!ANSWER_PATTERN.test(answerKey)) {
        errors.push("answer_key must contain exactly four A–Z letters");
      }
      [
        ["display_acronym", displayAcronym],
        ["expansion", expansion],
        ["paper_title", paperTitle],
        ["paper_url", paperUrl],
        ["teacher_conditioning", teacherConditioning],
        ["distributional_objective", distributionalObjective],
        ["short_description", shortDescription],
      ].forEach(function (field) {
        if (!field[1]) {
          errors.push(field[0] + " is required");
        }
      });

      try {
        var parsedUrl = new URL(paperUrl);
        if (parsedUrl.protocol !== "https:") {
          errors.push("paper_url must use https://");
        }
      } catch (error) {
        errors.push("paper_url must be a valid https:// URL");
      }

      if (!Number.isFinite(selectionWeight) || selectionWeight <= 0) {
        errors.push("selection_weight must be greater than zero");
      }
      if (!METHOD_CATEGORIES[category]) {
        errors.push("method_category must be direct, multimodal, or hybrid");
      }
      if (isHybrid === null) {
        errors.push("is_hybrid must be true or false");
      }
      if (seenAnswers[answerKey]) {
        errors.push("answer_key duplicates an earlier enabled row");
      }

      if (errors.length > 0) {
        warn(
          "Self-Distillation Wordle: skipping CSV row " +
          rowNumber +
          (answerKey ? " (" + answerKey + ")" : "") +
          ": " +
          errors.join("; ")
        );
        return;
      }

      seenAnswers[answerKey] = true;
      var aliases = String(row.accepted_expansion_aliases || "")
        .split("|")
        .map(function (alias) { return alias.trim(); })
        .filter(Boolean);
      var canonicalNormalized = normalizeExpansion(
        String(row.expansion_normalized || "").trim() || expansion
      );

      methods.push({
        answerKey: answerKey,
        displayAcronym: displayAcronym,
        expansion: expansion,
        expansionNormalized: canonicalNormalized,
        acceptedExpansionAliases: aliases,
        acceptedExpansionTargets: [canonicalNormalized].concat(
          aliases.map(normalizeExpansion)
        ).filter(Boolean),
        paperTitle: paperTitle,
        paperUrl: paperUrl,
        methodCategory: category,
        isHybrid: isHybrid,
        teacherConditioning: teacherConditioning,
        distributionalObjective: distributionalObjective,
        shortDescription: shortDescription,
        selectionWeight: selectionWeight,
      });
    });

    return methods;
  }

  function selectWeightedMethod(methods, previousAnswerKey, randomFn) {
    var available = methods.filter(function (method) {
      return methods.length === 1 || method.answerKey !== previousAnswerKey;
    });
    if (available.length === 0) {
      return null;
    }

    var totalWeight = available.reduce(function (total, method) {
      return total + method.selectionWeight;
    }, 0);
    var random = typeof randomFn === "function" ? randomFn : Math.random;
    var cursor = Math.max(0, Math.min(0.999999999, Number(random()))) * totalWeight;

    for (var i = 0; i < available.length; i += 1) {
      cursor -= available[i].selectionWeight;
      if (cursor < 0) {
        return available[i];
      }
    }
    return available[available.length - 1];
  }

  function evaluateAcronymGuess(guessValue, answerValue) {
    var guess = String(guessValue || "").toUpperCase();
    var answer = String(answerValue || "").toUpperCase();
    var evaluation = ["absent", "absent", "absent", "absent"];
    var remaining = {};

    for (var i = 0; i < answer.length; i += 1) {
      if (guess.charAt(i) === answer.charAt(i)) {
        evaluation[i] = "correct";
      } else {
        var answerLetter = answer.charAt(i);
        remaining[answerLetter] = (remaining[answerLetter] || 0) + 1;
      }
    }

    for (var j = 0; j < guess.length; j += 1) {
      if (evaluation[j] === "correct") {
        continue;
      }
      var guessLetter = guess.charAt(j);
      if ((remaining[guessLetter] || 0) > 0) {
        evaluation[j] = "present";
        remaining[guessLetter] -= 1;
      }
    }
    return evaluation;
  }

  function evaluationSummary(guess, evaluation) {
    return String(guess || "").split("").map(function (letter, index) {
      return letter + " " + evaluation[index];
    }).join(", ");
  }

  function createGameState(method, previousAnswerKey) {
    return {
      phase: "acronym_playing",
      outcome: null,
      method: method,
      previousAnswerKey: previousAnswerKey || null,
      guesses: [],
      currentGuess: "",
      hints: {
        teacherConditioning: false,
        distributionalObjective: false,
      },
      announcement: "New method selected. Enter a four-letter guess.",
    };
  }

  function submitAcronymGuess(state, rawGuess) {
    if (!state || state.phase !== "acronym_playing") {
      return { accepted: false, state: state, error: "The acronym round is not active." };
    }

    var guess = String(rawGuess == null ? state.currentGuess : rawGuess)
      .toUpperCase()
      .replace(/[^A-Z]/g, "");
    if (!ANSWER_PATTERN.test(guess)) {
      return {
        accepted: false,
        state: Object.assign({}, state, {
          announcement: "Enter exactly four letters before submitting.",
        }),
        error: "Enter exactly four letters before submitting.",
      };
    }

    var evaluation = evaluateAcronymGuess(guess, state.method.answerKey);
    var summary = evaluationSummary(guess, evaluation);
    var solved = guess === state.method.answerKey;
    var guesses = state.guesses.concat([{
      guess: guess,
      evaluation: evaluation,
      summary: summary,
    }]);
    var lost = !solved && guesses.length >= 6;
    var revealTeacher = !solved && guesses.length >= 2;
    var revealObjective = !solved && guesses.length >= 4;
    var newHintMessages = [];

    if (revealTeacher && !state.hints.teacherConditioning) {
      newHintMessages.push("Teacher conditioning hint revealed.");
    }
    if (revealObjective && !state.hints.distributionalObjective) {
      newHintMessages.push("Distributional objective hint revealed.");
    }

    var phase = solved || lost ? "result" : "acronym_playing";
    var outcome = solved ? "acronym_solved" : lost ? "acronym_lost" : null;
    var announcement = summary + ".";
    if (solved) {
      announcement = state.method.displayAcronym + " is correct.";
    } else if (lost) {
      announcement += " Six guesses used. The answer was " + state.method.displayAcronym + ".";
    } else if (newHintMessages.length > 0) {
      announcement += " " + newHintMessages.join(" ");
    }

    return {
      accepted: true,
      solved: solved,
      lost: lost,
      evaluation: evaluation,
      state: Object.assign({}, state, {
        phase: phase,
        outcome: outcome,
        guesses: guesses,
        currentGuess: "",
        hints: {
          teacherConditioning: revealTeacher,
          distributionalObjective: revealObjective,
        },
        announcement: announcement,
      }),
    };
  }

  return {
    parseCsv: parseCsv,
    parseBoolean: parseBoolean,
    normalizeExpansion: normalizeExpansion,
    loadMethodDataFromCsv: loadMethodDataFromCsv,
    selectWeightedMethod: selectWeightedMethod,
    evaluateAcronymGuess: evaluateAcronymGuess,
    evaluationSummary: evaluationSummary,
    createGameState: createGameState,
    submitAcronymGuess: submitAcronymGuess,
  };
});
