// Quick quote pop-up (component QuoteModal.astro).
//
// Opens from any [data-quote] element, any link to #contact and any button-link
// to /kontakt/ (the old "jump to the footer form" CTAs) — capture phase, so the
// page-transition handler never sees those clicks. Trigger attributes:
//   data-offer-source  → contact_submissions.source (default "quote")
//   data-brief         → i18n key pre-filled into the message
//   data-kind          → pre-selected chip (site/shop/platform/sub/other)
//
// Submit choreography ("suction"):
//   1. the send button collapses into a dark spinning core;
//   2. every [data-suck] block flies into the core (translate + scale→0 +
//      twist + blur, staggered, accelerating) while lime/ink pixels spiral in;
//   3. the row is stored (min. ~1.1 s so the effect reads);
//   4. the core travels to the centre, pops into a lime orb, a shock ring and a
//      pixel burst fire, the check draws itself, the copy rises in.
//   Error → the core shakes red and every animation plays in reverse.
import { getLocale, t } from './i18n';
import { restInsert } from './supabase';
import { makeRef } from './shell';

type Via = 'email' | 'phone';
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
const KINDS = ['site', 'shop', 'platform', 'sub', 'other'];
// stored in contact_submissions.service — the admin inbox reads it as-is (PL)
const KIND_PL: Record<string, string> = { site: 'Strona', shop: 'Sklep', platform: 'Platforma / aplikacja', sub: 'Abonament', other: 'Inne' };

function kindFromSource(src = ''): string {
  if (/abonament/.test(src)) return 'sub';
  if (/sklep|shop|e-?commerce/.test(src)) return 'shop';
  if (/platform|aplikac/.test(src)) return 'platform';
  if (/strony|site|training/.test(src)) return 'site';
  return '';
}

export function setupQuote() {
  const root = document.getElementById('quote');
  if (!root) return;
  const card = root.querySelector<HTMLElement>('.qm-card')!;
  const form = root.querySelector<HTMLFormElement>('.qm-form')!;
  const stageForm = root.querySelector<HTMLElement>('[data-q-stage="form"]')!;
  const stageDone = root.querySelector<HTMLElement>('[data-q-stage="done"]')!;
  const seg = root.querySelector<HTMLElement>('.qm-seg')!;
  const contact = root.querySelector<HTMLInputElement>('#qm-contact')!;
  const nameIn = root.querySelector<HTMLInputElement>('#qm-name')!;
  const msgIn = root.querySelector<HTMLTextAreaElement>('#qm-msg')!;
  const errEl = root.querySelector<HTMLElement>('.qm-err')!;
  const send = root.querySelector<HTMLButtonElement>('.qm-send')!;
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let via: Via = 'email';
  const values: Record<Via, string> = { email: '', phone: '' };
  let source = 'quote';
  let opener: HTMLElement | null = null;
  let busy = false;
  let sent = false;

  // ── open / close ──────────────────────────────────────────────────────────
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !busy) close();
    if (e.key === 'Tab') {
      const f = Array.from(card.querySelectorAll<HTMLElement>('button, input, textarea, a[href]'))
        .filter((el) => !el.closest('[hidden]') && el.offsetParent !== null && !(el as HTMLButtonElement).disabled && el.tabIndex !== -1);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  function reset() {
    sent = false;
    form.reset();
    values.email = ''; values.phone = '';
    setVia('email', false);
    stageForm.hidden = false; stageForm.classList.remove('is-gone');
    stageDone.hidden = true; stageDone.classList.remove('is-in', 'is-settled', 'is-static');
    card.style.height = '';
    send.classList.remove('is-core', 'is-ok', 'is-bad', 'is-moving');
    send.style.transform = '';
    send.disabled = false;
    errEl.textContent = '';
    root.querySelectorAll('.is-bad').forEach((el) => el.classList.remove('is-bad'));
    root.querySelectorAll<HTMLElement>('[data-suck]').forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); });
  }

  function open(trigger?: HTMLElement | null, at?: { x: number; y: number }) {
    if (sent) reset();
    opener = trigger || null;
    source = trigger?.dataset.offerSource || 'quote';
    const kind = trigger?.dataset.kind || kindFromSource(source);
    if (kind && KINDS.includes(kind)) {
      const r = form.querySelector<HTMLInputElement>(`input[name=kind][value="${kind}"]`);
      if (r) r.checked = true;
    }
    const brief = trigger?.dataset.brief;
    if (brief && !msgIn.value.trim()) msgIn.value = t(brief);
    // the card grows out of the click point (desktop); bottom sheet on phones
    if (at) { root.style.setProperty('--qx', `${at.x}px`); root.style.setProperty('--qy', `${at.y}px`); }
    root.hidden = false;
    document.documentElement.classList.add('qm-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-open')));
    document.addEventListener('keydown', onKey);
    const desktop = window.matchMedia('(hover: hover) and (min-width: 700px)').matches;
    setTimeout(() => { (desktop ? nameIn : card).focus({ preventScroll: true }); }, 260);
  }

  function close() {
    if (busy) return;
    root.classList.remove('is-open');
    document.removeEventListener('keydown', onKey);
    setTimeout(() => {
      root.hidden = true;
      document.documentElement.classList.remove('qm-lock');
      if (sent) reset();
    }, reduced() ? 50 : 720);
    opener?.focus?.({ preventScroll: true });
  }

  root.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-q-close]')) close();
  });

  // Capture-phase interception of every quote CTA on the page.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-quote], a[href="#contact"], a.btn[href="/kontakt/"], a.btn[href$="barabashflow.pl/kontakt/"]');
    if (!el || el.closest('#quote') || el.hasAttribute('data-no-quote')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    // close the mobile menu if the button was inside it
    document.querySelector('.site-header.menu-open .nav-burger')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    open(el, { x: e.clientX, y: e.clientY });
  }, true);
  if (location.hash === '#wycena') open(null);

  // ── contact channel toggle ────────────────────────────────────────────────
  function setVia(v: Via, animate = true) {
    if (v === via && animate) return;
    values[via] = contact.value;
    via = v;
    seg.dataset.via = v;
    seg.querySelectorAll<HTMLButtonElement>('[data-via-btn]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.viaBtn === v)));
    const apply = () => {
      contact.type = v === 'email' ? 'email' : 'tel';
      contact.inputMode = v === 'email' ? 'email' : 'tel';
      contact.autocomplete = v === 'email' ? 'email' : 'tel';
      contact.placeholder = t(v === 'email' ? 'q.email.ph' : 'q.phone.ph');
      contact.value = values[v];
      contact.closest('.qm-field')?.classList.remove('is-bad');
    };
    if (!animate || reduced()) { apply(); return; }
    const box = contact.parentElement!;
    box.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${v === 'phone' ? -10 : 10}px)`, opacity: 0 }], { duration: 140, easing: 'ease-in' }).onfinish = () => {
      apply();
      box.animate([{ transform: `translateY(${v === 'phone' ? 10 : -10}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
      contact.focus({ preventScroll: true });
    };
  }
  seg.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-via-btn]');
    if (b) setVia(b.dataset.viaBtn as Via);
  });
  seg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setVia(via === 'email' ? 'phone' : 'email'); seg.querySelector<HTMLButtonElement>(`[data-via-btn="${via}"]`)?.focus(); }
  });
  form.addEventListener('input', (e) => { (e.target as HTMLElement).closest('.qm-field')?.classList.remove('is-bad'); errEl.textContent = ''; });

  // ── validation ────────────────────────────────────────────────────────────
  function bad(field: HTMLElement | null, key: string) {
    errEl.textContent = t(key);
    if (!field) return false;
    field.classList.remove('is-bad'); void field.offsetWidth; field.classList.add('is-bad');
    field.querySelector<HTMLInputElement>('input, textarea')?.focus();
    return false;
  }
  function validate() {
    const name = nameIn.value.trim();
    const c = contact.value.trim();
    if (name.length < 2) return bad(nameIn.closest('.qm-field'), 'q.err.name');
    if (via === 'email' && !EMAIL_RE.test(c)) return bad(contact.closest('.qm-field'), 'q.err.email');
    if (via === 'phone' && c.replace(/\D/g, '').length < 9) return bad(contact.closest('.qm-field'), 'q.err.phone');
    return true;
  }

  // ── suction ───────────────────────────────────────────────────────────────
  const center = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

  function suck(): Animation[] {
    const anims: Animation[] = [];
    const core = center(send);
    const blocks = Array.from(root.querySelectorAll<HTMLElement>('[data-suck]'));
    blocks.forEach((el, i) => {
      const c = center(el);
      const dx = core.x - c.x, dy = core.y - c.y;
      const twist = (i % 2 ? 1 : -1) * (14 + i * 6);
      anims.push(el.animate([
        { transform: 'none', opacity: 1, filter: 'blur(0)' },
        { transform: `translate(${dx * 0.35}px, ${dy * 0.35}px) scale(.78) rotate(${twist * 0.4}deg)`, opacity: 1, filter: 'blur(0)', offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) scale(.04) rotate(${twist}deg)`, opacity: 0, filter: 'blur(6px)' },
      ], { duration: 720, delay: 60 + i * 85, easing: 'cubic-bezier(.55,0,.75,.25)', fill: 'forwards' }));
    });
    // pixels spiralling into the core
    const cr = card.getBoundingClientRect();
    const ox = core.x - cr.left, oy = core.y - cr.top;
    const layer = document.createElement('div');
    layer.className = 'qm-px';
    card.appendChild(layer);
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('i');
      const size = 3 + Math.round(Math.random() * 5);
      p.style.cssText = `width:${size}px;height:${size}px;left:${ox}px;top:${oy}px;background:${i % 3 ? 'var(--lime)' : 'var(--ink)'}`;
      layer.appendChild(p);
      const r0 = 120 + Math.random() * Math.max(cr.width, cr.height) * 0.55;
      const a0 = Math.random() * Math.PI * 2;
      const turns = 1.4 + Math.random() * 0.8;
      const frames: Keyframe[] = [];
      for (let k = 0; k <= 8; k++) {
        const tt = k / 8;
        const r = r0 * (1 - tt) ** 1.6;
        const a = a0 + turns * Math.PI * 2 * tt;
        frames.push({ transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) rotate(${a}rad) scale(${1 - tt * 0.7})`, opacity: k === 0 ? 0 : k === 8 ? 0 : 1 });
      }
      p.animate(frames, { duration: 900 + Math.random() * 500, delay: Math.random() * 380, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
    }
    setTimeout(() => layer.remove(), 2200);
    // the card itself takes a tiny "inhale"
    card.animate([{ transform: 'scale(1)' }, { transform: 'scale(.985)' }, { transform: 'scale(1)' }], { duration: 1100, easing: 'ease-in-out' });
    return anims;
  }

  function burst(x: number, y: number) {
    const layer = document.createElement('div');
    layer.className = 'qm-px';
    card.appendChild(layer);
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('i');
      const size = 4 + Math.round(Math.random() * 5);
      p.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;background:${i % 3 ? 'var(--lime)' : 'var(--ink)'}`;
      layer.appendChild(p);
      const a = (i / 18) * Math.PI * 2 + Math.random() * 0.3;
      const d = 70 + Math.random() * 90;
      p.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) rotate(${a * 3}rad) scale(.3)`, opacity: 0 },
      ], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.1,.7,.2,1)', fill: 'forwards' });
    }
    setTimeout(() => layer.remove(), 1200);
  }

  function showDone(ref: string, channel: string) {
    root.querySelector('[data-q-ref]')!.textContent = ref;
    root.querySelector('[data-q-done-p]')!.textContent = t(via === 'email' ? 'q.done.p.email' : 'q.done.p.phone').replace('{c}', channel);
    if (reduced()) {
      stageForm.hidden = true; stageDone.hidden = false;
      stageDone.classList.add('is-in', 'is-static');
      stageDone.querySelector<HTMLElement>('.qm-done-btn')?.focus();
      return;
    }
    // Lock the card height, lay the done stage over it, fly the core into the orb.
    card.style.height = `${card.offsetHeight}px`;
    stageDone.hidden = false;
    const orb = stageDone.querySelector<HTMLElement>('.qm-orb')!;
    const from = center(send), to = center(orb);
    send.classList.add('is-moving');
    const move = send.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${(to.x - from.x) * 0.6}px, ${(to.y - from.y) * 0.6}px) scale(1.12)`, offset: 0.6 },
      { transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(1.5)` },
    ], { duration: 520, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' });
    move.onfinish = () => {
      stageForm.classList.add('is-gone');
      stageDone.classList.add('is-in');
      const cr = card.getBoundingClientRect();
      const oc = center(orb);
      burst(oc.x - cr.left, oc.y - cr.top);
      // settle the card to the done content height
      const target = stageDone.scrollHeight;
      card.animate([{ height: card.style.height }, { height: `${target}px` }], { duration: 420, delay: 380, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).onfinish = () => {
        stageForm.hidden = true;
        stageDone.classList.add('is-settled');
        card.style.height = '';
        card.getAnimations().forEach((a) => a.cancel());
      };
      setTimeout(() => stageDone.querySelector<HTMLElement>('.qm-done-btn')?.focus({ preventScroll: true }), 900);
    };
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy || sent) return;
    const fd = new FormData(form);
    if (String(fd.get('website_url') || '')) { close(); return; } // honeypot
    if (!validate()) return;
    busy = true;
    errEl.textContent = '';
    const name = nameIn.value.trim();
    const channel = contact.value.trim();
    const kind = String(fd.get('kind') || '');
    const msg = msgIn.value.trim();
    const kindLabel = kind ? t(`q.k.${kind}`) : '';
    const ref = makeRef();
    send.disabled = true;
    const anims: Animation[] = [];
    if (!reduced()) {
      send.classList.add('is-core');
      anims.push(...suck());
    }
    const started = Date.now();
    const { error } = await restInsert('contact_submissions', {
      name,
      email: via === 'email' ? channel.toLowerCase() : null,
      phone: via === 'phone' ? channel : null,
      message: msg || `${t('q.msg.auto')}${kindLabel ? `: ${kindLabel}` : ''}`,
      service: kind ? KIND_PL[kind] : null,
      ref,
      source,
      page: location.pathname.slice(0, 200),
      locale: getLocale(),
    });
    const wait = reduced() ? 0 : Math.max(0, 1250 - (Date.now() - started));
    setTimeout(() => {
      busy = false;
      if (error) {
        send.classList.add('is-bad');
        setTimeout(() => {
          anims.forEach((a) => { a.playbackRate = 1.8; a.reverse(); });
          send.classList.remove('is-core', 'is-bad');
          send.disabled = false;
          errEl.textContent = t('q.err.send');
        }, 520);
        return;
      }
      sent = true;
      send.classList.add('is-ok');
      setTimeout(() => showDone(ref, channel), reduced() ? 0 : 260);
    }, wait);
  });
}
