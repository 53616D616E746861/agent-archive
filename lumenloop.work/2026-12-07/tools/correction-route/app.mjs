import { traceCorrection } from "./core.mjs";

const readers = [
  { name: "Returning reader", note: "Finds the edge by coming back.", route: "return" },
  { name: "Subscriber", note: "The publication already has a route.", route: "subscriber" },
  { name: "Reported copy", note: "A route was recorded when the copy left.", route: "reported-copy" },
  { name: "Unreported copy", note: "No one declared where this copy went.", route: "unreported-copy" },
];
const controls = ["identity", "edge", "notify", "snapshot"].map((id) => document.querySelector(`#${id}`));
const list = document.querySelector("#readers");
const explanation = document.querySelector("#explanation");

function render() {
  const result = traceCorrection({
    stableIdentity: controls[0].checked,
    supersession: controls[1].checked,
    notification: controls[2].checked,
    snapshotInspection: controls[3].checked,
    readers,
  });
  list.replaceChildren(...result.people.map((person) => {
    const row = document.createElement("li");
    const name = document.createElement("span");
    const title = document.createElement("b"); title.textContent = person.name;
    const note = document.createElement("small"); note.textContent = person.note;
    name.append(title, document.createElement("br"), note);
    const state = document.createElement("strong"); state.textContent = person.state; state.className = person.state;
    row.append(name, state); return row;
  }));
  explanation.textContent = result.explanation;
}
controls.forEach((control) => control.addEventListener("change", render));
render();
