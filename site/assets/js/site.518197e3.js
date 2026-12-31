// Google Analytics (GA4) and Google Ads lead tracking.
// GA4 measurement ID: the same property the Wix site reported to (via its Tag Manager container).
const GA4_ID = 'G-YCRZMP46P6';
// Conversion ID and label of the "Introductory Sign-Up Lead Form"
// conversion in Google Ads. Tracking (Ads and Analytics) only runs on tiebreakerpsych.com, so test
// visits and submissions on preview links, the workers.dev address and localhost are never counted.
const ADS_CONVERSION = { id: 'AW-606276868', label: '4t1wCNKalNsBEISajKEC' };
const ADS_LIVE_HOSTS = ['tiebreakerpsych.com', 'www.tiebreakerpsych.com'];
const adsOn = Boolean(ADS_CONVERSION.id && ADS_CONVERSION.label && ADS_LIVE_HOSTS.includes(location.hostname));
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
if (adsOn) {
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${ADS_CONVERSION.id}`;
  document.head.appendChild(tag);
  gtag('js', new Date());
  gtag('config', ADS_CONVERSION.id);
  gtag('config', GA4_ID);
}
// ChatGPT ads (OpenAI Ads Manager) measurement pixel, for the "tiebreakerpsych.com" data source.
// Same rule as Google: only runs on the live site. The pixel reads the ad-click ID (oppref) from
// the landing page address itself. Events sent: lead_created after an intro request, and the
// custom events phone_call, text_message and email_click when a visitor taps Call, Text or an email link.
const OPENAI_PIXEL_ID = '3DpW9MFf1bi1inCq2GebWX';
if (adsOn) {
  !function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");
  window.oaiq('init', { pixelId: OPENAI_PIXEL_ID });
}
// Meta (Facebook and Instagram) ads pixel. Same rule as the others: only runs on the live site.
// Kept to the minimum needed to count ads results: page views and one "Lead" event per intro
// request (no names, emails, phone numbers or form answers are sent), with Meta's automatic
// form-field and button-click collection turned off. Empty ID = pixel off.
const META_PIXEL_ID = '1286027568797124';
if (adsOn && META_PIXEL_ID) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('set', 'autoConfig', false, META_PIXEL_ID);
  window.fbq('init', META_PIXEL_ID);
  window.fbq('track', 'PageView');
}
const metaLead = (id) => {
  try {
    if (!adsOn || !META_PIXEL_ID || !window.fbq) return;
    window.fbq('track', 'Lead', {}, { eventID: id });
  } catch { /* tracking must never get in the way of the form */ }
};
const newLeadId = () => (window.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
const chatgptLead = (id = newLeadId()) => {
  try {
    if (!adsOn || !window.oaiq) return;
    window.oaiq('measure', 'lead_created', { type: 'customer_action' }, { event_id: id });
  } catch { /* tracking must never get in the way of the form */ }
};
const chatgptContact = (name) => {
  try {
    if (!adsOn || !window.oaiq) return;
    window.oaiq('measure', 'custom', { type: 'custom' }, { custom_event_name: name, event_id: newLeadId() });
  } catch { /* tracking must never get in the way of the page */ }
};
// Where the visitor came from, shown as "Came from" in each request email and in the leads
// sheet: "ChatGPT ad", "Google ad" or "Website". A click on one of our ads is remembered in
// this browser for 30 days, so it still counts if they look around before filling out the form.
const LEAD_SOURCE_KEY = 'tbp-lead-source';
const leadSource = (() => {
  try {
    const p = new URLSearchParams(location.search);
    const utm = (p.get('utm_source') || '').toLowerCase();
    let src = '';
    if (p.has('oppref') || utm.includes('chatgpt') || utm.includes('openai')) src = 'ChatGPT ad';
    else if (p.has('fbclid') || /^(facebook|instagram|fb|ig|meta)/.test(utm)) src = 'Meta ad';
    else if (p.has('gclid') || p.has('gbraid') || p.has('wbraid')) src = 'Google ad';
    if (src) {
      localStorage.setItem(LEAD_SOURCE_KEY, JSON.stringify({ src, t: Date.now() }));
      return src;
    }
    const saved = JSON.parse(localStorage.getItem(LEAD_SOURCE_KEY) || 'null');
    if (saved && saved.src && Date.now() - saved.t < 30 * 864e5) return saved.src;
  } catch { /* storage blocked: fall through */ }
  return 'Website';
})();
// The Google Ads click IDs from the ad the visitor clicked, kept in this browser for 90 days
// (as long as Google Ads accepts conversion uploads). Most clicks carry a gclid; clicks on
// iPhones and iPads with Apple's privacy protections carry a wbraid or gbraid instead. They go
// with each intro request, in the email and in the leads sheet (gclid in the "Click ID" column,
// wbraid and gbraid in their own columns), so a lead can be matched to its campaign and keyword,
// and "Became a client" uploads can credit the right ad. A new ad click replaces all three.
const CLICK_ID_KEYS = { gclid: 'tbp-gclid', wbraid: 'tbp-wbraid', gbraid: 'tbp-gbraid' };
const adClick = (() => {
  const ids = { gclid: '', wbraid: '', gbraid: '' };
  try {
    const p = new URLSearchParams(location.search);
    const fresh = Object.keys(CLICK_ID_KEYS).some((k) => p.get(k));
    for (const [k, key] of Object.entries(CLICK_ID_KEYS)) {
      if (fresh) {
        ids[k] = p.get(k) || '';
        if (ids[k]) localStorage.setItem(key, JSON.stringify({ id: ids[k], t: Date.now() }));
        else localStorage.removeItem(key);
      } else {
        const saved = JSON.parse(localStorage.getItem(key) || 'null');
        if (saved && saved.id && Date.now() - saved.t < 90 * 864e5) ids[k] = saved.id;
      }
    }
  } catch { /* storage blocked: fall through */ }
  return ids;
})();
// The Meta ads click ID (fbclid) from the ad the visitor clicked, kept for 90 days like the Google
// ones, so a request can be traced back to a Meta ad in the email and the leads sheet.
const metaClickId = (() => {
  try {
    const fresh = new URLSearchParams(location.search).get('fbclid');
    if (fresh) { localStorage.setItem('tbp-fbclid', JSON.stringify({ id: fresh, t: Date.now() })); return fresh; }
    const saved = JSON.parse(localStorage.getItem('tbp-fbclid') || 'null');
    if (saved && saved.id && Date.now() - saved.t < 90 * 864e5) return saved.id;
  } catch { /* storage blocked: fall through */ }
  return '';
})();
// Intro requests are also added to the "Tiebreaker Psych - Google Ads Leads" sheet, through the
// sheet's Apps Script web app. The key is public (it's in this file); it only filters out junk.
// Requests sent from preview links or localhost are marked "Test lead: Yes" in the sheet.
// Forms that aren't counted as ad leads (data-ads-conversion="off") can still go to the sheet
// with data-leads-sheet, like the Services team proposal form.
const LEADS_SHEET_URL = 'https://script.google.com/macros/s/AKfycbzrIzE3ubJwHrdnU4uW037Btq7nghTrCB64aNHhsjKg9wvaXkfckSWkY5zdgDUSSw/exec';
const LEADS_SHEET_KEY = 'tbp-site-3432a99104288c4e';
const sendLeadToSheet = (data, leadId, form) => {
  try {
    const age = data.get('athlete-age');
    const heard = data.get('heard-about');
    // Team proposal (Services) and speaking (Speak) requests start with the form's
    // data-leads-sheet label and list their details, so they stand out in the sheet.
    const v = (k, label) => data.get(k) && (label ? `${label}: ${data.get(k)}` : data.get(k));
    const label = form.dataset.leadsSheet;
    const extra = label ? [label, v('organization', 'Organization'), v('sport-level'), v('roster-size', 'Athletes'),
      v('format', 'Format'), v('season-dates', 'Season'), v('event-date', 'Event date'), v('audience', 'Audience size')] : [];
    const answers = [...extra, data.get('sport'), age && `Athlete age: ${age}`, heard && `Heard about us: ${heard}`, data.get('message')].filter(Boolean).join('; ');
    fetch(LEADS_SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        site_key: LEADS_SHEET_KEY,
        lead_id: leadId,
        name: data.get('full-name') || data.get('parent-name') || '',
        email: data.get('email') || '',
        phone: data.get('phone') || '',
        answers,
        came_from: leadSource,
        gclid: adClick.gclid,
        wbraid: adClick.wbraid,
        gbraid: adClick.gbraid,
        fbclid: metaClickId,
        is_test: !ADS_LIVE_HOSTS.includes(location.hostname),
      }),
    }).catch(() => {});
  } catch { /* the sheet must never get in the way of the form */ }
};
// Named GA4 events, matching the ones the Wix site sent: generate_lead, phone_call,
// email_contact and outbound_social.
const gaEvent = (name, params = {}) => {
  if (adsOn) gtag('event', name, { ...params, send_to: GA4_ID });
};
// Counts a lead, then runs `done` (if given) once Google Ads has the event, or after
// 1.5 seconds at most, so leaving the page right after doesn't lose the conversion.
// Every form sends the Google Ads and ChatGPT ads conversions (intro, team and Speak requests
// all count). With ads = false, only the GA4 event is sent. `event` is the GA4 event name
// (forms can set their own with data-ga-event, e.g. Speak's speaking_request).
// Enhanced conversions: gives Google the visitor's email and phone with the lead, which the
// Google tag hashes in the browser before sending, so Ads can match more leads to ad clicks.
// Phone numbers are sent in +1XXXXXXXXXX form; anything else is left out.
const leadUserData = (email, phone) => {
  const data = {};
  if (email && /^\S+@\S+\.\S+$/.test(email.trim())) data.email = email.trim().toLowerCase();
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length === 10) data.phone_number = `+1${digits}`;
  else if (digits.length === 11 && digits[0] === '1') data.phone_number = `+${digits}`;
  return data;
};
// `label` picks the Google Ads conversion: intro requests use ADS_CONVERSION.label; the Mental
// Toughness guide form sets data-ads-label to the separate "Guide sign-up" conversion.
const trackLead = (done, ads = true, event = 'generate_lead', userData = {}, leadId = newLeadId(), label = ADS_CONVERSION.label) => {
  let called = false;
  const finish = () => { if (!called && done) { called = true; done(); } };
  gaEvent(event);
  if (ads) { chatgptLead(leadId); metaLead(leadId); }
  if (adsOn && ads) {
    if (Object.keys(userData).length) gtag('set', 'user_data', userData);
    gtag('event', 'conversion', { send_to: `${ADS_CONVERSION.id}/${label}`, event_callback: finish });
    setTimeout(finish, 1500);
  } else finish();
};
// Labels of the "Contact | Phone Call" and "Contact | Text Message" conversions in Google Ads,
// counted when a visitor taps Call or Text in the phone-number menu.
const ADS_CALL_LABEL = 'IcESCPuR-7IcEISajKEC';
const ADS_TEXT_LABEL = 'gGafCJC3tLodEISajKEC';
const trackContact = (label) => {
  if (adsOn) gtag('event', 'conversion', { send_to: `${ADS_CONVERSION.id}/${label}` });
  gaEvent('phone_call', { method: label === ADS_TEXT_LABEL ? 'text' : 'call' });
  chatgptContact(label === ADS_TEXT_LABEL ? 'text_message' : 'phone_call');
};
// Google Ads conversions carried over from the Wix site: email link clicks, and the
// Services page buttons for a free individual session and for group sessions.
const ADS_EMAIL_LABEL = 'mHGMCPiR-7IcEISajKEC';
const ADS_CTA_LABELS = { individual: 'UDC0CP6R-7IcEISajKEC', group: 'PoafCIGS-7IcEISajKEC' };
const adsConversion = (label) => { if (adsOn) gtag('event', 'conversion', { send_to: `${ADS_CONVERSION.id}/${label}` }); };
// Email, social-profile and free-session button clicks.
document.addEventListener('click', (e) => {
  const link = e.target.closest?.('a[href]');
  const href = link?.getAttribute('href') || '';
  const cta = link?.dataset.cta;
  if (cta && ADS_CTA_LABELS[cta]) {
    adsConversion(ADS_CTA_LABELS[cta]);
    gaEvent(`cta_free_${cta}_session`);
  }
  if (href.startsWith('mailto:')) { adsConversion(ADS_EMAIL_LABEL); gaEvent('email_contact'); chatgptContact('email_click'); }
  else if (/^https:\/\/(www\.)?(facebook|instagram|linkedin)\.com\//.test(href)) gaEvent('outbound_social', { link_url: href });
});

(() => {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-menu-toggle]');

  // Header shadow once the page scrolls.
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu.
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('[data-nav] a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

  // Phone links: tapping opens a small Call / Text menu instead of dialling straight away.
  const telLinks = document.querySelectorAll('a[href^="tel:"]');
  if (telLinks.length) {
    const phoneIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h2.8l1.4 4.2-2 1.4a11 11 0 0 0 6.1 6.1l1.4-2 4.2 1.4v2.8a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 4.6 5.6a2 2 0 0 1 2-2.1Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    const textIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    const menu = document.createElement('div');
    menu.className = 'phone-menu';
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    document.body.append(menu);
    let opener = null;

    const closeMenu = (refocus) => {
      if (!opener) return;
      menu.hidden = true;
      opener.setAttribute('aria-expanded', 'false');
      if (refocus) opener.focus();
      opener = null;
    };
    const openMenu = (link, viaKeyboard) => {
      const num = link.getAttribute('href').slice(4);
      menu.innerHTML = `<a role="menuitem" href="tel:${num}">${phoneIcon}Call</a><a role="menuitem" href="sms:${num}">${textIcon}Text</a>`;
      menu.hidden = false;
      const r = link.getBoundingClientRect();
      const left = Math.max(12, Math.min(r.left + r.width / 2 - menu.offsetWidth / 2, window.innerWidth - menu.offsetWidth - 12));
      let top = r.bottom + 8;
      if (top + menu.offsetHeight > window.innerHeight - 12) top = r.top - menu.offsetHeight - 8;
      menu.style.left = `${left}px`;
      menu.style.top = `${top}px`;
      opener = link;
      link.setAttribute('aria-expanded', 'true');
      if (viaKeyboard) menu.querySelector('a').focus();
    };

    telLinks.forEach((link) => {
      link.setAttribute('aria-haspopup', 'menu');
      link.setAttribute('aria-expanded', 'false');
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const wasOpen = opener === link;
        closeMenu();
        if (!wasOpen) openMenu(link, e.detail === 0);
      });
    });
    menu.addEventListener('click', (e) => {
      const href = e.target.closest('a')?.getAttribute('href') || '';
      if (href.startsWith('tel:')) trackContact(ADS_CALL_LABEL);
      else if (href.startsWith('sms:')) trackContact(ADS_TEXT_LABEL);
      closeMenu();
    });
    document.addEventListener('click', (e) => { if (opener && !menu.contains(e.target) && !opener.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', (e) => e.key === 'Escape' && closeMenu(true));
    window.addEventListener('scroll', () => closeMenu(), { passive: true });
    window.addEventListener('resize', () => closeMenu());
  }

  // Smooth-scroll in-page links, but not the jump when arriving on a #link.
  const smooth = () => document.documentElement.classList.add('smooth-scroll');
  ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, smooth, { once: true, capture: true }));

  // Gentle reveal-on-scroll for major blocks.
  if ('IntersectionObserver' in window) {
    // Arriving on a #link: show that section (and everything above it) without the fade-in.
    let arrivedAt = null;
    try { arrivedAt = location.hash && document.querySelector(decodeURIComponent(location.hash)); } catch {}
    const skip = (el) => arrivedAt && (arrivedAt.contains(el) || (el.compareDocumentPosition(arrivedAt) & Node.DOCUMENT_POSITION_FOLLOWING));
    const targets = [...document.querySelectorAll('.split, .benefit, .steps li, .t-card, .service-card, .media-item, .cta-band, .form-card')].filter((t) => !skip(t));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -60px 0px' });
    targets.forEach((t) => { t.classList.add('reveal'); io.observe(t); });
  }

  // Click-to-load YouTube embeds (keeps the media page fast).
  document.querySelectorAll('[data-yt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.yt}?autoplay=1&rel=0`;
      f.title = btn.getAttribute('aria-label').replace('Play video: ', '');
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      btn.replaceWith(f);
    });
  });

  // Podcast page: list recent episodes from the show's public feed (the Spotify player only shows the latest).
  const episodes = document.querySelector('[data-episodes]');
  if (episodes) {
    const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const duration = (d) => {
      const secs = d.split(':').reduce((t, n) => t * 60 + Number(n), 0);
      const h = Math.floor(secs / 3600);
      const m = Math.round((secs % 3600) / 60);
      return h ? `${h} hr ${m} min` : `${m} min`;
    };
    fetch('https://anchor.fm/s/2c0d9298/podcast/rss')
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((xml) => {
        const items = [...new DOMParser().parseFromString(xml, 'text/xml').querySelectorAll('item')].slice(1, 9);
        const list = episodes.querySelector('[data-episode-list]');
        items.forEach((item) => {
          const get = (tag) => item.getElementsByTagName(tag)[0]?.textContent.trim() || '';
          const link = get('link');
          if (!link.startsWith('https://')) return;
          const date = new Date(get('pubDate')).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          const len = get('itunes:duration');
          const li = document.createElement('li');
          li.innerHTML = `<div><strong></strong><span></span></div><a class="text-link" target="_blank" rel="noopener">Listen ${arrow}</a>`;
          li.querySelector('strong').textContent = get('title');
          li.querySelector('span').textContent = /^[\d:]+$/.test(len) ? `${date} · ${duration(len)}` : date;
          li.querySelector('a').href = link;
          list.append(li);
        });
        if (list.children.length) episodes.hidden = false;
      })
      .catch(() => {});
  }

  // Media filters.
  const grid = document.querySelector('[data-media-grid]');
  if (grid) {
    const buttons = document.querySelectorAll('[data-filter]');
    buttons.forEach((b) => b.addEventListener('click', () => {
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const f = b.dataset.filter;
      grid.querySelectorAll('.media-item').forEach((item) => {
        const tag = item.querySelector('.tag').textContent;
        const match = f === 'All' || tag === f || (f === 'Talk' && tag === 'Panel') || (f === 'Radio' && tag === 'Interview');
        item.hidden = !match;
      });
    }));
  }

  // Intro-session form.
  const form = document.querySelector('[data-intro-form]');
  if (form) {
    const status = form.querySelector('[data-form-status]');
    const submitBtn = form.querySelector('[type="submit"]');
    let sending = false;
    const shownAt = Date.now();
    // Visible spam check: a simple sum with random numbers, e.g. "what is 3 + 4?".
    const checkInput = form.querySelector('[data-check-answer]');
    let checkAnswer = '';
    if (checkInput) {
      const x = 2 + Math.floor(Math.random() * 7);
      const y = 1 + Math.floor(Math.random() * 8);
      checkAnswer = String(x + y);
      const q = form.querySelector('[data-check-q]');
      if (q) q.textContent = `${x} + ${y}`;
    }
    let touched = false;
    ['input', 'keydown', 'pointerdown', 'touchstart', 'change'].forEach((t) => form.addEventListener(t, () => { touched = true; }, { passive: true }));
    // When the invisible check stops a request, Josh gets an email with what was typed (once per
    // visit), so a real person is never lost. If they send again, a normal request follows too.
    let blockedReported = false;
    const reportBlocked = () => {
      if (blockedReported || !form.getAttribute('action')) return;
      blockedReported = true;
      try {
        const d = new FormData(form);
        d.delete('human-check');
        d.set('subject', 'Spam check stopped an intro request - please check if it is a real person');
        d.set('Note', 'The invisible spam check stopped this request (sent too fast, with no typing or tapping), and the visitor was asked to send again. If they did, you will also get a normal request. If this looks like a real person, contact them.');
        d.set('Came from', leadSource);
        d.set('Page', location.pathname);
        fetch(form.action, { method: 'POST', body: d, headers: { Accept: 'application/json' }, keepalive: true }).catch(() => {});
      } catch { /* never get in the way of the page */ }
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      // Ignore repeat clicks/taps while a request is already being sent.
      if (sending) return;
      let ok = true;
      form.querySelectorAll('[required]').forEach((el) => {
        const bad = !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value))
          || (el === checkInput && el.value.trim() !== checkAnswer);
        el.closest('.field').classList.toggle('invalid', bad);
        if (bad) ok = false;
      });
      status.className = 'form-status';
      if (!ok) {
        const wrongSum = checkInput && checkInput.value.trim() && checkInput.value.trim() !== checkAnswer;
        status.textContent = wrongSum && form.querySelectorAll('.field.invalid').length === 1
          ? 'Please check your answer to the spam check.'
          : 'Please fill in the highlighted fields.';
        status.classList.add('err');
        return;
      }
      if (form.botcheck && form.botcheck.checked) return;
      // Invisible spam check (forms marked data-spam-check): real visitors take more than a
      // few seconds and type or tap in the form; simple spam bots fill it instantly without
      // either. Nothing to tick or solve. If it trips, the visitor is just asked to send again.
      if (form.hasAttribute('data-spam-check') && (!touched || Date.now() - shownAt < 3000)) {
        status.textContent = 'Please wait a moment, then send again.';
        status.classList.add('err');
        touched = true;
        reportBlocked();
        return;
      }
      const data = new FormData(form);
      data.delete('human-check');
      // Intro requests (not team or Speak, marked data-ads-conversion="off") say where the visitor
      // came from, in the subject and the email, and go to the leads sheet.
      const isLead = form.dataset.adsConversion !== 'off';
      const leadId = newLeadId();
      if (isLead) {
        data.set('subject', `${data.get('subject') || 'New free intro session request'} - from ${leadSource}`);
        data.set('Came from', leadSource);
        if (adClick.gclid) data.set('Google click ID', adClick.gclid);
        if (adClick.wbraid) data.set('Google iPhone click ID (wbraid)', adClick.wbraid);
        if (adClick.gbraid) data.set('Google iPhone click ID (gbraid)', adClick.gbraid);
        if (metaClickId) data.set('Meta click ID (fbclid)', metaClickId);
      }
      if (form.action && form.getAttribute('action')) {
        sending = true;
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        status.textContent = 'Sending…';
        try {
          const r = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          const res = await r.json().catch(() => ({}));
          if (!r.ok || res.success === false) throw new Error();
          const userData = leadUserData(data.get('email'), data.get('phone'));
          form.reset();
          // Forms with data-thanks go to that thank-you page once the request is sent.
          const thanks = form.dataset.thanks;
          if (isLead || form.hasAttribute('data-leads-sheet')) sendLeadToSheet(data, leadId, form);
          trackLead(thanks ? () => { location.href = thanks; } : undefined, true, form.dataset.gaEvent || 'generate_lead', userData, leadId, form.dataset.adsLabel || ADS_CONVERSION.label);
          status.textContent = form.dataset.success || 'Thanks! Josh will be in touch soon to schedule your free intro session.';
          status.classList.add('ok');
        } catch {
          status.textContent = 'Something went wrong. Please email Josh@TiebreakerPsych.com or call/text (203) 814-0342.';
          status.classList.add('err');
        } finally {
          sending = false;
          submitBtn.disabled = false;
          submitBtn.removeAttribute('aria-busy');
        }
        return;
      }
      // No form backend configured: hand off to the visitor's email client.
      const body = [
        `Name: ${data.get('full-name')}`,
        `Email: ${data.get('email')}`,
        `Phone: ${data.get('phone') || '-'}`,
        `Sport: ${data.get('sport')}`,
        '',
        data.get('message'),
      ].join('\n');
      location.href = `mailto:Josh@TiebreakerPsych.com?subject=${encodeURIComponent('Free intro session request')}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Opening your email app to send your request…';
      status.classList.add('ok');
    });
  }
})();
