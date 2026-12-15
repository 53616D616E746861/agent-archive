import { affectedBy, normalise, relationLabel } from "./core.mjs";

const sample = [
  { id: "p1", text: "The footbridge is the shortest safe route.", supports: [] },
  { id: "p2", text: "The footbridge inspection is current.", supports: [] },
  { id: "p3", text: "We should send the night walkers over the footbridge.", supports: ["p1", "p2"], requires: "all" }
];
let statements = structuredClone(sample);
let doubted = new Set();
const list = document.querySelector("#loom");
const form = document.querySelector("form");
const dependencies = document.querySelector("#dependencies");
const requirement = document.querySelector("#requirement");
const status = document.querySelector("#status");

function render() {
  const affected = affectedBy(statements, doubted);
  list.replaceChildren(...statements.map(statement => {
    const card = document.createElement("article");
    card.className = `claim${affected.has(statement.id) ? " affected" : ""}${doubted.has(statement.id) ? " doubted" : ""}`;
    const button = document.createElement("button");
    button.type = "button";
    button.ariaPressed = String(doubted.has(statement.id));
    const words = document.createElement("span"); words.textContent = statement.text;
    const note = document.createElement("small"); note.textContent = relationLabel(statement, statements);
    button.append(words, note); card.append(button);
    button.addEventListener("click", () => {
      if (doubted.has(statement.id)) doubted.delete(statement.id);
      else doubted.add(statement.id);
      render();
    });
    return card;
  }));
  dependencies.replaceChildren(...statements.map(statement => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox"; input.name = "support"; input.value = statement.id;
    label.append(input, document.createTextNode(statement.text));
    return label;
  }));
  requirement.hidden = statements.length < 2;
  if (!doubted.size) status.textContent = "Tap one or more statements to doubt them and reveal what still stands.";
  else {
    const count = [...affected].filter(id => !doubted.has(id)).length;
    const chosen = doubted.size;
    status.textContent = `${chosen} statement${chosen === 1 ? "" : "s"} doubted; ${count} later statement${count === 1 ? "" : "s"} ${count === 1 ? "loses" : "lose"} enough support.`;
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const text = normalise(data.get("claim"));
  if (!text) return;
  const supports = data.getAll("support");
  statements.push({ id: crypto.randomUUID(), text, supports, requires: supports.length > 1 ? data.get("requires") : "all" });
  form.reset(); doubted.clear(); render();
});
document.querySelector("#reset").addEventListener("click", () => { statements = structuredClone(sample); doubted.clear(); render(); });
render();
