/* All Black Towns per-town code gate.
   Codes live in ONE place: town-codes.js (generated from town-codes.json by build_town_codes.py).
   A town code unlocks only its own town. The owner master code unlocks every town.
   Entry is case-insensitive and trimmed; spaces and hyphens between words are treated the same. */
(function () {
  'use strict';

  function normalize(value) {
    return String(value || '').trim().toUpperCase().replace(/[\s_]+/g, '-');
  }

  function slugFromPath() {
    var file = (location.pathname.split('/').pop() || '').replace(/\.html?$/i, '');
    return file.toLowerCase();
  }

  var panel = document.querySelector('.abt-town-gate-panel');
  var slug = (panel && panel.getAttribute('data-town-slug')) || slugFromPath();
  var cfg = window.ABT_TOWN_CODES || { masterCode: '', towns: {} };
  var townInfo = cfg.towns && cfg.towns[slug];
  var townName = (panel && panel.getAttribute('data-town-name')) || (townInfo && townInfo.name) || slug;
  var TOWN_KEY = 'abtTownUnlocked:' + slug;
  var MASTER_KEY = 'abtTownMasterUnlocked';
  var LOG_KEY = 'abtTownUnlockLog';

  function isUnlocked() {
    try {
      return localStorage.getItem(TOWN_KEY) === '1' || localStorage.getItem(MASTER_KEY) === '1';
    } catch (e) { return false; }
  }

  function applyUnlock() {
    document.documentElement.classList.add('abt-town-unlocked');
  }

  function logUnlock(via) {
    var entry = { town: slug, townName: townName, via: via, at: new Date().toISOString() };
    try {
      var log = [];
      try { log = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); } catch (e) { log = []; }
      if (!Array.isArray(log)) log = [];
      log.push(entry);
      localStorage.setItem(LOG_KEY, JSON.stringify(log));
    } catch (e) { /* local log is best effort */ }
    /* Best-effort owner notification through the same FormSubmit route the site already uses.
       Never blocks the unlock if it fails. */
    try {
      fetch('https://formsubmit.co/ajax/info@allblacktowns.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: 'Town code used: ' + townName,
          town: townName,
          via: via === 'master' ? 'Owner master code' : 'Town code',
          time: entry.at,
          page: location.href
        })
      }).catch(function () { /* offline or blocked: the local log still holds the event */ });
    } catch (e) { /* ignore */ }
  }

  function checkCode(raw) {
    var entered = normalize(raw);
    if (!entered) return null;
    if (cfg.masterCode && entered === normalize(cfg.masterCode)) return 'master';
    if (townInfo && townInfo.code && entered === normalize(townInfo.code)) return 'town';
    return null;
  }

  if (isUnlocked()) applyUnlock();

  if (panel) {
    var form = panel.querySelector('.abt-town-gate-form');
    var status = panel.querySelector('.abt-town-status');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var input = form.querySelector('input[name="code"]');
        var via = checkCode(input ? input.value : '');
        if (via) {
          try {
            if (via === 'master') localStorage.setItem(MASTER_KEY, '1');
            localStorage.setItem(TOWN_KEY, '1');
          } catch (e) { /* unlock still applies for this visit */ }
          applyUnlock();
          logUnlock(via);
        } else if (status) {
          status.textContent = 'That code does not open this town. Check the code and try again.';
        }
      });
    }
  }

  /* Share-information form: only present in the page after a code unlock reveals it. */
  var shareForm = document.querySelector('.abt-share-form');
  if (shareForm) {
    var shareStatus = shareForm.parentNode.querySelector('.abt-share-status');
    shareForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = {};
      new FormData(shareForm).forEach(function (v, k) { data[k] = v; });
      data._subject = 'A Black town to share: ' + townName;
      data.town = townName;
      fetch('https://formsubmit.co/ajax/info@allblacktowns.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function () {
        if (shareStatus) shareStatus.textContent = 'Thank you. Your information about ' + townName + ' is on its way to us.';
        shareForm.reset();
      }).catch(function () {
        if (shareStatus) shareStatus.textContent = 'That did not send. You can also write to us at info@allblacktowns.com.';
      });
    });
  }

  /* Exposed for the owner's log page and for testing. */
  window.ABT_TOWN_GATE = { normalize: normalize, checkCode: checkCode, slug: slug, isUnlocked: isUnlocked };
})();
