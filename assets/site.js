// Fills the page from content/site.json in Mongolian or English.
// To change the words, edit content/site.json (or use the Pages CMS editor), not this file.
(function () {
  var UI = {
    mn: { story: 'Намтар', research: 'Судалгаа ба багшлал', works: 'Бүтээлүүд', publications: 'Хэвлэгдсэн бүтээлүүд', photos: 'Зургууд',
          videos: 'Бичлэгүүд', readStory: 'Намтар унших', portrait: 'Хөрөг зураг', photo: 'Зураг',
          video: 'Бичлэг', family: 'Гэр бүл', view: 'Үзэх', error: 'Уучлаарай, агуулга ачаалж чадсангүй.' },
    en: { story: 'Life story', research: 'Research & teaching', works: 'Works', publications: 'Publications', photos: 'Photos',
          videos: 'Videos', readStory: 'Read his story', portrait: 'Portrait photo', photo: 'Photo',
          video: 'Video', family: 'Family', view: 'View', error: 'Sorry, the page content could not be loaded.' }
  };
  var params = new URLSearchParams(location.search);
  var lang = params.get('lang') || localStorage.getItem('lang') || 'mn';
  if (!UI[lang]) lang = 'mn';
  var data = null;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  // Picks the field in the chosen language, falling back to the other one if it is empty.
  function t(obj, key) {
    var other = lang === 'mn' ? 'en' : 'mn';
    return (obj && (obj[key + '_' + lang] || obj[key + '_' + other])) || '';
  }
  function src(path) { return (path || '').replace(/^\/+/, ''); }
  function youtubeId(url) {
    var m = String(url || '').match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }
  function fill(id, items, make) {
    var box = document.getElementById(id);
    box.textContent = '';
    (items || []).forEach(function (it) { box.appendChild(make(it)); });
  }

  function render() {
    var d = data, ui = UI[lang];
    document.documentElement.lang = lang;
    document.title = t(d, 'name') || 'Biography';
    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
    document.querySelectorAll('[data-ui]').forEach(function (n) { n.textContent = ui[n.getAttribute('data-ui')]; });
    document.querySelectorAll('[data-field]').forEach(function (n) { n.textContent = t(d, n.getAttribute('data-field')); });
    document.getElementById('copyright').textContent = '© ' + new Date().getFullYear() + ' · ' + t(d, 'name');

    var p = document.getElementById('portrait');
    if (d.portrait) {
      p.textContent = '';
      var img = el('img'); img.src = src(d.portrait); img.alt = t(d, 'name');
      p.appendChild(img);
    }

    fill('chapters', d.chapters, function (c) {
      var row = el('article', 'chapter');
      row.appendChild(el('p', 'years', c.years));
      var body = el('div', 'body');
      body.appendChild(el('h3', null, t(c, 'title')));
      t(c, 'story').split(/\n\s*\n/).forEach(function (para) {
        if (para.trim()) body.appendChild(el('p', 'story', para.trim()));
      });
      row.appendChild(body);
      return row;
    });

    fill('research-list', d.research, function (r) {
      var card = el('div', 'card');
      card.appendChild(el('h3', null, t(r, 'title')));
      card.appendChild(el('p', null, t(r, 'text')));
      return card;
    });

    fill('pub-list', d.publications, function (pub) {
      var li = el('li');
      li.appendChild(el('span', 'year', pub.year));
      var box = el('div', 'pub');
      var title = el(pub.link ? 'a' : 'div', 'pub-title', pub.title);
      if (pub.link) { title.href = pub.link; title.target = '_blank'; title.rel = 'noopener'; }
      box.appendChild(title);
      if (pub.details) box.appendChild(el('div', 'pub-details', pub.details));
      li.appendChild(box);
      return li;
    });

    var lb = document.getElementById('lightbox');
    fill('gallery', d.photos, function (ph) {
      var fig = el('figure');
      var b = el('button');
      b.type = 'button';
      var cap = t(ph, 'caption');
      if (ph.image) {
        var im = el('img'); im.src = src(ph.image); im.alt = cap; im.loading = 'lazy';
        b.appendChild(im);
        b.setAttribute('aria-label', ui.view + ': ' + cap);
        b.addEventListener('click', function () {
          lb.querySelector('img').src = src(ph.image);
          lb.querySelector('img').alt = cap;
          lb.querySelector('.lb-caption').textContent = cap;
          lb.showModal();
        });
      } else {
        b.appendChild(el('span', 'empty', ui.photo));
        b.disabled = true;
      }
      fig.appendChild(b);
      fig.appendChild(el('figcaption', null, cap));
      return fig;
    });

    fill('video-list', d.videos, function (v) {
      var card = el('div');
      var frame = el('div', 'video-frame');
      var id = youtubeId(v.youtube_link);
      if (id) {
        var f = el('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + id;
        f.title = t(v, 'title') || ui.video;
        f.loading = 'lazy';
        f.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        frame.appendChild(f);
      } else {
        frame.textContent = ui.video;
      }
      card.appendChild(frame);
      card.appendChild(el('h3', null, t(v, 'title')));
      card.appendChild(el('p', null, t(v, 'description')));
      return card;
    });
  }

  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      lang = b.getAttribute('data-lang');
      localStorage.setItem('lang', lang);
      if (data) render();
    });
  });
  var lb = document.getElementById('lightbox');
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.querySelector('.close').addEventListener('click', function () { lb.close(); });

  fetch('content/site.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (d) { data = d; render(); })
    .catch(function () {
      document.querySelector('main').prepend(el('p', 'wrap', UI[lang].error));
    });
})();
