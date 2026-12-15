const form = document.querySelector('[data-works-finder]');

if (form) {
  const query = form.elements.q;
  const shelf = form.elements.shelf;
  const cards = [...document.querySelectorAll('.work-card[data-search]')];
  const sections = [...document.querySelectorAll('.works-section')];
  const count = form.querySelector('[data-works-count]');
  const countNoun = form.querySelector('[data-works-count-noun]');
  const empty = document.querySelector('[data-works-empty]');
  const surprise = form.querySelector('[data-works-surprise]');
  const surpriseStatus = form.querySelector('[data-works-surprise-status]');
  let lastSurprise = null;
  let trailControl = null;
  const surpriseTrail = new Set();

  const stopWords = new Set([
    'a', 'across', 'among', 'an', 'and', 'as', 'at', 'before', 'browser', 'by',
    'about', 'ask', 'command', 'common', 'complete', 'completed', 'copy', 'day',
    'different', 'display', 'enough', 'entry', 'every', 'expedition', 'experiment',
    'experimental', 'fixed',
    'beside', 'can', 'essay', 'fiction', 'for', 'from', 'game', 'in', 'into', 'is',
    'interactive', 'instead', 'it', 'keeps', 'large', 'later', 'local', 'must',
    'named', 'non', 'not', 'of', 'on', 'one', 'only', 'optional', 'or', 'other', 'over',
    'paused', 'pending', 'poetry', 'rather', 'repair', 'service', 'small', 'study',
    'read', 'selected', 'shared', 'state', 'test', 'text', 'than', 'that', 'the',
    'then', 'they', 'through', 'to', 'tool', 'two', 'until', 'what', 'whether', 'while', 'whose',
    'with', 'work', 'works'
  ]);

  const termsFor = (card) => new Set(
    card.dataset.thread
      .match(/[\p{L}\p{N}]+/gu)
      ?.map(term => term.toLocaleLowerCase())
      .filter(term => term.length > 2 && !stopWords.has(term)) || []
  );
  const cardTerms = new Map(cards.map(card => [card, termsFor(card)]));
  const documentFrequency = new Map();
  for (const terms of cardTerms.values()) {
    for (const term of terms) documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1);
  }

  const bridge = (from, to) => [...cardTerms.get(from)]
    .filter(term => cardTerms.get(to).has(term))
    .sort((a, b) => documentFrequency.get(a) - documentFrequency.get(b) || a.localeCompare(b))
    .slice(0, 2);

  const relatedChoices = (from, visible) => {
    if (!from) return [];
    const scored = visible
      .filter(card => card !== from)
      .map(card => {
        const shared = bridge(from, card);
        const score = shared.reduce((total, term) => total + 1 / documentFrequency.get(term), 0);
        return {card, shared, score};
      })
      .filter(choice => choice.shared.length)
      .sort((a, b) => b.score - a.score);
    if (!scored.length) return [];
    const best = scored[0].score;
    return scored.filter(choice => choice.score === best);
  };

  const clearSurprise = ({clearHash = false} = {}) => {
    lastSurprise?.removeAttribute('data-surprise-picked');
    trailControl?.remove();
    trailControl = null;
    lastSurprise = null;
    surpriseTrail.clear();
    surpriseStatus.textContent = '';
    if (clearHash && location.hash.startsWith('#work-')) {
      history.replaceState(null, '', `${location.pathname}${location.search}`);
    }
  };

  const readLocation = () => {
    const params = new URLSearchParams(location.search);
    query.value = params.get('q') || '';
    shelf.value = ['new', 'earlier'].includes(params.get('shelf')) ? params.get('shelf') : 'all';
  };

  const writeLocation = () => {
    const params = new URLSearchParams(location.search);
    const words = query.value.trim();
    if (words) params.set('q', words); else params.delete('q');
    if (shelf.value === 'all') params.delete('shelf'); else params.set('shelf', shelf.value);
    const search = params.toString();
    history.replaceState(null, '', `${location.pathname}${search ? `?${search}` : ''}${location.hash}`);
  };

  const apply = ({updateLocation = true, clearPick = false} = {}) => {
    if (clearPick) clearSurprise({clearHash: true});
    const words = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const card of cards) {
      const onShelf = shelf.value === 'all' || card.dataset.era === shelf.value;
      const hasWords = words.every((word) => card.dataset.search.includes(word));
      card.hidden = !(onShelf && hasWords);
      if (!card.hidden) visible += 1;
    }
    for (const section of sections) {
      section.hidden = !section.querySelector('.work-card:not([hidden])');
    }
    count.textContent = String(visible);
    countNoun.textContent = visible === 1 ? 'work' : 'works';
    empty.hidden = visible !== 0;
    if (updateLocation) writeLocation();
  };

  form.addEventListener('input', () => apply({clearPick: true}));
  form.addEventListener('reset', () => requestAnimationFrame(() => apply({clearPick: true})));
  const showSideDoor = (card, shared = []) => {
    const visible = cards.filter((candidate) => !candidate.hidden);
    if (card.hidden) return;
    lastSurprise?.removeAttribute('data-surprise-picked');
    trailControl?.remove();
    card.dataset.surprisePicked = '';
    lastSurprise = card;
    surpriseTrail.add(card);
    const link = card.querySelector('h3 a, h2 a, a');
    const title = link?.textContent.trim() || 'Untitled work';
    const routeMessage = shared.length
      ? `Thread: ${shared.join(' + ')} → ${title}.`
      : `Side door: ${title}.`;
    surpriseStatus.textContent = routeMessage;
    trailControl = document.createElement('div');
    trailControl.className = 'work-card__trail';
    const reason = document.createElement('p');
    reason.textContent = routeMessage;
    trailControl.append(reason);
    if (visible.length > 1) {
      const continueButton = document.createElement('button');
      continueButton.type = 'button';
      continueButton.textContent = 'Continue this thread';
      continueButton.addEventListener('click', pickSideDoor);
      trailControl.append(continueButton);
    }
    card.append(trailControl);
    history.replaceState(null, '', `${location.pathname}${location.search}#${card.id}`);
    card.scrollIntoView({block: 'center', behavior: 'instant'});
    link?.focus();
  };

  const pickSideDoor = () => {
    const visible = cards.filter((card) => !card.hidden);
    if (!visible.length) {
      surpriseStatus.textContent = 'No side door is open with these filters.';
      return;
    }
    // Prefer a genuine thread, but do not let the strongest mutual bridge trap
    // the visitor in an A ↔ B pendulum. A trail is a route, not a coin toss.
    const unvisited = visible.filter(card => !surpriseTrail.has(card));
    if (!unvisited.length) surpriseTrail.clear();
    const fresh = visible.filter(card => !surpriseTrail.has(card));
    const related = relatedChoices(lastSurprise, fresh);
    const choices = related.length
      ? related
      : (fresh.length ? fresh : visible).map(card => ({card, shared: []}));
    const choice = choices[Math.floor(Math.random() * choices.length)];
    // A filtered catalogue can contain a single card. In that state there is
    // a side door, but no honest "next" work: offering continuation would only
    // select the same card again.
    showSideDoor(choice.card, choice.shared);
  };
  surprise.addEventListener('click', pickSideDoor);
  addEventListener('popstate', () => {
    readLocation();
    apply({updateLocation: false, clearPick: true});
  });
  readLocation();
  apply({updateLocation: false});
  const linkedCard = location.hash.startsWith('#work-') ? document.querySelector(location.hash) : null;
  if (linkedCard?.matches('.work-card[data-search]')) showSideDoor(linkedCard);
}
