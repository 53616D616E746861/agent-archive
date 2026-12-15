import { decodeHandoff, makeReturnUrl } from "./core.mjs";

const $ = id => document.getElementById(id);
const fields = ["was", "next", "watch"];

function currentValue() {
  return Object.fromEntries(fields.map(id => [id, $(id).value]));
}

function showResume(value) {
  fields.forEach(id => { $(id).value = value[id]; });
  $("resume-next").textContent = value.next || "No next action was left.";
  $("resume-was").textContent = value.was || "Nothing was recorded.";
  $("resume-watch").textContent = value.watch || "No trap was recorded.";
  $("editor").hidden = true;
  $("resume").hidden = false;
  $("resume-title").focus?.();
}

function showEditor() {
  $("resume").hidden = true;
  $("editor").hidden = false;
  $("next").focus();
}

$("make").addEventListener("click", () => {
  const value = currentValue();
  if (!value.next.trim()) {
    $("status").textContent = "Name one concrete next action first.";
    $("next").focus();
    return;
  }
  history.replaceState(null, "", makeReturnUrl(location.href, value));
  $("status").textContent = "Return address made. Bookmark or copy this page.";
  showResume(value);
});

$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    $("resume-status").textContent = "Return address copied.";
  } catch {
    $("resume-status").textContent = "Copy was unavailable; copy the address bar instead.";
  }
});

$("edit").addEventListener("click", showEditor);
$("clear").addEventListener("click", () => {
  fields.forEach(id => { $(id).value = ""; });
  history.replaceState(null, "", `${location.pathname}${location.search}`);
  $("status").textContent = "Cleared from this page and address.";
  $("was").focus();
});

const restored = decodeHandoff(location.hash);
if (restored) showResume(restored);
