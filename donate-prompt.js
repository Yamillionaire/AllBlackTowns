/* All Black Towns - timed donate prompt.
   Shows one small, dismissible support card per visitor session after 90
   seconds on the site. Never shows on donate.html itself, never repeats in
   the same session after it has been shown or dismissed, and sits in a
   bottom corner so it does not cover page content or media players. */
(function () {
  var KEY = 'abtDonatePromptSeen';
  var DELAY_MS = 90000;

  try {
    if (window.sessionStorage && sessionStorage.getItem(KEY)) return;
  } catch (e) { /* storage unavailable: still show once, guarded below */ }

  if (/donate\.html($|[?#])/.test(window.location.pathname + window.location.search)) return;
  if (document.getElementById('abt-donate-prompt')) return;

  var shown = false;

  function markSeen() {
    try { if (window.sessionStorage) sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }

  function show() {
    if (shown) return;
    shown = true;
    markSeen();

    var card = document.createElement('div');
    card.id = 'abt-donate-prompt';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Support All Black Towns');
    card.style.cssText = [
      'position:fixed', 'right:18px', 'bottom:18px', 'z-index:80',
      'max-width:320px', 'width:calc(100vw - 36px)',
      'background:#1a1712', 'color:#f5efe0',
      'border:1px solid rgba(201,162,39,0.45)', 'border-radius:14px',
      'padding:18px 20px 16px', 'box-shadow:0 12px 32px rgba(0,0,0,0.45)',
      "font-family:'Inter',system-ui,sans-serif", 'font-size:0.95rem',
      'line-height:1.55'
    ].join(';');

    var close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    close.textContent = '\u00D7';
    close.style.cssText = [
      'position:absolute', 'top:6px', 'right:10px',
      'background:transparent', 'border:none', 'cursor:pointer',
      'color:#d8cdb4', 'font-size:1.35rem', 'line-height:1', 'padding:4px'
    ].join(';');

    var text = document.createElement('p');
    text.style.cssText = 'margin:0 26px 12px 0;color:#d8cdb4';
    text.textContent = 'Enjoying the towns? All Black Towns is independent work, carried by the people who believe these histories should not disappear.';

    var link = document.createElement('a');
    link.href = 'donate.html';
    link.textContent = 'Support the work';
    link.style.cssText = [
      'display:inline-block', 'padding:10px 22px', 'border-radius:999px',
      'background:#c9a227', 'color:#0e0c09', 'font-weight:700',
      'text-decoration:none', 'letter-spacing:0.04em', 'font-size:0.92rem'
    ].join(';');

    function dismiss() {
      markSeen();
      if (card.parentNode) card.parentNode.removeChild(card);
    }
    close.addEventListener('click', dismiss);
    link.addEventListener('click', markSeen);

    card.appendChild(close);
    card.appendChild(text);
    card.appendChild(link);
    document.body.appendChild(card);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(show, DELAY_MS); });
  } else {
    setTimeout(show, DELAY_MS);
  }
})();
