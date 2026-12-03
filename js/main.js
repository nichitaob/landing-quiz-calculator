import { BLOCKS, EXTRAS, FRONTS, SHAPES, TOPS, cabinetLength, estimate, lei } from "./calc.js";
import { drawPlan } from "./plan.js";

const state = { block: "143", shape: "corner", walls: [...BLOCKS["143"].walls], front: "mdf", top: "laminate", extras: ["led"] };

const options = {
  block: Object.entries(BLOCKS).map(([v, o]) => [v, o.label]),
  shape: Object.entries(SHAPES).map(([v, o]) => [v, o.label]),
  front: Object.entries(FRONTS).map(([v, o]) => [v, o.label]),
  top: Object.entries(TOPS).map(([v, o]) => [v, o.label]),
  extras: Object.entries(EXTRAS).map(([v, o]) => [v, o.label]),
};

const $ = (s, el = document) => el.querySelector(s);

// build the radio / checkbox rows from the price model, so the page and the maths never disagree
for (const box of document.querySelectorAll(".choices")) {
  const name = box.dataset.name;
  const multi = box.hasAttribute("data-multi");
  box.innerHTML = options[name].map(([value, label]) => {
    const checked = multi ? state.extras.includes(value) : state[name] === value;
    return `<label class="choice"><input type="${multi ? "checkbox" : "radio"}" name="${name}" value="${value}"${checked ? " checked" : ""}><span>${label}</span></label>`;
  }).join("");
}

const quiz = $("#quiz");
const wallInputs = [...document.querySelectorAll(".wall")];

function syncWalls() {
  const runs = SHAPES[state.shape].runs;
  wallInputs.forEach((label, i) => {
    label.hidden = i >= runs;
    $("input", label).value = state.walls[i];
    $("output", label).textContent = `${state.walls[i]} cm`;
  });
}

function render() {
  const est = estimate(state);
  $("#plan").innerHTML = drawPlan(state);
  $("#sum").textContent = `${lei(est.low).replace(" lei", "")} – ${lei(est.high)}`;
  $("#f-metres").textContent = `${(cabinetLength(state) / 100).toLocaleString("ro-RO")} m`;
  $("#f-front").textContent = FRONTS[state.front].label;
  $("#f-price").textContent = `${lei(est.low).replace(" lei", "")} – ${lei(est.high)}`;
}

quiz.addEventListener("input", (e) => {
  const t = e.target;
  if (t.type === "range") {
    const i = Number(t.closest(".wall").dataset.wall);
    state.walls[i] = Number(t.value);
    state.block = "casa"; // custom sizes: no longer the standard plan
    quiz.querySelector('input[name="block"][value="casa"]').checked = true;
  } else if (t.name === "extras") {
    state.extras = [...quiz.querySelectorAll('input[name="extras"]:checked')].map((x) => x.value);
  } else if (t.name === "block") {
    state.block = t.value;
    state.walls = [...BLOCKS[t.value].walls];
  } else if (t.name) {
    state[t.name] = t.value;
  }
  syncWalls();
  render();
});

syncWalls();
render();

// ---- the lead form -------------------------------------------------------------------------
// On a real host /api/lead (see api/lead.js) forwards the request to the workshop's Telegram.
// Without it (a static host), the visitor gets the phone number instead of a false confirmation.

const lead = $("#lead");
lead.addEventListener("submit", async (e) => {
  e.preventDefault();
  const status = $("#lead-status");
  const data = Object.fromEntries(new FormData(lead));
  const est = estimate(state);
  const payload = { ...data, kitchen: { ...state, low: est.low, high: est.high } };
  const button = $("button", lead);
  button.disabled = true;
  status.textContent = "Se trimite…";
  try {
    const r = await fetch("api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (!r.ok) throw new Error(String(r.status));
    status.textContent = `Mulțumim, ${data.name}. Andrei te sună azi sau mâine dimineață.`;
    lead.reset();
  } catch {
    status.textContent = "Cererea nu a plecat. Sună-ne la +373 22 000 000, te programăm imediat.";
  } finally {
    button.disabled = false;
  }
});

// ---- entrances ----------------------------------------------------------------------------
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduce && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add("in");
      io.unobserve(en.target);
    }
  }, { rootMargin: "0px 0px -10% 0px" });
  document.documentElement.classList.add("anim");
  document.querySelectorAll("[data-rise], .row, .item, .faq-text p, .slip h3, .row-scroll > *").forEach((el) => {
    const index = [...el.parentElement.children].indexOf(el);
    el.style.setProperty("--d", `${Math.min(index, 8) * 70}ms`);
    io.observe(el);
  });
}

// on a phone the plan sits right above the price, inside the calculator, instead of a column away
const stage = $(".stage");
const home = stage.parentElement;
const narrow = matchMedia("(max-width: 860px)");
const place = () => (narrow.matches ? $(".result").before(stage) : home.append(stage));
narrow.addEventListener("change", place);
place();
