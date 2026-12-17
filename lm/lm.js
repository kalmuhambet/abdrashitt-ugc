/* Лид-магниты: визит и переход на тест пишутся в ту же таблицу «Клики», что и главная.
   product = slug статьи, source = lm_article (визит) или lm_cta / lm_bar (переход на тест). */
(function () {
  var trackEndpoint = 'https://script.google.com/macros/s/AKfycbxAWiVChx1nrkQELebkYuHqmu-fITBFDJE_l7DmWi9wFQj3XFsqok4E7pc-qiVqtEBG2Q/exec';
  var slug = document.body.getAttribute('data-slug') || '';
  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var q = new URLSearchParams(location.search);
  // Ссылка из ManyChat может прийти без меток: тогда подставляем метки этой рассылки.
  var defaults = { utm_source: 'instagram', utm_medium: 'dm_follow', utm_campaign: 'lm_articles_dec26', utm_content: slug, utm_term: '' };

  function visitorId() {
    try {
      var v = localStorage.getItem('mk-vid');
      if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)); localStorage.setItem('mk-vid', v); }
      return v;
    } catch (e) { return ''; }
  }

  function track(event, source) {
    var body = { event: event, product: slug, source: source, visitor_id: visitorId(), page_url: location.href, landing_url: location.href, referrer: document.referrer || '' };
    keys.forEach(function (k) { body[k] = (q.get(k) || defaults[k] || '').slice(0, 200); });
    var data = JSON.stringify(body);
    try {
      if (!(navigator.sendBeacon && navigator.sendBeacon(trackEndpoint, new Blob([data], { type: 'text/plain;charset=utf-8' }))))
        fetch(trackEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: data, keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  track('visit', 'lm_article');

  document.querySelectorAll('[data-cta]').forEach(function (a) {
    a.addEventListener('click', function () { track('cta_click', 'lm_cta'); });
  });
  document.querySelectorAll('.bar-test').forEach(function (a) {
    a.addEventListener('click', function () { track('cta_click', 'lm_bar'); });
  });
  document.querySelectorAll('[data-ig]').forEach(function (a) {
    a.addEventListener('click', function () { track('instagram_click', 'lm_article'); });
  });

  // Полоска прочитанного
  var bar = document.querySelector('.progress i');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
      ticking = false;
    });
  }
  if (bar) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }

  // График-пример заполняется, когда до него дочитали
  var graph = document.querySelector('.graph');
  if (graph) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { graph.classList.add('on'); io.disconnect(); } });
      }, { threshold: 0.5 });
      io.observe(graph);
    } else { graph.classList.add('on'); }
  }
})();
