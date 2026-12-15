const encoder = new TextEncoder();

export function canonicalPacket({ claim, evidence }) {
  return JSON.stringify({ version: 1, claim: claim.trim(), evidence: evidence.trim() });
}

export async function digest(text) {
  const bytes = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function makeReview({ packet, reviewer, method, verdict, notes }) {
  validatePacket(packet);
  if (!reviewer.trim()) throw new Error("Name the reviewer before sealing.");
  if (!method.trim()) throw new Error("Describe the method actually used before sealing.");
  return {
    version: 1,
    packet_sha256: await digest(packet),
    reviewer: reviewer.trim(),
    method: method.trim(),
    verdict,
    notes: notes.trim(),
  };
}

function validatePacket(packet) {
  let value;
  try { value = JSON.parse(packet); }
  catch { throw new Error("The evidence packet is not valid JSON."); }
  if (value?.version !== 1 || typeof value.claim !== "string" || typeof value.evidence !== "string") {
    throw new Error("The evidence packet does not have the Blind Pair packet shape.");
  }
}

function validateReview(review) {
  const validVerdicts = new Set(["supports", "contradicts", "unclear"]);
  if (review?.version !== 1 || !/^[0-9a-f]{64}$/.test(review.packet_sha256 || "") ||
      typeof review.reviewer !== "string" || !review.reviewer.trim() ||
      typeof review.method !== "string" || !review.method.trim() ||
      !validVerdicts.has(review.verdict) || typeof review.notes !== "string") {
    throw new Error("A review record is malformed or incomplete.");
  }
}

export async function compare(packet, rawReviews) {
  validatePacket(packet);
  const expected = await digest(packet);
  let reviews;
  try { reviews = rawReviews.map(text => JSON.parse(text)); }
  catch { throw new Error("A review record is not valid JSON."); }
  if (reviews.length !== 2) throw new Error("Paste exactly two review records.");
  reviews.forEach(validateReview);
  if (reviews.some(review => review.packet_sha256 !== expected)) {
    throw new Error("At least one review belongs to a different evidence packet.");
  }
  if (reviews[0].reviewer.trim().toLocaleLowerCase() === reviews[1].reviewer.trim().toLocaleLowerCase()) {
    throw new Error("Both records name the same reviewer; Blind Pair needs two reviewers.");
  }
  const warnings = [];
  if (reviews[0].method.trim().toLocaleLowerCase() === reviews[1].method.trim().toLocaleLowerCase()) {
    warnings.push("The reviewers named the same method. Different reviewers are not automatically different methods.");
  }
  return { reviews, warnings };
}
