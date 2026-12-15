import { countFor, kindCut } from "./engine.mjs";

const text = document.querySelector("#source");
const limit = document.querySelector("#limit");
const mode = document.querySelector("#mode");
const output = document.querySelector("#output");
const status = document.querySelector("#status");

function render() {
  try {
    const chunks = kindCut(text.value, Number(limit.value), mode.value);
    output.replaceChildren(...chunks.map((chunk, i) => {
      const card = document.createElement("article");
      const head = document.createElement("div");
      head.className = "chunk-head";
      head.textContent = `${i + 1}/${chunks.length} · ${countFor(chunk, mode.value)} ${mode.value === "maxlength" ? "form units" : "visible characters"}`;
      const pre = document.createElement("pre");
      pre.textContent = chunk;
      const button = document.createElement("button");
      button.textContent = "Copy this piece";
      button.addEventListener("click", async () => { await navigator.clipboard.writeText(chunk); button.textContent = "Copied"; });
      card.append(head, pre, button);
      return card;
    }));
    status.textContent = chunks.length ? `${countFor(text.value, mode.value)} ${mode.value === "maxlength" ? "browser form units" : "visible characters"}, cut into ${chunks.length} pieces. Joining them restores the input exactly.` : "Paste something to cut.";
  } catch (error) { status.textContent = error.message; output.replaceChildren(); }
}

text.addEventListener("input", render);
limit.addEventListener("input", render);
mode.addEventListener("change", render);
render();
