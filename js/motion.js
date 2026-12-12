(() => {
  if (!window.gsap || !window.ScrollTrigger || !window.Lenis) return;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  const scrub = (trigger, start = 'top bottom', end = 'bottom top', smoothing = true) =>
    ({trigger,start,end,scrub:smoothing});
  const deck = document.querySelector('.deck');

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const envelope = document.querySelector('.mailer');
    const scene = document.querySelector('.horizon');
    const short = matchMedia('(max-width: 730px)').matches;
    const opening = gsap.timeline({
      defaults:{ease:'power1.out'},
      scrollTrigger:scrub(envelope,'top bottom','top 36%')
    });
    opening.fromTo('.harvest-sheet',{yPercent:short ? 25 : 43,rotation:-1},
        {yPercent:0,rotation:-6,duration:1},0)
      .fromTo('.pressed-leaf',{rotation:-31,xPercent:-20,yPercent:20},
        {rotation:-8,xPercent:0,yPercent:0,duration:1},0)
      .fromTo('.mailer',{rotation:0},{rotation:3.5,duration:1},0);
    gsap.fromTo('.desk',{yPercent:-4},{yPercent:4,ease:'none',scrollTrigger:scrub('.carry')});

    // Let the wordmark rise between the distant ridges and near treeline.
    const view = gsap.timeline({defaults:{ease:'none'},scrollTrigger:scrub(scene,'top bottom','top 10%')});
    view.fromTo('.vista',{yPercent:-7},{yPercent:6},0)
      .fromTo('.wordmark',{yPercent:short ? 90 : 72,opacity:0.18},
        {yPercent:0,opacity:1,ease:'power1.out'},0)
      .fromTo('.pines',{yPercent:12,scale:1.09},{yPercent:0,scale:1},0);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('contentchange',refresh);
    return () => window.removeEventListener('contentchange',refresh);
  });

  if (deck) media.add({
    desktop:'(min-width: 961px)',
    stacked:'(max-width: 960px)',
    reduced:'(prefers-reduced-motion: reduce)'
  }, ({conditions}) => {
    if (conditions.reduced) return;
    const {stacked} = conditions;
    const flight = document.querySelector('.flight');
    // Bridge gaps between native scroll events. Desktop already has Lenis inertia.
    const smoothing = flight ? (stacked ? 0.225 : 0.2) : true;
    function motion(trigger, start, end) {
      return gsap.timeline({
        defaults:{ease:'none',force3D:true},
        scrollTrigger:scrub(trigger,start,end,smoothing)
      });
    }
    function turn(plate, trigger, degrees, tilt) {
      return motion(trigger)
        .to(plate.querySelector('.dial'), {rotation:degrees},0)
        .fromTo(plate.querySelectorAll('.orbit'), {rotation:-34}, {rotation:tilt},0);
    }
    if (flight) {
      const drift = motion(flight);
      flight.querySelectorAll('img').forEach((bud,i) => {
        const depth = [1,0.48,1.14,0.6,0.95][i];
        const travel = (stacked ? 24 : 35) * depth;
        const twist = (i % 2 ? -1 : 1) * (stacked ? 18 : 35);
        const cross = (i === 0 || i === 3 ? -1 : 1) * (stacked ? 12 : 22);
        drift.fromTo(bud, {xPercent:cross,yPercent:travel,rotation:-twist,scale:0.77},
          {xPercent:-cross,yPercent:-travel,rotation:twist,scale:1.09},0);
      });
    }

    if (stacked) {
      deck.querySelectorAll('.stacked-photo .plate').forEach((plate,i) => {
        const angle = i % 2 ? 16 : -16;
        turn(plate,plate,52,-4)
          .fromTo(plate.querySelector('.specimen'),{yPercent:12,rotation:angle,scale:0.8},
            {yPercent:-9,rotation:-angle,scale:1.05},0)
          .fromTo(plate.querySelector('.figure-no'),{yPercent:-22},{yPercent:22},0);
      });
    } else {
      const plate = deck.querySelector('.pinned .plate');
      turn(plate,deck,260,38);
      const cards = [...deck.querySelectorAll('.tasting')];
      cards.forEach((card,i) => {
        const plane = plate.querySelector('[data-photo="' + card.dataset.key + '"]');
        const bud = plane.querySelector('.specimen');
        const number = plane.querySelector('.figure-no');
        const sign = i % 2 ? -1 : 1;
        // Each transition spans 20% of the adjoining notes on either side.
        // Extend the first and last poses until the sticky stage itself leaves.
        const edge = end => {
          const visible = cards.filter(el => !el.hidden);
          const outside = visible.at(end ? -1 : 0) === card;
          const extent = outside ? innerHeight * 0.86 : card.offsetHeight * 0.2;
          return (end ? 'bottom ' : 'top ') + (innerHeight * 0.54 + (end ? -extent : extent)) + 'px';
        };
        const slide = motion(card,() => edge(false),() => edge(true));
        slide.fromTo(plane,{opacity:0},{opacity:1,duration:0.19},0)
          .to(plane,{opacity:0,duration:0.19},0.81)
          .fromTo(bud,{xPercent:46,yPercent:64,rotation:sign * -50,scale:0.34},
            {xPercent:4,yPercent:6,rotation:sign * -14,scale:0.95,duration:0.31,ease:'power1.out'},0)
          .to(bud,{xPercent:-4,yPercent:-6,rotation:sign * 10,scale:1.04,duration:0.38},0.31)
          .to(bud,{xPercent:-44,yPercent:-64,rotation:sign * 53,scale:0.5,duration:0.31,ease:'power1.in'},0.69)
          .fromTo(number,{yPercent:-26,opacity:0},{yPercent:-12,opacity:1,duration:0.08},0.19)
          .to(number,{yPercent:12,duration:0.46},0.27)
          .to(number,{yPercent:26,opacity:0,duration:0.08},0.73);
      });
    }
  });

  media.add('(min-width: 961px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const lenis = new Lenis({lerp:0.11, anchors:true, allowNestedScroll:true});
    // Give the long return trip one scroll owner instead of competing with native anchor navigation.
    const summit = document.querySelector('.summit');
    function returnToTop(event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      if (location.hash) history.replaceState(history.state,'',location.pathname + location.search);
      document.querySelector('#main').focus({preventScroll:true});
      lenis.scrollTo(0,{duration:1.15});
    }
    summit.addEventListener('click',returnToTop);
    const wayLink = document.querySelector('.story-actions a[href="#the-cloud-9-way"]');
    const chapterTabs = document.querySelector('.journal-index');
    function openFieldNotes(event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      if (location.hash !== wayLink.hash) history.pushState(null,'',wayLink.hash);
      chapterTabs.querySelector('[aria-selected=true]').focus({preventScroll:true});
      lenis.scrollTo(wayLink.hash,{duration:0.7});
    }
    // A chapter selection takes precedence over any remaining desktop scroll momentum.
    function stopGlide(event) {
      if (event.type === 'click' || ['ArrowRight','ArrowLeft','Home','End'].includes(event.key)) lenis.reset();
    }
    wayLink?.addEventListener('click',openFieldNotes);
    chapterTabs?.addEventListener('click',stopGlide,true);
    chapterTabs?.addEventListener('keydown',stopGlide,true);
    // The specimen follows the pointer while the engraved scale moves behind it.
    const plate = deck?.querySelector('.pinned .plate');
    let parallax;
    if (plate) {
      const dial = plate.querySelector('.dial');
      const glide = (el,axis) => gsap.quickTo(el,axis,{duration:0.65,ease:'power2.out'});
      const x = glide(plate,'x'), y = glide(plate,'y');
      const backX = glide(dial,'x'), backY = glide(dial,'y');
      parallax = event => {
        if (event.pointerType !== 'mouse') return;
        const dx = event.clientX / innerWidth - 0.5;
        const dy = event.clientY / innerHeight - 0.5;
        x(dx*24); y(dy*22);
        backX(-dx*39); backY(-dy*37);
      };
      deck.addEventListener('pointermove',parallax,{passive:true});
    }
    const frame = seconds => lenis.raf(seconds * 1000);
    gsap.ticker.add(frame);
    lenis.on('scroll', ScrollTrigger.update);
    const lock = () => document.documentElement.classList.contains('locked') ? lenis.stop() : lenis.start();
    const observer = new MutationObserver(() => {
      if (lenis.isStopped !== document.documentElement.classList.contains('locked')) lock();
    });
    observer.observe(document.documentElement, {attributes:true,attributeFilter:['class']});
    lock();

    const hero = document.querySelector('.hero');
    if (hero) {
      gsap.timeline({defaults:{ease:'none'},scrollTrigger:scrub(hero,'top top')})
        .to('.hero-bg', {yPercent:18,scale:1.12},0)
        .to('.hero-copy', {yPercent:-12,scale:0.96,opacity:0},0)
        .to('.harvest', {yPercent:-24},0);
    }
    document.querySelectorAll('.editorial').forEach(frame => {
      gsap.fromTo(frame.querySelector('img'),{yPercent:-5,scale:1.12},
        {yPercent:5,scale:1.12,ease:'none',scrollTrigger:scrub(frame)});
    });
    const refresh = () => lenis.resize();
    window.addEventListener('contentchange',refresh);
    return () => {
      summit.removeEventListener('click',returnToTop);
      wayLink?.removeEventListener('click',openFieldNotes);
      chapterTabs?.removeEventListener('click',stopGlide,true);
      chapterTabs?.removeEventListener('keydown',stopGlide,true);
      if (parallax) deck.removeEventListener('pointermove',parallax);
      observer.disconnect();
      window.removeEventListener('contentchange',refresh);
      gsap.ticker.remove(frame);
      lenis.destroy();
    };
  });
})();
