import { formatFractionDown, parseLength, planEqualCuts } from "./core.mjs";
const form = document.querySelector("form"), output = document.querySelector("#output");

function render() {
  try {
    const unit = form.unit.value;
    const result = planEqualCuts({ stock: parseLength(form.stock.value), pieces: Number(form.pieces.value), kerf: parseLength(form.kerf.value), trim: parseLength(form.trim.value || 0), mode: form.mode.value });
    const showLoss = (value) => unit === "in" ? formatFractionDown(value, 16) : `${Math.floor(value * 10 + Number.EPSILON) / 10}`;
    const safePiece = unit === "in" ? formatFractionDown(result.pieceLength, 16) : `${Math.floor(result.pieceLength * 10 + Number.EPSILON) / 10}`;
    const exact = unit === "in" ? `${Math.round(result.pieceLength * 1000) / 1000} in exact` : `${Math.round(result.pieceLength * 100) / 100} mm exact`;
    output.innerHTML = `<p class="label">Safe equal piece</p><p class="answer">${safePiece} <span>${unit}</span></p><p class="exact">${exact}; the cut length is rounded down to the nearest ${unit === "in" ? "1/16 in" : "0.1 mm"}, never up past the maximum.</p><div class="ledger"><p><strong>${result.cuts}</strong><span>blade passes</span></p><p><strong>${showLoss(result.kerfLoss)} ${unit}</strong><span>lost to kerf</span></p><p><strong>${showLoss(result.trimLoss)} ${unit}</strong><span>lost to end trim</span></p></div><p class="warning">Measure the piece, not a repeated cut line: every blade pass removes material on one side of the mark.</p>`;
  } catch (error) { output.innerHTML = `<p class="error">${error.message}</p>`; }
}
form.addEventListener("submit", (event) => { event.preventDefault(); render(); });
form.addEventListener("change", render);
render();
