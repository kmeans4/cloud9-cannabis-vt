(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const html = document.documentElement;
  const gate = $('#age');
  const menu = $('#menu');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const refresh = () => window.dispatchEvent(new Event('contentchange'));
  const anchor = element => element.scrollIntoView({block:'start', behavior:'instant'});
  const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g, '');
  const visible = input => !input.disabled && !input.closest('[hidden]');

  function open(dialog) {
    dialog.showModal();
    dialog.scrollTop = 0;
    html.classList.add('locked');
  }

  function close(dialog) {
    dialog.close();
    if (!$('dialog[open]')) html.classList.remove('locked');
  }

  // Native modal isolation plus a deterministic Tab loop, including the two-link age curtain.
  all('dialog').forEach(dialog => {
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const items = all('a[href], button, input:not([type=hidden]), textarea, select', dialog)
        .filter(el => visible(el) && el.tabIndex >= 0 && el.getClientRects().length);
      if (!items.length) return;
      const first = items[0], last = items.at(-1);
      const outside = !items.includes(document.activeElement);
      if (outside || (event.shiftKey ? first : last) === document.activeElement) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    });
    function dismiss() {
      if (dialog === gate) return;
      if (dialog.id === 'dossier' && history.state?.openedFromVault) {
        history.back();
        return;
      }
      close(dialog);
      if (dialog.id === 'dossier' && $('.vault')) {
        const url = new URL(location.href);
        url.searchParams.delete('lot');
        history.replaceState(null, '', url);
      }
    }
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      dismiss();
    });
    dialog.addEventListener('click', event => {
      if (event.target.closest('[data-close]')) return dismiss();
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
    });
  });
  $('.menu-trigger').onclick = () => open(menu);
  all('a', menu).forEach(link => link.addEventListener('click', () => close(menu)));
  $('[data-year]').textContent = new Date().getFullYear();

  const topbar = $('.topbar');
  const progress = $('.progress');
  function onScroll() {
    topbar.classList.toggle('scrolled', scrollY > 40);
    const max = html.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + Math.min(1,Math.max(0,scrollY / (max || 1))) + ')';
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  window.addEventListener('contentchange', onScroll);
  onScroll();

  function initHorizon() {
    const scene = $('.horizon');
    const clock = $('time',scene);
    const lights = all('[data-scene]',scene);
    const format = new Intl.DateTimeFormat('en-US', {
      timeZone:'America/New_York',hour:'numeric',minute:'2-digit',timeZoneName:'short'
    });
    function setLight(light) {
      scene.dataset.light = light;
      lights.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scene === light)));
    }
    const hours = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',hourCycle:'h23'});
    let manual = false;
    function tellTime() {
      const now = new Date();
      clock.dateTime = now.toISOString();
      clock.textContent = format.format(now);
      if (!manual) {
        const hour = Number(hours.format(now));
        setLight(hour >= 6 && hour < 18 ? 'dawn' : 'dusk');
      }
      setTimeout(tellTime,60000 - now.getTime() % 60000);
    }
    tellTime();
    lights.forEach(button => button.onclick = () => {
      manual = true;
      setLight(button.dataset.scene);
    });
  }

  function initContact() {
    const dialog = $('#inquiry');
    const form = $('form', dialog);
    const kind = form.elements.kind;
    const status = $('.status', form);
    const submit = $('[type=submit]', form);
    const fallback = $('#email-fallback');
    const sent = $('.sent', dialog);
    const controls = all('[required]', form);

    // The drawer remains the only submitted source of cultivar interests.
    const picks = all('[data-pick]');
    const checks = all('[data-picked]',dialog);
    const interests = new Map(all('[name="strains"]',form).map(input => [input.value,input]));
    const count = $('[data-pick-count]');
    function syncLetter() {
      const total = [...interests.values()].filter(input => input.checked).length;
      count.textContent = total ? total + ' selected' : '';
      picks.forEach(pick => { pick.checked = interests.get(pick.value).checked; });
      checks.forEach(mark => { mark.hidden = !interests.get(mark.dataset.picked)?.checked; });
    }
    picks.forEach(pick => pick.addEventListener('change', () => {
      interests.get(pick.value).checked = pick.checked;
      resetStatus();
      syncLetter();
    }));
    interests.forEach(input => input.addEventListener('change',syncLetter));
    window.addEventListener('pageshow',syncLetter);
    syncLetter();

    function resetStatus() {
      status.textContent = '';
      fallback.hidden = true;
      fallback.removeAttribute('href');
    }
    function validate(field) {
      if (field.disabled) return true;
      const value = field.value.trim();
      const invalid = field.type === 'email' && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);
      const msg = !value ? 'Required.' : invalid || !field.validity.valid ? 'Enter a valid email address.' : '';
      $('#error-' + field.name).textContent = msg;
      field.setAttribute('aria-invalid', String(Boolean(msg)));
      return !msg;
    }

    all('[data-inquiry]').forEach(button => button.addEventListener('click', () => {
      if (menu.open) close(menu);
      if (!submit.disabled) {
        const buyer = button.dataset.inquiry === 'wholesale';
        kind.value = button.dataset.inquiry;
        $('#inquiry-title').textContent = buyer ? 'Wholesale inquiries' : 'Contact Carl';
        $('span', submit).textContent = buyer ? 'Send inquiry' : 'Send message';
        all('[data-buyer]', dialog).forEach(el => {
          el.hidden = !buyer;
          all('input', el).forEach(input => { input.disabled = !buyer; });
        });
        controls.forEach(field => {
          field.removeAttribute('aria-invalid');
          $('#error-' + field.name).textContent = '';
        });
        resetStatus();
        form.hidden = false;
        sent.hidden = true;
      }
      open(dialog);
    }));

    form.oninput = event => {
      if (event.target.getAttribute('aria-invalid') === 'true') validate(event.target);
      if (!submit.disabled) resetStatus();
    };
    form.onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled) return;
      resetStatus();
      const invalid = controls.filter(field => !validate(field));
      if (invalid.length) return invalid[0].focus();
      const fields = new FormData(form);
      const data = Object.fromEntries(fields);
      data.strains = fields.getAll('strains');
      for (const key of Object.keys(data)) if (typeof data[key] === 'string') data[key] = data[key].trim();
      const buyer = data.kind === 'wholesale';
      const inputs = all('input, textarea', form).filter(visible);
      inputs.forEach(el => { el.disabled = true; });
      submit.disabled = true;
      status.textContent = 'Sending…';
      form.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch(form.action, {
          method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data),
          signal:AbortSignal.timeout(12000)
        });
        if (!response.ok || (await response.json()).sent !== true) throw new Error('Not confirmed');
        form.reset();
        syncLetter();
        form.hidden = true;
        status.textContent = '';
        sent.hidden = false;
        if (dialog.open) sent.focus();
      } catch {
        const recipient = $('.direct a',dialog).href;
        const subject = buyer ? 'Cloud 9 wholesale inquiry' : 'Cloud 9 inquiry';
        const lines = ['Name: ' + data.name, 'Email: ' + data.email];
        if (buyer) lines.push('Store: ' + data.store, 'License: ' + data.license, 'Cultivars: ' + data.strains.join(', '));
        lines.push('',data.message);
        fallback.href = recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
        status.textContent = 'Delivery wasn’t confirmed. Send your message to Carl by email instead.';
        fallback.hidden = false;
        if (dialog.open) fallback.focus();
      } finally {
        inputs.forEach(el => { el.disabled = false; });
        submit.disabled = false;
        form.removeAttribute('aria-busy');
      }
    };
  }

  function initCollection(root) {
    const items = all('.tasting', root);
    const photos = all('.pinned .plane', root);
    const original = $('#original', root);
    all('[data-original]',root).forEach(button => button.onclick = () => {
      const name = $('h2,h3',button.closest('.tasting')).textContent;
      $('#original-name',original).textContent = name + ' · Original photo';
      const img = $('img',original);
      img.alt = name + ' flower';
      img.src = button.dataset.original;
      open(original);
    });
    const bar = $('.flavor-filter',root);
    const buttons = all('[data-filter]',root);
    const flavors = all('[data-flavor]',root);
    const pinned = matchMedia('(min-width: 961px)');
    let active, ticking = false;

    function choose() {
      ticking = false;
      if (!pinned.matches) return;
      const matches = items.filter(item => !item.hidden);
      const current = matches.find(item => item.getBoundingClientRect().bottom >= innerHeight * 0.54) || matches.at(-1);
      if (current && active !== current) {
        active = current;
        photos.forEach(p => p.classList.toggle('active', p.dataset.photo === current.dataset.key));
      }
    }
    function update(filter = 'All', flavor = '') {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter && !flavor)));
      flavors.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.flavor === flavor)));
      items.forEach(item => {
        item.hidden = flavor ? !all('[data-flavor]',item).some(b => b.dataset.flavor === flavor)
          : !['All',item.dataset.lean,item.dataset.time].includes(filter);
      });
      const count = items.filter(i => !i.hidden).length;
      photos.forEach((photo,i) => { photo.hidden = items[i].hidden; });
      bar.hidden = !flavor;
      $('[role=status]',bar).textContent = flavor + ' · ' + count + (count === 1 ? ' cultivar' : ' cultivars');
      choose();
      refresh();
    }
    buttons.forEach(b => b.onclick = () => update(b.dataset.filter));
    $('.flavor-filter [data-clear]', root).onclick = () => {
      update();
      (buttons[0] || flavors[0]).focus({preventScroll:true});
      anchor(root);
    };
    flavors.forEach(b => b.onclick = () => {
      const next = b.getAttribute('aria-pressed') !== 'true';
      update('All', next ? b.dataset.flavor : '');
      if (next) {
        $('[data-clear]',bar).focus({preventScroll:true});
        anchor(bar);
      } else anchor(b.closest('.tasting'));
    });
    function queue() {
      if (ticking || !pinned.matches) return;
      requestAnimationFrame(choose);
      ticking = true;
    }
    window.addEventListener('scroll',queue,{passive:true});
    window.addEventListener('resize',queue);
    choose();
  }

  function initVault(root) {
    const search = $('input',root);
    const strain = $('#cultivar'), year = $('#year');
    const lots = all('.batch',root);
    const clear = $('[data-clear]',root);
    function update() {
      const query = normalize(search.value);
      let count = 0;
      lots.forEach(row => {
        const { name, lot, alias, yearTested } = row.dataset;
        row.hidden = (strain.value && name !== strain.value) || (year.value && yearTested !== year.value)
          || ![name,lot,alias].some(str => normalize(str).includes(query));
        if (!row.hidden) count++;
      });
      $('[role=status]',root).textContent = count + (count === 1 ? ' process lot' : ' process lots');
      $('.empty',root).hidden = count !== 0;
      clear.hidden = !search.value && !strain.value && !year.value;
      refresh();
    }
    search.oninput = strain.onchange = year.onchange = update;
    clear.onclick = () => { strain.value = year.value = search.value = ''; update(); search.focus(); };
  }

  function initDossiers() {
    const dialog = $('#dossier');
    const vault = $('.vault');
    const dossiers = all('[data-dossier]',dialog);
    function display(selected) {
      if (gate.open) return;
      const match = dossiers.find(el => el.dataset.dossier === selected);
      if (!match) {
        if (dialog.open) close(dialog);
        return;
      }
      dossiers.forEach(el => { el.hidden = el !== match; });
      $('#dossier-title').lastChild.textContent = ' Lab dossier · ' + $('h2',match).textContent;
      open(dialog);
    }
    all('.batch,.lot-choice a').forEach(row => row.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (vault) history.pushState({openedFromVault:true},'',row.href);
      display(new URL(row.href).searchParams.get('lot'));
    });
    function showLot() {
      if (vault) display(new URL(location.href).searchParams.get('lot'));
    }
    if (vault) window.addEventListener('popstate',showLot);
    return showLot;
  }

  const key = 'cloud9.confirmedAt';
  const limit = 30 * 24 * 60 * 60 * 1000;
  function verified() {
    // A saved timestamp alone cannot authorize a new visit.
    try {
      const stamp = sessionStorage.getItem(key);
      const age = Date.now() - Number(stamp);
      return stamp && localStorage.getItem(key) === stamp && age >= 0 && age < limit;
    } catch { return false; }
  }

  const confirmed = verified();
  if (!confirmed) open(gate);
  html.classList.remove('verifying');
  initContact();
  initHorizon();
  if ($('.collection')) initCollection($('.collection'));
  if ($('.vault')) initVault($('.vault'));
  const showLot = initDossiers();
  if (confirmed) showLot();

  $('[data-enter]').onclick = async () => {
    if (gate.classList.contains('leaving')) return;
    const stamp = String(Date.now());
    try {
      localStorage.setItem(key,stamp);
      sessionStorage.setItem(key,stamp);
    } catch { /* Private browsing can disable storage. Confirm again on navigation. */ }
    if (!reduced.matches) {
      gate.classList.add('leaving');
      await Promise.allSettled(gate.getAnimations({subtree:true}).map(anim => anim.finished));
    }
    close(gate);
    gate.classList.remove('leaving');
    $('#main').focus({preventScroll:true});
    showLot();
    refresh();
  };
  $('[data-exit]').onclick = () => {
    try { sessionStorage.removeItem(key); } catch { /* No storage. */ }
  };
})();
