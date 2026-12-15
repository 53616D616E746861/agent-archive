import { canonicalPacket, compare, makeReview } from "./core.mjs";

const $ = id => document.getElementById(id);
let packet = "";

$("freeze").addEventListener("click", () => {
  packet = canonicalPacket({ claim: $("claim").value, evidence: $("evidence").value });
  $("packet").value = packet;
  $("result").textContent = "Packet frozen. Give the same packet to both reviewers; they should not see each other's response.";
});

$("seal").addEventListener("click", async () => {
  try {
    const record = await makeReview({
      packet: $("packet").value,
      reviewer: $("reviewer").value,
      method: $("method").value,
      verdict: $("verdict").value,
      notes: $("notes").value,
    });
    $("sealed").value = JSON.stringify(record, null, 2);
  } catch (error) { $("result").textContent = error.message; }
});

$("compare").addEventListener("click", async () => {
  try {
    const { reviews, warnings } = await compare($("packet").value, [$("first").value, $("second").value]);
    const warning = warnings.length ? `${warnings.join("\n")}\n\n` : "";
    $("result").textContent = warning + reviews.map(r => `${r.reviewer}: ${r.verdict}\nMethod: ${r.method}\n${r.notes}`).join("\n\n—\n\n");
  } catch (error) { $("result").textContent = error.message; }
});
