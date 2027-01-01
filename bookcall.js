/* Leonard V. SMM — "Free Discovery Call" popup.
   Step 1: short dossier request (same Formspree inbox as the intake form).
   Step 2: Google Calendar booking, embedded, so they pick a time right away.
   Any link with data-lvbook opens it; without JavaScript those links still go to #intake. */
(function () {
  var CFG = {
    formspree: 'https://formspree.io/f/xkolbjoe',
    booking: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ30x4iKOEKOrYyMZWnxs_q4-uhSB6NP8B3-VKl3CG7ewqHHNJetNQja9Ccp3Hkl2yArj66YK2YQ'
  };
  var modal, lastFocus;

  function build() {
    modal = document.createElement('div');
    modal.className = 'lvb';
    modal.hidden = true;
    modal.setAttribute('data-nosnippet', '');
    modal.innerHTML =
      '<div class="lvb-backdrop" data-lvb-close></div>' +
      '<div class="lvb-box" role="dialog" aria-modal="true" aria-labelledby="lvb-title">' +
        '<button type="button" class="lvb-x" data-lvb-close aria-label="Close">&times;</button>' +
        '<div class="lvb-steps" aria-hidden="true"><span class="is-on">01 // DOSSIER</span><span>02 // PICK A TIME</span></div>' +
        '<section class="lvb-step lvb-step1">' +
          '<h2 id="lvb-title">Free 30-minute discovery call</h2>' +
          '<p class="lvb-sub">Tell me a little about your business first, so the call is about you, not a generic pitch. Then pick a time.</p>' +
          '<form class="lvb-form" novalidate>' +
            '<div class="lvb-row">' +
              '<label><span>Name</span><input name="name" autocomplete="name" required maxlength="80"></label>' +
              '<label><span>Business email</span><input name="email" type="email" autocomplete="email" required maxlength="254"></label>' +
            '</div>' +
            '<div class="lvb-row">' +
              '<label><span>Business name + website or page</span><input name="business" required maxlength="200" placeholder="e.g. Smith Plumbing, smithplumbing.com"></label>' +
              '<label><span>WhatsApp <em>(optional)</em></span><input name="whatsapp" type="tel" autocomplete="tel" maxlength="30"></label>' +
            '</div>' +
            '<div class="lvb-row">' +
              '<label><span>What do you need help with?</span><select name="project_type" required><option value="">Choose one</option>' +
                '<option>Social Media Management</option><option>Growth Marketing</option><option>Marketing Partner</option>' +
                '<option>Content Writing &amp; SEO</option><option>Website / CRM &amp; Automation</option><option>Not sure yet</option></select></label>' +
              '<label><span>Monthly budget <em>(optional)</em></span><input name="budget_range" maxlength="60" placeholder="e.g. $500\u2013$1,000"></label>' +
            '</div>' +
            '<label><span>Your main goal or problem right now</span><textarea name="brief" required maxlength="1500" rows="3" placeholder="e.g. We post every week but get almost no inquiries."></textarea></label>' +
            '<label class="lvb-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>' +
            '<p class="lvb-error" role="alert" aria-live="polite"></p>' +
            '<button type="submit" class="lvb-btn">&gt;_ NEXT: PICK A TIME</button>' +
          '</form>' +
        '</section>' +
        '<section class="lvb-step lvb-step2" hidden>' +
          '<h2>Dossier received. Now pick a time.</h2>' +
          '<p class="lvb-sub">Times show in your own timezone. You\u2019ll get a Google Meet link and a short prep email right after booking.</p>' +
          '<div class="lvb-cal"></div>' +
          '<p class="lvb-alt">Can\u2019t find a time that works? <a href="' + CFG.booking + '" target="_blank" rel="noopener">Open the booking page</a> or just reply to my email. I answer within 24 hours.</p>' +
        '</section>' +
      '</div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target.hasAttribute('data-lvb-close')) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
    wireForm();
  }

  function wireForm() {
    var form = modal.querySelector('.lvb-form');
    var err = modal.querySelector('.lvb-error');
    var f = function (n) { return form.elements.namedItem(n); };
    form.addEventListener('input', function () { err.textContent = ''; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f('name').value.trim()) { err.textContent = 'Please add your name.'; f('name').focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f('email').value.trim())) { err.textContent = 'Please enter a valid email.'; f('email').focus(); return; }
      if (!f('business').value.trim()) { err.textContent = 'Please add your business name or website.'; f('business').focus(); return; }
      if (!f('project_type').value) { err.textContent = 'Please choose what you need help with.'; f('project_type').focus(); return; }
      if (!f('brief').value.trim()) { err.textContent = 'Please add your main goal or problem.'; f('brief').focus(); return; }
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'SENDING\u2026';
      var data = new FormData(form);
      data.append('source', 'Discovery call popup ' + location.pathname);
      data.append('_subject', 'Discovery call dossier: ' + f('business').value.trim());
      fetch(CFG.formspree, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('send failed'); showCalendar(); })
        .catch(function () {
          btn.disabled = false; btn.textContent = '>_ NEXT: PICK A TIME';
          err.textContent = 'That didn\u2019t go through. Please try again, or email leovicenciosmm.hq@gmail.com.';
        });
    });
  }

  function showCalendar() {
    modal.querySelector('.lvb-step1').hidden = true;
    modal.querySelector('.lvb-step2').hidden = false;
    var steps = modal.querySelectorAll('.lvb-steps span');
    steps[0].classList.remove('is-on'); steps[1].classList.add('is-on');
    var cal = modal.querySelector('.lvb-cal');
    if (!cal.firstChild) {
      var fr = document.createElement('iframe');
      fr.src = CFG.booking + '?gv=true';
      fr.title = 'Book a free discovery call with Leonard Vicencio';
      fr.loading = 'lazy';
      cal.appendChild(fr);
    }
    modal.querySelector('.lvb-step2 h2').setAttribute('tabindex', '-1');
    modal.querySelector('.lvb-step2 h2').focus();
  }

  function open(e) {
    if (e) e.preventDefault();
    if (!modal) build();
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.documentElement.classList.add('lvb-lock');
    var first = modal.querySelector('.lvb-step1:not([hidden]) input[name=name]');
    if (first) first.focus({ preventScroll: true });
  }

  function close() {
    modal.hidden = true;
    document.documentElement.classList.remove('lvb-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-lvbook]');
    if (a) open(e);
  });
  if (location.hash === '#book-call') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { open(); });
    else open();
  }
  window.lvOpenBooking = open;
})();
