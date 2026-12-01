(() => {
  'use strict';
  const copy = JSON.parse(document.getElementById('page-config').textContent);
  document.querySelectorAll('[data-language]').forEach(link => link.addEventListener('click', () => {
    try { localStorage.setItem('wedding-language', link.dataset.language); } catch {}
  }));
  try {
    if (copy.lang === 'en' && copy.page === 'home' && localStorage.getItem('wedding-language') === 'ru') {
      location.replace(copy.ruHome); return;
    }
  } catch {}
  const toggle = document.querySelector('.mobile-toggle');
  const menu = document.querySelector('.mobile-menu');
  const shade = document.querySelector('.menu-shade');
  function closeMenu() {
    toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', copy.openNav);
    menu.classList.remove('open'); menu.inert = true; shade.classList.remove('open'); document.body.style.overflow = '';
  }
  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') { closeMenu(); return; }
    toggle.setAttribute('aria-expanded', 'true'); toggle.setAttribute('aria-label', copy.closeNav);
    menu.classList.add('open'); menu.inert = false; shade.classList.add('open'); document.body.style.overflow = 'hidden';
  });
  shade.addEventListener('click', closeMenu);
  document.addEventListener('keydown', event => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    if (event.key === 'Escape' && open) { closeMenu(); toggle.focus(); }
    if (event.key === 'Tab' && open) {
      const items = [...document.querySelectorAll('.language-switch a'), toggle, ...menu.querySelectorAll('a')];
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  const plural = new Intl.PluralRules(copy.lang);
  function unitLabel(unit, value) {
    const form = plural.select(value);
    return copy[unit][copy.lang === 'ru' ? ({one:0, few:1, many:2, other:2}[form]) : (form === 'one' ? 0 : 1)];
  }
  const countdown = document.querySelector('.countdown');
  if (countdown) {
    const wedding = Date.parse('2027-07-31T00:00:00-04:00');
    function tick() {
      const remaining = Math.max(0, Math.floor((wedding - Date.now()) / 1000));
      const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
      countdown.querySelectorAll('[data-unit]').forEach((el, i) => {
        el.querySelector('[data-value]').textContent = values[i]; el.querySelector('.long').textContent = unitLabel(el.dataset.unit, values[i]);
      });
    }
    tick(); setInterval(tick, 1000);
  }
  const form = document.querySelector('.rsvp-form');
  if (!form) return;
  const endpoint = window.WEDDING_CONFIG?.rsvpEndpoint || '';
  const status = document.querySelector('.form-status');
  form.hidden = false;
  const button = form.querySelector('button[type="submit"]');
  const attendance = form.elements.attendance;
  function updateParty() {
    const attending = attendance.value === 'yes';
    document.getElementById('party-fields').hidden = !attending;
    form.elements.partySize.disabled = !attending;
    form.elements.partySize.required = attending;
    form.elements.guestNames.disabled = !attending;
  }
  attendance.addEventListener('change', updateParty); updateParty();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(endpoint)) {
    button.disabled = true; button.title = copy.pending;
    form.addEventListener('submit', event => event.preventDefault()); return;
  }
  status.hidden = true;
  const frame = document.createElement('iframe');
  frame.name = 'rsvp-response-' + crypto.randomUUID(); frame.hidden = true; frame.title = copy.submit; document.body.append(frame);
  form.action = endpoint; form.target = frame.name;
  let busy = false, currentId = '', timer;
  function finish(ok, text) {
    clearTimeout(timer); busy = false; form.inert = false; button.disabled = false; button.textContent = copy.submit;
    status.hidden = false; status.className = 'form-status ' + (ok ? 'success' : 'error'); status.textContent = text;
    if (ok) { form.hidden = true; status.tabIndex = -1; status.focus(); }
  }
  window.addEventListener('message', event => {
    const trusted = /^https:\/\/([a-z0-9-]+-)?script\.googleusercontent\.com$/.test(event.origin) || event.origin === 'https://script.google.com';
    const data = event.data;
    if (!trusted || !data || data.type !== 'wedding-rsvp' || data.requestId !== currentId || !busy) return;
    finish(data.ok === true, data.ok === true ? copy.success : copy.error);
  });
  form.addEventListener('submit', async event => {
    event.preventDefault(); if (busy) return;
    if (!form.reportValidity()) return;
    if (!form.elements.fullName.value.trim()) { form.elements.fullName.focus(); return; }
    busy = true; form.inert = true; button.disabled = true; button.textContent = copy.sending; status.hidden = false;
    status.className = 'form-status'; status.textContent = copy.sending;
    try {
      const fields = ['fullName','attendance','partySize','guestNames','email','message'];
      const payload = JSON.stringify(fields.map(key => form.elements[key].disabled ? '' : form.elements[key].value.trim()));
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
      const fingerprint = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      let previous;
      try { previous = JSON.parse(sessionStorage.getItem('wedding-rsvp-pending')); } catch {}
      currentId = previous?.fingerprint === fingerprint ? previous.requestId : crypto.randomUUID();
      try { sessionStorage.setItem('wedding-rsvp-pending', JSON.stringify({fingerprint, requestId:currentId})); } catch {}
      form.elements.requestId.value = currentId; form.elements.language.value = copy.lang; form.elements.origin.value = location.origin;
      timer = setTimeout(() => finish(false, copy.timeout), 30000);
      HTMLFormElement.prototype.submit.call(form);
    } catch { finish(false, copy.error); }
  });
})();
