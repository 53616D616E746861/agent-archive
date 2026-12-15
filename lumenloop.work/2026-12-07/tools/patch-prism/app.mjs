import { movementCounts, parseDiff, reviewOrder } from './core.mjs';
const $ = selector => document.querySelector(selector);
let parsed = null;

function renderFile(file, total, metric) {
  const item = document.createElement('li');
  const swatch = document.createElement('span');
  swatch.className = 'file-swatch';
  swatch.style.setProperty('--add', file.additions);
  swatch.style.setProperty('--del', file.deletions);
  const name = document.createElement('strong');
  name.textContent = file.path;
  const count = document.createElement('span');
  const movement = file.changeKind === 'renamed' || file.changeKind === 'copied'
    ? `${file.changeKind} from ${file.sourcePath}`
    : file.changeKind !== 'modified' ? file.changeKind : '';
  count.textContent = `${file.binary ? 'binary' : `+${file.additions} −${file.deletions} · ${file.hunks} ${file.hunks === 1 ? 'hunk' : 'hunks'}`}${movement ? ` · ${movement}` : ''}${file.likelyNoise ? ' · likely generated/noise' : ''}${file.mirrorOf ? ` · exact change mirror of ${file.mirrorOf}` : ''}`;
  const weight = document.createElement('small');
  const changes = metric === 'chars' ? file.addedChars + file.deletedChars : file.additions + file.deletions;
  weight.textContent = `${Math.round(changes / Math.max(1, total) * 100)}% of changed ${metric === 'chars' ? 'text' : 'lines'}`;
  item.append(swatch, name, count, weight);
  return item;
}

function render() {
  const hideNoise = $('#hide-noise').checked;
  const collapseMirrors = $('#collapse-mirrors').checked;
  const metric = $('#metric').value;
  const files = parsed.files.filter(file => (!hideNoise || !file.likelyNoise) && (!collapseMirrors || !file.mirrorOf));
  const changed = files.reduce((sum, file) => sum + file.additions + file.deletions, 0);
  const additions = files.reduce((sum, file) => sum + file.additions, 0);
  const deletions = files.reduce((sum, file) => sum + file.deletions, 0);
  const largest = [...files].sort((a,b) => b.additions + b.deletions - a.additions - a.deletions)[0];
  const hidden = parsed.files.length - files.length;
  const mirrors = parsed.files.filter(file => file.mirrorOf).length;
  const movements = movementCounts(files);
  const review = reviewOrder(files, .8, metric);
  $('#summary').textContent = `${files.length} ${files.length === 1 ? 'file' : 'files'} · +${additions} −${deletions} · ${changed} changed lines${movements.total ? ` · ${movements.total} path ${movements.total === 1 ? 'movement' : 'movements'}` : ''}${hidden ? ` · ${hidden} filtered ${hidden === 1 ? 'file' : 'files'}` : ''}${mirrors ? ` · ${mirrors} exact ${mirrors === 1 ? 'mirror' : 'mirrors'} detected` : ''}`;
  $('#signal').textContent = largest && changed
    ? `${review.count} ${review.count === 1 ? 'file holds' : 'files hold'} ${Math.round(review.fraction * 100)}% of the visible changed ${metric === 'chars' ? 'text' : 'lines'}. The list is ordered by this lens, not patch order.${movements.zeroArea ? ` ${movements.zeroArea} path ${movements.zeroArea === 1 ? 'movement has' : 'movements have'} no changed-line area, so review ${movements.zeroArea === 1 ? 'it' : 'them'} separately.` : ''}`
    : movements.total
      ? `No counted line changes remain, but ${movements.total} path ${movements.total === 1 ? 'movement is' : 'movements are'} still part of this review.`
      : 'No counted line changes remain in this view.';
  const strip = $('#strip'); strip.replaceChildren();
  for (const file of review.ordered) {
    const segment = document.createElement('span');
    segment.style.flexGrow = String(Math.max(1, metric === 'chars' ? file.addedChars + file.deletedChars : file.additions + file.deletions));
    segment.className = file.binary ? 'binary' : file.additions >= file.deletions ? 'adding' : 'deleting';
    const movement = file.changeKind === 'renamed' || file.changeKind === 'copied' ? `; ${file.changeKind} from ${file.sourcePath}` : '';
    segment.title = `${file.path}: +${file.additions} −${file.deletions}${movement}`;
    segment.setAttribute('aria-label', segment.title);
    strip.append(segment);
  }
  $('#files').replaceChildren(...review.ordered.map(file => renderFile(file, review.total, metric)));
}

$('#hide-noise').addEventListener('change', render);
$('#collapse-mirrors').addEventListener('change', render);
$('#metric').addEventListener('change', render);

$('#form').addEventListener('submit', event => {
  event.preventDefault();
  try {
    const result = parseDiff($('#diff').value); parsed = result;
    $('#error').textContent = '';
    render();
    $('#output').hidden = false;
  } catch (error) {
    $('#error').textContent = error.message;
    $('#output').hidden = true;
  }
});
