// Docs and changelog. Without this file everything can still be read and opened.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // A link to a version or a tool opens it.
  const open = () => {
    const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView(); }
  };
  addEventListener('hashchange', open);
  $$('.side a[href^="#"]').forEach((a) => a.addEventListener('click', () => setTimeout(open)));
  open();

  // On a phone the list of pages closes after a choice.
  const menu = $('.menu');
  if (menu) $$('a', menu).forEach((a) => a.addEventListener('click', () => { menu.open = false; }));

  // Marks where you are in the list on the left.
  const marks = $$('.side li li a, .side .vers a').map((a) => [a, document.getElementById(a.hash.slice(1))]).filter((m) => m[1]);
  let wait = 0;
  const mark = () => {
    wait = 0;
    let cur = null;
    for (const [a, el] of marks) if (el.offsetParent && el.getBoundingClientRect().top < 160) cur = a;
    if (innerHeight + scrollY > document.documentElement.scrollHeight - 4 && marks.length) cur = [...marks].reverse().find((m) => m[1].offsetParent)?.[0];
    marks.forEach(([a]) => a.classList.toggle('here', a === cur));
  };
  if (marks.length) { addEventListener('scroll', () => { wait ||= setTimeout(mark, 80); }, { passive: true }); mark(); }

  const press = (group, act) => $$('button', group).forEach((b) => {
    b.onclick = () => { $$('button', group).forEach((o) => o.setAttribute('aria-pressed', o === b)); act(b.dataset.k); };
  });
  const hits = $('#hits');

  // Tools: search by word, or by what they do.
  const find = $('#tool-find');
  if (find) {
    find.hidden = false;
    const all = $$('.tool'), q = $('#q'); let kind = '';
    const text = all.map((t) => t.textContent.toLowerCase());
    const run = () => {
      const words = q.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
      all.forEach((t, i) => {
        const k = t.dataset.k, ok = (!kind || k === kind || (kind === 'asks' && k === 'some') || (kind === 'write' && k !== 'read')) && words.every((w) => text[i].includes(w));
        t.hidden = !ok; n += ok;
      });
      $$('.toolset').forEach((s) => { s.hidden = !$('.tool:not([hidden])', s); });
      hits.textContent = n === all.length ? '' : n ? `${n} of ${all.length} tools` : 'No tool has that. Try a shorter word.';
    };
    q.oninput = run; press($('.chips', find), (k) => { kind = k; run(); });
  }

  // Changelog: one kind of change at a time.
  const kinds = $('#kinds');
  if (kinds) {
    kinds.hidden = false;
    const rels = $$('details.rel'), was = rels.map((r) => r.open);
    press(kinds, (k) => {
      let n = 0;
      rels.forEach((r, i) => {
        const parts = $$('.kind', r); let any = !k;
        parts.forEach((p) => { p.hidden = !!k && p.dataset.k !== k; if (k && !p.hidden) { any = true; n += $$(':scope > ul > li', p).length; } });
        r.hidden = !any; r.open = k ? any : was[i];
      });
      const next = $('#next'); if (next) next.hidden = !!k;
      const v = rels.filter((r) => !r.hidden).length;
      hits.textContent = k ? `${n} changes in ${v} version${v === 1 ? '' : 's'}` : '';
    });
  }

  // The policy file follows the boxes you tick.
  const block = $('#block'), policy = $('#policy');
  if (block) {
    block.hidden = false;
    const fill = () => {
      const rules = {};
      $$('input:checked', block).forEach((b) => b.value.split(' ').forEach((t) => { rules[t] = 'deny'; }));
      policy.textContent = JSON.stringify({ rules }, null, 2);
    };
    $$('input', block).forEach((b) => { b.onchange = fill; }); fill();
  }
}
