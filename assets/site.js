// Builds the website from the files in content/. To change words, photos or videos,
// edit those files (or use the Pages CMS editor), not this file.
(function () {
  var UI = {
    mn: { all: 'Бүгд', search: 'Хайх…', shown: 'бүтээл', view: 'Үзэх', photo: 'Зураг', video: 'Бичлэг',
          open: 'Нээх', seeAll: 'Бүх бүтээлийг үзэх', page: 'Цахим хуудас', error: 'Уучлаарай, агуулга ачаалж чадсангүй.',
          langs: { mn: 'Монгол хэл дээр', ru: 'Орос хэл дээр', en: 'Англи хэл дээр' },
          short: { mn: 'Монгол', ru: 'Орос', en: 'Англи' },
          cats: { dissertation: 'Диссертаци', monograph: 'Нэг сэдэвт бүтээл', report: 'Төслийн тайлан', handbook: 'Гарын авлага',
                  textbook: 'Сурах бичиг (оюутнуудад)', article: 'Эрдэм шинжилгээний өгүүлэл', conference: 'Хурлын илтгэл' } },
    en: { all: 'All', search: 'Search…', shown: 'works', view: 'View', photo: 'Photo', video: 'Video',
          open: 'Open', seeAll: 'See all works', page: 'Online page', error: 'Sorry, the page content could not be loaded.',
          langs: { mn: 'In Mongolian', ru: 'In Russian', en: 'In English' },
          short: { mn: 'Mongolian', ru: 'Russian', en: 'English' },
          cats: { dissertation: 'Dissertations', monograph: 'Monographs', report: 'Project reports', handbook: 'Handbooks',
                  textbook: 'Textbooks (for students)', article: 'Research papers', conference: 'Conference papers' } }
  };
  // Russian category names, used for the Russian-language works.
  var RU_CATS = { dissertation: 'Диссертация', monograph: 'Монография', article: 'Научные статьи' };
  var CAT_ORDER = ['dissertation', 'monograph', 'report', 'handbook', 'textbook', 'article', 'conference'];
  var PAGES = ['home', 'research', 'durvud', 'bumba', 'videos'];
  var FILES = ['site', 'home', 'works', 'research', 'durvud', 'bumba', 'videos'];

  var params = new URLSearchParams(location.search);
  var lang = params.get('lang') || localStorage.getItem('lang') || 'mn';
  if (!UI[lang]) lang = 'mn';
  var D = {};
  var worksFilter = { lang: 'all', q: '' };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null && text !== '') e.textContent = text;
    return e;
  }
  function t(obj, key) {
    var other = lang === 'mn' ? 'en' : 'mn';
    return (obj && (obj[key + '_' + lang] || obj[key + '_' + other])) || '';
  }
  function src(path) { return (path || '').replace(/^\/+/, ''); }
  function youtubeId(url) {
    var m = String(url || '').match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }
  function paras(text, box) {
    String(text || '').split(/\n\s*\n/).forEach(function (p) { if (p.trim()) box.appendChild(el('p', null, p.trim())); });
    return box;
  }
  function slug(s, i) { return 'g' + i; }
  function link(href, text, cls) {
    var a = el('a', cls, text); a.href = href;
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function currentPage() {
    var h = location.hash.replace(/^#\/?/, '').split('/')[0];
    return PAGES.indexOf(h) >= 0 ? h : 'home';
  }
  function subnav(main, items) {
    var nav = el('nav', 'subnav wrap');
    nav.setAttribute('aria-label', 'Sections');
    items.forEach(function (it) {
      if (!it.label) return;
      var b = el('button', null, it.label); b.type = 'button';
      b.addEventListener('click', function () {
        var target = document.getElementById(it.id);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
      nav.appendChild(b);
    });
    main.appendChild(nav);
  }
  function block(id, heading, band) {
    var outer = el('section', band ? 'band' : null); outer.id = id;
    var inner = el('div', 'wrap block');
    if (heading) inner.appendChild(el('h2', null, heading));
    outer.appendChild(inner);
    return { outer: outer, inner: inner };
  }

  // ---------- shared pieces ----------
  var lb;
  function photoGrid(photos, capKey) {
    var g = el('div', 'gallery');
    (photos || []).forEach(function (ph) {
      var fig = el('figure'); var b = el('button'); b.type = 'button';
      var cap = t(ph, capKey || 'caption');
      if (ph.image) {
        var im = el('img'); im.src = src(ph.image); im.alt = cap; im.loading = 'lazy'; b.appendChild(im);
        b.setAttribute('aria-label', UI[lang].view + ': ' + cap);
        b.addEventListener('click', function () {
          lb.querySelector('img').src = src(ph.image); lb.querySelector('img').alt = cap;
          lb.querySelector('.lb-caption').textContent = cap; lb.showModal();
        });
      } else { b.appendChild(el('span', 'empty', UI[lang].photo)); b.disabled = true; }
      fig.appendChild(b); fig.appendChild(el('figcaption', null, cap)); g.appendChild(fig);
    });
    return g;
  }
  function itemCard(it) {
    var card = el('article', 'card');
    var id = youtubeId(it.youtube_link);
    if (id || it.image) {
      var media = el('div', 'media');
      if (id) {
        var f = el('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + id; f.title = t(it, 'title') || UI[lang].video;
        f.loading = 'lazy'; f.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen'; f.allowFullscreen = true;
        media.appendChild(f);
      } else { var im = el('img'); im.src = src(it.image); im.alt = t(it, 'title'); im.loading = 'lazy'; media.appendChild(im); }
      card.appendChild(media);
    }
    var body = el('div', 'body');
    body.appendChild(el('h4', null, t(it, 'title')));
    if (it.year) body.appendChild(el('p', 'yr', it.year));
    if (t(it, 'text')) body.appendChild(el('p', null, t(it, 'text')));
    if (it.link) body.appendChild(link(it.link, UI[lang].open + ' →'));
    card.appendChild(body);
    return card;
  }
  function groupsBlocks(main, groups, startBand) {
    (groups || []).forEach(function (g, i) {
      var b = block('grp-' + i, t(g, 'title'), (i + (startBand ? 1 : 0)) % 2 === 1);
      if (t(g, 'note')) b.inner.appendChild(el('p', 'note', t(g, 'note')));
      var cards = el('div', 'cards');
      (g.items || []).forEach(function (it) { cards.appendChild(itemCard(it)); });
      b.inner.appendChild(cards);
      main.appendChild(b.outer);
    });
  }
  function workRow(w) {
    var li = el('li');
    li.appendChild(el('span', 'y', w.year));
    var box = el('div', 'w');
    var title = w.link ? link(w.link, w.title, 't') : el('div', 't', w.title);
    box.appendChild(title);
    var meta = el('div', 'd');
    var tag = el('span', 'tag', UI[lang].short[w.language] || ''); meta.appendChild(tag);
    meta.appendChild(document.createTextNode(w.details || ''));
    box.appendChild(meta);
    li.appendChild(box);
    return li;
  }
  function worksList(container, items) {
    container.textContent = '';
    var q = worksFilter.q.toLowerCase();
    var list = items.filter(function (w) {
      if (worksFilter.lang !== 'all' && w.language !== worksFilter.lang) return false;
      return !q || ((w.title || '') + ' ' + (w.details || '') + ' ' + (w.year || '')).toLowerCase().indexOf(q) >= 0;
    });
    container.appendChild(el('p', 'count', list.length + ' ' + UI[lang].shown));
    var ul = el('ul', 'works');
    list.forEach(function (w) { ul.appendChild(workRow(w)); });
    container.appendChild(ul);
  }
  function worksFilters(box, items, out) {
    var f = el('div', 'filters');
    [['all', UI[lang].all], ['mn', UI[lang].short.mn], ['ru', UI[lang].short.ru], ['en', UI[lang].short.en]].forEach(function (o) {
      var b = el('button', null, o[1]); b.type = 'button';
      b.setAttribute('aria-pressed', String(worksFilter.lang === o[0]));
      b.addEventListener('click', function () {
        worksFilter.lang = o[0];
        f.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        worksList(out, items);
      });
      f.appendChild(b);
    });
    var input = el('input'); input.type = 'search'; input.placeholder = UI[lang].search; input.value = worksFilter.q;
    input.setAttribute('aria-label', UI[lang].search);
    input.addEventListener('input', function () { worksFilter.q = input.value; worksList(out, items); });
    f.appendChild(input);
    box.appendChild(f);
  }

  // ---------- pages ----------
  function renderHome(main) {
    var s = D.site, h = D.home;
    var hero = el('section', 'wrap hero');
    var p = el('div', 'portrait');
    if (s.portrait) { var img = el('img'); img.src = src(s.portrait); img.alt = t(s, 'name'); p.appendChild(img); }
    else p.appendChild(el('span', null, UI[lang].photo));
    hero.appendChild(p);
    var ht = el('div', 'hero-text');
    ht.appendChild(el('p', 'eyebrow', t(s, 'title')));
    ht.appendChild(el('h1', null, t(s, 'name')));
    if (t(s, 'fullname') && t(s, 'fullname') !== t(s, 'name')) ht.appendChild(el('p', 'fullname', t(s, 'fullname')));
    hero.appendChild(ht);
    main.appendChild(hero);

    subnav(main, [
      { id: 'intro', label: t(h, 'intro_heading') }, { id: 'cv', label: t(h, 'cv_heading') },
      { id: 'works', label: t(h, 'works_heading') }, { id: 'ebooks', label: t(h, 'ebooks_heading') },
      { id: 'photos', label: t(h, 'photos_heading') }
    ]);

    var b = block('intro', t(h, 'intro_heading'));
    b.inner.appendChild(paras(t(h, 'intro'), el('div', 'prose')));
    main.appendChild(b.outer);

    b = block('cv', t(h, 'cv_heading'), true);
    var ul = el('ul', 'cv');
    (h.cv || []).forEach(function (c) { var li = el('li'); li.appendChild(el('span', 'y', c.years)); li.appendChild(el('span', null, t(c, 'text'))); ul.appendChild(li); });
    b.inner.appendChild(ul);
    if ((h.positions || []).length) {
      b.inner.appendChild(el('h3', null, t(h, 'positions_heading')));
      var pl = el('ul', 'bullets');
      h.positions.forEach(function (x) { pl.appendChild(el('li', null, t(x, 'text'))); });
      b.inner.appendChild(pl);
    }
    main.appendChild(b.outer);

    b = block('works', t(h, 'works_heading'));
    var st = el('div', 'stats');
    (h.works_stats || []).forEach(function (x) { var d = el('div', 'stat'); d.appendChild(el('b', null, x.number)); d.appendChild(el('span', null, t(x, 'label'))); st.appendChild(d); });
    b.inner.appendChild(st);
    b.inner.appendChild(link('#/research', UI[lang].seeAll + ' →', 'btn'));
    main.appendChild(b.outer);

    b = block('ebooks', t(h, 'ebooks_heading'), true);
    if (t(h, 'ebooks_note')) b.inner.appendChild(el('p', 'note', t(h, 'ebooks_note')));
    var ebooks = (D.works.items || []).filter(function (w) { return w.ebook; });
    var out = el('div');
    worksFilters(b.inner, ebooks, out);
    b.inner.appendChild(out);
    worksList(out, ebooks);
    main.appendChild(b.outer);

    b = block('photos', t(h, 'photos_heading'));
    b.inner.appendChild(photoGrid(h.photos));
    main.appendChild(b.outer);
  }

  function pageHead(main, sec) {
    var head = el('section', 'wrap page-head');
    head.appendChild(el('h1', null, t(sec, 'menu')));
    if (t(sec, 'intro')) head.appendChild(el('p', 'lead', t(sec, 'intro')));
    if (sec.link) head.appendChild(link(sec.link, UI[lang].page + ' →', 'btn'));
    main.appendChild(head);
  }

  function renderResearch(main) {
    var sec = D.research, items = D.works.items || [];
    pageHead(main, sec);
    var langsPresent = ['mn', 'ru', 'en'].filter(function (l) { return items.some(function (w) { return w.language === l; }); });
    var nav = langsPresent.map(function (l) { return { id: 'lang-' + l, label: UI[lang].langs[l] }; });
    (sec.groups || []).forEach(function (g, i) { nav.push({ id: 'grp-' + i, label: t(g, 'title') }); });
    subnav(main, nav);
    langsPresent.forEach(function (l, li) {
      var b = block('lang-' + l, UI[lang].langs[l], li % 2 === 1);
      CAT_ORDER.forEach(function (c) {
        var list = items.filter(function (w) { return w.language === l && w.category === c; });
        if (!list.length) return;
        var name = (l === 'ru' && lang === 'mn' && RU_CATS[c]) ? RU_CATS[c] : UI[lang].cats[c];
        b.inner.appendChild(el('h3', 'cat-head', name + ' · ' + list.length));
        var ul = el('ul', 'works');
        list.forEach(function (w) { ul.appendChild(workRow(w)); });
        b.inner.appendChild(ul);
      });
      main.appendChild(b.outer);
    });
    groupsBlocks(main, sec.groups, langsPresent.length % 2 === 1);
  }

  function renderGroups(main, sec) {
    pageHead(main, sec);
    subnav(main, (sec.groups || []).map(function (g, i) { return { id: 'grp-' + i, label: t(g, 'title') }; }));
    groupsBlocks(main, sec.groups, false);
  }

  function render() {
    var page = currentPage();
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    document.querySelectorAll('[data-field]').forEach(function (n) { n.textContent = t(D.site, n.getAttribute('data-field')); });
    document.getElementById('copyright').textContent = '© ' + new Date().getFullYear() + ' ' + t(D.site, 'name');
    var fb = document.getElementById('fb-link');
    if (D.site.facebook) fb.href = D.site.facebook; else fb.parentNode.removeChild(fb);

    var menu = document.getElementById('menu'); menu.textContent = '';
    PAGES.forEach(function (p) {
      var a = link('#/' + p, t(D[p], 'menu'));
      if (p === page) a.setAttribute('aria-current', 'page');
      menu.appendChild(a);
    });

    var main = document.getElementById('page'); main.textContent = '';
    if (page === 'home') renderHome(main);
    else if (page === 'research') renderResearch(main);
    else renderGroups(main, D[page]);
    document.title = (page === 'home' ? '' : t(D[page], 'menu') + ' · ') + t(D.site, 'name');
  }

  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      lang = b.getAttribute('data-lang'); localStorage.setItem('lang', lang);
      if (D.site) render();
    });
  });
  window.addEventListener('hashchange', function () {
    if (!D.site) return;
    render(); window.scrollTo(0, 0); document.getElementById('page').focus({ preventScroll: true });
  });
  lb = document.getElementById('lightbox');
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.querySelector('.close').addEventListener('click', function () { lb.close(); });

  var stamp = Date.now();
  Promise.all(FILES.map(function (f) {
    return fetch('content/' + f + '.json?t=' + stamp, { cache: 'no-store' }).then(function (r) { return r.json(); });
  })).then(function (all) {
    FILES.forEach(function (f, i) { D[f] = all[i]; });
    render();
  }).catch(function () {
    document.getElementById('page').appendChild(el('p', 'wrap', UI[lang].error));
  });
})();
