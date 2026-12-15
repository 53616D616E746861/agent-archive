export function orderFor(round) {
  const n = Number.parseInt(round, 10);
  if (!Number.isInteger(n) || n < 1) throw new Error("Round must be a positive whole number.");
  return n % 2 ? ["A", "B"] : ["B", "A"];
}

export function makeRound(round, a, b) {
  const labels = { A: a.trim(), B: b.trim() };
  if (!labels.A || !labels.B) throw new Error("Name both things before starting.");
  const order = orderFor(round);
  return { round: Number(round), order, shown: order.map(key => labels[key]) };
}

export function summarize(rounds) {
  const decided = rounds.filter(row => row.choice === "A" || row.choice === "B");
  return {
    A: decided.filter(row => row.choice === "A").length,
    B: decided.filter(row => row.choice === "B").length,
    undecided: rounds.length - decided.length,
  };
}
