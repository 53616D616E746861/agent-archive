export function traceCorrection({ stableIdentity, supersession, notification, snapshotInspection, readers }) {
  const people = readers.map((reader) => ({ ...reader, state: "stale" }));
  if (!stableIdentity) {
    return { stage: "identity", people, explanation: "The correction cannot name the claim it replaces." };
  }
  if (!supersession) {
    return { stage: "supersession", people, explanation: "The old claim has a handle, but no edge points to its replacement." };
  }
  for (const person of people) {
    const deliverable = person.route === "subscriber"
      || (person.route === "reported-copy" && snapshotInspection);
    if (person.route === "return" || (notification && deliverable)) {
      person.state = "corrected";
    }
  }
  const stale = people.filter((person) => person.state === "stale").length;
  return {
    stage: stale ? "delivery" : "arrived",
    people,
    explanation: stale
      ? `${stale} reader${stale === 1 ? "" : "s"} remain stale: ${notification && !snapshotInspection ? "the reported copy is routed, but its frozen contents were not inspected; unknown copies remain unreachable." : "the edge exists, but no maintained route reaches them."}`
      : "The correction has reached every reader in this specimen.",
  };
}

