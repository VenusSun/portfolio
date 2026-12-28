/* 喜之狼 · 作品集（详细版） — 渲染 + 预览器 */
(function () {
  'use strict';
  var D = window.PORTFOLIO;
  if (!D) return;

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ---------- hero intro ---------- */
  var hi = $('#heroIntro');
  if (hi) hi.textContent = D.meta.intro;

  /* ---------- counts & stats ---------- */
  var nV = D.categories.reduce(function (a, c) { return a + c.items.length; }, 0);
  var nI = D.galleries.reduce(function (a, g) { return a + g.items.length; }, 0);
  var cv = $('#cntVideos'), ci = $('#cntImages');
  if (cv) cv.textContent = nV;
  if (ci) ci.textContent = nI;

  var stats = [
    ['5', '年', '视频内容 / 直播视觉经验'],
    [String(nV), '条', '视频作品在线 · 全部带原声'],
    [String(nI), '张', '摄影 / 平面 / 设计图片'],
    [String(D.categories.length), '类', '技能与作品类别 · 全流程覆盖']
  ];
  var statsEl = $('#stats');
  if (statsEl) {
    statsEl.innerHTML = stats.map(function (s) {
      return '<div class="stat reveal"><b>' + esc(s[0]) + '<i>' + esc(s[1]) + '</i></b><span>' + esc(s[2]) + '</span></div>';
    }).join('');
  }

  /* ---------- video card ---------- */
  function vcard(v) {
    return '<article class="vcard reveal" tabindex="0" role="button" aria-label="播放：' + esc(v.title) + '" data-video="' + esc(v.id) + '">' +
      '<div class="vcard-media">' +
        '<img src="' + esc(v.poster) + '" alt="' + esc(v.title) + ' 封面" loading="lazy" decoding="async">' +
        '<div class="vcard-play"><span aria-hidden="true">▶</span></div>' +
        '<span class="vcard-dur">' + esc(v.dur) + '</span>' +
      '</div>' +
      '<div class="vcard-body">' +
        '<p class="vcard-tag">' + esc(v.tag) + '</p>' +
        '<h3 class="vcard-title">' + esc(v.title) + '</h3>' +
        '<p class="vcard-desc">' + esc(v.desc) + '</p>' +
      '</div>' +
    '</article>';
  }

  var fg = $('#featuredGrid');
  if (fg) fg.innerHTML = D.featured.map(vcard).join('');

  var catsEl = $('#cats');
  if (catsEl) {
    catsEl.innerHTML = D.categories.map(function (cat) {
      return '<section class="cat-block" id="cat-' + esc(cat.id) + '">' +
        '<header class="cat-head">' +
          '<span class="cat-no">' + esc(cat.no) + '</span>' +
          '<h3 class="cat-title">' + esc(cat.title) + '<span class="cat-count">' + cat.items.length + ' 条</span></h3>' +
          '<p class="cat-sub">' + esc(cat.sub) + '</p>' +
        '</header>' +
        '<div class="video-grid">' + cat.items.map(vcard).join('') + '</div>' +
      '</section>';
    }).join('');
  }

  /* ---------- galleries ---------- */
  function gblock(g) {
    var cls = g.id === 'tsy_fx' ? 'gal-block gal-feature' : 'gal-block';
    return '<section class="' + cls + '" id="gal-' + esc(g.id) + '">' +
      '<header class="gal-head"><h3>' + esc(g.title) + '</h3><span class="gal-count">' + g.items.length + ' 张</span>' +
      (g.sub ? '<span class="gal-sub">' + esc(g.sub) + '</span>' : '') + '</header>' +
      '<div class="thumb-grid">' + g.items.map(function (it, i) {
        return '<button class="thumb reveal" type="button" data-gal="' + esc(g.id) + '" data-i="' + i + '" aria-label="放大：' + esc(it.caption) + '">' +
          '<img src="' + esc(it.thumb) + '" alt="' + esc(it.caption) + '" loading="lazy" decoding="async">' +
        '</button>';
      }).join('') + '</div>' +
    '</section>';
  }
  var galEl = $('#galleries');
  if (galEl) galEl.innerHTML = D.galleries.map(gblock).join('');

  /* ---------- viewer modal ---------- */
  var modal = $('#modal'), stage = $('#mStage');
  var mKicker = $('#mKicker'), mTitle = $('#mTitle'), mDesc = $('#mDesc'), mCount = $('#mCount');
  var mPrev = $('#mPrev'), mNext = $('#mNext');
  var view = null;

  function stopMedia() {
    var v = stage.querySelector('video');
    if (v) {
      try { v.pause(); } catch (e) {}
      v.removeAttribute('src');
      try { v.load(); } catch (e) {}
    }
    stage.innerHTML = '';
  }

  function renderViewer() {
    if (!view) return;
    stopMedia();
    var it = view.list[view.idx];
    if (view.type === 'video') {
      var v = document.createElement('video');
      v.src = it.video;
      v.poster = it.poster;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      v.preload = 'metadata';
      v.setAttribute('playsinline', '');
      stage.appendChild(v);
      mKicker.textContent = it.tag;
      mTitle.textContent = it.title;
      mDesc.textContent = it.desc;
    } else {
      var img = document.createElement('img');
      img.src = it.full;
      img.alt = it.caption;
      stage.appendChild(img);
      mKicker.textContent = '图片';
      mTitle.textContent = it.caption;
      mDesc.textContent = '';
    }
    mCount.textContent = (view.idx + 1) + ' / ' + view.list.length;
    mPrev.hidden = view.list.length <= 1;
    mNext.hidden = view.list.length <= 1;
  }

  function openViewer(vw) {
    view = vw;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    renderViewer();
  }

  function closeViewer() {
    stopMedia();
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    view = null;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  function step(d) {
    if (!view) return;
    view.idx = (view.idx + d + view.list.length) % view.list.length;
    renderViewer();
  }

  var lastFocus = null;

  document.addEventListener('click', function (e) {
    var card = e.target.closest ? e.target.closest('.vcard') : null;
    if (card && card.dataset.video) {
      lastFocus = card;
      var id = card.dataset.video;
      var block = card.closest('.cat-block');
      var list = D.featured;
      if (block) {
        var cat = D.categories.filter(function (c) { return 'cat-' + c.id === block.id; })[0];
        if (cat) list = cat.items;
      }
      var idx = -1;
      for (var i = 0; i < list.length; i++) { if (list[i].id === id) { idx = i; break; } }
      openViewer({ type: 'video', list: list, idx: Math.max(0, idx) });
      return;
    }

    var th = e.target.closest ? e.target.closest('.thumb') : null;
    if (th) {
      lastFocus = th;
      var g = D.galleries.filter(function (x) { return x.id === th.dataset.gal; })[0];
      if (g) openViewer({ type: 'image', list: g.items, idx: parseInt(th.dataset.i, 10) || 0 });
      return;
    }

    if (e.target.closest && e.target.closest('[data-close]')) { closeViewer(); return; }
    if (e.target.closest && e.target.closest('#mPrev')) { step(-1); return; }
    if (e.target.closest && e.target.closest('#mNext')) { step(1); return; }
  });

  document.addEventListener('keydown', function (e) {
    if (modal.hidden) {
      if ((e.key === 'Enter' || e.key === ' ')) {
        var a = document.activeElement;
        if (a && a.classList && a.classList.contains('vcard')) { e.preventDefault(); a.click(); }
      }
      return;
    }
    if (e.key === 'Escape') { closeViewer(); }
    else if (e.key === 'ArrowLeft') { step(-1); }
    else if (e.key === 'ArrowRight') { step(1); }
  });

  /* ---------- topbar & reveal ---------- */
  var topbar = $('#topbar');
  function onScroll() {
    if (!topbar) return;
    if (window.scrollY > 24) topbar.classList.add('scrolled');
    else topbar.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }
})();
