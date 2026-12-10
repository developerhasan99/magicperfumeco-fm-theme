/* tb-goal-line.js: goal line in the top bar (snippets/tb-goal-line.liquid). Display only: it adds no discount, no
   gift and no cart property.

   The track and markers are the Ribbon app's bar (the same tiers as in the cart drawer): Ribbon paints the
   [data-ribbon-bar] inside the line and repaints it on every cart change. This file only writes the sentence from
   what Ribbon painted: the next reward's label, or data-done when every reward is reached (lock icon -> check).

   Tapping the line opens the cart drawer, or the cart page where there is no drawer.

   Scrolling back up shows the sticky header again but not the top bar: a copy of the line (makeStrip) hangs under
   the header while it is shown, and hides when the header hides or the page is back at the top. */
(function () {
  if (window.tbGoalReady) return;
  window.tbGoalReady = true;

  function init(root) {
    if (root.hasAttribute('data-started')) return;
    root.setAttribute('data-started', '');
    var bar = root.querySelector('[data-ribbon-bar]');
    var text = root.querySelector('[data-tg-text]');
    if (!bar || !text) return;

    function sync() {
      var steps = bar.querySelectorAll('.ribbon__step');
      var next = bar.querySelector('.ribbon__step:not(.is-done) .ribbon__label');
      var line = next ? next.textContent.trim() : root.dataset.done || '';
      if (text.textContent !== line) text.textContent = line;
      root.classList.toggle('is-done', steps.length > 0 && !next);
      root.classList.toggle('is-ready', steps.length > 0);
    }
    new MutationObserver(sync).observe(bar, { childList: true });
    sync();

    function openCart(event) {
      event.preventDefault();
      event.stopPropagation();
      var d = document.querySelector('cart-drawer');
      if (d && typeof d.open === 'function' && !/\/cart\/?$/.test(location.pathname)) d.open(root);
      else window.location.href = root.dataset.cartUrl || '/cart';
    }

    // The line sits inside the bar's link: a click here opens the cart and never follows that link
    // (middle click included).
    root.addEventListener('click', openCart);
    root.addEventListener('auxclick', function (event) { event.preventDefault(); event.stopPropagation(); });
    root.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') openCart(event);
    });

    if (!root.hasAttribute('data-tg-sticky')) makeStrip(root);
  }

  // Scrolling back up brings the header back, while the top bar stays scrolled away. A copy of the line hangs
  // under the header while it is shown again (tb-goal-line.css). It takes no room, so nothing on the page moves;
  // --tg-strip-h lets the collection filter bar sit under it.
  function makeStrip(root) {
    var header = document.querySelector('.section-header');
    if (!header || !header.querySelector('sticky-header') || header.querySelector('.tb-goal-strip')) return;
    var strip = document.createElement('div');
    strip.className = 'tb-goal-strip';
    strip.setAttribute('style', root.getAttribute('style') || '');
    var copy = root.cloneNode(true);
    copy.removeAttribute('data-started');
    copy.setAttribute('data-tg-sticky', '');
    var copyText = copy.querySelector('[data-tg-text]');
    if (copyText) copyText.removeAttribute('aria-live');
    // Unpainted, so Ribbon paints the copy as soon as it is in the page.
    var copyBar = copy.querySelector('[data-ribbon-bar]');
    if (copyBar) copyBar.removeAttribute('data-ribbon-painted');
    strip.appendChild(copy);
    header.appendChild(strip);

    var doc = document.documentElement;
    doc.classList.add('tg-has-strip');
    var setHeight = function () { doc.style.setProperty('--tg-strip-h', strip.offsetHeight + 'px'); };
    setHeight();
    if ('ResizeObserver' in window) new ResizeObserver(setHeight).observe(strip);
    init(copy);
  }

  function startAll() { document.querySelectorAll('[data-tb-goal]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startAll);
  else startAll();
  document.addEventListener('shopify:section:load', startAll);
})();
