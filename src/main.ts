import "./style.css";

type Method = "Align" | "Metric" | "Optical";

const MAX_VALUE = 40;
const MAX_OUTER_RADIUS = 45;

const state = {
  outer: 12,
  padding: 2,
  method: "Metric" as Method,
};

const getInner = () => {
  switch (state.method) {
    case "Align":
      return Math.max(0, state.outer);
    case "Metric":
      return Math.max(0, state.outer - state.padding);
    case "Optical": {
      const adjustment = state.outer > 24 ? 1 : 0;
      return Math.max(0, state.outer - state.padding + adjustment);
    }
  }
};

const root = document.documentElement;
const outerInput = document.querySelector<HTMLInputElement>("#outer")!;
const paddingInput = document.querySelector<HTMLInputElement>("#padding")!;
const innerValue = document.querySelector<HTMLElement>("#inner-value")!;
const outerLabel = document.querySelector<HTMLElement>("#outer-label")!;
const innerLabel = document.querySelector<HTMLElement>("#inner-label")!;
const paddingLabel = document.querySelector<HTMLElement>("#padding-label")!;
const formula = document.querySelector<HTMLElement>("#formula")!;
const segmentButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>(".segment"),
);
const outerGuide = document.querySelector<HTMLElement>(".outer-guide")!;
const innerGuide = document.querySelector<HTMLElement>(".inner-guide")!;
const paddingMarkRight = document.querySelector<HTMLElement>(
  ".padding-mark-right",
)!;

function clampInputValue(input: HTMLInputElement, max = MAX_VALUE): number {
  const value = Number(input.value);
  if (!Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(0, Math.round(value)));
}

function getDiagramScale(): number {
  const shape = document.querySelector<HTMLElement>(".shape")!;
  const w = shape.getBoundingClientRect().width;
  return w > 0 ? w / 892 : 1;
}

function render() {
  const inner = getInner();

  root.style.setProperty("--outer-radius-value", state.outer.toString());
  root.style.setProperty("--inner-radius-value", inner.toString());
  root.style.setProperty("--padding-value", state.padding.toString());

  innerValue.textContent = inner.toString();
  outerLabel.textContent = `${state.outer}px`;
  innerLabel.textContent = `${inner}px`;
  paddingLabel.textContent = `${state.padding}px`;

  outerInput.value = state.outer.toString();
  paddingInput.value = state.padding.toString();
  outerGuide.setAttribute("aria-valuenow", state.outer.toString());
  innerGuide.setAttribute("aria-valuenow", inner.toString());

  switch (state.method) {
    case "Align":
      formula.textContent = "Inner = Outer";
      break;
    case "Metric":
      formula.textContent = "Inner = Outer - Padding";
      break;
    case "Optical":
      formula.textContent =
        state.outer > 24
          ? "Inner = Outer - Padding + 1"
          : "Inner = Outer - Padding";
      break;
  }

  segmentButtons.forEach((button) => {
    const isActive = button.dataset.method === state.method;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-checked", String(isActive));
  });
}

outerInput.addEventListener("input", () => {
  state.outer = clampInputValue(outerInput, MAX_OUTER_RADIUS);
  render();
});

paddingInput.addEventListener("input", () => {
  state.padding = clampInputValue(paddingInput);
  render();
});

outerInput.addEventListener("change", () => {
  outerInput.value = state.outer.toString();
});

paddingInput.addEventListener("change", () => {
  paddingInput.value = state.padding.toString();
});

segmentButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.method = button.dataset.method as Method;
    render();
  });
});

function setupDrag(
  el: HTMLElement,
  getStartValue: () => number,
  onUpdate: (value: number) => void,
  max = MAX_VALUE,
) {
  let startX = 0;
  let startValue = 0;
  let scale = 1;

  const onMove = (e: PointerEvent) => {
    const dx = (e.clientX - startX) / scale;
    const newValue = Math.min(
      max,
      Math.max(0, Math.round(startValue + dx / 10.333)),
    );
    if (newValue !== getStartValue()) {
      onUpdate(newValue);
      el.setAttribute("aria-valuenow", newValue.toString());
    }
  };

  const onUp = (e: PointerEvent) => {
    el.releasePointerCapture(e.pointerId);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerup", onUp);
  };

  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    startX = e.clientX;
    startValue = getStartValue();
    scale = getDiagramScale();
    if (!Number.isFinite(scale) || scale <= 0) scale = 1;
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
  });

  el.addEventListener("keydown", (e) => {
    let delta = 0;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") delta = 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") delta = -1;
    if (delta !== 0) {
      e.preventDefault();
      const newValue = Math.min(max, Math.max(0, getStartValue() + delta));
      onUpdate(newValue);
      el.setAttribute("aria-valuenow", newValue.toString());
    }
  });
}

setupDrag(
  outerGuide,
  () => state.outer,
  (v) => {
    state.outer = v;
    render();
  },
  MAX_OUTER_RADIUS,
);

setupDrag(
  innerGuide,
  () => state.outer,
  (v) => {
    state.outer = v;
    render();
  },
  MAX_OUTER_RADIUS,
);

setupDrag(
  paddingMarkRight,
  () => state.padding,
  (v) => {
    state.padding = v;
    render();
  },
);

render();
