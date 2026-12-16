/* 동대문구 관공서 바로가기 — Vanilla JS (routes.js 의 ROUTES 사용) */
(function () {
  "use strict";

  var CATEGORIES = [
    { id: "all", label: "전체" },
    { id: "core", label: "대표기관" },
    { id: "dong", label: "동주민센터" },
    { id: "family", label: "구 운영 서비스" },
    { id: "agency", label: "유관기관" }
  ];
  var CATEGORY_IDS = CATEGORIES.map(function (c) { return c.id; });
  var FAV_KEY = "ddm-routes:favorites";
  var HOME_URL = "https://www.ddm.go.kr";

  var routes = (typeof ROUTES !== "undefined" && Array.isArray(ROUTES)) ? ROUTES : [];

  /* ---------- 상태 ---------- */
  var state = {
    tab: readHash(),
    query: "",
    favorites: loadFavorites()
  };

  /* ---------- DOM ---------- */
  var $search = document.getElementById("search-input");
  var $tablist = document.getElementById("tablist");
  var $panel = document.getElementById("panel");
  var $favSection = document.getElementById("favorites");
  var $favList = document.getElementById("favorites-list");
  var $status = document.getElementById("status");

  /* ---------- 유틸 ---------- */
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "text") el.textContent = v;
        else if (k === "className") el.className = v;
        else el.setAttribute(k, v === true ? "" : String(v));
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return el;
  }

  function hostname(url) {
    try { return new URL(url).hostname; }
    catch (e) { return url.replace(/^https?:\/\//, "").split(/[/?#]/)[0]; }
  }

  function isInsecure(url) { return /^http:\/\//i.test(url); }

  /* ---------- 초성 검색 ---------- */
  var CHO = ["ㄱ","ㄲ","ㄴ","ㄷ","ㄸ","ㄹ","ㅁ","ㅂ","ㅃ","ㅅ","ㅆ","ㅇ","ㅈ","ㅉ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
  var CHO_SET = {};
  CHO.forEach(function (c) { CHO_SET[c] = true; });

  function choOf(ch) {
    var code = ch.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) return CHO[Math.floor((code - 0xAC00) / 588)];
    return ch;
  }

  function normalize(s) {
    return String(s || "").toLowerCase().replace(/\s+/g, "");
  }

  /* 질의의 각 글자가 같은 글자이거나, 초성 자모라면 대상 글자의 초성과 일치하는지 검사
     → "보건소", "ㅂㄱㅅ", "보ㄱㅅ" 모두 "동대문구 보건소"와 매칭 */
  function fuzzyIncludes(text, q) {
    if (!q) return true;
    var n = text.length, m = q.length;
    outer:
    for (var i = 0; i + m <= n; i++) {
      for (var j = 0; j < m; j++) {
        var qc = q.charAt(j), tc = text.charAt(i + j);
        if (qc === tc) continue;
        if (CHO_SET[qc] && choOf(tc) === qc) continue;
        continue outer;
      }
      return true;
    }
    return false;
  }

  /* 검색 대상 문자열은 항목별로 미리 계산 */
  var searchFields = {};
  routes.forEach(function (r) {
    searchFields[r.id] = [r.name, r.desc, hostname(r.url)].concat(r.tags || []).map(normalize);
  });

  function matches(route, q) {
    if (!q) return true;
    var fields = searchFields[route.id] || [];
    for (var i = 0; i < fields.length; i++) {
      if (fuzzyIncludes(fields[i], q)) return true;
    }
    return false;
  }

  /* ---------- 즐겨찾기 (localStorage, 실패 시 메모리만 사용) ---------- */
  function loadFavorites() {
    try {
      var raw = window.localStorage.getItem(FAV_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (x) { return typeof x === "string"; }) : [];
    } catch (e) {
      return [];
    }
  }

  function saveFavorites() {
    try { window.localStorage.setItem(FAV_KEY, JSON.stringify(state.favorites)); }
    catch (e) { /* 저장 불가(사생활 보호 모드 등) — 이번 방문 동안만 유지 */ }
  }

  function isFav(id) { return state.favorites.indexOf(id) !== -1; }

  function toggleFav(id) {
    var i = state.favorites.indexOf(id);
    if (i === -1) state.favorites.push(id);
    else state.favorites.splice(i, 1);
    saveFavorites();
  }

  /* ---------- 해시(탭 상태) ---------- */
  function readHash() {
    var id = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    return CATEGORY_IDS.indexOf(id) !== -1 ? id : "all";
  }

  function writeHash(id) {
    var hash = "#" + id;
    if (location.hash === hash) return;
    try { history.replaceState(null, "", hash); }
    catch (e) { location.hash = hash; }
  }

  /* ---------- 렌더링: 공통 조각 ---------- */
  function newWindowLabel(route, suffix) {
    return route.name + (suffix || "") + " (새 창 열림)";
  }

  function favButton(route, region) {
    var on = isFav(route.id);
    return h("button", {
      type: "button",
      className: "fav-btn",
      "aria-pressed": on ? "true" : "false",
      "aria-label": route.name + (on ? " 즐겨찾기 해제" : " 즐겨찾기 추가"),
      title: on ? "즐겨찾기 해제" : "즐겨찾기 추가",
      "data-fav": route.id,
      "data-region": region
    }, [on ? "★" : "☆"]);
  }

  function badges(route) {
    var list = [];
    if (route.verified === false) {
      list.push(h("span", { className: "badge badge-warn", text: "주소 확인 필요" }));
    }
    if (isInsecure(route.url)) {
      list.push(h("span", {
        className: "badge badge-http",
        title: "https가 아닌 http 주소입니다",
        text: "보안연결 아님"
      }));
    }
    return list;
  }

  function card(route, region) {
    var b = badges(route);
    return h("li", { className: "card" }, [
      h("h3", { text: route.name }),
      route.desc ? h("p", { className: "desc", text: route.desc }) : null,
      h("p", { className: "domain" }, [h("span", { className: "visually-hidden", text: "주소: " }), hostname(route.url)]),
      b.length ? h("div", { className: "badges" }, b) : null,
      h("a", {
        className: "go",
        href: route.url,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": newWindowLabel(route, " 바로가기")
      }, ["바로가기 ", h("span", { "aria-hidden": "true", text: "↗" })]),
      favButton(route, region)
    ]);
  }

  function chip(route, region) {
    var b = badges(route).map(function (el) { el.classList.add("chip-badge"); return el; });
    return h("li", { className: "chip" }, [
      h("a", {
        href: route.url,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": newWindowLabel(route, " 주민센터 바로가기"),
        title: hostname(route.url)
      }, [route.name]),
      b.length ? h("span", null, b) : null,
      favButton(route, region)
    ]);
  }

  function list(items, category, region) {
    if (category === "dong") {
      return h("ul", { className: "chips" }, items.map(function (r) { return chip(r, region); }));
    }
    return h("ul", { className: "grid" }, items.map(function (r) { return card(r, region); }));
  }

  function emptyMessage() {
    return h("div", { className: "empty" }, [
      h("p", null, [h("strong", { text: "검색 결과가 없습니다" })]),
      h("p", { text: "다른 검색어를 입력하거나, 동대문구청 홈페이지에서 직접 찾아보세요." }),
      h("p", null, [
        h("a", {
          href: HOME_URL,
          target: "_blank",
          rel: "noopener noreferrer",
          "aria-label": "동대문구청 메인 홈페이지 바로가기 (새 창 열림)"
        }, ["동대문구청 메인 홈페이지 바로가기 ↗"])
      ])
    ]);
  }

  /* ---------- 렌더링: 탭 ---------- */
  function buildTabs() {
    CATEGORIES.forEach(function (c) {
      var btn = h("button", {
        type: "button",
        role: "tab",
        id: "tab-" + c.id,
        className: "tab",
        "aria-controls": "panel",
        "data-tab": c.id
      }, [
        h("span", { className: "tab-label", text: c.label }),
        h("span", { className: "count", "data-count": c.id, text: "0" })
      ]);
      $tablist.appendChild(btn);
    });
  }

  function updateTabs(counts) {
    CATEGORIES.forEach(function (c) {
      var btn = document.getElementById("tab-" + c.id);
      var selected = c.id === state.tab;
      btn.setAttribute("aria-selected", selected ? "true" : "false");
      btn.tabIndex = selected ? 0 : -1;
      btn.querySelector(".count").textContent = String(counts[c.id]);
      btn.setAttribute("aria-label", c.label + " " + counts[c.id] + "개");
    });
    $panel.setAttribute("aria-labelledby", "tab-" + state.tab);
  }

  /* ---------- 렌더링: 전체 ---------- */
  function render() {
    var q = normalize(state.query);
    var filtered = routes.filter(function (r) { return matches(r, q); });

    var byCat = { core: [], dong: [], family: [], agency: [] };
    filtered.forEach(function (r) { if (byCat[r.category]) byCat[r.category].push(r); });
    var counts = {
      all: filtered.length,
      core: byCat.core.length,
      dong: byCat.dong.length,
      family: byCat.family.length,
      agency: byCat.agency.length
    };
    updateTabs(counts);

    /* 즐겨찾기: 탭과 무관하게 맨 위 고정, 검색어는 적용 */
    var favItems = state.favorites
      .map(function (id) { return routes.filter(function (r) { return r.id === id; })[0]; })
      .filter(function (r) { return r && matches(r, q); });
    $favList.textContent = "";
    if (favItems.length) {
      $favList.appendChild(h("ul", { className: "grid" }, favItems.map(function (r) { return card(r, "fav"); })));
      $favSection.hidden = false;
    } else {
      $favSection.hidden = true;
    }

    /* 탭 패널 */
    $panel.textContent = "";
    var shown = counts[state.tab];
    if (shown === 0) {
      $panel.appendChild(emptyMessage());
    } else {
      var cats = state.tab === "all" ? CATEGORIES.slice(1) : CATEGORIES.filter(function (c) { return c.id === state.tab; });
      cats.forEach(function (c) {
        var items = byCat[c.id];
        if (!items.length) return;
        var titleId = "sec-" + c.id;
        $panel.appendChild(h("section", { "aria-labelledby": titleId }, [
          h("h2", { id: titleId, className: "section-title" }, [
            c.label,
            h("span", { className: "section-count", text: items.length + "곳" })
          ]),
          list(items, c.id, "main")
        ]));
      });
    }

    $status.textContent = state.query
      ? "“" + state.query + "” 검색 결과 " + shown + "건"
      : "";
  }

  /* ---------- 이벤트 ---------- */
  function selectTab(id, focus) {
    if (CATEGORY_IDS.indexOf(id) === -1) return;
    state.tab = id;
    writeHash(id);
    render();
    if (focus) document.getElementById("tab-" + id).focus();
  }

  $tablist.addEventListener("click", function (e) {
    var btn = e.target.closest("[role=tab]");
    if (btn) selectTab(btn.getAttribute("data-tab"), true);
  });

  /* WAI-ARIA 탭 키보드 패턴: ←/→, Home/End */
  $tablist.addEventListener("keydown", function (e) {
    var idx = CATEGORY_IDS.indexOf(state.tab);
    var next = null;
    if (e.key === "ArrowRight") next = (idx + 1) % CATEGORY_IDS.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + CATEGORY_IDS.length) % CATEGORY_IDS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = CATEGORY_IDS.length - 1;
    if (next !== null) {
      e.preventDefault();
      selectTab(CATEGORY_IDS[next], true);
    }
  });

  window.addEventListener("hashchange", function () {
    var id = readHash();
    if (id !== state.tab) { state.tab = id; render(); }
  });

  $search.addEventListener("input", function () {
    state.query = $search.value.trim();
    render();
  });

  /* 즐겨찾기 토글 (이벤트 위임) — 재렌더 후 같은 버튼으로 포커스 복원 */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-fav]");
    if (!btn) return;
    var id = btn.getAttribute("data-fav");
    var region = btn.getAttribute("data-region");
    toggleFav(id);
    render();
    var target =
      document.querySelector('button[data-fav="' + id + '"][data-region="' + region + '"]') ||
      document.querySelector('button[data-fav="' + id + '"]');
    if (target) target.focus();
    var r = routes.filter(function (x) { return x.id === id; })[0];
    if (r) $status.textContent = r.name + (isFav(id) ? " 즐겨찾기에 추가됨" : " 즐겨찾기에서 해제됨");
  });

  /* 단축키: "/" 검색창 포커스, Esc 검색어 지우기 */
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    var typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
    if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      $search.focus();
      $search.select();
    } else if (e.key === "Escape" && (t === $search || $search.value)) {
      e.preventDefault();
      if ($search.value) {
        $search.value = "";
        state.query = "";
        render();
      }
      $search.focus();
    }
  });

  /* ---------- 시작 ---------- */
  buildTabs();
  writeHash(state.tab);
  render();
})();
