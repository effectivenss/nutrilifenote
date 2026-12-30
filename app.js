/* 뉴트리라이프 노트 홈 — 대상 채널 5개 · 증상 태그 7개 필터 */
(function () {
  "use strict";

  var grid = document.querySelector("[data-post-grid]");
  if (!grid) return;

  var CHANNEL_LABEL = {
    all: "전체 채널",
    men: "남성",
    women: "여성",
    child: "어린이",
    senior: "중장년",
    pregnancy: "임신준비·임산부"
  };

  var channelButtons = Array.prototype.slice.call(document.querySelectorAll("[data-channel-filter]"));
  var tagButtons = Array.prototype.slice.call(document.querySelectorAll("[data-tag-filter]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("[data-channel-link]"));
  var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-post]"));
  var cardLinks = cards.map(function (card) {
    var link = card.querySelector("a.post-card-link[href], a[href]");
    return link ? { link: link, href: link.getAttribute("href") } : null;
  }).filter(Boolean);
  var countEl = document.querySelector("[data-result-count]");
  var emptyEl = document.querySelector("[data-empty]");
  var summaryEl = document.querySelector("[data-filter-summary]");
  var resetBtn = document.querySelector("[data-filter-reset]");

  var params = new URLSearchParams(window.location.search);
  var reqChannel = params.get("channel");
  var state = {
    channel: CHANNEL_LABEL[reqChannel] ? reqChannel : "all",
    tag: "all"
  };

  function setPressed(buttons, attr, value) {
    buttons.forEach(function (btn) {
      var on = btn.getAttribute(attr) === value;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function syncUrl() {
    var qs = state.channel === "all" ? "" : "?channel=" + encodeURIComponent(state.channel);
    var next = window.location.pathname + qs + window.location.hash;
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", next);
    }
  }

  // 글 카드 링크 href 자체에 활성 채널을 붙여 새 탭·우클릭·중간 클릭에도 반영되게 합니다.
  function linkWithChannel(href, channel) {
    try {
      var url = new URL(href, window.location.href);
      if (channel && channel !== "all") {
        url.searchParams.set("channel", channel);
      } else {
        url.searchParams.delete("channel");
      }
      return url.pathname + url.search + url.hash;
    } catch (err) {
      return href;
    }
  }

  function syncCardLinks() {
    cardLinks.forEach(function (item) {
      item.link.setAttribute("href", linkWithChannel(item.href, state.channel));
    });
  }

  function apply() {
    syncCardLinks();

    var visible = 0;

    cards.forEach(function (card) {
      var channels = (card.getAttribute("data-channels") || "").split(/\s+/);
      var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
      var okChannel = state.channel === "all" ||
        channels.indexOf("all") !== -1 ||
        channels.indexOf(state.channel) !== -1;
      var okTag = state.tag === "all" ||
        tags.indexOf("all") !== -1 ||
        tags.indexOf(state.tag) !== -1;
      var show = okChannel && okTag;
      card.hidden = !show;
      if (show) visible += 1;
    });

    setPressed(channelButtons, "data-channel-filter", state.channel);
    setPressed(tagButtons, "data-tag-filter", state.tag);

    navLinks.forEach(function (link) {
      var linkChannel = link.getAttribute("data-channel-link");
      var on = linkChannel === "all" ? state.channel === "all" : (state.channel !== "all" && linkChannel === state.channel);
      link.classList.toggle("is-active", on);
      if (on) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (countEl) {
      var label = state.channel === "all" ? "전체" : CHANNEL_LABEL[state.channel];
      if (state.tag !== "all") label += " · " + state.tag;
      countEl.textContent = label + " — 글 " + visible + "편";
    }

    if (summaryEl) {
      var parts = [];
      if (state.channel !== "all") parts.push("대상: " + CHANNEL_LABEL[state.channel]);
      if (state.tag !== "all") parts.push("증상 태그: " + state.tag);
      summaryEl.textContent = parts.length ? parts.join(" · ") : "모든 채널과 증상 태그의 글을 보고 있습니다.";
    }

    if (emptyEl) emptyEl.hidden = visible !== 0;

    if (resetBtn) {
      var active = state.channel !== "all" || state.tag !== "all";
      resetBtn.hidden = !active;
    }
  }

  channelButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-channel-filter");
      state.channel = state.channel === value && value !== "all" ? "all" : value;
      syncUrl();
      apply();
    });
  });

  tagButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-tag-filter");
      state.tag = state.tag === value ? "all" : value;
      apply();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      state.channel = "all";
      state.tag = "all";
      syncUrl();
      apply();
    });
  }

  apply();
})();
