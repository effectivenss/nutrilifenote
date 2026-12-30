/* 뉴트리라이프 노트 — 사이트 검색 (정적 search-index.json + 순수 JS) */
(function () {
  "use strict";

  var root = document.querySelector("[data-site-search]");
  if (!root) return;

  var form = root.querySelector("[data-search-form]");
  var input = root.querySelector("[data-search-input]");
  var clearBtn = root.querySelector("[data-search-clear]");
  var panel = root.querySelector("[data-search-panel]");
  var resultsBlock = root.querySelector("[data-ss-results-block]");
  var resultsList = root.querySelector("[data-ss-results]");
  var statusEl = root.querySelector("[data-ss-status]");
  var suggestBlock = root.querySelector("[data-ss-suggest-block]");
  var suggestTitle = root.querySelector("[data-ss-suggest-title]");
  var suggestWrap = root.querySelector("[data-ss-suggest]");

  /* 빈 검색창 추천 키워드 (실제 수록 글에 모두 검색 결과가 있는 말만 사용) */
  var RECOMMENDED = ["오메가3", "엽산", "철분", "비타민D", "유산균", "갱년기", "손톱 영양제", "아연"];
  /* 결과 없음 시 대체 추천어 */
  var FALLBACK = ["오메가3", "엽산", "비타민D", "철분", "유산균"];

  var items = [];
  var ready = false;
  var loadError = false;
  var pendingQuery = "";
  var state = "closed"; /* idle | results | empty | closed */
  /* 허브(/) 전용: data-search-collapse-idle="true"면 빈 검색어 idle 상태를 접어 두고
     검색창 클릭/포커스 시에만 추천 검색어 8칩을 편다. 다른 페이지는 기존 그대로 idle 열림 */
  var collapseIdle = root.getAttribute("data-search-collapse-idle") === "true";
  var idleOpen = !collapseIdle;
  var skipFocusOpen = false;

  function norm(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/\s+/g, " ").trim();
  }

  function prepare(list) {
    return (list || []).map(function (it) {
      var copy = {};
      for (var k in it) {
        if (Object.prototype.hasOwnProperty.call(it, k)) copy[k] = it[k];
      }
      copy._title = norm(it.title);
      copy._summary = norm(it.summary);
      copy._tags = norm((it.tags || []).join(" "));
      copy._keywords = norm((it.keywords || []).join(" "));
      copy._channel = norm([it.channel || "", (it.channel_labels || []).join(" "), it.channel_slug || ""].join(" "));
      copy._category = norm(it.category || "");
      copy._hay = norm([
        it.title,
        it.summary,
        it.category,
        it.channel,
        (it.channel_labels || []).join(" "),
        (it.tags || []).join(" "),
        (it.keywords || []).join(" "),
        it.channel_slug
      ].join(" "));
      return copy;
    });
  }

  function search(q) {
    var nq = norm(q);
    if (!nq) return [];
    var tokens = nq.split(" ").filter(function (t) { return t.length > 0; });
    var scored = [];
    items.forEach(function (it) {
      for (var i = 0; i < tokens.length; i++) {
        if (it._hay.indexOf(tokens[i]) === -1) return;
      }
      var score = 0;
      tokens.forEach(function (t) {
        if (it._title.indexOf(t) !== -1) score += 6;
        if (it._keywords.indexOf(t) !== -1) score += 4;
        if (it._tags.indexOf(t) !== -1) score += 3;
        if (it._channel.indexOf(t) !== -1) score += 2;
        if (it._summary.indexOf(t) !== -1) score += 1;
        if (it._category.indexOf(t) !== -1) score += 1;
      });
      if (it.type === "hub") score -= 2;
      scored.push({ item: it, score: score });
    });
    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return String(b.item.date || "").localeCompare(String(a.item.date || ""));
    });
    return scored.map(function (x) { return x.item; });
  }

  function validTerm(term, q) {
    var t = String(term == null ? "" : term).trim();
    if (!t || t.length > 18) return false;
    if (/[<>]/.test(t)) return false;
    if (q != null && norm(t) === norm(q)) return false;
    return search(t).length > 0;
  }

  /* 결과가 있을 때: 같은 채널·태그 기반 연관검색어 3~6개 */
  function relatedFor(q, results) {
    var scores = {};
    var labels = {};
    function add(term, w) {
      var t = String(term == null ? "" : term).trim();
      if (!t || t.length > 18) return;
      var key = norm(t);
      if (!labels[key]) labels[key] = t;
      scores[key] = (scores[key] || 0) + w;
    }
    var basis = results.filter(function (it) { return it.type !== "hub"; });
    if (!basis.length) basis = results;
    basis.slice(0, 5).forEach(function (it, idx) {
      var w = 5 - idx;
      (it.tags || []).forEach(function (t) { add(t, w * 3); });
      (it.channel_labels || []).forEach(function (c) { add(c, w * 2); });
      if (it.channel) add(it.channel, w * 2);
      (it.keywords || []).forEach(function (k) { add(k, w); });
    });
    var picked = [];
    Object.keys(scores).sort(function (a, b) {
      return scores[b] - scores[a] || a.length - b.length;
    }).forEach(function (key) {
      if (picked.length >= 6) return;
      var term = labels[key];
      if (term === undefined) return;
      if (picked.indexOf(term) !== -1) return;
      if (!validTerm(term, q)) return;
      picked.push(term);
    });
    for (var i = 0; i < RECOMMENDED.length && picked.length < 3; i++) {
      var r = RECOMMENDED[i];
      if (!validTerm(r, q)) continue;
      if (picked.indexOf(r) !== -1) continue;
      picked.push(r);
    }
    return picked.slice(0, 6);
  }

  function makeChip(term) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "ss-chip";
    b.setAttribute("data-ss-chip", term);
    b.textContent = term;
    b.addEventListener("click", function () {
      input.value = term;
      clearBtn.hidden = false;
      execute(term, true);
      input.focus();
    });
    return b;
  }

  function renderChips(terms) {
    suggestWrap.textContent = "";
    terms.forEach(function (t) { suggestWrap.appendChild(makeChip(t)); });
  }

  function renderResults(list) {
    resultsList.textContent = "";
    list.forEach(function (it) {
      var li = document.createElement("li");
      li.className = "ss-result";
      var a = document.createElement("a");
      a.className = "ss-result-link";
      a.href = it.url; /* 절대 경로 · 같은 탭 이동 (target 없음) */
      var meta = document.createElement("span");
      meta.className = "ss-result-meta";
      var metaText = it.type === "hub"
        ? "채널 허브 · " + (it.channel || "")
        : [it.channel || "", it.category || ""].filter(Boolean).join(" · ");
      meta.textContent = metaText;
      var title = document.createElement("strong");
      title.className = "ss-result-title";
      title.textContent = it.title;
      var sum = document.createElement("span");
      sum.className = "ss-result-summary";
      sum.textContent = it.summary || "";
      a.appendChild(meta);
      a.appendChild(title);
      if (it.summary) a.appendChild(sum);
      li.appendChild(a);
      resultsList.appendChild(li);
    });
  }

  function setState(next) {
    state = next;
    var collapsed = next === "closed" || (next === "idle" && !idleOpen);
    root.setAttribute("data-search-state", next);
    panel.setAttribute("data-search-state", next);
    root.setAttribute("data-search-collapsed", collapsed ? "true" : "false");
    panel.setAttribute("data-search-collapsed", collapsed ? "true" : "false");
    panel.hidden = collapsed;
    input.setAttribute("aria-expanded", collapsed ? "false" : "true");
  }

  function renderIdle() {
    resultsBlock.hidden = true;
    resultsList.textContent = "";
    statusEl.textContent = "";
    suggestBlock.hidden = false;
    suggestTitle.textContent = "추천 검색어";
    suggestWrap.setAttribute("aria-label", "추천 검색어");
    var recs = RECOMMENDED.filter(function (t) { return !ready || validTerm(t, null); });
    renderChips(recs);
    setState("idle");
  }

  function renderEmpty(q) {
    resultsBlock.hidden = false;
    resultsList.textContent = "";
    statusEl.textContent = "\u2018" + q + "\u2019에 대한 검색 결과가 없습니다. 다른 검색어를 입력해 보세요.";
    suggestBlock.hidden = false;
    suggestTitle.textContent = "대체 추천어";
    suggestWrap.setAttribute("aria-label", "대체 추천어");
    renderChips(FALLBACK.filter(function (t) { return validTerm(t, null); }));
    setState("empty");
  }

  function renderFound(q, list) {
    resultsBlock.hidden = false;
    statusEl.textContent = "\u2018" + q + "\u2019 검색 결과 " + list.length + "편";
    renderResults(list);
    suggestBlock.hidden = false;
    suggestTitle.textContent = "연관검색어";
    suggestWrap.setAttribute("aria-label", "연관검색어");
    renderChips(relatedFor(q, list));
    setState("results");
  }

  function syncUrl(q) {
    try {
      var url = new URL(window.location.href);
      if (q) url.searchParams.set("q", q);
      else url.searchParams.delete("q");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (err) { /* ignore */ }
  }

  function execute(q, updateUrl) {
    var query = String(q == null ? "" : q).trim();
    if (updateUrl) syncUrl(query);
    if (!query) { renderIdle(); return; }
    if (!ready) {
      pendingQuery = query;
      if (loadError) {
        resultsBlock.hidden = false;
        resultsList.textContent = "";
        statusEl.textContent = "검색 인덱스를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
        suggestBlock.hidden = true;
        setState("empty");
      }
      return;
    }
    pendingQuery = "";
    var list = search(query);
    if (!list.length) renderEmpty(query);
    else renderFound(query, list);
  }

  input.addEventListener("input", function () {
    clearBtn.hidden = input.value.length === 0;
    var v = input.value.trim();
    if (!v) {
      syncUrl("");
      if (collapseIdle) idleOpen = false;
      renderIdle();
      return;
    }
    execute(v, true);
  });

  clearBtn.addEventListener("click", function () {
    input.value = "";
    clearBtn.hidden = true;
    syncUrl("");
    if (collapseIdle) {
      /* 허브: X 초기화 후에는 다시 idle 접힘 상태로 돌아간다 */
      idleOpen = false;
      renderIdle();
      skipFocusOpen = true;
      input.focus();
      window.setTimeout(function () { skipFocusOpen = false; }, 0);
    } else {
      renderIdle();
      input.focus();
    }
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.key === "Esc") {
      e.preventDefault();
      input.value = "";
      clearBtn.hidden = true;
      syncUrl("");
      if (collapseIdle) {
        /* 허브: ESC는 초기화 + 닫기 → idle 접힘 상태로 복귀 */
        idleOpen = false;
        renderIdle();
      } else {
        renderIdle();
        setState("closed");
      }
      input.blur();
    }
  });

  input.addEventListener("focus", function () {
    if (skipFocusOpen) return;
    if (state === "closed") {
      idleOpen = true;
      renderIdle();
    } else if (collapseIdle && state === "idle" && !idleOpen) {
      idleOpen = true;
      renderIdle();
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = input.value.trim();
    if (!v) { idleOpen = true; renderIdle(); input.focus(); return; }
    execute(v, true);
  });

  if (collapseIdle) {
    /* 허브: 검색창을 클릭하면(포커스와 같은 동작) 추천 검색어 8칩을 편다 */
    form.addEventListener("click", function (e) {
      var t = e.target;
      if (t && t.closest && t.closest("[data-search-clear]")) return;
      if (state === "idle" && !idleOpen) {
        idleOpen = true;
        renderIdle();
      }
    });
    /* 검색창 바깥을 클릭하면 접힌 idle 상태로 돌아간다 (결과 화면은 그대로 유지) */
    document.addEventListener("click", function (e) {
      if (state !== "idle" || !idleOpen) return;
      if (root.contains(e.target)) return;
      idleOpen = false;
      renderIdle();
    });
  }

  var rootPath = root.getAttribute("data-search-root") || "./";
  var indexUrl = rootPath + "search-index.json";

  try {
    if (window.matchMedia && window.matchMedia("(max-width: 480px)").matches) {
      input.placeholder = "영양소·증상·채널 검색";
    }
  } catch (err) { /* ignore */ }

  fetch(indexUrl, { cache: "no-cache" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      items = prepare(Array.isArray(data) ? data : (data && data.items) || []);
      ready = true;
      root.setAttribute("data-search-ready", "true");
      var qp = "";
      try { qp = new URLSearchParams(window.location.search).get("q") || ""; } catch (err) { qp = ""; }
      var initial = qp.trim();
      if (initial) {
        input.value = initial;
        clearBtn.hidden = false;
        execute(initial, false);
      } else if (pendingQuery) {
        input.value = pendingQuery;
        clearBtn.hidden = false;
        execute(pendingQuery, true);
      } else {
        renderIdle();
      }
    })
    .catch(function () {
      loadError = true;
      root.setAttribute("data-search-ready", "error");
      renderIdle();
      if (pendingQuery) execute(pendingQuery, false);
    });
})();
