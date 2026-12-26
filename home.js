// Home page toys. Most answer the visitor's tap. The sky, the heist, the week and the lawn play by themselves, once each; nothing loops.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const track = (name, params) => window.oporaTrack && oporaTrack(name, params);
  const once = new Set();
  const trackOnce = (name, params) => { const k = name + JSON.stringify(params || ''); if (!once.has(k)) { once.add(k); track(name, params); } };

  const HOP = [
    { transform: 'none' }, { transform: 'scale(1.09, .86)', offset: .16 },
    { transform: 'translateY(-17%) scale(.95, 1.07)', offset: .45, easing: 'ease-in' },
    { transform: 'scale(1.1, .87)', offset: .74 }, { transform: 'scale(.98, 1.03)', offset: .88 }, { transform: 'none' },
  ];
  const hop = (el) => { if (!calm.matches && !el.getAnimations().length) el.animate(HOP, { duration: 520, easing: 'ease-out' }); };
  // max-content keeps the unwrapped width, so a wrapped bubble is trimmed to its longest line.
  const say = (el, text) => {
    el.textContent = text;
    el.style.width = '';
    const range = document.createRange();
    range.selectNodeContents(el);
    const css = getComputedStyle(el);
    el.style.width = `${Math.ceil(range.getBoundingClientRect().width + parseFloat(css.paddingLeft) + parseFloat(css.paddingRight)) + 1}px`;
    // A bubble that hangs to the left of its weirdo wraps instead of leaving the screen.
    const box = el.getBoundingClientRect();
    if (box.left < 6 && el.matches('.cubie .say, .door .say')) {
      el.style.width = `${box.right - 6}px`;
      el.style.width = `${Math.min(box.right - 6, Math.ceil(range.getBoundingClientRect().width + parseFloat(css.paddingLeft) + parseFloat(css.paddingRight)) + 1)}px`;
    }
  };
  const mood = (img, name) => { const next = new Image(); next.src = img.src.replace(/-(neutral|happy|excited|calm|sleeping)\.webp/, `-${name}.webp`); next.decode().then(() => { img.src = next.src; }, () => {}); };

  // The sale line lives between two dates, both included, by the visitor's own calendar.
  const sale = $('.sale');
  if (sale) {
    const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    sale.hidden = today < sale.dataset.from || today > sale.dataset.to;
  }

  // The sky. Two weirdos paint it from a cradle, come back with the sun and hang it up. Its cord is the light switch of the page.
  const root = document.documentElement, hero = $('.hero'), sheet = $('.heaven'), cradle = $('.cradle'), sun = $('.sun'), hang = $('.hang');
  const swing = (deg) => calm.matches || hang.animate([0, deg, -deg * .7, deg * .4, -deg * .2, 0].map((r) => ({ transform: `rotate(${r}deg)`, easing: 'ease-in-out' })), { duration: 1500 });
  const paintSky = async () => {
    await Promise.all([...$$('img', cradle).map((i) => i.decode().catch(() => {})), wait(120)]);
    const vw = hero.clientWidth, w = cradle.offsetWidth, body = cradle.firstElementChild, ms = Math.max(1200, Math.min(1500, vw * 1.2));
    const go = (el, from, to, options) => el.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], options);
    cradle.classList.add('is-here'); sheet.classList.add('is-here');
    $$('.poles g', cradle).forEach((g, i) => g.animate([0, 9, -7, 8, -9, 6, 0].map((r) => ({ transform: `rotate(${i ? -r : r}deg)`, easing: 'ease-in-out' })), { duration: ms }));
    body.animate([1.5, -1, 1, -1.5, 0].map((r) => ({ transform: `rotate(${r}deg)` })), { duration: ms });
    go(sheet, -vw - w / 2, w / 2, { duration: ms, easing: 'cubic-bezier(.4, .1, .7, 1)' });
    await go(cradle, -w, vw, { duration: ms, easing: 'cubic-bezier(.4, .1, .7, 1)' }).finished;
    // Back with the sun over their heads. At its place they let go, and it flies up to the hook.
    cradle.classList.add('is-carrying');
    const at = sun.offsetLeft + sun.offsetWidth / 2 - w / 2, low = cradle.offsetHeight - w * .4 - sun.offsetHeight + 24, back = { duration: 700, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'forwards' };
    sun.classList.add('is-here', 'is-loose');
    const carried = sun.animate([{ transform: `translate(${vw - at}px, ${low}px)` }, { transform: `translateY(${low}px)` }], back);
    const held = go(cradle, vw, at, back);
    await held.finished;
    await body.animate([{ transform: 'none' }, { transform: 'translateY(5px)' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], { duration: 160 }).finished;
    sun.classList.remove('is-loose');
    carried.cancel();
    await sun.animate([{ transform: `translateY(${low}px)` }, { transform: 'translateY(-10px)', offset: .75 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' }).finished;
    swing(9);
    root.classList.remove('is-blank');
    cradle.style.visibility = 'visible';
    held.cancel();
    await cradle.animate([{ transform: `translate(${at}px, 0)` }, { transform: `translate(${at}px, -110%)` }], { duration: 450, easing: 'cubic-bezier(.5, 0, .8, .4)' }).finished;
    cradle.style.visibility = '';
    cradle.classList.remove('is-here');
  };
  const sky = calm.matches ? Promise.resolve() : paintSky().catch(() => root.classList.remove('is-blank'));
  const pull = () => {
    const night = root.classList.toggle('is-night');
    sun.setAttribute('aria-checked', night);
    $('meta[name="theme-color"]').content = night ? '#202725' : '#CCE1F7';
    say(cubieSay, night ? cubie.dataset.night : cubie.dataset.day);
    $$('.meadow .weirdo img').forEach((i) => mood(i, night ? 'sleeping' : 'neutral'));
    dispatchEvent(new Event('sun'));
    swing(5);
    trackOnce('sun_pull', { theme: night ? 'dark' : 'light' });
  };
  let grab = null, pulled = 0, swallow = 0;
  const cordTo = (px) => { pulled = Math.max(0, Math.min(34, px)); hang.style.setProperty('--pull', `${pulled}px`); };
  sun.addEventListener('pointerdown', (event) => { grab = event.clientY; pulled = 0; sun.setPointerCapture(event.pointerId); });
  sun.addEventListener('pointermove', (event) => { if (grab !== null) cordTo(event.clientY - grab); });
  // A finger that has moved gets no click from the browser, so a real pull switches the light by itself. The mouse does get one: it is swallowed.
  const letGo = (event) => {
    if (grab === null) return;
    const far = pulled;
    grab = null; pulled = 0;
    hang.style.removeProperty('--pull');
    if (!calm.matches && far > 2) $('.cord').animate([{ transform: `translateY(${far}px)` }, { transform: 'translateY(-5px)' }, { transform: 'none' }], { duration: 220 });
    if (event.type === 'pointerup' && far > 5) { swallow = performance.now(); pull(); }
  };
  sun.addEventListener('pointerup', letGo);
  sun.addEventListener('pointercancel', letGo);
  // A tap and the keyboard come here.
  sun.addEventListener('click', () => { if (performance.now() - swallow > 400) pull(); });

  // The demo: pick a task, start a round, watch Cubie thaw, get the stamp.
  const demo = $('.phone');
  const cubie = $('.hero .cubie'), cubieImg = $('img', cubie), cubieSay = $('.say', cubie);
  const views = $$('.view', demo);
  const lines = cubie.dataset.lines.split('|');
  let task = '', raf = 0, poke = 0;
  const show = (name, focus = true) => views.forEach((v) => {
    const on = v.dataset.view === name;
    v.classList.toggle('is-on', on);
    v.inert = !on;
    if (on && focus) v.focus({ preventScroll: true });
  });
  show('list', false);

  const setThaw = (p) => { cubie.style.setProperty('--thaw', p); cubie.style.setProperty('--gone', p > .92 ? (p - .92) / .08 : 0); };
  const setRound = (p) => {
    const left = Math.ceil(300 * (1 - p));
    $('.digits', demo).textContent = `0${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    $('.arc', demo).style.strokeDashoffset = p;
    const grow = (el, from, to) => { el.style.transform = `scale(${Math.min(1, Math.max(0, (p - from) / (to - from)))})`; };
    $('.stem', demo).style.strokeDashoffset = 1 - Math.min(1, p / .7);
    grow($('.leaf-a', demo), .2, .45); grow($('.leaf-b', demo), .4, .65); grow($('.bloom', demo), .68, .98);
    setThaw(p);
  };
  say(cubieSay, lines[0]);
  const reset = () => { cancelAnimationFrame(raf); setRound(0); mood(cubieImg, 'neutral'); say(cubieSay, lines[0]); show('list'); };

  function finish() {
    setRound(1);
    show('done');
    mood(cubieImg, 'excited');
    say(cubieSay, cubie.dataset.done);
    if (!calm.matches) {
      $('.stamp', demo).animate([
        { transform: 'rotate(4deg) scale(1.6)', opacity: 0 }, { transform: 'rotate(-11deg) scale(.93)', opacity: 1, offset: .62, easing: 'ease-out' }, { transform: 'rotate(-11deg)', opacity: 1 },
      ], { duration: 300, delay: 60, fill: 'backwards', easing: 'cubic-bezier(.6, 0, .9, .4)' });
      $('.ticket', demo).animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(.985)' }, { transform: 'none' }], { duration: 200, delay: 240 });
      $('.bed .sprout', demo).animate([{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: .7 }, { transform: 'none' }], { duration: 420, delay: 420, fill: 'backwards' });
      setTimeout(() => hop(cubieImg), 260);
    }
    const close = $('.last h2');
    close.textContent = close.dataset.started.replace('%', task);
    track('demo_done');
  }

  demo.addEventListener('click', (event) => {
    const pick = event.target.closest('.pick');
    if (pick) {
      task = $('span', pick).textContent;
      $$('[data-task]').forEach((el) => { el.textContent = task; });
      $('.card img', demo).src = $('.mate img', demo).src = $('img', pick).src;
      $('[data-first]', demo).textContent = pick.dataset.step;
      const close = $('.last h2');
      close.textContent = close.dataset.with.replace('%', task);
      show('task');
      // Keep Cubie and the phone on screen for the round.
      if (cubie.getBoundingClientRect().top < 0 || demo.getBoundingClientRect().bottom > innerHeight) cubie.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
      return trackOnce('demo_pick', { task: pick.dataset.kind });
    }
    if (event.target.closest('[data-start]')) {
      track('demo_start');
      show('timer');
      setRound(0);
      if (calm.matches) { setRound(.5); setTimeout(finish, 1600); return; }
      const from = performance.now();
      let half = false;
      const tick = (now) => { const p = Math.min(1, Math.max(0, now - from) / 6000); setRound(p); if (p > .5 && !half) { half = true; say(cubieSay, cubie.dataset.mid); } if (p < 1) raf = requestAnimationFrame(tick); else finish(); };
      raf = requestAnimationFrame(tick);
    }
    if (event.target.closest('[data-reset]')) reset();
  });
  $('.poke', cubie).addEventListener('click', () => {
    if (cubie.style.getPropertyValue('--thaw') > 0) return hop(cubieImg);
    poke = (poke + 1) % lines.length;
    say(cubieSay, lines[poke]);
    if (!calm.matches) $('.poke', cubie).animate([0, -2.5, 2, -1.5, 1, 0].map((r) => ({ transform: `rotate(${r}deg)` })), { duration: 320 });
    trackOnce('weirdo_tap');
  });

  // The shield comes down before the app opens.
  const drop = $('.drop'), apps = $$('.app'), guard = $('.bouncer'), guardSay = $('.door .say');
  // It covers the icons from the first frame, so two screens of text never mix.
  const SLAM = [{ transform: 'scale(1.14)' }, { transform: 'none', offset: .55, easing: 'ease-out' }, { transform: 'scale(1.025)', offset: .75, easing: 'ease-in' }, { transform: 'none' }];
  let opener;
  drop.inert = true;
  // The bubbles are measured again when the font arrives and when the phone turns.
  const refit = () => [cubieSay, guardSay].forEach((el) => say(el, el.textContent));
  addEventListener('load', refit);
  addEventListener('resize', refit);
  document.fonts.addEventListener('loadingdone', () => requestAnimationFrame(refit));
  apps.forEach((app) => app.addEventListener('click', () => {
    opener = app;
    drop.classList.add('is-down');
    drop.inert = false;
    if (!calm.matches) { drop.animate(SLAM, { duration: 240, easing: 'cubic-bezier(.5, 0, .9, .5)' }); setTimeout(() => hop(guard), 180); }
    say(guardSay, guardSay.dataset.stop.replace('%', app.textContent.trim().toLowerCase()));
    $('.tell', drop).focus({ preventScroll: true });
    trackOnce('shield_try');
  }));
  const lift = (text) => {
    say(guardSay, text);
    drop.classList.remove('is-down');
    drop.inert = true;
    opener.focus({ preventScroll: true });
  };
  $('.tell', drop).addEventListener('click', () => lift(guardSay.dataset.back));
  $('.anyway', drop).addEventListener('click', () => lift(guardSay.dataset.open));

  // One breath: in for 4 seconds, out for 6, as in the app.
  const lungs = $('.lungs'), breathe = $('.breath .tell'), out = $('.breath output');
  breathe.addEventListener('click', async () => {
    if (breathe.disabled) return;
    breathe.disabled = true;
    mood($('img', lungs), 'neutral');
    const phase = async (word, s, air, puff) => {
      lungs.style.cssText = calm.matches ? '' : `--t:${s}s;--air:${air};--puff:${puff}`;
      for (let i = s; i > 0; i--) { out.textContent = `${word} ${i}`; await wait(1000); }
    };
    await phase(out.dataset.in, 4, 1, 1.12);
    await phase(out.dataset.out, 6, .72, 1);
    out.textContent = out.dataset.end;
    lungs.style.cssText = '';
    mood($('img', lungs), 'calm');
    breathe.disabled = false;
    trackOnce('breath_done');
  });

  // Another language: the ad tags in the address travel along.
  $('.lang select').addEventListener('change', (e) => {
    const next = new URL(e.target.value, location.href);
    new URLSearchParams(location.search).forEach((v, name) => { if (name !== 'lang') next.searchParams.set(name, v); });
    track('language_change', { language: e.target.selectedOptions[0].lang });
    location.href = next;
  });

  // The heist plays by itself, once, when it comes into view: five weirdos hop on the lawyer's bike, he wakes up and ends up riding with them.
  const heist = $('.heist'), bike = $('.bike', heist), frog = $('.frog', heist), mumble = $('.say', heist);
  const gang = $$('.gang img', heist), seats = ['.s2', '.s4', '.s3', '.s1', '.s0'].map((c) => $(c, bike)), names = $$('.crew li');
  const spin = (el, turns, options) => $$('.wheel', el).forEach((w) => w.animate([{ transform: 'none' }, { transform: `rotate(${turns * 360}deg)` }], options));
  const smoke = (el) => $$('i', el).forEach((puff, i) => puff.animate([{ opacity: .9, transform: 'scale(.4)' }, { opacity: 0, transform: `translate(${-140 - i * 40}%, ${-60 - i * 50}%) scale(${2 + i * .5})` }], { duration: 620, delay: i * 130, easing: 'ease-out' }));
  const jump = async (img, seat, i) => {
    await wait(i * 120);
    const a = img.getBoundingClientRect(), b = seat.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top;
    await img.animate([
      { transform: 'none', easing: 'cubic-bezier(.2, .6, .4, 1)' },
      { transform: `translate(${dx * .5}px, ${dy - a.height * .55}px) scale(.96, 1.05)`, offset: .55, easing: 'cubic-bezier(.6, 0, .8, .4)' },
      { transform: `translate(${dx}px, ${dy}px)` },
    ], { duration: 460 }).finished;
    img.classList.add('is-off');
    seat.classList.add('is-on');
    names[i].classList.add('is-in');
    bike.animate([{ transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'none' }], { duration: 150 });
  };
  const ride = async () => {
    mumble.classList.add('is-mute');
    await Promise.all(gang.map((img, i) => jump(img, seats[i], i)));
    smoke(bike);
    await bike.animate([0, 1.5, -1.5, 1.5, -1, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 420 }).finished;
    smoke(bike);
    const out = innerWidth - bike.getBoundingClientRect().left + 40;
    spin(bike, 4, { duration: 950, easing: 'cubic-bezier(.5, 0, .9, .6)' });
    const gone = bike.animate([{ transform: 'none' }, { transform: `translateX(${out * .12}px) rotate(-13deg)`, offset: .35 }, { transform: `translateX(${out}px) rotate(-4deg)` }], { duration: 950, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'forwards' });
    await wait(250);
    frog.src = frog.src.replace('sleeping', 'neutral');
    mumble.classList.remove('is-mute');
    say(mumble, heist.dataset.woke);
    await gone.finished;
    const w = frog.offsetWidth, far = innerWidth - frog.getBoundingClientRect().left + 20, hops = Math.max(3, Math.round(far / w));
    await frog.animate(Array.from({ length: hops * 2 + 1 }, (_, i) => ({ transform: `translate(${far * i / hops / 2}px, ${i % 2 ? -w * .28 : 0}px)` })), { duration: Math.min(1100, hops * 200) }).finished;
    [...gang, ...seats].forEach((el) => el.classList.add(gang.includes(el) ? 'is-off' : 'is-on'));
    $('.s5', bike).style.visibility = 'visible';
    frog.style.visibility = 'hidden';
    const back = bike.offsetLeft + bike.offsetWidth + heist.getBoundingClientRect().left + 60;
    mumble.classList.add('is-riding');
    say(mumble, heist.dataset.in);
    spin(bike, 3, { duration: 1100, easing: 'cubic-bezier(.1, .6, .3, 1)' });
    gone.cancel();
    await bike.animate([{ transform: `translateX(${-back}px)` }, { transform: 'translateX(0) rotate(0)', offset: .82 }, { transform: 'rotate(2.5deg)', offset: .9 }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.1, .6, .3, 1)' }).finished;
  };
  const stolen = () => { heist.classList.add('is-away'); mumble.classList.add('is-riding'); names.forEach((n) => n.classList.add('is-in')); };
  if (calm.matches) { say(mumble, heist.dataset.in); stolen(); }
  else {
    // The pictures load a screen ahead, so the scene never waits for the network.
    let art;
    const ahead = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      ahead.disconnect();
      art = Promise.all($$('img', $('.street')).map((img) => { img.loading = 'eager'; return img.decode().catch(() => {}); }));
    }, { rootMargin: '900px' });
    ahead.observe($('.street'));
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      // One glance at the five of them, then they go.
      await Promise.all([wait(200), art]);
      await ride();
      stolen();
    // The five must stand above the button that follows the reader, or nobody sees them jump.
    }, { threshold: .5, rootMargin: `0px 0px -${$('.follow').offsetHeight}px` });
    near.observe(gang[0]);
  }

  // The week: flowers come up day by day, Puddle drops into one bed and sleeps there. A tap on another day moves it, and nothing else dies.
  const week = $('.week'), days = $$('.day', week), idler = $('.idler', week), snore = $('.say', idler), excuses = week.dataset.lines.split('|');
  const full7 = new Intl.DateTimeFormat(root.lang, { weekday: 'long', timeZone: 'UTC' });
  days.forEach((d, i) => { d.setAttribute('aria-label', full7.format(Date.UTC(2024, 0, 1 + i))); });
  // Swahili has no short names: where one doesn't fit its bed, all seven become single letters.
  const fitDays = () => {
    const label = (style) => { const f = new Intl.DateTimeFormat(root.lang, { weekday: style, timeZone: 'UTC' }); days.forEach((d, i) => { $('span', d).textContent = f.format(Date.UTC(2024, 0, 1 + i)); }); };
    label('short');
    if (days.some((d) => $('span', d).offsetWidth > d.offsetWidth - 2)) label('narrow');
  };
  let skipped = 3, excuse = 0;
  // The bubble stays over the sleeper and inside the row, its tail points at the sleeper.
  const mutter = (text) => {
    say(snore, text);
    const cell = days[0].offsetWidth, mid = (skipped + .5) * cell, w = snore.offsetWidth;
    const left = Math.max(0, Math.min(7 * cell - w, mid - w / 2));
    snore.style.left = `${left - mid + idler.offsetWidth / 2}px`;
    snore.style.setProperty('--tail', `${mid - left - 6}px`);
  };
  const flop = (dx, height) => {
    if (calm.matches) return;
    const img = $('img', idler);
    img.getAnimations().forEach((a) => a.cancel());
    img.animate([
      { transform: `translate(${dx}px, ${dx ? 0 : -height}px)`, easing: dx ? 'cubic-bezier(.2, .6, .4, 1)' : 'ease-in' },
      ...(dx ? [{ transform: `translate(${dx / 2}px, ${-height}px) scale(.95, 1.06)`, offset: .4, easing: 'ease-in' }] : []),
      { transform: 'none', offset: .7 }, { transform: 'translateY(6%) scale(1.12, .84)', offset: .8 }, { transform: 'none' },
    ], { duration: 560 });
    snore.animate([{ opacity: 0 }, { opacity: 0, offset: .75 }, { opacity: 1 }], { duration: 640 });
  };
  days.forEach((d, i) => d.addEventListener('click', () => {
    const from = skipped;
    if (i !== from) {
      skipped = i;
      days.forEach((o, k) => o.setAttribute('aria-pressed', k === i));
      idler.style.setProperty('--at', i);
    }
    excuse = (excuse + 1) % excuses.length;
    mutter(excuses[excuse]);
    if (i === from) hop($('img', idler)); else flop((from - i) * d.offsetWidth, d.offsetWidth * .9);
    trackOnce('week_skip');
  }));
  new ResizeObserver(() => { fitDays(); mutter(excuses[excuse]); }).observe(week);
  document.fonts.addEventListener('loadingdone', () => requestAnimationFrame(() => { fitDays(); mutter(excuses[excuse]); }));
  if (!calm.matches) {
    days.forEach((d) => d.classList.add('is-bare'));
    idler.classList.add('is-away');
    const spring = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      spring.disconnect();
      $('img', idler).loading = 'eager';
      await $('img', idler).decode().catch(() => {});
      for (const [i, d] of days.entries()) {
        d.classList.remove('is-bare');
        if (i === 3) { idler.classList.remove('is-away'); if (skipped === 3) flop(0, d.offsetWidth * 2); await wait(420); }
        await wait(110);
      }
    }, { threshold: .6, rootMargin: `0px 0px -${$('.follow').offsetHeight}px` });
    spring.observe($('.days'));
  }

  // Pictures of the closed tabs load before anyone opens them, so the phone is never black.
  const early = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    early.disconnect();
    $$('.panel img').forEach((img) => { img.loading = 'eager'; });
  }, { rootMargin: '800px' });
  early.observe($('.tour'));

  // One phone, five sections of the app. Arrow keys move between tabs, as the tab pattern asks.
  const tabs = $$('.tabs button');
  const open = (tab) => {
    tabs.forEach((b) => {
      const on = b === tab;
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(b.getAttribute('aria-controls'));
      panel.hidden = !on;
      if (on) { $('img', panel).loading = 'eager'; hop($('.host img', panel)); }
    });
    trackOnce('screen_open', { screen: tab.id.slice(4) });
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => open(b));
    b.addEventListener('keydown', (event) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (d) { const next = tabs[(i + d + tabs.length) % tabs.length]; open(next); next.focus(); }
    });
  });

  // Weirdos: a tap makes one hop and say its line.
  const meadow = $('.meadow'), line = $('.say', meadow);
  const speak = (w, words = w.dataset.line) => {
    line.classList.remove('is-mute');
    say(line, words);
    const box = meadow.getBoundingClientRect(), r = w.getBoundingClientRect(), mid = r.left + r.width / 2 - box.left;
    const left = Math.max(12, Math.min(box.width - line.offsetWidth - 12, mid - line.offsetWidth / 2));
    line.style.left = `${left}px`;
    line.style.top = `${r.bottom - box.top + 8}px`;
    line.style.setProperty('--tail', `${mid - left - 9}px`);
  };
  let shout;
  new ResizeObserver(() => { const w = $$('.weirdo', meadow).find((o) => o.classList.contains('is-on')); w ? speak(w) : speak($('.row:not(.back) .weirdo', meadow), shout); }).observe(meadow);
  meadow.addEventListener('click', (event) => {
    // The grass canvas stands in front of their feet, so a tap on it looks for a weirdo behind the blades.
    const w = document.elementsFromPoint(event.clientX, event.clientY).map((el) => el.closest('.weirdo')).find(Boolean) || event.target.closest('.weirdo');
    if (!w) return;
    const img = $('img', w);
    $$('.weirdo', meadow).forEach((o) => o.classList.toggle('is-on', o === w));
    $$('.weirdo img', meadow).forEach((i) => { if (i !== img && i.src.includes('excited')) mood(i, 'neutral'); });
    mood(img, 'excited');
    hop(img);
    speak(w);
    trackOnce('weirdo_tap');
  });

  // Grass: every blade is a damped spring, as in the app. Frames run only while a blade still moves.
  const canvas = $('.grass'), ctx = canvas.getContext('2d');
  // laid: how far the turf has been rolled out, in pixels. Bare soil lies to the right of it.
  let blades = [], W = 0, H = 0, live = 0, lastX = null, lastT = 0, laid = calm.matches ? Infinity : 0, laying = false;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const DAY = ['#3F8F43', '#4C9E49', '#5DAF57', '#2F7F3D'], NIGHT = ['#3C5344', '#45604D', '#4F6B57', '#34483B'], PETALS = ['#fff', '#F7A8C0', '#FFD65C', '#A9A3EE'];
  function plant() {
    const w = canvas.clientWidth, dpr = Math.min(w > 700 ? 1.5 : 2, devicePixelRatio || 1);
    if (w === W) return;
    W = w; H = canvas.clientHeight; seed = 7;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(340, Math.round(W / 4));
    blades = Array.from({ length: n }, (_, i) => ({
      x: (i + rnd()) * W / n, h: H * (.34 + rnd() * .36), lean: (rnd() - .5) * .35, w: 3 + rnd() * 3.5,
      c: rnd() * 4 | 0, f: rnd() < .085 ? PETALS[rnd() * 4 | 0] : null, a: 0, v: 0, k: 60 + rnd() * 50, g: laid === Infinity ? 1 : 0,
    }));
    draw();
  }
  function draw() {
    const greens = root.classList.contains('is-night') ? NIGHT : DAY;
    ctx.clearRect(0, 0, W, H);
    if (laid < W) {
      const top = H - 30;
      ctx.fillStyle = '#7A4E32'; ctx.fillRect(laid, top, W - laid, 30);
      ctx.fillStyle = '#93623F'; ctx.fillRect(laid, top, W - laid, 6);
      ctx.fillStyle = '#A97A54';
      for (let x = 17; x < W; x += 41) if (x > laid + 4) { ctx.beginPath(); ctx.arc(x, top + 13 + x % 9, 2 + x % 3, 0, 7); ctx.fill(); }
    }
    if (laid > 0) { ctx.fillStyle = greens[1]; ctx.fillRect(0, H - 24, Math.min(laid, W), 24); }
    // One path per shade: four fills a frame instead of three hundred.
    const paths = greens.map(() => new Path2D()), heads = [];
    for (const b of blades) {
      if (b.g < .02) continue;
      const h = b.h * b.g;
      const a = b.lean + b.a, tx = b.x + Math.sin(a) * h, ty = H - Math.cos(a) * h, mx = b.x + Math.sin(a * .35) * h * .55, my = H - h * .55, path = paths[b.c];
      path.moveTo(b.x - b.w / 2, H); path.quadraticCurveTo(mx - b.w / 3, my, tx, ty); path.quadraticCurveTo(mx + b.w / 3, my, b.x + b.w / 2, H);
      if (b.f) heads.push([b.f, tx, ty, a]);
    }
    for (const i of [3, 0, 1, 2]) { ctx.fillStyle = greens[i]; ctx.fill(paths[i]); }
    for (const [f, tx, ty, a] of heads) {
      ctx.fillStyle = f;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(tx + Math.cos(a + i * 1.257) * 4.6, ty + Math.sin(a + i * 1.257) * 4.6, 3.6, 0, 7); ctx.fill(); }
      ctx.fillStyle = f === '#FFD65C' ? '#B86A12' : '#F2A51E'; ctx.beginPath(); ctx.arc(tx, ty, 3, 0, 7); ctx.fill();
    }
  }
  function frame(now) {
    const dt = Math.min(.032, (now - lastT) / 1000 || .016); lastT = now;
    let energy = 0;
    const drag = calm.matches ? 16 : 5.5;
    for (const b of blades) { b.v += (-b.k * b.a - drag * b.v) * dt; b.a += b.v * dt; if (b.g < 1 && b.x < laid) b.g = Math.min(1, b.g + dt * 2.6); energy = Math.max(energy, Math.abs(b.v) + Math.abs(b.a)); }
    draw();
    live = laying || energy > .012 ? requestAnimationFrame(frame) : 0;
  }
  const wake = () => { if (!live) { lastT = performance.now(); live = requestAnimationFrame(frame); } };
  const push = (x, dx, reach = 85) => { for (const b of blades) { const near = Math.max(0, 1 - Math.abs(b.x - x) / reach); if (near) b.v += dx * near * .24; b.a = Math.max(-1.25, Math.min(1.25, b.a)); } wake(); };
  function stroke(event) {
    const x = event.clientX - canvas.getBoundingClientRect().left;
    if (lastX !== null) {
      push(x, Math.max(-60, Math.min(60, x - lastX)));
      trackOnce('grass_pet');
    }
    lastX = x;
  }
  canvas.addEventListener('pointermove', stroke);
  for (const e of ['pointerleave', 'pointerup', 'pointercancel']) canvas.addEventListener(e, () => { lastX = null; });
  new ResizeObserver(plant).observe(canvas);
  addEventListener('sun', draw);

  // The weirdos lay the lawn once, when it comes into view. Then the stolen bike goes straight over it.
  const lawn = $('.lawn'), crew = $('.layers', lawn), roll = $('.roll', crew);
  // The crowd keeps quiet while somebody crosses the lawn in front of it, unless a visitor has asked one of them.
  const hush = (on) => $('.meadow .say').classList.toggle('is-mute', on && !$('.weirdo.is-on', meadow));
  const shoutOut = (words) => { shout = words; if (!$('.weirdo.is-on', meadow)) speak($('.row:not(.back) .weirdo', meadow), words); };
  // One clock for everything that crosses the lawn: at(x) runs every frame while x goes from a to b.
  const cross = (from, to, ms, at) => new Promise((done) => {
    const t0 = performance.now();
    laying = true; wake();
    const step = (now) => { const p = Math.min(1, Math.max(0, now - t0) / ms); at(from + (to - from) * p, p); if (p < 1) requestAnimationFrame(step); else { laying = false; done(); } };
    requestAnimationFrame(step);
  });
  async function layLawn() {
    const [fish, swole] = $$('img', crew);
    await Promise.all([fish, swole].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); }));
    crew.style.visibility = 'visible';
    // Each mover gets its own layer for the ride, so a frame moves pictures instead of redrawing them.
    const movers = [crew, roll, swole];
    movers.forEach((el) => { el.style.willChange = 'transform'; });
    hush(true);
    await cross(-20, W + 260, Math.max(2600, Math.min(4200, W * 5)), (x, p) => {
      laid = x - 30;
      crew.style.transform = `translateX(${x}px)`;
      roll.style.transform = `scale(${1 - .45 * p}) rotate(${x * 1.4}deg)`;
      roll.style.transformOrigin = '50% 50%';
      swole.style.transform = `rotate(${Math.sin(x / 9) * 4}deg)`;
    });
    crew.style.visibility = 'hidden';
    movers.forEach((el) => { el.style.willChange = ''; });
    laid = Infinity;
    for (const b of blades) b.g = 1;
    wake();
    hush(false);
    shoutOut(lawn.dataset.ready);
    await wait(1000);
    const thief = bike.cloneNode(true);
    $$('img', thief).forEach((i) => { i.classList.add('is-on'); i.style.visibility = 'visible'; i.loading = 'eager'; });
    $$('[id]', thief).forEach((e) => e.removeAttribute('id'));
    lawn.prepend(thief);
    await Promise.all($$('img', thief).map((i) => i.decode().catch(() => {})));
    thief.style.visibility = 'visible';
    thief.style.willChange = 'transform';
    hush(true);
    const long = thief.offsetWidth;
    spin(thief, 5, { duration: 1700 });
    await cross(-long, W + 40, 1700, (x, p) => {
      thief.style.transform = `translateX(${x}px) translateY(${Math.sin(p * 40) * 2}px)`;
      push(x + long * .85, 26, 60); push(x + long * .2, 26, 60);
    });
    thief.remove();
    hush(false);
    shoutOut(lawn.dataset.ruined);
  }
  if (!calm.matches) {
    const arrive = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { arrive.disconnect(); layLawn(); } }, { threshold: .7 });
    arrive.observe(lawn);
  }

  // The phone bar steps in only while no other App Store button and no demo is on screen.
  const bar = $('.follow'), seen = new Set();
  const watch = new IntersectionObserver((list) => {
    for (const e of list) seen[e.isIntersecting ? 'add' : 'delete'](e.target);
    const on = !seen.size && scrollY > 300;
    bar.classList.toggle('is-on', on);
    bar.inert = !on;
  }, { threshold: .2 });
  bar.inert = true;
  $$('.pitch .get, .phone, .door, .offer .get, .last .get, .meadow, .foot').forEach((b) => watch.observe(b));

  // Besides the heist and the lawn, one more thing moves by itself: when the phone first comes into view, Cubie shivers and the first task dips, once.
  // Without it people take the phone for a picture.
  const cue = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    cue.disconnect();
    if (calm.matches) return;
    await sky;
    $('.poke', cubie).animate([0, -2.5, 2, -1.5, 1, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 340, delay: 900 });
    $('.pick', demo).animate([{ transform: 'none' }, { transform: 'scale(.95)' }, { transform: 'none' }], { duration: 340, delay: 1200, easing: 'ease-in-out' });
  });
  cue.observe($('.pick', demo));

  // How far people read, one event per section.
  const read = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { trackOnce('section_view', { section: e.target.id }); read.unobserve(e.target); } }, { rootMargin: '-45% 0px -45% 0px' });
  $$('main > section[id]').forEach((s) => read.observe(s));

  // iOS Safari applies :active on touch only when some touch listener exists.
  document.addEventListener('touchstart', () => {}, { passive: true });
})();
