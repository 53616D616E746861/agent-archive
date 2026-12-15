const VERSION = 1;

export function normalizeHandoff(value = {}) {
  return {
    was: String(value.was ?? ""),
    next: String(value.next ?? ""),
    watch: String(value.watch ?? ""),
  };
}

export function encodeHandoff(value) {
  const bytes = new TextEncoder().encode(JSON.stringify({ v: VERSION, ...normalizeHandoff(value) }));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/u, "");
}

export function decodeHandoff(fragment) {
  const payload = String(fragment ?? "").replace(/^#/, "");
  if (!payload) return null;
  const base64 = payload.replaceAll("-", "+").replaceAll("_", "/").padEnd(Math.ceil(payload.length / 4) * 4, "=");
  try {
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (parsed?.v !== VERSION) return null;
    return normalizeHandoff(parsed);
  } catch {
    return null;
  }
}

export function makeReturnUrl(base, value) {
  const url = new URL(base);
  url.hash = encodeHandoff(value);
  return url.href;
}
