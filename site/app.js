(() => {
  const STORAGE_KEY = "hoop-count-game-v1";
  const EMPTY_GAME = {
    player: "",
    quarter: 1,
    stats: {
      threes: 0,
      twos: 0,
      freeThrows: 0,
      rebounds: 0,
      assists: 0,
      blocks: 0,
      steals: 0,
    },
  };
  const STAT_KEYS = Object.keys(EMPTY_GAME.stats);
  const REQUIRED_STAT_KEYS = STAT_KEYS.filter((key) => key !== "freeThrows");
  const statusMessage = document.querySelector("#status-message");
  const shareSummary = document.querySelector("#share-summary");
  let state = loadGame();
  let statusTimer;

  function isValidGame(value) {
    return value !== null
      && typeof value === "object"
      && typeof value.player === "string"
      && Number.isInteger(value.quarter)
      && value.quarter >= 1
      && value.quarter <= 4
      && value.stats !== null
      && typeof value.stats === "object"
      && REQUIRED_STAT_KEYS.every((key) => Number.isSafeInteger(value.stats[key]) && value.stats[key] >= 0)
      && (value.stats.freeThrows === undefined
        || (Number.isSafeInteger(value.stats.freeThrows) && value.stats.freeThrows >= 0));
  }

  function loadGame() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === null) return structuredClone(EMPTY_GAME);
      const parsed = JSON.parse(saved);
      if (isValidGame(parsed)) {
        parsed.stats.freeThrows ??= 0;
        return parsed;
      }
      showStatus("Saved game data was invalid. Starting a new game.");
    } catch {
      showStatus("Could not load the saved game. Starting a new game.");
    }
    return structuredClone(EMPTY_GAME);
  }

  function saveGame() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showStatus("Stats changed, but this browser could not save the game.");
    }
  }

  function showStatus(message) {
    statusMessage.textContent = message;
    statusMessage.classList.add("is-visible");
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => statusMessage.classList.remove("is-visible"), 2800);
  }

  function render() {
    const totalPoints = state.stats.threes * 3 + state.stats.twos * 2 + state.stats.freeThrows;
    const doubleDoubleStats = [
      totalPoints,
      state.stats.rebounds,
      state.stats.assists,
      state.stats.blocks,
      state.stats.steals,
    ];
    const hasDoubleDouble = doubleDoubleStats.filter((stat) => stat >= 10).length >= 2;
    document.querySelector("#player-name").value = state.player;
    document.querySelector("#total-points").textContent = totalPoints;
    document.querySelector("#double-double-tag").hidden = !hasDoubleDouble;
    document.querySelector("#three-points").innerHTML = `${state.stats.threes * 3} <small>PTS</small>`;
    document.querySelector("#two-points").innerHTML = `${state.stats.twos * 2} <small>PTS</small>`;
    document.querySelector("#free-throw-points").innerHTML = `${state.stats.freeThrows} <small>PTS</small>`;
    document.querySelector("#rebound-total").textContent = state.stats.rebounds;
    document.querySelector("#assist-total").textContent = state.stats.assists;
    document.querySelector("#block-total").textContent = state.stats.blocks;
    document.querySelector("#steal-total").textContent = state.stats.steals;

    for (const key of STAT_KEYS) {
      const count = document.querySelector(`#${key}-count`);
      count.textContent = state.stats[key];
      count.closest("button").setAttribute(
        "aria-label",
        `${count.closest("button").dataset.label}: ${state.stats[key]}. Tap to add one, hold to remove one.`,
      );
    }

    document.querySelectorAll(".quarter-button").forEach((button) => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.quarter) === state.quarter));
    });
  }

  function changeStat(key, amount) {
    const next = state.stats[key] + amount;
    if (next < 0 || !Number.isSafeInteger(next)) return false;
    state.stats[key] = next;
    saveGame();
    render();
    return true;
  }

  function vibrate() {
    if (typeof navigator.vibrate === "function") navigator.vibrate(15);
  }

  document.querySelectorAll(".stat-button").forEach((button) => {
    let pressTimer;
    let longPressHandled = false;

    button.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      longPressHandled = false;
      pressTimer = setTimeout(() => {
        longPressHandled = changeStat(button.dataset.stat, -1);
        if (longPressHandled) vibrate();
      }, 500);
    });

    const cancelPress = () => clearTimeout(pressTimer);
    button.addEventListener("pointerup", cancelPress);
    button.addEventListener("pointerleave", cancelPress);
    button.addEventListener("pointercancel", cancelPress);
    button.addEventListener("click", (event) => {
      if (longPressHandled) {
        event.preventDefault();
        longPressHandled = false;
        return;
      }
      changeStat(button.dataset.stat, 1);
    });
  });

  document.querySelectorAll(".quarter-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.quarter = Number(button.dataset.quarter);
      saveGame();
      render();
    });
  });

  document.querySelector("#player-name").addEventListener("input", (event) => {
    state.player = event.currentTarget.value;
    saveGame();
  });

  document.querySelector("#reset-button").addEventListener("click", () => {
    if (!window.confirm("Start a new game? This will clear the current player and all stats.")) return;
    state = structuredClone(EMPTY_GAME);
    shareSummary.hidden = true;
    saveGame();
    render();
    showStatus("New game started.");
  });

  function buildSummary() {
    const player = state.player.trim() || "Player";
    const points = state.stats.threes * 3 + state.stats.twos * 2 + state.stats.freeThrows;
    return `${player} — Game stats\n`
      + `PTS ${points} (${state.stats.threes * 3} on 3s, ${state.stats.twos * 2} on 2s, `
      + `${state.stats.freeThrows} on free throws) · `
      + `REB ${state.stats.rebounds} · AST ${state.stats.assists} · `
      + `BLK ${state.stats.blocks} · STL ${state.stats.steals}`;
  }

  async function copySummary(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      shareSummary.hidden = false;
      shareSummary.value = text;
      shareSummary.focus();
      shareSummary.select();
      return document.execCommand("copy");
    } catch {
      shareSummary.hidden = false;
      shareSummary.value = text;
      shareSummary.focus();
      shareSummary.select();
      return false;
    }
  }

  document.querySelector("#share-button").addEventListener("click", async () => {
    const text = buildSummary();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Basketball box score", text });
        showStatus("Box score shared.");
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
        showStatus("Share sheet unavailable. Copying box score instead.");
      }
    }
    const copied = await copySummary(text);
    showStatus(copied
      ? "Box score copied. Paste it into a message."
      : "Copy the selected box score text and paste it into a message.");
  });

  render();
})();
