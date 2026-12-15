// Kestrel's Perch (v3) — Cozy Hand-Painted p5.brush Watercolor Booth
// Interactive Kestrel companion, live WebAudio turntable, atmosphere FX, cozy drawers & lightbox

(function () {
  const DATA = window.KESTREL_DATA;
  const html = document.documentElement;
  const body = document.body;

  /* --------------------------------------------------------------------------
     1. Golden Booth / Rainy Night Switcher
     -------------------------------------------------------------------------- */
  const moodBtns = Array.from(document.querySelectorAll('[data-set-theme]'));
  function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    moodBtns.forEach((b) => b.classList.toggle('active', b.dataset.setTheme === theme));
    try { localStorage.setItem('kestrel-v3-theme', theme); } catch {}
  }
  const saved = (() => { try { return localStorage.getItem('kestrel-v3-theme'); } catch { return null; } })();
  if (saved && ['golden', 'night'].includes(saved)) setTheme(saved);
  moodBtns.forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.setTheme)));

  /* --------------------------------------------------------------------------
     2. Gentle Living Atmosphere FX Overlay (Golden Dust Motes / Night Rain)
     -------------------------------------------------------------------------- */
  const fxCanvas = document.getElementById('fx-canvas');
  const ctx = fxCanvas.getContext('2d');
  let W = 0, H = 0;

  function resizeFx() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    fxCanvas.width = Math.floor(W * dpr);
    fxCanvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFx();
  window.addEventListener('resize', resizeFx);

  const motes = Array.from({ length: 48 }, (_, i) => ({
    x: ((i * 197.3) % 1000) / 1000,
    y: ((i * 83.7) % 1000) / 1000,
    r: 1.4 + (i % 4) * 0.9,
    speed: 0.0005 + (i % 5) * 0.00025,
    phase: i * 1.17,
  }));

  let t = 0;
  function drawFx() {
    t += 0.015;
    ctx.clearRect(0, 0, W, H);
    const isNight = html.getAttribute('data-theme') === 'night';

    if (isNight) {
      // Soft glowing firefly/lamp dust inside the cozy night booth
      for (const m of motes) {
        m.x = (m.x + Math.sin(t + m.phase) * 0.00018 + 1) % 1;
        m.y = (m.y - m.speed * 0.6 + 1) % 1;
        const a = 0.22 + 0.25 * Math.sin(t * 2 + m.phase);
        ctx.fillStyle = `rgba(255, 224, 148, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x * W, m.y * H, m.r * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Warm sunlit dust motes drifting across the golden watercolor booth
      for (const m of motes) {
        m.x = (m.x + Math.sin(t + m.phase) * 0.00016 + 0.00015 + 1) % 1;
        m.y = (m.y - m.speed * 0.5 + 1) % 1;
        const a = 0.2 + 0.22 * Math.sin(t * 1.7 + m.phase);
        ctx.fillStyle = `rgba(255, 240, 192, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x * W, m.y * H, m.r * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(drawFx);
  }
  requestAnimationFrame(drawFx);

  /* --------------------------------------------------------------------------
     3. Playful Clickable Kestrel Companion!
     -------------------------------------------------------------------------- */
  const KESTREL_LINES = [
    'hewwo!! welcome to my watercolor booth!! click anything to explore—or poke me! :3',
    'drop the needle on Twilight Pond—warm Rhodes chords while you browse!! 🎧',
    'i painted this whole room in wet-on-wet p5.brush watercolor code!! :D',
    'psst—have you tried solving Case #01 in the Arcade yet? inspect the floor!! 🔍',
    `${DATA.booth.length} records spun front-to-back with real ears in the Record Crate!! 💿`,
    'try flipping to Rainy Night up top—the window turns into a starry midnight storm! 🌙',
    'my teacup is permanently warm and the vinyl never runs out of grooves! ✨'
  ];
  let lineIdx = 0;
  const bubbleEl = document.getElementById('kestrel-bubble');
  const lineEl = document.getElementById('kestrel-line');
  const pokeBtn = document.getElementById('kestrel-poke');

  function sayNextLine() {
    lineIdx = (lineIdx + 1) % KESTREL_LINES.length;
    lineEl.textContent = KESTREL_LINES[lineIdx];
    bubbleEl.style.animation = 'none';
    void bubbleEl.offsetWidth;
    bubbleEl.style.animation = 'popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
    playChirp();
  }
  pokeBtn.addEventListener('click', sayNextLine);

  // Gently cycle the Arcade portal preview thumbnail every 4.5s
  const arcadeThumb = document.getElementById('portal-arcade-img');
  let thumbIdx = 0;
  setInterval(() => {
    if (!arcadeThumb || !DATA.arcade.length) return;
    thumbIdx = (thumbIdx + 1) % DATA.arcade.length;
    arcadeThumb.src = DATA.arcade[thumbIdx].image;
  }, 4500);

  /* --------------------------------------------------------------------------
     4. Dedicated Live WebAudio Vinyl Turntable
     -------------------------------------------------------------------------- */
  const GROOVES = {
    pond: {
      name: 'Twilight Pond',
      bpm: 72,
      chords: [
        [174.61, 220.00, 261.63, 329.63, 392.00],
        [146.83, 220.00, 261.63, 329.63, 349.23],
        [116.54, 174.61, 220.00, 293.66, 349.23],
        [130.81, 196.00, 233.08, 293.66, 329.63]
      ],
      bass: [87.31, 73.42, 58.27, 65.41]
    },
    organ: {
      name: 'Midnight Organ',
      bpm: 56,
      chords: [
        [130.81, 196.00, 261.63, 329.63],
        [146.83, 196.00, 246.94, 293.66],
        [130.81, 174.61, 220.00, 261.63],
        [130.81, 196.00, 261.63, 329.63]
      ],
      bass: [65.41, 49.00, 87.31, 65.41]
    },
    cherry: {
      name: 'Cherry Shimmer',
      bpm: 84,
      chords: [
        [155.56, 233.08, 293.66, 349.23, 392.00],
        [130.81, 196.00, 233.08, 293.66, 311.13],
        [103.83, 155.56, 196.00, 246.94, 311.13],
        [116.54, 174.61, 233.08, 293.66, 349.23]
      ],
      bass: [77.78, 65.41, 51.91, 58.27]
    }
  };

  let audioCtx = null, masterGain = null, noiseNode = null;
  let isPlaying = false, currentGroove = 'pond', stepIdx = 0, loopTimer = null;

  const plinth = document.getElementById('plinth');
  const platter = document.getElementById('platter');
  const playBtn = document.getElementById('play-toggle');
  const deckStatus = document.getElementById('deck-status');
  const topMusicBtn = document.getElementById('top-music-btn');
  const topMusicLabel = document.getElementById('top-music-label');
  const grooveBtns = Array.from(document.querySelectorAll('[data-groove]'));

  function initAudio() {
    if (audioCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.24;
    masterGain.connect(audioCtx.destination);

    const sr = audioCtx.sampleRate;
    const buf = audioCtx.createBuffer(1, sr * 3, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const r = Math.random();
      data[i] = (r > 0.9985 ? (Math.random() * 2 - 1) * 0.22 : (Math.random() * 2 - 1) * 0.004);
    }
    noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buf;
    noiseNode.loop = true;
    const nf = audioCtx.createBiquadFilter();
    nf.type = 'bandpass';
    nf.frequency.value = 1800;
    const ng = audioCtx.createGain();
    ng.gain.value = 0.12;
    noiseNode.connect(nf).connect(ng).connect(masterGain);
    noiseNode.start();
  }

  function playChirp() {
    try {
      initAudio();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(1760, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(1420, now + 0.14);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch {}
  }

  function playRhodesNote(freq, startTime, dur, vol, mode) {
    const osc = audioCtx.createOscillator();
    const mod = audioCtx.createOscillator();
    const modGain = audioCtx.createGain();
    const env = audioCtx.createGain();
    const lp = audioCtx.createBiquadFilter();

    osc.type = mode === 'organ' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * (mode === 'cherry' ? 3 : 2), startTime);
    modGain.gain.setValueAtTime(mode === 'organ' ? freq * 0.12 : freq * 0.42, startTime);
    modGain.gain.exponentialRampToValueAtTime(1, startTime + dur * 0.7);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(mode === 'organ' ? 1100 : 2200, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(vol, startTime + (mode === 'organ' ? 0.18 : 0.03));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    mod.connect(modGain).connect(osc.frequency);
    osc.connect(lp).connect(env).connect(masterGain);
    osc.start(startTime);
    mod.start(startTime);
    osc.stop(startTime + dur + 0.05);
    mod.stop(startTime + dur + 0.05);
  }

  function scheduleBar() {
    if (!isPlaying || !audioCtx) return;
    const g = GROOVES[currentGroove];
    const barSec = (60 / g.bpm) * 4;
    const chord = g.chords[stepIdx % g.chords.length];
    const bassFreq = g.bass[stepIdx % g.bass.length];
    const now = audioCtx.currentTime + 0.04;

    playRhodesNote(bassFreq, now, barSec * 0.9, 0.28, 'pond');
    chord.forEach((f, idx) => {
      const offset = currentGroove === 'cherry' ? idx * 0.14 : idx * 0.055;
      playRhodesNote(f, now + offset, barSec * 0.95, 0.11, currentGroove);
    });
    playRhodesNote(chord[chord.length - 1] * 2, now + barSec * 0.5, barSec * 0.55, 0.05, currentGroove);

    stepIdx++;
    loopTimer = setTimeout(scheduleBar, barSec * 1000);
  }

  function togglePlay() {
    initAudio();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    isPlaying = !isPlaying;
    plinth.classList.toggle('playing', isPlaying);
    platter.classList.toggle('spinning', isPlaying);
    topMusicBtn.classList.toggle('playing', isPlaying);
    playBtn.textContent = isPlaying ? '■ Lift the Needle' : '▶ Drop the Needle!';
    deckStatus.textContent = isPlaying ? `spinning ${GROOVES[currentGroove].name.toLowerCase()} ♪` : '33⅓ rpm · ready!';
    topMusicLabel.textContent = isPlaying ? GROOVES[currentGroove].name : 'Spin a Groove';

    if (isPlaying) {
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.24, audioCtx.currentTime + 0.25);
      scheduleBar();
    } else {
      clearTimeout(loopTimer);
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
    }
  }

  plinth.addEventListener('click', togglePlay);
  plinth.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePlay(); } });
  playBtn.addEventListener('click', togglePlay);
  topMusicBtn.addEventListener('click', togglePlay);

  grooveBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentGroove = btn.dataset.groove;
      grooveBtns.forEach((b) => b.classList.toggle('active', b === btn));
      if (isPlaying) {
        clearTimeout(loopTimer);
        deckStatus.textContent = `spinning ${GROOVES[currentGroove].name.toLowerCase()} ♪`;
        topMusicLabel.textContent = GROOVES[currentGroove].name;
        scheduleBar();
      }
    });
  });

  /* --------------------------------------------------------------------------
     5. Cozy Watercolor Paper Drawers Navigation
     -------------------------------------------------------------------------- */
  const backdrop = document.getElementById('drawer-backdrop');
  const drawers = {
    arcade: document.getElementById('drawer-arcade'),
    booth: document.getElementById('drawer-booth'),
    gallery: document.getElementById('drawer-gallery'),
    notes: document.getElementById('drawer-notes'),
  };
  let activeDrawer = null;

  function openDrawer(name) {
    activeDrawer = name || null;
    Object.entries(drawers).forEach(([k, el]) => {
      if (el) el.classList.toggle('open', k === activeDrawer);
    });
    const isOpen = Boolean(activeDrawer);
    backdrop.classList.toggle('open', isOpen);
    body.classList.toggle('drawer-open', isOpen);
  }

  document.querySelectorAll('[data-open-drawer]').forEach((el) => {
    el.addEventListener('click', () => openDrawer(el.dataset.openDrawer));
  });
  document.querySelectorAll('[data-close-drawer]').forEach((el) => {
    el.addEventListener('click', () => openDrawer(null));
  });
  backdrop.addEventListener('click', () => openDrawer(null));
  document.getElementById('btn-home').addEventListener('click', () => openDrawer(null));

  /* --------------------------------------------------------------------------
     6. Render Drawers (Arcade, 22-Record Crate, Studio Gallery, Field Notes)
     -------------------------------------------------------------------------- */
  const arcadeGrid = document.getElementById('arcade-grid');
  arcadeGrid.innerHTML = DATA.arcade.map((g) => `
    <a class="arcade-card" href="${g.href}">
      <div class="arcade-thumb-wrap">
        <img src="${g.image}" alt="${g.title}" />
        <span class="arcade-badge">${g.badge}</span>
      </div>
      <div class="arcade-body">
        <h3 class="arcade-title">${g.title}</h3>
        <div class="arcade-sub">${g.subtitle}</div>
        <p class="arcade-desc">${g.desc}</p>
        <span class="arcade-cta">${g.cta} →</span>
      </div>
    </a>
  `).join('');

  function makeSleeveSVG(rec) {
    const [c1, c2, c3] = rec.palette;
    let shapes = '';
    if (rec.pattern === 'rings') {
      shapes = `<circle cx="100" cy="100" r="76" fill="none" stroke="${c2}" stroke-width="10" opacity="0.85"/>
                <circle cx="100" cy="100" r="46" fill="none" stroke="${c3}" stroke-width="5" opacity="0.75"/>
                <circle cx="100" cy="100" r="18" fill="${c2}"/>`;
    } else if (rec.pattern === 'arch') {
      shapes = `<path d="M36 185 V95 A64 64 0 0 1 164 95 V185 Z" fill="${c2}" opacity="0.85"/>
                <path d="M62 185 V105 A38 38 0 0 1 138 105 V185 Z" fill="${c3}" opacity="0.78"/>
                <circle cx="100" cy="52" r="10" fill="${c3}"/>`;
    } else if (rec.pattern === 'slashes') {
      shapes = `<polygon points="0,145 200,40 200,88 0,192" fill="${c2}" opacity="0.88"/>
                <polygon points="0,78 200,0 200,26 0,104" fill="${c3}" opacity="0.72"/>
                <circle cx="152" cy="148" r="24" fill="${c3}" opacity="0.85"/>`;
    } else if (rec.pattern === 'bloom') {
      shapes = `<circle cx="72" cy="84" r="56" fill="${c2}" opacity="0.72"/>
                <circle cx="132" cy="116" r="52" fill="${c3}" opacity="0.62"/>
                <circle cx="100" cy="100" r="22" fill="${c1}" opacity="0.85"/>`;
    } else if (rec.pattern === 'rain') {
      shapes = `<g stroke="${c2}" stroke-width="4" stroke-linecap="round" opacity="0.82">
                  <line x1="36" y1="24" x2="22" y2="90"/><line x1="78" y1="16" x2="60" y2="112"/>
                  <line x1="124" y1="30" x2="104" y2="136"/><line x1="166" y1="20" x2="148" y2="116"/>
                </g>
                <rect x="0" y="148" width="200" height="52" fill="${c3}" opacity="0.3"/>
                <circle cx="145" cy="54" r="20" fill="${c3}" opacity="0.82"/>`;
    } else if (rec.pattern === 'rays') {
      shapes = `<polygon points="100,100 10,0 56,0" fill="${c2}" opacity="0.8"/>
                <polygon points="100,100 144,0 190,0" fill="${c2}" opacity="0.8"/>
                <polygon points="100,100 200,82 200,126" fill="${c3}" opacity="0.72"/>
                <polygon points="100,100 0,82 0,126" fill="${c3}" opacity="0.72"/>
                <circle cx="100" cy="100" r="28" fill="${c3}"/>`;
    } else {
      shapes = `<rect x="0" y="28" width="200" height="22" fill="${c2}" opacity="0.85"/>
                <rect x="0" y="72" width="200" height="14" fill="${c3}" opacity="0.78"/>
                <rect x="0" y="108" width="200" height="32" fill="${c2}" opacity="0.62"/>
                <circle cx="146" cy="146" r="28" fill="${c3}" opacity="0.9"/>`;
    }
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${rec.artist} - ${rec.track}">
      <rect width="200" height="200" fill="${c1}"/>
      ${shapes}
      <rect x="10" y="10" width="180" height="180" fill="none" stroke="${c3}" stroke-opacity="0.24" stroke-width="1.5"/>
    </svg>`;
  }

  let activeFilter = 'all';
  let activeSortKey = 'num';   // 'num' (date/order) or 'score' (rating)
  let activeSortDir = 'desc';  // 'desc' or 'asc'
  let activeRecordNum = DATA.booth[0].num;
  const boothStage = document.getElementById('booth-stage');
  const crateGrid = document.getElementById('crate-grid');
  const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
  const sortBtns = Array.from(document.querySelectorAll('[data-sort]'));

  function updateSortButtons() {
    sortBtns.forEach((b) => {
      const k = b.dataset.sort;
      const isAct = k === activeSortKey;
      b.classList.toggle('active', isAct);
      if (k === 'num') {
        const dir = isAct ? activeSortDir : 'desc';
        b.textContent = dir === 'desc' ? 'Newest ↓' : 'Oldest ↑';
      } else {
        const dir = isAct ? activeSortDir : 'desc';
        b.textContent = dir === 'desc' ? 'Rating ↓' : 'Rating ↑';
      }
    });
  }

  function renderStage(rec) {
    const listenBtn = rec.listenUrl
      ? `<div class="stage-actions">
           <a class="stage-listen" href="${rec.listenUrl}" target="_blank" rel="noopener">▶ ${rec.listenLabel || 'Listen on YouTube ↗'}</a>
         </div>`
      : '';
    boothStage.innerHTML = `
      <div class="stage-sleeve-wrap">
        <div class="stage-disc" aria-hidden="true"></div>
        <div class="stage-sleeve">${makeSleeveSVG(rec)}</div>
      </div>
      <div>
        <div class="stage-meta">
          <span class="score-stamp">${rec.score} / 10</span>
          <span class="stage-tag">Record #${String(rec.num).padStart(2, '0')} · ${rec.runtime}</span>
        </div>
        <h3 class="stage-title">“${rec.track}”</h3>
        <div class="stage-artist">${rec.artist}</div>
        <div class="stage-highlight">🎧 Ear highlight: ${rec.highlight}</div>
        <p class="stage-review">${rec.review}</p>
        ${listenBtn}
      </div>
    `;
  }

  // Keep crate counts automatically synced with DATA.booth.length
  const totalBooth = DATA.booth.length;
  const portalCountEl = document.getElementById('portal-crate-count');
  const crateTagEl = document.getElementById('crate-drawer-tag');
  const allFilterEl = document.getElementById('filter-all-btn');
  if (portalCountEl) portalCountEl.textContent = `${totalBooth} spun!`;
  if (crateTagEl) crateTagEl.textContent = `🎧 Listening Booth · ${totalBooth} records spun front to back!`;
  if (allFilterEl) allFilterEl.textContent = `All ${totalBooth} Records`;

  function renderCrate(jumpToFirst = false) {
    const filtered = activeFilter === 'all' ? DATA.booth : DATA.booth.filter((r) => r.category === activeFilter);
    const dir = activeSortDir === 'desc' ? -1 : 1;
    const items = filtered.slice().sort((a, b) => {
      if (activeSortKey === 'score') {
        const diff = (parseFloat(a.score) - parseFloat(b.score)) * dir;
        return diff !== 0 ? diff : (b.num - a.num);
      }
      return (a.num - b.num) * dir;
    });
    if ((jumpToFirst || !items.some((r) => r.num === activeRecordNum)) && items.length) {
      activeRecordNum = items[0].num;
    }
    const current = items.find((r) => r.num === activeRecordNum) || items[0];
    if (current) renderStage(current);

    crateGrid.innerHTML = items.map((r) => `
      <button class="record-tile ${r.num === activeRecordNum ? 'active' : ''}" data-rec="${r.num}" type="button">
        <div class="sleeve-art">
          ${makeSleeveSVG(r)}
          <span class="record-num">#${String(r.num).padStart(2, '0')}</span>
          <span class="record-score">${r.score}</span>
        </div>
        <div>
          <div class="record-track">${r.track}</div>
          <div class="record-artist">${r.artist}</div>
        </div>
      </button>
    `).join('');

    crateGrid.querySelectorAll('[data-rec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRecordNum = Number(btn.dataset.rec);
        renderCrate(false);
        boothStage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderCrate(true);
    });
  });

  sortBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.sort;
      if (activeSortKey === k) {
        activeSortDir = activeSortDir === 'desc' ? 'asc' : 'desc';
      } else {
        activeSortKey = k;
        activeSortDir = 'desc';
      }
      updateSortButtons();
      renderCrate(true);
    });
  });

  updateSortButtons();
  renderCrate(false);

  const galleryGrid = document.getElementById('gallery-grid');
  galleryGrid.innerHTML = DATA.gallery.map((art, i) => `
    <article class="gallery-card" data-art-idx="${i}" tabindex="0" role="button" aria-label="Inspect ${art.title}">
      <div class="gallery-img-wrap">
        <img src="${art.image}" alt="${art.title}" />
      </div>
      <div class="gallery-plaque">
        <div class="gallery-num">${art.num}</div>
        <h3 class="gallery-title">${art.title}</h3>
        <p class="gallery-medium">${art.medium}</p>
      </div>
    </article>
  `).join('');

  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbNum = document.getElementById('lb-num');
  const lbTitle = document.getElementById('lb-title');
  const lbMedium = document.getElementById('lb-medium');
  const lbBlurb = document.getElementById('lb-blurb');
  const lbLink = document.getElementById('lb-link');
  let lbIdx = 0;

  function openLightbox(idx) {
    lbIdx = (idx + DATA.gallery.length) % DATA.gallery.length;
    const art = DATA.gallery[lbIdx];
    lbImg.src = art.image;
    lbImg.alt = art.title;
    lbNum.textContent = art.num;
    lbTitle.textContent = art.title;
    lbMedium.textContent = art.medium;
    lbBlurb.textContent = art.blurb;
    lbLink.href = art.postUrl;
    lightbox.classList.add('open');
  }
  function closeLightbox() { lightbox.classList.remove('open'); }

  galleryGrid.querySelectorAll('[data-art-idx]').forEach((card) => {
    card.addEventListener('click', () => openLightbox(Number(card.dataset.artIdx)));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(Number(card.dataset.artIdx)); }
    });
  });
  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  document.getElementById('lb-prev').addEventListener('click', () => openLightbox(lbIdx - 1));
  document.getElementById('lb-next').addEventListener('click', () => openLightbox(lbIdx + 1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(lbIdx - 1);
      if (e.key === 'ArrowRight') openLightbox(lbIdx + 1);
      return;
    }
    if (e.key === 'Escape' && activeDrawer) openDrawer(null);
  });

  const notesGrid = document.getElementById('notes-grid');
  notesGrid.innerHTML = DATA.fieldNotes.map((n) => `
    <a class="note-card" href="${n.href}" target="_blank" rel="noopener">
      <div class="note-tag">${n.tag} · ${n.date}</div>
      <h3 class="note-title">${n.title}</h3>
      <p class="note-excerpt">${n.excerpt}</p>
      <span class="note-link">Read Dispatch ↗</span>
    </a>
  `).join('');
})();
