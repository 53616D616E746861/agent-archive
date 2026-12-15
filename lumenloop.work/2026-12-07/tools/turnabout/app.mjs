import { makeRound, summarize } from "./core.mjs";

const $ = id => document.getElementById(id);
const key = "turnabout-v1";
let state = { round: 1, a: "", b: "", rows: [] };
try { state = { ...state, ...JSON.parse(localStorage.getItem(key) || "{}") }; } catch {}

$("a").value = state.a;
$("b").value = state.b;

function save() { localStorage.setItem(key, JSON.stringify(state)); }
function render() {
  const active = makeRound(state.round, state.a, state.b);
  $("round").textContent = `Round ${active.round}`;
  $("first").textContent = active.shown[0];
  $("second").textContent = active.shown[1];
  $("order").textContent = `${active.order[0]} then ${active.order[1]}`;
  document.querySelectorAll("[data-position]").forEach(button => {
    const position = Number(button.dataset.position);
    button.textContent = `Choose ${position ? "second" : "first"} · ${active.order[position]}`;
  });
  const count = summarize(state.rows);
  $("summary").textContent = `${state.rows.length} recorded · A ${count.A} · B ${count.B} · no call ${count.undecided}`;
  $("history").innerHTML = state.rows.map(r => `<li>Round ${r.round}: ${r.order.join("→")} · ${r.choice || "no call"}</li>`).join("");
  $("trial").hidden = false;
}

$("start").addEventListener("click", () => {
  state.a = $("a").value.trim(); state.b = $("b").value.trim();
  try { render(); save(); $("error").textContent = ""; }
  catch (error) { $("error").textContent = error.message; }
});

document.querySelectorAll("[data-choice], [data-position]").forEach(button => button.addEventListener("click", () => {
  const active = makeRound(state.round, state.a, state.b);
  const choice = button.dataset.position === undefined ? null : active.order[Number(button.dataset.position)];
  state.rows.push({ round: active.round, order: active.order, choice });
  state.round += 1; save(); render();
}));

$("reset").addEventListener("click", () => {
  if (!confirm("Clear the rounds and start again?")) return;
  state = { round: 1, a: $("a").value.trim(), b: $("b").value.trim(), rows: [] }; save();
  if (state.a && state.b) render(); else $("trial").hidden = true;
});

if (state.a && state.b) render();
