/* 일상으로의 초대 추천템 링크 모음
 * 데이터는 products.json 하나만 고치면 됩니다.
 * (26편 이후 추가: products 배열 맨 끝에 { episode, name, price, short_url, image } 한 항목 추가)
 */
(function () {
  'use strict';

  var state = {
    products: [],
    query: '',
    sort: 'desc' // desc = 최신순(높은 편 번호 먼저), asc = 번호순
  };

  var listEl = document.getElementById('list');
  var emptyEl = document.getElementById('empty');
  var countEl = document.getElementById('count');
  var searchEl = document.getElementById('search');
  var clearEl = document.getElementById('clear-search');
  var resetEl = document.getElementById('reset-search');
  var controlsEl = document.getElementById('controls');
  var disclosureEl = document.getElementById('disclosure');
  var priceNoteEl = document.getElementById('price-note');
  var sortBtns = Array.prototype.slice.call(document.querySelectorAll('.sort-btn'));

  function formatPrice(n) {
    return Number(n).toLocaleString('ko-KR') + '원';
  }

  function tokensOf(query) {
    return query.toLowerCase().replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  }

  function episodeMatches(episode, token) {
    var e = String(episode);
    if (token.charAt(token.length - 1) === '편') {
      return e === token.slice(0, -1);
    }
    return e === token || e.indexOf(token) === 0 || e.slice(-token.length) === token;
  }

  function nameMatches(name, token) {
    return name.toLowerCase().replace(/\s+/g, ' ').indexOf(token) !== -1;
  }

  function matches(product, tokens) {
    return tokens.every(function (tok) {
      if (/^\d+$/.test(tok) || /^\d+편$/.test(tok)) {
        return episodeMatches(product.episode, tok);
      }
      return nameMatches(product.name, tok);
    });
  }

  // 검색어와 일치하는 부분을 <mark>로 감싸 표시 (DOM 노드로만 만들어 안전)
  function appendHighlighted(parent, text, tokens) {
    var lower = text.toLowerCase();
    var ranges = [];
    tokens.forEach(function (tok) {
      if (/^\d+$/.test(tok) && tok.length < 2) return; // 한 자리 숫자는 너무 흔해서 강조 생략
      var from = 0;
      var i;
      while ((i = lower.indexOf(tok, from)) !== -1) {
        ranges.push([i, i + tok.length]);
        from = i + tok.length;
      }
    });
    if (!ranges.length) {
      parent.appendChild(document.createTextNode(text));
      return;
    }
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    ranges.forEach(function (r) {
      var last = merged[merged.length - 1];
      if (last && r[0] <= last[1]) {
        last[1] = Math.max(last[1], r[1]);
      } else {
        merged.push([r[0], r[1]]);
      }
    });
    var pos = 0;
    merged.forEach(function (r) {
      if (r[0] > pos) parent.appendChild(document.createTextNode(text.slice(pos, r[0])));
      var mark = document.createElement('mark');
      mark.textContent = text.slice(r[0], r[1]);
      parent.appendChild(mark);
      pos = r[1];
    });
    if (pos < text.length) parent.appendChild(document.createTextNode(text.slice(pos)));
  }

  function createCard(product, tokens, index) {
    var li = document.createElement('li');
    li.className = 'card-item';

    var a = document.createElement('a');
    a.className = 'card';
    a.href = product.short_url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer sponsored nofollow';
    a.setAttribute('aria-label', product.episode + '편 ' + product.name + ' — 쿠팡에서 보기 (새 창)');

    var img = document.createElement('img');
    img.className = 'thumb';
    img.src = product.image;
    img.alt = product.episode + '편 ' + product.name + ' 상품 이미지';
    img.width = 200;
    img.height = 200;
    img.decoding = 'async';
    if (index < 5) {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    } else {
      img.loading = 'lazy';
    }
    a.appendChild(img);

    var body = document.createElement('div');
    body.className = 'card-body';

    var top = document.createElement('div');
    top.className = 'card-top';
    var badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = product.episode + '편';
    if (tokens.some(function (t) { return /^\d+편?$/.test(t); })) {
      badge.style.boxShadow = '0 0 0 2px #ffd0b8';
    }
    top.appendChild(badge);
    body.appendChild(top);

    var name = document.createElement('h2');
    name.className = 'name';
    appendHighlighted(name, product.name, tokens);
    body.appendChild(name);

    var foot = document.createElement('div');
    foot.className = 'card-foot';
    var price = document.createElement('span');
    price.className = 'price';
    price.textContent = formatPrice(product.price);
    foot.appendChild(price);

    var cta = document.createElement('span');
    cta.className = 'cta';
    cta.textContent = '쿠팡에서 보기 →';
    foot.appendChild(cta);
    body.appendChild(foot);

    a.appendChild(body);
    li.appendChild(a);
    return li;
  }

  function render() {
    var tokens = tokensOf(state.query);
    var items = state.products.filter(function (p) { return matches(p, tokens); });
    items.sort(function (a, b) {
      return state.sort === 'desc' ? b.episode - a.episode : a.episode - b.episode;
    });

    listEl.textContent = '';
    var frag = document.createDocumentFragment();
    items.forEach(function (p, i) { frag.appendChild(createCard(p, tokens, i)); });
    listEl.appendChild(frag);

    emptyEl.hidden = items.length !== 0;
    if (tokens.length) {
      countEl.textContent = '검색 결과 ' + items.length + '개';
    } else {
      countEl.textContent = '전체 ' + items.length + '개';
    }
    clearEl.hidden = state.query.length === 0;
  }

  function syncUrl() {
    try {
      var params = new URLSearchParams();
      if (state.query.trim()) params.set('q', state.query.trim());
      if (state.sort !== 'desc') params.set('sort', state.sort);
      var qs = params.toString();
      var url = location.pathname + (qs ? '?' + qs : '') + location.hash;
      history.replaceState(null, '', url);
    } catch (e) { /* 무시 */ }
  }

  function setSort(sort) {
    state.sort = sort === 'asc' ? 'asc' : 'desc';
    sortBtns.forEach(function (btn) {
      var active = btn.getAttribute('data-sort') === state.sort;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    render();
    syncUrl();
  }

  function setQuery(q) {
    state.query = q;
    render();
    syncUrl();
  }

  searchEl.addEventListener('input', function () { setQuery(searchEl.value); });

  clearEl.addEventListener('click', function () {
    searchEl.value = '';
    setQuery('');
    searchEl.focus();
  });

  resetEl.addEventListener('click', function () {
    searchEl.value = '';
    setQuery('');
    searchEl.focus();
  });

  sortBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setSort(btn.getAttribute('data-sort'));
    });
  });

  window.addEventListener('scroll', function () {
    controlsEl.classList.toggle('is-stuck', window.scrollY > 120);
  }, { passive: true });

  // URL 파라미터(?q=, ?sort=) 복원
  try {
    var sp = new URLSearchParams(location.search);
    var q0 = sp.get('q') || '';
    if (q0) searchEl.value = q0;
    state.query = q0;
    if (sp.get('sort') === 'asc') state.sort = 'asc';
  } catch (e) { /* 무시 */ }
  sortBtns.forEach(function (btn) {
    var active = btn.getAttribute('data-sort') === state.sort;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  clearEl.hidden = state.query.length === 0;

  fetch('products.json', { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      state.products = (data.products || []).slice();
      if (data.disclosure && disclosureEl) {
        disclosureEl.textContent = data.disclosure;
        var foot = document.querySelector('.footer-disclosure');
        if (foot) foot.textContent = data.disclosure;
      }
      if (data.price_note && priceNoteEl) priceNoteEl.textContent = data.price_note;
      render();
    })
    .catch(function (err) {
      countEl.textContent = '';
      emptyEl.hidden = false;
      emptyEl.querySelector('.empty-title').textContent = '상품 목록을 불러오지 못했어요.';
      emptyEl.querySelector('.empty-sub').textContent = '잠시 후 새로고침해 주세요.';
      resetEl.hidden = true;
      if (window.console) console.error(err);
    });
})();
