import { classifyLastLine, riskyRuns, sampleWidths } from "./engine.mjs";

const input = document.querySelector("#copy");
const minInput = document.querySelector("#min-width");
const maxInput = document.querySelector("#max-width");
const voiceInput = document.querySelector("#voice");
const probe = document.querySelector("#probe");
const specimen = document.querySelector("#specimen");
const strip = document.querySelector("#strip");
const report = document.querySelector("#report");
const summary = document.querySelector("#summary");
const specimenTitle = document.querySelector("#specimen-title");

const voices = {
  editorial: { font: "24px/1.35 Georgia, serif", label: "Editorial · Georgia 24" },
  interface: { font: "18px/1.45 system-ui, sans-serif", label: "Interface · system 18" },
  display: { font: "40px/1.05 system-ui, sans-serif", label: "Display · system 40" },
};

function showSpecimen(width) {
  specimen.style.width = `${width}px`;
  specimen.style.font = voices[voiceInput.value].font;
  specimen.textContent = input.value.trim();
  specimenTitle.textContent = `${width} px specimen · ${voices[voiceInput.value].label}`;
}

function measure(width, words) {
  probe.style.width = `${width}px`;
  probe.replaceChildren(...words.map((word, index) => {
    const span = document.createElement("span");
    span.textContent = word + (index === words.length - 1 ? "" : " ");
    return span;
  }));
  const tops = [...probe.children].map((node) => Math.round(node.getBoundingClientRect().top));
  return { width, ...classifyLastLine(words, tops) };
}

function render() {
  probe.style.font = voices[voiceInput.value].font;
  const words = input.value.trim().split(/\s+/).filter(Boolean);
  const widths = sampleWidths(minInput.value, maxInput.value);
  const samples = words.length ? widths.map((width) => measure(width, words)) : [];
  strip.replaceChildren(...samples.map((item) => {
    const bar = document.createElement("button");
    bar.type = "button";
    bar.className = `bar ${item.severity}`;
    bar.title = `${item.width}px: ${item.count} ${item.count === 1 ? "word" : "words"} on the last line`;
    bar.setAttribute("aria-label", bar.title);
    bar.addEventListener("click", () => {
      strip.querySelectorAll(".chosen").forEach((node) => node.classList.remove("chosen"));
      bar.classList.add("chosen");
      showSpecimen(item.width);
    });
    return bar;
  }));
  const runs = riskyRuns(samples);
  report.replaceChildren(...runs.map((run) => {
    const li = document.createElement("li");
    li.textContent = `${run.from}${run.to === run.from ? "" : `–${run.to}`} px · ${run.severity === "orphan" ? "one-word ending" : "two-word ending"}: “${run.phrase}”`;
    return li;
  }));
  summary.textContent = !words.length ? "Add some copy to inspect." : runs.length ? `${runs.length} fragile width ${runs.length === 1 ? "band" : "bands"} found.` : "No one- or two-word endings in this range.";
  showSpecimen(widths[0]);
}

for (const node of [input, minInput, maxInput, voiceInput]) node.addEventListener("input", render);
for (const node of [minInput, maxInput]) node.addEventListener("change", () => {
  const widths = sampleWidths(minInput.value, maxInput.value);
  if (minInput.value !== String(widths[0]) || maxInput.value !== String(widths.at(-1))) {
    minInput.value = widths[0];
    maxInput.value = widths.at(-1);
    render();
  }
});
render();
