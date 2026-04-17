const FIXED_MULTIPLIER = 21;
const AUTO_SWITCH_MS = 220;
const MAX_DIGITS = 12;

const xValueEl = document.getElementById("x-value");
const yValueEl = document.getElementById("y-value");
const resultValueEl = document.getElementById("result-value");
const slotXEl = document.getElementById("slot-x");
const slotYEl = document.getElementById("slot-y");
const padEl = document.getElementById("pad");

const state = {
  x: "",
  y: "",
  phase: "x",
  autoSwitchTimer: null,
};

function appendDigit(currentValue, digit) {
  if (currentValue.length >= MAX_DIGITS) {
    return currentValue;
  }

  if (!currentValue) {
    return digit;
  }

  if (currentValue === "0") {
    return digit === "0" ? "0" : digit;
  }

  return currentValue + digit;
}

function formatResult(value) {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  const abs = Math.abs(value);
  if ((abs > 0 && abs < 1e-9) || abs >= 1e12) {
    return value.toExponential(6).replace("e+", "e");
  }

  return value.toLocaleString("en-US", {
    maximumFractionDigits: 8,
  });
}

function setActivePhase(nextPhase) {
  state.phase = nextPhase;
  slotXEl.classList.toggle("active", nextPhase === "x");
  slotYEl.classList.toggle("active", nextPhase === "y");
}

function updateResult() {
  const xNumber = Number(state.x || 0);
  const yNumber = Number(state.y || 0);

  if (!state.x) {
    resultValueEl.textContent = "0";
    resultValueEl.classList.remove("error");
    return;
  }

  if (!state.y) {
    resultValueEl.textContent = "Enter y";
    resultValueEl.classList.remove("error");
    return;
  }

  if (yNumber === 0) {
    resultValueEl.textContent = "Cannot divide by 0";
    resultValueEl.classList.add("error");
    return;
  }

  const result = (xNumber * FIXED_MULTIPLIER) / yNumber;
  resultValueEl.textContent = formatResult(result);
  resultValueEl.classList.remove("error");
}

function render() {
  xValueEl.textContent = state.x || "0";
  yValueEl.textContent = state.y || "0";
  updateResult();
}

function scheduleAutoSwitchToY() {
  if (state.autoSwitchTimer) {
    clearTimeout(state.autoSwitchTimer);
  }

  state.autoSwitchTimer = window.setTimeout(() => {
    if (state.phase === "x" && state.x) {
      setActivePhase("y");
    }
  }, AUTO_SWITCH_MS);
}

function handleDigit(digit) {
  if (state.phase === "x") {
    state.x = appendDigit(state.x, digit);
    render();
    scheduleAutoSwitchToY();
    return;
  }

  state.y = appendDigit(state.y, digit);
  render();
}

function resetAll() {
  if (state.autoSwitchTimer) {
    clearTimeout(state.autoSwitchTimer);
  }

  state.x = "";
  state.y = "";
  setActivePhase("x");
  render();
}

padEl.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.action === "clear") {
    resetAll();
    return;
  }

  if (button.dataset.digit) {
    handleDigit(button.dataset.digit);
  }
});

slotXEl.addEventListener("click", () => {
  if (state.autoSwitchTimer) {
    clearTimeout(state.autoSwitchTimer);
  }
  setActivePhase("x");
});

slotYEl.addEventListener("click", () => {
  if (!state.x) {
    return;
  }

  if (state.autoSwitchTimer) {
    clearTimeout(state.autoSwitchTimer);
  }
  setActivePhase("y");
});

render();
