import { comparePolicies, DEFAULT_REPORTS } from "./core.mjs";

const controls = document.querySelector("form");
const cards = document.querySelector("#cards");

function render() {
  const consentToLink = controls.elements.consent.checked;
  const firstReporterStatus = controls.elements.reporter.value;
  const policies = comparePolicies({ consentToLink, firstReporterStatus });
  cards.replaceChildren(...policies.map((policy) => {
    const article = document.createElement("article");
    article.className = policy.id;
    article.innerHTML = `
      <h2>${policy.name}</h2>
      <p class="verdict ${policy.patternVisible ? "found" : "lost"}">${policy.patternVisible ? "Pattern can be assembled" : "Reports remain isolated"}</p>
      <div class="track" aria-label="report timeline">${DEFAULT_REPORTS.map((r) => `<span style="left:${r.month / 12 * 100}%" title="Report ${r.person}, month ${r.month}">${r.person}<small>${r.month}m</small></span>`).join("")}</div>
      <p><strong>${policy.matches.filter((match) => match.usable).length}</strong> usable link${policy.matches.filter((match) => match.usable).length === 1 ? "" : "s"} · <strong>${policy.heldPossibilities}</strong> sealed possibilit${policy.heldPossibilities === 1 ? "y" : "ies"} · <strong>${policy.identityExposure}</strong> person-months held</p>
      <p class="note">${policy.id === "relay" ? "The independent index retains a narrow matching trace; identities stay in the short local files." : policy.id === "long" ? "Continuity comes from keeping each identified file longer." : "Privacy window is short, but later reports cannot find expired predecessors."}</p>`;
    return article;
  }));
}

controls.addEventListener("input", render);
render();
