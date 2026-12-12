(() => {
  const section = document.querySelector('.craft');
  if (!section) return;

  const journal = section.querySelector('.journal');
  const spread = section.querySelector('.journal-spread');
  const tabs = [...section.querySelectorAll('[role="tab"]')];
  const pages = [...section.querySelectorAll('[role="tabpanel"]')];
  const prints = [...section.querySelectorAll('.journal-print')];
  const photos = prints.map(print => print.querySelector('.print-window img'));
  const details = [...section.querySelectorAll('.print-object')];
  const ridge = section.querySelector('.woodcut');
  const stamp = section.querySelector('.ink-stamp');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const last = tabs.length - 1;
  const clamp = n => Math.max(0, Math.min(n, 1));
  let index = 0, travel = 0, header = 0, pending = false;
  const lens = section.querySelector('.lens');
  const field = lens.parentElement;
  const closeup = lens.querySelector('img');
  let width, height, radius, pointer;

  // The lens and the source photo use the same crop, even on narrow screens.
  function magnify(phase) {
    const x = pointer ? pointer.x : width * (0.35 + phase * 0.31);
    const y = pointer ? pointer.y : height * (0.68 - phase * 0.36);
    const zoom = 2.2;
    lens.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    closeup.style.transform = 'translate3d(' + (radius-x*zoom) + 'px,' + (radius-y*zoom) + 'px,0) scale(' + zoom + ')';
  }

  field.addEventListener('pointermove',event => {
    if (event.pointerType !== 'mouse' || reduced.matches) return;
    pointer = {x:Math.max(radius/2, Math.min(width-radius/2,event.offsetX)),
      y:Math.max(radius/2,Math.min(height-radius/2,event.offsetY))};
    queue();
  });
  field.addEventListener('pointerleave',() => { pointer = null; queue(); });

  function select(next) {
    if (next === index) return;
    const moveFocus = pages[index].contains(document.activeElement);
    index = next;
    pointer = null;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      pages[i].inert = i !== index;
      prints[i].dataset.distance = i - index;
      prints[i].classList.toggle('past', i < index);
    });
    if (moveFocus) tabs[index].focus({preventScroll:true});
  }

  function paint() {
    pending = false;
    if (reduced.matches) return;
    const box = section.getBoundingClientRect();
    if (box.top > innerHeight || box.bottom < 0) return;

    // The page index follows the pinned distance. Each depth layer has its own travel.
    const progress = travel ? clamp((header - box.top) / travel) : index / last;
    if (travel) select(Math.round(progress * last));
    const through = clamp((innerHeight - box.top) / (innerHeight + box.height));
    ridge.style.transform = 'translate3d(' + (through * 7 - 3.5) + '%,0,0)';
    stamp.style.transform = 'rotate(' + (progress * 38 - 19) + 'deg)';
    details.forEach((detail,i) => {
      const phase = travel ? clamp((progress * last - i) * 0.85 + 0.5) : through;
      photos[i].style.transform = 'translate3d(0,' + (5 - phase * 10) + '%,0) scale(1.14)';
      detail.style.transform = 'translate3d(0,' + (phase * 16 - 8) + '%,0) rotate(' + (phase * 18 - 9) + 'deg)';
    });
    magnify(travel ? clamp((progress - 0.83) / 0.17) : through);
  }

  function queue() {
    if (!pending) requestAnimationFrame(paint);
    pending = true;
  }

  function measure() {
    header = parseFloat(getComputedStyle(section).getPropertyValue('--header'));
    const available = parseFloat(getComputedStyle(journal,'::before').height);
    const fits = !reduced.matches && spread.offsetHeight + 12 <= available;
    const changed = fits !== section.classList.contains('is-bound');
    section.classList.toggle('is-bound',fits);
    travel = fits ? section.offsetHeight - journal.offsetHeight : 0;
    width = field.clientWidth;
    height = field.clientHeight;
    radius = lens.clientWidth / 2;
    closeup.style.width = width + 'px';
    closeup.style.height = height + 'px';
    if (reduced.matches) {
      pointer = null;
      magnify(0.55);
      section.querySelectorAll('.woodcut,.ink-stamp,.print-window img,.print-object').forEach(el => {
        el.style.removeProperty('transform');
      });
    }
    if (changed) window.dispatchEvent(new Event('contentchange'));
    queue();
  }

  function go(i) {
    select(i);
    if (travel) {
      const top = scrollY + section.getBoundingClientRect().top - header;
      window.scrollTo({top:top + travel * i / last,behavior:'instant'});
    }
    queue();
  }

  // Only claim a clear one-finger swipe. Leave vertical scrolling and zoom to the browser.
  let swipeStart;
  journal.addEventListener('touchstart', event => {
    swipeStart = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  journal.addEventListener('touchcancel', () => { swipeStart = null; });
  journal.addEventListener('touchend', event => {
    const start = swipeStart;
    swipeStart = null;
    const end = event.changedTouches[0];
    if (!start || event.touches.length || end.identifier !== start.identifier) return;
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) < Math.max(32, Math.abs(dy) * 1.5)) return;
    // Don't also activate a tab or the lab link underneath a swipe.
    if (event.cancelable) event.preventDefault();
    const next = index + (dx < 0 ? 1 : -1);
    if (next >= 0 && next <= last) go(next);
  });

  tabs.forEach((tab,i) => {
    tab.addEventListener('click', () => go(i));
    tab.addEventListener('keydown', event => {
      const target = {ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+last)%tabs.length,Home:0,End:last}[event.key];
      if (target === undefined) return;
      event.preventDefault();
      tabs[target].focus({preventScroll:true});
      go(target);
    });
  });
  // Pinning changes the document height, which Lenis also observes.
  // Apply that change outside the current resize notification cycle.
  new ResizeObserver(() => requestAnimationFrame(measure)).observe(spread);
  reduced.addEventListener('change',measure);
  window.addEventListener('resize',measure);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('contentchange',queue);
  measure();
})();
