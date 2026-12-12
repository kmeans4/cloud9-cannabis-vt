(() => {
  'use strict';
  const root = document.querySelector('.finder');
  const get = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const input = get('input');
  const list = get('.stores');
  const shops = all('[data-town]');
  const directory = get('.directory');
  const guide = get('#store-index');
  const entries = new Map(shops.map((shop,i) => [shop,guide.children[i]]));
  const toggle = get('.index-toggle');
  const pager = get('.store-pager');
  const position = get('.position');
  const areaCount = get('.area-count');
  const narrow = matchMedia('(max-width: 859px)');
  const filters = all('[data-filter]');
  const pins = new Map(all('[data-pin]').map(pin => [pin.dataset.pin,pin]));
  const near = get('[data-near]');
  const back = get('[data-back]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const normalize = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
  const index = new Map(shops.map(s => [s,normalize(s.querySelector('.store-name').textContent + s.querySelector('address').textContent)]));
  const pressed = (el, active) => el.setAttribute('aria-pressed', String(active));
  let region = 'All', town = '', nearby = false, request = 0, atlas;
  let matches = [], active;

  function createAtlas() {
    const frame = get('.vermont');
    const touch = matchMedia('(pointer:coarse)');
    const pan = get('[data-map=pan]');
    const plus = get('[data-map=in]'), minus = get('[data-map=out]');
    // Match the local relief and county projection: 144 units/degree east, 200 north.
    const project = el => L.latLng(500 - (45.13 - Number(el.dataset.lat))*200, (Number(el.dataset.lon)+73.6)*144);
    const origin = get('.atlas-origin');
    const home = project(origin);
    const sheet = [[-70,-330],[570,660]];
    const map = L.map(frame,{
      crs:L.CRS.Simple, center:[250,165], zoom:0, maxZoom:2.4,
      zoomSnap:0, zoomDelta:0.65, zoomControl:false, attributionControl:false,
      scrollWheelZoom:false, dragging:!touch.matches, touchZoom:true,
      maxBounds:[[-10,-80],[540,364]], maxBoundsViscosity:1,
      inertia:!reduced.matches, zoomAnimation:!reduced.matches
    });
    L.imageOverlay(frame.dataset.relief,sheet,{alt:''}).addTo(map);
    const marks = new Map();
    for (const el of [origin,...pins.values()]) {
      const marker = L.marker(project(el),{
        keyboard:false, interactive:false,
        icon:L.divIcon({html:el, className:'atlas-mark',iconSize:[0,0]})
      }).addTo(map);
      if (el === origin) continue;
      marks.set(el.dataset.pin, marker);
      L.DomEvent.disableClickPropagation(el);
      el.addEventListener('keydown', e => e.stopPropagation());
    }

    // A curved connection to the grow town, never a driving route.
    const thread = L.polyline([],{
      className:'map-trace', interactive:false, color:'#ffd58e', weight:2.2, dashArray:'3 6', smoothFactor:0.35
    }).addTo(map);
    const needle = get('.needle');
    let framed = '';
    function trace(name) {
      const points = [];
      needle.style.opacity = name ? 1 : 0;
      if (name) {
        const end = marks.get(name).getLatLng();
        const angle = Math.atan2(end.lng-home.lng,end.lat-home.lat);
        needle.style.transform = 'rotate(' + angle + 'rad)';
        const arch = Math.min(58,Math.hypot(end.lng-home.lng,end.lat-home.lat)*0.35);
        for (let i=0;i<=32;i++) {
          const t = i/32;
          points.push([home.lat+(end.lat-home.lat)*t+4*arch*t*(1-t),home.lng+(end.lng-home.lng)*t]);
        }
      }
      thread.setLatLngs(points);
    }

    function controls() {
      minus.disabled = map.getZoom() <= map.getMinZoom()+0.001;
      plus.disabled = map.getZoom() >= map.getMaxZoom()-0.001;
      const {x:width,y:height} = map.getSize();
      origin.classList.toggle('edge',map.latLngToContainerPoint(home).x > width-98);
      for (const [name,m] of marks) {
        const {x,y} = map.latLngToContainerPoint(m.getLatLng());
        const pin = pins.get(name);
        pin.tabIndex = x>0 && y>0 && x<width && y<height ? 0 : -1;
        const margin = pin.classList.contains('west') ? x : width-x;
        pin.classList.toggle('edge',margin < pin.firstElementChild.offsetWidth + 15 || y<12 || y>height-24);
      }
    }
    function setPan(locked) {
      pressed(pan,locked);
      if (!touch.matches || locked) map.dragging.enable();
      else map.dragging.disable();
    }
    pan.onclick = () => setPan(!map.dragging.enabled());
    touch.addEventListener('change', () => setPan(false));
    plus.onclick = () => map.zoomIn(undefined,{animate:!reduced.matches});
    minus.onclick = () => map.zoomOut(undefined,{animate:!reduced.matches});
    map.on('moveend zoomend',controls);
    map.on('click', () => { if (town) selectTown(''); });
    function frameTowns(animate = true) {
      const visible = [...marks].filter(([name]) => !pins.get(name).hidden);
      let center = [250,142], zoom = map.getMinZoom();
      const single = town || (visible.length === 1 && visible[0][0]);
      if (single || (visible.length && visible.length < marks.size)) {
        const bounds = L.latLngBounds([home,...visible.map(([,m]) => m.getLatLng())]);
        const size = map.getSize();
        // Allow for fixed-size town labels and keep the camera above the map controls.
        const scale = Math.min((size.x - (size.x < 460 ? 202 : 242))/Math.max(1,bounds.getEast()-bounds.getWest()),
          (size.y-208)/Math.max(1,bounds.getNorth()-bounds.getSouth()));
        zoom = Math.min(single ? 2 : 1.45,Math.max(zoom,Math.log2(scale)));
        center = bounds.getCenter();
        center.lat -= 24 / 2**zoom;
      }
      framed = single;
      trace(single || active?.dataset.town);
      map.stop();
      if (animate && !reduced.matches) map.flyTo(center,zoom,{duration:0.62});
      else map.setView(center,zoom,{animate:false});
      controls();
    }
    const resize = new ResizeObserver(() => {
      map.invalidateSize({pan:false});
      const {x,y} = map.getSize();
      map.setMinZoom(Math.log2(Math.min(x/407,y/518)));
      frameTowns(false);
    });
    resize.observe(frame);

    // Introduce towns in order of distance from Walden without moving their hit targets.
    const reveal = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      reveal.disconnect();
      if (reduced.matches) return;
      for (const [name,marker] of marks) {
        const at = marker.getLatLng();
        const distance = Math.hypot(at.lng-home.lng,at.lat-home.lat);
        const label = pins.get(name).querySelector('span');
        label.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],
          {duration:420,delay:distance*1.7,easing:'ease-out',fill:'backwards'});
      }
      get('.compass svg').animate([{transform:'rotate(-74deg)'},{transform:'rotate(0)'}],
        {duration:950,easing:'cubic-bezier(.18,.8,.28,1.12)'});
    },{threshold:0.2});
    reveal.observe(frame);
    return {
      update:frameTowns,
      reset:() => setPan(false),
      highlight(name) {
        for (const [key,m] of marks) {
          m.setZIndexOffset(key === name ? 1000 : 0);
          pins.get(key).classList.toggle('lit',key === name);
        }
        trace(name || framed);
      }
    };
  }

  function showIndex(open) {
    if (directory.classList.contains('show-index') === open) return;
    directory.classList.toggle('show-index',open);
    toggle.setAttribute('aria-expanded',String(open));
    if (open) keepInView(entries.get(active));
    else if (active) list.scrollLeft = active.offsetLeft;
    window.dispatchEvent(new Event('contentchange'));
  }
  function keepInView(entry) {
    if (entry.offsetTop < guide.scrollTop) guide.scrollTop = entry.offsetTop;
    else if (entry.offsetTop + entry.offsetHeight > guide.scrollTop + guide.clientHeight) {
      guide.scrollTop = entry.offsetTop + entry.offsetHeight - guide.clientHeight;
    }
  }
  function current(shop) {
    active = shop;
    for (const [item,entry] of entries) {
      item.inert = item !== shop;
      entry.setAttribute('aria-current',String(item === shop));
    }
    const area = town || (region === 'All' ? 'Vermont' : region);
    const total = matches.length;
    const number = matches.indexOf(shop) + 1;
    position.textContent = [number,total].map(n => String(n).padStart(2,'0')).join(' / ');
    const summary = area + ' · ' + total + (total === 1 ? ' store' : ' stores');
    areaCount.textContent = summary;
    list.setAttribute('aria-label','Dispensaries: ' + summary);
    get('.current-store').textContent = shop
      ? number + ' of ' + total + ': ' + shop.querySelector('.store-name').textContent + ', ' + shop.dataset.town
      : '';
    if (shop) keepInView(entries.get(shop));
    highlight('');
  }

  // Native scroll snapping handles touch and trackpads. Reuse the same position for buttons and keys.
  function jump(shop, animate = true) {
    if (!shop) return;
    list.scrollTo({
      left:shop.offsetLeft,
      behavior:animate && !reduced.matches ? 'smooth' : 'instant'
    });
    if (!animate || reduced.matches) current(shop);
  }
  function step(delta) {
    const n = matches.length;
    const target = matches.indexOf(active) + delta;
    if (n > 1) jump(matches[(target+n)%n], target >= 0 && target < n);
  }
  list.addEventListener('scroll', () => {
    if (!list.clientWidth) return;
    const next = matches[Math.round(list.scrollLeft / list.clientWidth)];
    if (next && next !== active) current(next);
  },{passive:true});
  const resize = new ResizeObserver(() => {
    if (active && list.clientWidth) list.scrollLeft = active.offsetLeft;
  });
  resize.observe(list);
  resize.observe(directory);
  all('[data-step]').forEach(button => button.onclick = () => step(Number(button.dataset.step)));
  list.onkeydown = event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    list.focus({preventScroll:true});
    step(event.key === 'ArrowLeft' ? -1 : 1);
  };
  toggle.onclick = () => showIndex(toggle.getAttribute('aria-expanded') !== 'true');
  narrow.addEventListener('change', () => showIndex(false));
  guide.onkeydown = event => {
    if (narrow.matches && event.key === 'Escape') {
      showIndex(false);
      toggle.focus({preventScroll:true});
    }
  };
  for (const [shop,entry] of entries) {
    entry.onclick = () => {
      showIndex(false);
      jump(shop, false);
      if (narrow.matches) list.focus({preventScroll:true});
    };
    entry.onpointerenter = e => { if (e.pointerType === 'mouse') highlight(shop.dataset.town); };
    entry.onpointerleave = () => highlight('');
    entry.onfocus = () => highlight(shop.dataset.town);
    entry.onblur = () => highlight('');
  }

  function render(preferred) {
    const query = normalize(input.value);
    const towns = new Set();
    showIndex(false);
    matches = [];
    for (const shop of list.children) {
      const name = shop.dataset.town;
      const match = (region === 'All' || region === shop.dataset.region) && index.get(shop).includes(query);
      if (match) towns.add(name);
      shop.hidden = !match || Boolean(town && town !== name);
      const entry = entries.get(shop);
      entry.hidden = shop.hidden;
      pressed(shop.querySelector('[data-locate]'),town === name);
      if (!shop.hidden) {
        matches.push(shop);
        entry.querySelector('.entry-no').textContent = String(matches.length).padStart(2,'0');
      }
    }
    for (const [name,pin] of pins) {
      pin.hidden = !towns.has(name) || Boolean(town && town !== name);
      pressed(pin,town === name);
    }
    filters.forEach(b => pressed(b,region === b.dataset.filter));
    back.hidden = !town;
    list.hidden = !matches.length;
    pager.hidden = guide.hidden = matches.length < 2;
    toggle.hidden = guide.hidden || Boolean(town);
    get('.empty').hidden = Boolean(matches.length);
    const start = matches.includes(preferred) ? preferred : matches[0];
    current(start);
    list.scrollLeft = start?.offsetLeft || 0;
    atlas?.update();
    window.dispatchEvent(new Event('contentchange'));
  }

  function selectTown(name, preferred) {
    town = town === name ? '' : name;
    render(preferred);
  }
  function highlight(name) {
    atlas?.highlight(name || active?.dataset.town);
    for (const [shop,entry] of entries) entry.classList.toggle('lit',name === shop.dataset.town);
  }
  function reset() {
    region = 'All';
    input.value = '';
    clearLocation();
    atlas?.reset();
    selectTown('');
  }
  get('[data-map=reset]').onclick = reset;
  get('[data-clear]').onclick = () => { reset(); input.focus(); };
  back.onclick = () => { selectTown('',active); list.focus({preventScroll:true}); };
  filters.forEach(b => b.onclick = () => {
    if (b.dataset.filter === 'All') return reset();
    region = b.dataset.filter;
    selectTown('');
  });
  input.oninput = () => selectTown('');
  for (const el of [...shops,...pins.values()]) {
    const name = el.dataset.town || el.dataset.pin;
    const trigger = el.dataset.pin ? el : el.querySelector('[data-locate]');
    if (el.dataset.pin) {
      el.onpointerenter = e => { if (e.pointerType === 'mouse') highlight(name); };
      el.onpointerleave = () => highlight('');
      el.onfocus = () => highlight(name);
      el.onblur = () => highlight('');
    }
    trigger.onclick = () => {
      selectTown(name,el.dataset.town ? el : undefined);
      if (town && narrow.matches) {
        const frame = get('.atlas');
        const rect = frame.getBoundingClientRect();
        if (rect.top < 70 || directory.getBoundingClientRect().bottom > innerHeight) {
          const align = rect.height + directory.offsetHeight + 100 <= innerHeight ? frame : directory;
          align.scrollIntoView({block:align === frame ? 'start' : 'end',behavior:reduced.matches ? 'instant' : 'smooth'});
        }
      }
    };
  }

  // Use a single position locally. The directory only exposes approximate town distances.
  function clearLocation() {
    ++request;
    near.disabled = false;
    pressed(near,false);
    get('.geo-note').textContent = '';
    if (nearby) {
      nearby = false;
      shops.forEach(shop => { shop.querySelector('.distance').textContent = ''; });
      list.append(...shops);
      guide.append(...entries.values());
    }
  }
  near.onclick = () => {
    if (nearby) { clearLocation(); render(); return; }
    const token = ++request;
    const note = get('.geo-note');
    function fail() {
      if (token !== request) return;
      near.disabled = false;
      note.textContent = 'Location unavailable. Search by town or dispensary instead.';
    }
    if (!navigator.geolocation) return fail();
    near.disabled = true;
    note.textContent = 'Finding nearby towns…';
    navigator.geolocation.getCurrentPosition(({coords}) => {
      if (token !== request) return;
      const from = L.latLng(coords.latitude,coords.longitude);
      const ordered = shops.map(shop => {
        const {lat,lon} = pins.get(shop.dataset.town).dataset;
        const miles = from.distanceTo([Number(lat), Number(lon)])/1609.344;
        shop.querySelector('.distance').textContent = '≈ ' + miles.toFixed(1) + ' mi';
        return {shop,miles};
      }).sort((a,b) => a.miles-b.miles);
      list.append(...ordered.map(o => o.shop));
      guide.append(...ordered.map(o => entries.get(o.shop)));
      nearby = true;
      near.disabled = false;
      pressed(near,true);
      note.textContent = 'Nearest first · Straight-line distances to town centers.';
      selectTown('');
    },fail,{timeout:9000,maximumAge:60000});
  };

  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    atlas = createAtlas();
    highlight('');
  },{rootMargin:'750px'});
  observer.observe(get('.atlas'));
  render();
})();
