// Pippin site. Everything on the pages can be read without this file.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  // Turns sections into tabs: arrow keys, Home and End move between them.
  const tabs = (bar, panels, pick) => {
    bar.setAttribute('role', 'tablist');
    const buttons = panels.map((p) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab ' + (p.dataset.app || ''); b.id = p.id + '-tab';
      b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', p.id);
      const g = $('h3 .glyph', p); if (g) b.append(g.cloneNode(true));
      b.append($('h3', p).textContent.trim());
      p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
      bar.append(b); return b;
    });
    const show = (i, focus) => {
      buttons.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; panels[n].hidden = n !== i; });
      if (focus) buttons[i].focus();
      pick?.(panels[i], i);
    };
    buttons.forEach((b, i) => {
      b.onclick = () => show(i);
      b.onkeydown = (e) => {
        const n = buttons.length, to = { ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i + n - 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); show(to, true); }
      };
    });
    show(0);
    return show;
  };

  // The tour, and the bird that suggests what to ask.
  const strips = $$('.strip');
  if (strips.length) {
    let ready = false;
    const show = tabs($('#tour-tabs'), strips, (p) => { p.classList.remove('pop'); if (ready) { void p.offsetWidth; p.classList.add('pop'); } });
    ready = true;
    const bird = $('#bird'), ask = $('#ask'), see = $('#see');
    let at = 0;
    $('#tip').hidden = false; bird.disabled = false;
    bird.onclick = () => {
      at = (at + 1) % strips.length;
      ask.textContent = $('.say', strips[at]).textContent;
      see.href = '#' + strips[at].id;
      bird.classList.remove('hop'); void bird.offsetWidth; bird.classList.add('hop');
    };
    const go = () => { const i = strips.findIndex((s) => '#' + s.id === location.hash); if (i >= 0) { show(i); $('#examples').scrollIntoView(); } };
    see.onclick = (e) => { e.preventDefault(); show(at); $('#examples').scrollIntoView(); $('#' + strips[at].id + '-tab').focus({ preventScroll: true }); };
    addEventListener('hashchange', go); go();
  }

  // The approval dialog you can try.
  const did = $('#did');
  if (did) for (const [id, text] of [['deny', 'Refused. Nothing is sent, and the agent is told so.'], ['allow', 'Allowed, once. The email goes out, and the next one asks again.']]) {
    const b = $('#' + id); b.disabled = false; b.onclick = () => { did.textContent = text; };
  }

  // The setup page: the commands follow the apps you tick.
  const agents = $$('.agent');
  if (agents.length) {
    tabs($('#agent-tabs'), agents);
    const boxes = $$('#pick input'), err = $('#none');
    $('#pick').hidden = false; $('#which').hidden = false;
    const fill = () => {
      const on = boxes.filter((b) => b.checked).map((b) => b.value);
      err.hidden = on.length > 0;
      $$('[data-apps]').forEach((s) => { s.textContent = on.join(',') || '...'; });
      $$('.agent .copy').forEach((c) => { c.disabled = !on.length; });
    };
    boxes.forEach((b) => { b.onchange = fill; });
    queueMicrotask(fill);
  }

  // Copy buttons.
  const copyText = async (t) => {
    try { await navigator.clipboard.writeText(t); return true; } catch {
      const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); return ok;
    }
  };
  const said = $('#said');
  $$('.cmd').forEach((c) => {
    const b = document.createElement('button'), pre = $('pre', c);
    b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy'; b.setAttribute('aria-label', 'Copy: ' + c.dataset.name);
    b.onclick = async () => {
      const ok = await copyText(pre.textContent);
      b.textContent = ok ? 'Copied' : 'Select it'; said.textContent = ok ? 'Copied' : 'Copying is blocked here. Select the text instead.';
      if (!ok) getSelection().selectAllChildren(pre);
      b.focus({ preventScroll: true });
      setTimeout(() => { b.textContent = 'Copy'; said.textContent = ''; }, 1800);
    };
    c.append(b);
  });
}
