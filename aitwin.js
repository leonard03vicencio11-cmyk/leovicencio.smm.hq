/* Leo's AI twin: ElevenLabs voice + text agent, floating bottom-right on every page.
   The agent tells visitors it is an AI in its first message and in the widget terms. */
(function () {
  var AGENT_ID = 'agent_2301mb9dd5xxegpame0hkcczagbm';
  if (document.querySelector('elevenlabs-convai')) return;

  var el = document.createElement('elevenlabs-convai');
  el.setAttribute('agent-id', AGENT_ID);
  el.id = 'lv-ai-twin';
  document.body.appendChild(el);

  var s = document.createElement('script');
  s.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
  s.async = true;
  s.type = 'text/javascript';
  document.body.appendChild(s);

  // Hide the twin while the lead-magnet bar or any full popup is open, so they never overlap.
  function sync() {
    var covered = document.querySelector('.lvlm-pop:not([hidden]), .lvb:not([hidden])');
    if (covered && getComputedStyle(covered).display === 'none') covered = null;
    el.style.display = covered ? 'none' : '';
  }
  new MutationObserver(sync).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style'] });
  sync();
})();
