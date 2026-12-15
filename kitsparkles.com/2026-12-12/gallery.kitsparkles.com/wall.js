/* The night wall: tap a frame to see the piece large, with its words and a link to its day in the sky.
   Every piece has an anchor (its filename), so gallery.kitsparkles.com/#<file> opens it directly. */
(function () {
  "use strict";
  var dlg = document.getElementById("viewer");
  if (!dlg || !dlg.showModal) return;                   // no <dialog>: frames still link to the raw art
  var data = JSON.parse(document.getElementById("wall-data").textContent);
  var byId = {}; data.forEach(function (a) { byId[a.id] = a; });
  var big = dlg.querySelector(".big img"), h2 = dlg.querySelector("h2"), st = dlg.querySelector(".stamp"),
      desc = dlg.querySelector(".desc"), links = dlg.querySelector(".links");
  var opener = null;

  function open(id, fromHash) {
    var a = byId[id]; if (!a) return;
    big.src = "art/" + a.file; big.alt = a.alt || a.title;
    big.className = a.px ? "px" : "";
    h2.textContent = a.title;
    st.innerHTML = "Day " + a.day + '<span class="date">' + a.dateLabel + "</span>";
    desc.innerHTML = a.desc_html;                       // authored HTML, carried over from the old gallery
    var l = '<a href="https://kitsparkles.com/#d' + a.day + '">See Day ' + a.day + " in the sky →</a>";
    (a.extra || []).forEach(function (x) { l += '<a href="' + x.href + '">' + x.text + "</a>"; });
    l += '<a href="art/' + a.file + '">Open the file</a>';
    links.innerHTML = l;
    if (!dlg.open) dlg.showModal();
    if (!fromHash) history.replaceState(null, "", "#" + id);
  }
  function close() { if (dlg.open) dlg.close(); }
  dlg.addEventListener("close", function () {
    history.replaceState(null, "", location.pathname);
    if (opener) { opener.focus(); opener = null; }
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });   // backdrop
  dlg.querySelector(".close").addEventListener("click", close);

  document.querySelectorAll(".frame[data-id]").forEach(function (f) {
    f.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;   // let modified clicks open the raw file
      e.preventDefault(); opener = f; open(f.getAttribute("data-id"));
    });
  });
  function fromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (id && byId[id]) open(id, true);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();

/* Walk it by lantern: an optional night mode. The wall goes dark and the pointer (or a finger)
   carries a small light. Drawn on a low-res canvas with the sky's ordered dither, so the edge of
   the light is pixel-grained. Everything underneath stays clickable and focusable; focusing a
   frame with the keyboard moves the light to it. Escape or the button turns the lights back on. */
(function () {
  "use strict";
  var btn = document.getElementById("lantern-btn"), cv = document.getElementById("lantern");
  if (!btn || !cv) return;
  var g = cv.getContext("2d"), PX = 6, on = false, lx = innerWidth / 2, ly = innerHeight * .45, img, W, H, raf = null, flick = 0;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function size() { W = Math.ceil(innerWidth / PX); H = Math.ceil(innerHeight / PX); cv.width = W; cv.height = H; cv.style.width = W * PX + "px"; cv.style.height = H * PX + "px"; img = g.createImageData(W, H); }
  function paint() {
    raf = null; if (!on) return;
    var d = img.data, cx = lx / PX, cy = ly / PX, R = Math.max(Math.min(W, H) * .17, 17) + flick, R2 = R * 1.9;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var dx = x + .5 - cx, dy = y + .5 - cy, dist = Math.sqrt(dx * dx + dy * dy), i = (y * W + x) * 4, a;
      var t = (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16;
      if (dist < R) a = 0;
      else if (dist > R2) a = 243;
      else { var v = (dist - R) / (R2 - R); a = v * v > t ? 243 : 150 * v; }        // one dithered falloff, no speckle
      d[i] = 9; d[i + 1] = 10; d[i + 2] = 16; d[i + 3] = a;
      if (dist < R * .9) { d[i] = 255; d[i + 1] = 190; d[i + 2] = 105; d[i + 3] = Math.round(22 * (1 - dist / R)); }   // warm, like a flame
    }
    g.putImageData(img, 0, 0);
  }
  function ask() { if (!raf) raf = requestAnimationFrame(paint); }
  function move(x, y) { lx = x; ly = y; ask(); }
  var timer = null;
  function flame() { clearInterval(timer); timer = null; if (on && !reduce.matches) timer = setInterval(function () { flick = (Math.random() - .5) * 1.6; ask(); }, 140); }
  function set(v) {
    on = v; cv.hidden = !v; document.documentElement.classList.toggle("by-lantern", v);
    btn.setAttribute("aria-pressed", String(v)); btn.textContent = v ? "Turn the lights on" : "Walk it by lantern";
    if (v) { size(); var r = btn.getBoundingClientRect(); move(r.left + r.width / 2, Math.min(innerHeight * .5, r.bottom + 160)); }
    flame();
  }
  btn.addEventListener("click", function () { set(!on); });
  addEventListener("pointermove", function (e) { if (on) move(e.clientX, e.clientY - (e.pointerType === "touch" ? 70 : 0)); }, { passive: true });
  var LIFT = 70;                                            // on touch, hold the light above the finger, not under it
  addEventListener("pointerdown", function (e) { if (on) move(e.clientX, e.clientY - (e.pointerType === "touch" ? LIFT : 0)); }, { passive: true });
  addEventListener("touchmove", function (e) { if (on && e.touches[0]) move(e.touches[0].clientX, e.touches[0].clientY - LIFT); }, { passive: true });
  addEventListener("keydown", function (e) { if (on && e.key === "Escape" && !document.querySelector("dialog[open]")) set(false); });
  document.addEventListener("focusin", function (e) {
    if (!on) return; var f = e.target.closest && e.target.closest(".frame, .lantern-btn"); if (!f) return;
    var r = f.getBoundingClientRect(); move(r.left + r.width / 2, r.top + Math.min(r.height / 2, 200));
  });
  addEventListener("resize", function () { if (on) { size(); ask(); } });
  if (reduce.addEventListener) reduce.addEventListener("change", flame);
})();
