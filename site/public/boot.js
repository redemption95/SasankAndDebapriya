/* runs before the page paints: decides whether to show the "Open invitation" cover (first visit only).
   ?welcome=1 shows it again (for testing). Without JavaScript the cover never shows. */
(function () {
  var d = document.documentElement; d.classList.add('js');
  try {
    if (/[?&]welcome=1/.test(location.search)) localStorage.removeItem('sd-opened');
    if (localStorage.getItem('sd-opened') === '1') d.classList.add('opened');
  } catch (e) { d.classList.add('opened'); }
})();
