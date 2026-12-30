/* 뉴트리라이프 노트 하위 노트 — 증상·부위 태그 필터 */
(function () {
  "use strict";

  var grid = document.querySelector("[data-post-grid]");
  if (!grid) return;

  var tagButtons = Array.prototype.slice.call(document.querySelectorAll("[data-tag-filter]"));
  var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-post]"));
  var countEl = document.querySelector("[data-result-count]");
  var emptyEl = document.querySelector("[data-empty]");
  var resetBtn = document.querySelector("[data-filter-reset]");
  var summaryEl = document.querySelector("[data-filter-summary]");
  var state = { tag: "all" };

  function setPressed(value) {
    tagButtons.forEach(function (btn) {
      var on = btn.getAttribute("data-tag-filter") === value;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function apply() {
    var visible = 0;

    cards.forEach(function (card) {
      var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
      var show = state.tag === "all" || tags.indexOf(state.tag) !== -1;
      card.hidden = !show;
      if (show) visible += 1;
    });

    setPressed(state.tag);

    if (countEl) {
      countEl.textContent = (state.tag === "all" ? "전체" : state.tag) + " — 글 " + visible + "편";
    }

    if (summaryEl) {
      summaryEl.textContent = state.tag === "all"
        ? "이 노트의 모든 글을 보고 있습니다."
        : "증상·부위 태그: " + state.tag;
    }

    if (emptyEl) emptyEl.hidden = visible !== 0;
    if (resetBtn) resetBtn.hidden = state.tag === "all";
  }

  tagButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-tag-filter");
      state.tag = state.tag === value ? "all" : value;
      apply();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      state.tag = "all";
      apply();
    });
  }

  apply();
})();
