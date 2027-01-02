/* the characters: make, name, save, copy and delete them. They live in RATS; every change is saved at once.
   `before` remembers how each one looked when the screen was opened, so Undo can bring it back. `asking`: "Delete?" is on show. */
const before = new Map(), lookNow = r => JSON.stringify(r); let asking = false;
function setRat(o) {
  if (!before.has(RAT)) before.set(RAT, lookNow(RAT)); Object.assign(RAT, o); RAT.mark = marksOf(RAT.mark); saveRat(); R3?.wear(RAT); drawWho(); if ($('chl')) drawChars();
  $('tag').textContent = RAT.name; $('tag').hidden = !RAT.name; $('cst').textContent = ratsKept ? 'Saved' : 'This browser is not keeping changes'; $('cst').className = ratsKept ? '' : 'bad'; $('cundo').disabled = before.get(RAT) === lookNow(RAT);
}
function undoRat() { const b = before.get(RAT); if (b) setRat(JSON.parse(b)); drawTab(); $('cdone').focus(); }
function pickRat(i, force) { if (!RATS[i] || (i === who && !force)) return; who = i; RAT = RATS[i]; asking = false; setRat({}); shown[1] = atHome() ? homeText() : shown[1]; if (atHome()) $('ml').textContent = shown[1]; if (card === 'custom') drawTab(); }
// a new character: a plain rat in random colors, or a copy of the one on show. Its name is the next thing to fill in
function newRat(copy) {
  if (RATS.length >= RATMAX) return; const any = k => { const l = TABS.flatMap(t => t[1]).find(f => f[0] === k)[2]; return valOf(l[Math.floor(Math.random() * l.length)]); };
  const r = copy ? { ...RAT, mark: [...RAT.mark], name: '' } : { ...RAT0, mark: [], fur: any('fur'), shirtC: any('shirtC'), hatC: any('hatC'), pantsC: any('pantsC'), deckC: any('deckC') };
  r.no = madeNo(); RATS.push(r); pickRat(RATS.length - 1); if (card === 'custom') { const t = using === 'pad' ? $('osk').querySelector('button') : $('nmi'); t.focus(); $('opts').querySelector('label').scrollIntoView({ block: 'start' }); }
}
function dropRat() { if (who < 2) return; before.delete(RAT); RATS.splice(who, 1); pickRat(Math.min(who, RATS.length - 1), true); saveRat(RATS[2]); }
// the little portrait on each button, in the character's own colors
const face = r => `<svg viewBox="0 0 40 40" aria-hidden="true" stroke="#23202b" stroke-width="2"><path d="M7 40q0-10 13-10t13 10z" fill="${r.shirt === 'No shirt' ? r.fur : r.shirtC}"/><circle cx="9" cy="13" r="7" fill="${r.fur}"/><circle cx="31" cy="13" r="7" fill="${r.fur}"/><circle cx="9" cy="13" r="3.4" fill="${r.skin}" stroke="none"/><circle cx="31" cy="13" r="3.4" fill="${r.skin}" stroke="none"/><path d="M8 19q0-10 12-10t12 10q0 8-12 15Q8 27 8 19z" fill="${r.fur}"/>${r.hat === 'No hat' ? '' : `<path d="M9 15Q10 4 20 4t11 11z" fill="${r.hatC}"/>`}${r.specs === 'No glasses' ? '<g fill="#23202b" stroke="none"><circle cx="15.5" cy="20" r="2"/><circle cx="24.5" cy="20" r="2"/></g>' : `<path d="M11 18h7.5v4H11zM21.500 18H29v4h-7.500zM18 19h4" fill="${r.specsC}"/>`}<circle cx="20" cy="31" r="2.600" fill="${r.skin}"/></svg>`;
// two rats: a switch. More: arrows to step through them, with the name in the middle
function drawWho() {
  document.querySelectorAll('.who').forEach(w => {
    const many = RATS.length > 2, again = d => [...w.children].find(b => b.dataset.i === d)?.focus();
    w.innerHTML = many ? `<button class="st" data-i="-1" aria-label="Previous character">&#8249;</button><button data-i="all" aria-label="${esc(ratName(RAT))}, character ${who + 1} of ${RATS.length}. See all">${esc(ratName(RAT))}<small>${who + 1} of ${RATS.length}</small></button><button class="st" data-i="1" aria-label="Next character">&#8250;</button>` : RATS.map((r, i) => `<button data-i="${i}" aria-pressed="${i === who}">${esc(ratName(r))}</button>`).join('');
    [...w.children].forEach(b => b.onclick = () => { audio(); const d = b.dataset.i; if (!many) pickRat(+d); else if (d === 'all') return void (card === 'custom' ? setTab(0) : openCustom()); else pickRat((who + +d + RATS.length) % RATS.length); again(d); });
  });
}
drawWho();
const charsHtml = () => `<div class="fl" id="chn"></div><div id="chl" role="group" aria-labelledby="chn"></div><div class="row" id="cha">${asking ? `<b role="alert">Delete ${esc(ratName(RAT))}? This can't be undone.</b><button id="cyes" class="no">Delete</button><button id="cno">Keep</button>` : `<button id="cnew"${RATS.length >= RATMAX ? ' disabled' : ''}>New character</button><button id="ccopy"${RATS.length >= RATMAX ? ' disabled' : ''}>Copy this one</button>${who > 1 ? '<button id="cdel">Delete</button>' : ''}`}</div>`;
function drawChars() {
  $('chn').textContent = RATS.length >= RATMAX ? `Saved characters: ${RATS.length}, the most there can be` : `Saved characters: ${RATS.length}`;
  $('chl').innerHTML = RATS.map((r, i) => `<button data-i="${i}" aria-pressed="${i === who}">${face(r)}<span>${esc(ratName(r))}<em>${r.ride}</em></span></button>`).join('');
  [...$('chl').children].forEach((b, i) => b.onclick = () => { audio(); pickRat(i); const n = $('chl').children[i]; n.focus(); n.scrollIntoView({ block: 'nearest' }); });
}
function wireChars() {
  drawChars(); const ask = on => { audio(); asking = on; drawTab(); $(on ? 'cno' : 'cdel').focus(); };
  if (asking) { $('cno').onclick = () => ask(false); $('cyes').onclick = () => { audio(); dropRat(); const b = $('chl').children[who]; b.focus(); b.scrollIntoView({ block: 'nearest' }); }; return; }
  $('cnew').onclick = () => { audio(); newRat(); }; $('ccopy').onclick = () => { audio(); newRat(true); }; if ($('cdel')) $('cdel').onclick = () => ask(true);
}
