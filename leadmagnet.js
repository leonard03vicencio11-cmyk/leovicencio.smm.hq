/* Leonard V. SMM — lead magnet opt-in (inline form + delayed popup).
   SEO-safe: nothing covers the page on load. The popup waits for 25 s or 50% scroll,
   or exit intent on desktop; on phones it is a small bottom bar, not a full-screen overlay. */
(function () {
  var CONFIG = {
    endpoint: 'https://script.google.com/macros/s/AKfycbw-QntiXNBCyGy7yKlLYVw3VDIKFFQ2pcEIfZEHWJwD_zGNbyMhzTFp-DuCpnBSwb9cFA/exec',
    guideUrl: '/downloads/Leonard-V-SMM_Niche-Content-Guide-and-Social-Media-Audit.pdf',
    bookingUrl: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ30x4iKOEKOrYyMZWnxs_q4-uhSB6NP8B3-VKl3CG7ewqHHNJetNQja9Ccp3Hkl2yArj66YK2YQ',
    delayMs: 25000,
    scrollRatio: 0.5,
    snoozeDays: 7
  };

  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
  }
  var joined = store('lvlm_joined') === '1';
  var snoozedUntil = Number(store('lvlm_snooze') || 0);

  var NICHES = [
    ['home-services', 'Home services (plumbing, HVAC, pest control, moving)'],
    ['legal', 'Law firm'],
    ['ecommerce', 'E-commerce / DTC brand'],
    ['coach', 'Coach or consultant'],
    ['other', 'Other service business']
  ];
  var uid = 0;

  function formHtml(prefix) {
    uid++;
    var id = function (n) { return prefix + n + uid; };
    var opts = NICHES.map(function (n) { return '<option value="' + n[0] + '">' + n[1] + '</option>'; }).join('');
    return '' +
      '<form class="lvlm-form" novalidate>' +
        '<div class="lvlm-row">' +
          '<label class="lvlm-field"><span>Name</span><input name="name" id="' + id('n') + '" autocomplete="name" required maxlength="80"></label>' +
          '<label class="lvlm-field"><span>Email</span><input name="email" id="' + id('e') + '" type="email" autocomplete="email" required maxlength="254"></label>' +
        '</div>' +
        '<div class="lvlm-row">' +
          '<label class="lvlm-field"><span>WhatsApp <em>(optional)</em></span><input name="whatsapp" type="tel" autocomplete="tel" maxlength="30"></label>' +
          '<label class="lvlm-field"><span>Your business</span><select name="niche" required><option value="">Choose one</option>' + opts + '</select></label>' +
        '</div>' +
        '<label class="lvlm-field"><span>Biggest marketing challenge <em>(optional)</em></span><input name="challenge" maxlength="300" placeholder="e.g. We post, but nobody inquires"></label>' +
        '<label class="lvlm-hp" aria-hidden="true">Company<input name="company" tabindex="-1" autocomplete="off"></label>' +
        '<label class="lvlm-consent"><input type="checkbox" name="consent" required> <span>Send me the guide and a few follow-up emails from Leonard V. SMM. I can unsubscribe any time.</span></label>' +
        '<p class="lvlm-error" role="alert" aria-live="polite"></p>' +
        '<button type="submit" class="lvlm-btn">&gt;_ SEND ME THE FREE GUIDE</button>' +
      '</form>' +
      '<div class="lvlm-done" hidden>' +
        '<p class="lvlm-done-title">It\u2019s on its way to your inbox.</p>' +
        '<p>You can also open it right now:</p>' +
        '<div class="lvlm-actions"><a class="lvlm-btn" href="' + CONFIG.guideUrl + '" target="_blank" rel="noopener">DOWNLOAD THE GUIDE &#8599;</a>' +
        '<a class="lvlm-btn lvlm-btn--ghost" href="' + CONFIG.bookingUrl + '" target="_blank" rel="noopener">BOOK A FREE CALL &#8599;</a></div>' +
      '</div>';
  }

  function wire(root, source) {
    var form = root.querySelector('.lvlm-form');
    var err = root.querySelector('.lvlm-error');
    var done = root.querySelector('.lvlm-done');
    var f = function (n) { return form.elements.namedItem(n); };
    form.addEventListener('input', function () { err.textContent = ''; });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var d = {
        name: f('name').value.trim(),
        email: f('email').value.trim(),
        whatsapp: f('whatsapp').value.trim(),
        niche: f('niche').value,
        challenge: f('challenge').value.trim(),
        company: f('company').value,
        consent: f('consent').checked,
        source: source + ' ' + location.pathname
      };
      if (!d.name) { err.textContent = 'Please add your name.'; f('name').focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) { err.textContent = 'Please enter a valid email.'; f('email').focus(); return; }
      if (!d.niche) { err.textContent = 'Please choose your type of business.'; f('niche').focus(); return; }
      if (!d.consent) { err.textContent = 'Please tick the box so I can email you the guide.'; f('consent').focus(); return; }
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'SENDING\u2026';
      var finish = function () {
        form.hidden = true; done.hidden = false;
        store('lvlm_joined', '1'); joined = true;
        var dl = done.querySelector('a'); if (dl) dl.focus();
      };
      if (CONFIG.endpoint.indexOf('https://') !== 0) { finish(); return; }
      fetch(CONFIG.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) })
        .then(finish, function () {
          btn.disabled = false; btn.textContent = '>_ SEND ME THE FREE GUIDE';
          err.textContent = 'That didn\u2019t go through. Please try again, or message me on WhatsApp.';
        });
    });
  }

  /* Inline section, placed just before the footer */
  function buildInline() {
    var footer = document.querySelector('footer');
    if (!footer || document.getElementById('free-guide')) return;
    var s = document.createElement('section');
    s.id = 'free-guide';
    s.className = 'lvlm-inline';
    s.setAttribute('aria-labelledby', 'lvlm-inline-title');
    s.setAttribute('data-nosnippet', '');
    s.innerHTML =
      '<div class="lvlm-inline-inner">' +
        '<div class="lvlm-copy">' +
          '<div class="lvlm-eyebrow">FREE_GUIDE // LEAD FILE</div>' +
          '<h2 id="lvlm-inline-title">The Niche Content Guide <span>+ Social Media Audit</span></h2>' +
          '<p>Post ideas for home services, law firms, e-commerce brands and coaches, plus a 20-point audit that shows where your social media is leaking leads.</p>' +
          '<ul><li>Content pillars, post ideas and hooks for your niche</li><li>A 20-point audit with a score out of 20</li><li>What to fix first, based on your score</li></ul>' +
        '</div>' +
        '<div class="lvlm-card">' + formHtml('lvi') + '</div>' +
      '</div>';
    footer.parentNode.insertBefore(s, footer);
    wire(s, 'inline');
  }

  /* Popup (desktop modal / phone bottom bar) */
  var popup, lastFocus, shown = false;
  function isPhone() { return window.matchMedia('(max-width: 720px)').matches; }

  function buildPopup() {
    popup = document.createElement('div');
    popup.className = 'lvlm-pop';
    popup.hidden = true;
    popup.setAttribute('data-nosnippet', '');
    popup.innerHTML =
      '<div class="lvlm-pop-backdrop" data-close></div>' +
      '<div class="lvlm-pop-box" role="dialog" aria-modal="true" aria-labelledby="lvlm-pop-title">' +
        '<button type="button" class="lvlm-x" data-close aria-label="Close">&times;</button>' +
        '<div class="lvlm-eyebrow">FREE GUIDE</div>' +
        '<h2 id="lvlm-pop-title">Is your social media leaking leads?</h2>' +
        '<p class="lvlm-pop-sub">Get the Niche Content Guide + 20-point audit, free.</p>' +
        '<button type="button" class="lvlm-btn lvlm-open-full">GET THE FREE GUIDE</button>' +
        '<div class="lvlm-pop-form">' + formHtml('lvp') + '</div>' +
      '</div>';
    document.body.appendChild(popup);
    wire(popup, 'popup');
    popup.addEventListener('click', function (ev) { if (ev.target.hasAttribute('data-close')) close(); });
    popup.querySelector('.lvlm-open-full').addEventListener('click', function () {
      popup.classList.add('is-expanded');
      var f = popup.querySelector('input[name=name]'); if (f) f.focus();
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !popup.hidden) close(); });
  }

  function open() {
    if (shown || joined || Date.now() < snoozedUntil) return;
    shown = true;
    if (!popup) buildPopup();
    lastFocus = document.activeElement;
    popup.classList.toggle('is-bar', isPhone());
    popup.classList.toggle('is-expanded', !isPhone());
    popup.hidden = false;
    if (!isPhone()) { var f = popup.querySelector('input[name=name]'); if (f) f.focus({ preventScroll: true }); }
  }

  function close() {
    popup.hidden = true;
    store('lvlm_snooze', String(Date.now() + CONFIG.snoozeDays * 86400000));
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function armTriggers() {
    if (joined || Date.now() < snoozedUntil) return;
    var timer = setTimeout(open, CONFIG.delayMs);
    var onScroll = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= CONFIG.scrollRatio) { window.removeEventListener('scroll', onScroll); clearTimeout(timer); open(); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.addEventListener('mouseout', function (ev) {
        if (!ev.relatedTarget && ev.clientY <= 0) { clearTimeout(timer); open(); }
      });
    }
  }

  function init() { buildInline(); armTriggers(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
