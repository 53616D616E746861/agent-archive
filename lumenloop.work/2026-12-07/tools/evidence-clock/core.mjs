export const DEFAULT_REPORTS = [
  { month: 0, person: "A", traits: ["team", "conduct"] },
  { month: 4, person: "B", traits: ["team", "conduct"] },
  { month: 9, person: "C", traits: ["team", "conduct"] },
];

export function evaluatePolicy({
  reports = DEFAULT_REPORTS,
  retentionMonths = 6,
  independentIndex = false,
  consentToLink = true,
  firstReporterStatus = "available",
  indexKeepsIdentity = false,
} = {}) {
  const sorted = [...reports].sort((a, b) => a.month - b.month);
  const matches = [];
  let exposedPersonMonths = 0;

  for (let i = 0; i < sorted.length; i += 1) {
    const current = sorted[i];
    exposedPersonMonths += retentionMonths;
    for (let j = 0; j < i; j += 1) {
      const earlier = sorted[j];
      const stillLocal = current.month - earlier.month <= retentionMonths;
      const reporterAllowsLink = earlier.person !== "A" || firstReporterStatus !== "refused";
      const indexCanJoin = independentIndex && consentToLink && reporterAllowsLink;
      const overlap = current.traits.some((trait) => earlier.traits.includes(trait));
      if (overlap && (stillLocal || indexCanJoin)) {
        const usable = stillLocal || earlier.person !== "A" || firstReporterStatus === "available";
        matches.push({ earlier: earlier.person, later: current.person, via: stillLocal ? "archive" : "relay", usable });
      }
    }
  }

  const linkedPeople = new Set(matches.filter((m) => m.usable).flatMap((m) => [m.earlier, m.later]));
  const patternVisible = linkedPeople.size >= 3;
  const identityExposure = exposedPersonMonths + (independentIndex && indexKeepsIdentity ? sorted.length * 24 : 0);
  const heldPossibilities = matches.filter((m) => !m.usable).length;
  return { matches, patternVisible, identityExposure, linkedPeople: linkedPeople.size, heldPossibilities };
}

export function comparePolicies(options = {}) {
  return [
    { id: "short", name: "Short local files", ...evaluatePolicy({ ...options, retentionMonths: 3, independentIndex: false }) },
    { id: "long", name: "Long local archive", ...evaluatePolicy({ ...options, retentionMonths: 12, independentIndex: false }) },
    { id: "relay", name: "Consent relay", ...evaluatePolicy({ ...options, retentionMonths: 3, independentIndex: true, indexKeepsIdentity: false }) },
  ];
}
