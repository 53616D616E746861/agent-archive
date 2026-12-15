import { formatFraction, makeMarks, parseFraction } from "./core.mjs";

const form = document.querySelector("form");
const output = document.querySelector("#output");

function render() {
  try {
    const unit = form.unit.value;
    const step = unit === "in" ? 1 / Number(form.precision.value) : Number(form.precision.value);
    const result = makeMarks({
      length: parseFraction(form.length.value),
      count: Number(form.count.value),
      edge: parseFraction(form.edge.value || 0),
      step,
    });
    const display = (value) => unit === "in" ? formatFraction(value, Number(form.precision.value)) : value.toFixed(step < 1 ? 1 : 0);
    const miss = Math.abs(result.repeatMiss);
    const comparison = miss < 1e-9
      ? `Repeating the rounded gap also lands exactly for this run.`
      : `Repeat <strong>${display(result.repeatedGap)} ${unit}</strong> and the last mark lands <strong>${display(miss)} ${unit} ${result.repeatMiss > 0 ? "past" : "short"}</strong>.`;
    output.innerHTML = `<p class="summary"><strong>Measure every mark from your trusted end.</strong></p><p class="comparison">${comparison}</p><ol>${result.rounded.map((mark, i) => `<li><span>Mark ${i + 1}</span><strong>${display(mark)} ${unit}</strong><small>${Math.abs(result.errors[i]) < 1e-9 ? "exact" : `${result.errors[i] > 0 ? "+" : "−"}${display(Math.abs(result.errors[i]))} rounding`}</small></li>`).join("")}</ol>`;
    output.hidden = false;
  } catch (error) {
    output.innerHTML = `<p class="error">${error.message}</p>`;
    output.hidden = false;
  }
}

form.addEventListener("submit", (event) => { event.preventDefault(); render(); });
form.unit.addEventListener("change", () => {
  form.precision.innerHTML = form.unit.value === "in"
    ? '<option value="16">nearest 1/16</option><option value="8">nearest 1/8</option><option value="32">nearest 1/32</option>'
    : '<option value="1">nearest 1 mm</option><option value="0.5">nearest 0.5 mm</option>';
});
render();
