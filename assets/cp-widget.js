/*
 * assets/cp-config.js 의 NUTRI_CP_CONFIG 값을 읽어
 * 페이지 안의 .cp-widget-wrap 영역에 쿠팡 파트너스 다이나믹 배너를 붙입니다.
 *
 * 위젯마다 채널을 판단해 subId / tsource 를 자동으로 정합니다.
 *   1) 배너 요소(또는 그 상위, <body>·<html> 포함)의 data-cp-channel / data-channel
 *   2) URL 경로의 채널 세그먼트 (예: /men/, /women/, /kids/, /senior/, /pregnancy/)
 *   3) URL 쿼리 ?channel=...
 *   4) 해당 없음 → 기본값 "" (허브·공통 페이지)
 *
 * 추천 카드(.cp-pick-cards)는 검증된 https 링크만 그립니다.
 *   link.coupang.com / *.coupang.com / smartstore.naver.com / vitalizm.kr 만 허용하고,
 *   http:·javascript:·그 밖의 도메인은 거부합니다.
 *   HTML의 .cp-pick-grid 안에 정적 카드(.cp-pick-card)를 미리 써 두면,
 *   설정 누락·스크립트 캐시 불일치·JS 차단 시에도 그 카드를 지우지 않고 그대로 노출합니다.
 *
 * v1.6.0: 추천 카드(.cp-pick-card) 아웃바운드 클릭을 document 클릭 위임 리스너 1개로 받아
 *   GA4 brand_pick_click 이벤트를 보냅니다. window.gtag 가 함수일 때만 호출하고(차단·미로드
 *   환경에서는 조용히 건너뜀), 카드의 새 탭 이동(target="_blank")은 건드리지 않습니다.
 *   파라미터: post_slug, channel, product_name, brand_store, link_url
 *
 * 검수·디버그용 API: window.NutriCpWidget
 *   - resolve(options?)   현재 페이지(또는 넘긴 element/pathname/search)의 채널 해석 결과
 *   - getChannel(element?) 현재 페이지(또는 넘긴 요소)에 적용된 채널 값(예: nutripreg01)
 *   - getConfig(channel)  채널 키·별칭 → { channel, subId, tsource }
 *   - getParams(options?) PartnersCoupang.G 에 넘기는 최종 파라미터
 *   - mounts              실제로 배너를 붙인 기록 [{ channel, subId, tsource, source, params, ... }]
 */
(function () {
  "use strict";

  var cfg = window.NUTRI_CP_CONFIG;
  if (!cfg) return;

  var containerSelector = cfg.container || ".cp-widget-wrap";
  var DEFAULT_WORDS = { all: true, hub: true, default: true, common: true, none: true };

  function normalize(value) {
    return String(value == null ? "" : value).replace(/^\s+|\s+$/g, "").toLowerCase();
  }

  function safeDecode(value) {
    try {
      return decodeURIComponent(value);
    } catch (err) {
      return value;
    }
  }

  /* ---------- 채널 매핑 ---------- */

  var aliasMap = {};
  (function buildAliasMap() {
    var channels = cfg.channels || {};
    Object.keys(channels).forEach(function (key) {
      aliasMap[normalize(key)] = key;
      var ch = channels[key] || {};
      (ch.aliases || []).forEach(function (alias) {
        var name = normalize(alias);
        if (name) aliasMap[name] = key;
      });
    });
  })();

  // 채널 키·별칭 → 표준 채널 키. 비어 있거나 all/hub 등이면 ""
  function canonicalChannel(value) {
    var v = normalize(value).replace(/^\/+|\/+$/g, "");
    if (!v || DEFAULT_WORDS[v]) return "";
    return aliasMap[v] || "";
  }

  function defaultInfo(source) {
    return { channel: "", subId: cfg.subId || "", tsource: cfg.tsource || "", source: source || "default" };
  }

  function channelInfo(key, source) {
    var ch = key && cfg.channels ? cfg.channels[key] : null;
    if (!ch) return defaultInfo(source);
    return {
      channel: key,
      subId: ch.subId != null ? ch.subId : (cfg.subId || ""),
      tsource: ch.tsource != null ? ch.tsource : (cfg.tsource || ""),
      source: source || "lookup"
    };
  }

  // 값 하나가 채널 하나를 가리킬 때만 채택 (공백으로 여러 채널이 적혀 있으면 무시)
  function singleChannel(value) {
    var v = normalize(value);
    if (!v) return "";
    if (v.split(/\s+/).length !== 1) return "";
    return canonicalChannel(v);
  }

  /* ---------- 1) 요소 속성 ---------- */

  function channelFromAttributes(el) {
    var node = el || document.body || document.documentElement;
    while (node && node.nodeType === 1) {
      var raw = node.getAttribute("data-cp-channel");
      if (raw == null || raw === "") raw = node.getAttribute("data-channel");
      var key = singleChannel(raw);
      if (key) return key;
      if (node === document.documentElement) break;
      var parent = node.parentElement || node.parentNode;
      if (!parent || parent === node) break;
      node = parent;
    }
    return "";
  }

  /* ---------- 2) URL 경로 ---------- */

  function channelFromPath(pathname) {
    if (!pathname) return "";
    var segments = String(pathname).split("/");
    for (var i = 0; i < segments.length; i++) {
      var raw = segments[i];
      if (!raw) continue;
      var seg = normalize(safeDecode(raw));
      var key = canonicalChannel(seg);
      if (key) return key;
      var stem = seg.replace(/\.(?:html?|php|aspx?)$/i, "");
      if (stem !== seg) {
        key = canonicalChannel(stem);
        if (key) return key;
      }
    }
    return "";
  }

  /* ---------- 3) URL 쿼리 ---------- */

  function channelFromQuery(search) {
    if (!search) return "";
    var qs = String(search).replace(/^\?/, "");
    var pairs = qs.split("&");
    for (var i = 0; i < pairs.length; i++) {
      var pair = pairs[i];
      if (!pair) continue;
      var eq = pair.indexOf("=");
      var rawName = eq < 0 ? pair : pair.slice(0, eq);
      var name = normalize(safeDecode(rawName.replace(/\+/g, " ")));
      if (name !== "channel" && name !== "cp-channel" && name !== "cp_channel") continue;
      var rawValue = eq < 0 ? "" : pair.slice(eq + 1);
      var key = canonicalChannel(safeDecode(rawValue.replace(/\+/g, " ")));
      if (key) return key;
    }
    return "";
  }

  /* ---------- 종합 해석 ---------- */

  function resolve(options) {
    options = options || {};
    var el = options.element;
    if (el === undefined) {
      el = document.querySelector(containerSelector);
    }
    var attrKey = channelFromAttributes(el || null);
    if (attrKey) return channelInfo(attrKey, "attribute");

    var pathname = options.pathname != null ? options.pathname : window.location.pathname;
    var pathKey = channelFromPath(pathname);
    if (pathKey) return channelInfo(pathKey, "path");

    var search = options.search != null ? options.search : window.location.search;
    var queryKey = channelFromQuery(search);
    if (queryKey) return channelInfo(queryKey, "query");

    return defaultInfo("default");
  }

  function buildParams(info, target) {
    return {
      id: cfg.bannerId,
      template: cfg.template || "carousel",
      trackingCode: cfg.trackingCode,
      subId: info.subId || "",
      width: cfg.width || "100%",
      height: String(cfg.height == null ? "140" : cfg.height),
      tsource: info.tsource || "",
      container: target || containerSelector
    };
  }

  /* ---------- 마운트 ---------- */

  var mounts = [];
  var MOUNT_TIMEOUT_MS = 9000;
  var SCRIPT_TIMEOUT_MS = 15000;
  var PENDING_TEXT = "추천 상품을 불러오는 중입니다…";

  function adBoxOf(el) {
    return el && el.closest ? el.closest(".cp-ad-box") : null;
  }

  function ensureStatus(el) {
    var status = el.querySelector(".cp-widget-status");
    if (!status) {
      status = document.createElement("div");
      status.className = "cp-widget-status";
      status.setAttribute("role", "status");
      status.textContent = PENDING_TEXT;
      el.appendChild(status);
    }
    return status;
  }

  function hideBox(el, reason) {
    el.setAttribute("data-cp-state", "hidden");
    if (reason) el.setAttribute("data-cp-reason", reason);
    var box = adBoxOf(el);
    if (box) box.hidden = true;
  }

  function watchContainer(el, timeoutMs) {
    if (el.getAttribute("data-cp-watch") === "true") return;
    el.setAttribute("data-cp-watch", "true");
    ensureStatus(el);
    var done = false;
    var observer = null;
    var timer = null;

    function ready() {
      if (done) return;
      done = true;
      if (observer) observer.disconnect();
      if (timer) clearTimeout(timer);
      el.setAttribute("data-cp-state", "ready");
      el.removeAttribute("data-cp-reason");
      var status = el.querySelector(".cp-widget-status");
      if (status && status.parentNode) status.parentNode.removeChild(status);
      var box = adBoxOf(el);
      if (box) box.hidden = false;
    }

    function check() {
      if (el.querySelector("iframe")) ready();
    }

    if (window.MutationObserver) {
      observer = new MutationObserver(check);
      observer.observe(el, { childList: true, subtree: true });
    }
    check();
    if (!done) {
      timer = setTimeout(function () {
        if (observer) observer.disconnect();
        if (!done && !el.querySelector("iframe")) hideBox(el, "no-iframe");
      }, timeoutMs);
    }
  }

  function failAll(reason) {
    var nodes = document.querySelectorAll(containerSelector);
    for (var i = 0; i < nodes.length; i++) {
      if (!nodes[i].querySelector("iframe")) hideBox(nodes[i], reason);
    }
  }

  function mountAll() {
    var nodes = document.querySelectorAll(containerSelector);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.getAttribute("data-cp-mounted") === "true") continue;
      watchContainer(el, MOUNT_TIMEOUT_MS);
      var info = resolve({ element: el });
      var targetId = el.id || ("cp-widget-" + (i + 1));
      el.id = targetId;
      var params = buildParams(info, "#" + targetId);
      var record = {
        channel: info.channel,
        subId: params.subId,
        tsource: params.tsource,
        source: info.source,
        params: params,
        mounted: false,
        error: ""
      };
      mounts.push(record);
      try {
        if (!window.PartnersCoupang || typeof window.PartnersCoupang.G !== "function") {
          throw new Error("PartnersCoupang.G is not available");
        }
        new window.PartnersCoupang.G(params);
        record.mounted = true;
        el.setAttribute("data-cp-mounted", "true");
      } catch (err) {
        /* 위젯을 표시하지 못해도 본문과 추천 카드는 그대로 동작합니다. */
        record.error = String((err && err.message) || err);
        hideBox(el, "mount-error");
      }
    }
  }

  /* ---------- 조건별 추천 제품 카드 (.cp-pick-cards) ---------- */

  var renderedPicks = [];
  var MAX_PICK_CARDS = 3;

  function cleanText(value) {
    return String(value == null ? "" : value).replace(/^\s+|\s+$/g, "");
  }

  // 승인된 링크만 허용: https 이고 호스트가 link.coupang.com / *.coupang.com / smartstore.naver.com / vitalizm.kr
  function pickStore(raw) {
    var value = cleanText(raw);
    if (!value || /\s/.test(value)) return "";
    var parsed;
    try {
      parsed = new URL(value);
    } catch (err) {
      return "";
    }
    if (parsed.protocol !== "https:") return "";
    if (parsed.port || parsed.username || parsed.password) return "";
    var host = String(parsed.hostname || "").toLowerCase();
    if (host === "link.coupang.com" || host === "coupang.com" || /(^|\.)coupang\.com$/.test(host)) return "coupang";
    if (host === "smartstore.naver.com") return "naver";
    if (host === "vitalizm.kr" || /(^|\.)vitalizm\.kr$/.test(host)) return "labs";
    return "";
  }

  function validPickUrl(raw) {
    if (!pickStore(raw)) return "";
    return new URL(cleanText(raw)).href;
  }

  function pickCta(store) {
    if (store === "naver") return "공식 스토어에서 보기 →";
    if (store === "labs") return "공식몰에서 보기 →";
    return "쿠팡에서 보기 →";
  }

  function normalizePoints(pick) {
    if (!pick || !Array.isArray(pick.points)) return [];
    var out = [];
    for (var i = 0; i < pick.points.length && out.length < 4; i++) {
      var line = cleanText(pick.points[i]);
      if (line) out.push(line);
    }
    return out;
  }

  function normalizePick(pick) {
    if (!pick || typeof pick !== "object") return null;
    var url = validPickUrl(pick.url);
    if (!url) return null;
    var badge = cleanText(pick.badge);
    var name = cleanText(pick.name);
    if (!badge && !name) return null;
    return {
      badge: badge,
      name: name || badge,
      spec: cleanText(pick.spec),
      points: normalizePoints(pick),
      note: cleanText(pick.note),
      store: pickStore(pick.url),
      url: url
    };
  }

  function buildPickCard(pick) {
    var link = document.createElement("a");
    link.className = "cp-pick-card";
    link.href = pick.url;
    link.target = "_blank";
    link.rel = "sponsored nofollow noopener";

    var tag = document.createElement("span");
    tag.className = "cp-pick-tag";
    tag.textContent = pick.badge || "추천";
    link.appendChild(tag);

    var name = document.createElement("strong");
    name.className = "cp-pick-name";
    name.textContent = pick.name;
    link.appendChild(name);

    if (pick.spec) {
      var spec = document.createElement("span");
      spec.className = "cp-pick-spec";
      spec.textContent = pick.spec;
      link.appendChild(spec);
    }

    if (pick.points && pick.points.length) {
      var points = document.createElement("ul");
      points.className = "cp-pick-points";
      for (var p = 0; p < pick.points.length; p++) {
        var item = document.createElement("li");
        item.textContent = pick.points[p];
        points.appendChild(item);
      }
      link.appendChild(points);
    }

    if (pick.note) {
      var note = document.createElement("span");
      note.className = "cp-pick-note";
      note.textContent = pick.note;
      link.appendChild(note);
    }

    var cta = document.createElement("span");
    cta.className = "cp-pick-cta";
    cta.textContent = pickCta(pick.store);
    link.appendChild(cta);

    return link;
  }

  function renderPicks() {
    renderedPicks = [];
    var selector = cfg.picksContainer || ".cp-pick-cards";
    var sections = document.querySelectorAll(selector);
    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      var slug = cleanText(section.getAttribute("data-cp-picks"));
      var list = cfg.picks && slug && Array.isArray(cfg.picks[slug]) ? cfg.picks[slug] : [];
      var cards = [];
      for (var j = 0; j < list.length && cards.length < MAX_PICK_CARDS; j++) {
        var card = normalizePick(list[j]);
        if (card) cards.push(card);
      }

      var grid = section.querySelector(".cp-pick-grid");
      if (!grid) {
        grid = document.createElement("div");
        grid.className = "cp-pick-grid";
        var disclosure = section.querySelector(".cp-disclosure");
        section.insertBefore(grid, disclosure || null);
      }

      if (!cards.length) {
        /* 설정에 카드가 없거나 스크립트가 예전 캐시여도, HTML에 미리 넣어 둔 정적 카드가 있으면 지우지 않고 그대로 노출합니다. */
        var staticCards = grid.querySelectorAll(".cp-pick-card");
        if (staticCards.length) {
          section.hidden = false;
          section.removeAttribute("hidden");
          section.setAttribute("data-cp-pick-count", String(staticCards.length));
          renderedPicks.push({ slug: slug, count: staticCards.length, items: [], static: true });
          continue;
        }
        grid.textContent = "";
        section.hidden = true;
        section.setAttribute("data-cp-pick-count", "0");
        renderedPicks.push({ slug: slug, count: 0, items: [] });
        continue;
      }

      grid.textContent = "";
      for (var k = 0; k < cards.length; k++) {
        grid.appendChild(buildPickCard(cards[k]));
      }
      section.hidden = false;
      section.removeAttribute("hidden");
      section.setAttribute("data-cp-pick-count", String(cards.length));
      renderedPicks.push({ slug: slug, count: cards.length, items: cards });
    }
    return renderedPicks;
  }

  /* ---------- 추천 카드 아웃바운드 클릭 GA4 이벤트 (v1.6.0) ---------- */

  var PICK_CLICK_EVENT = "brand_pick_click";

  function postSlugFrom(card) {
    var section = card && card.closest ? card.closest(".cp-pick-cards") : null;
    var slug = cleanText(section && section.getAttribute("data-cp-picks"));
    if (slug) return slug;
    var last = String(window.location.pathname || "").split("/").pop() || "";
    return last.replace(/\.(?:html?|php|aspx?)$/i, "");
  }

  // 현재 페이지(배너 컨테이너 기준, 없으면 카드 기준)에 적용된 채널 값
  function currentChannel(element) {
    var wrap = document.querySelector(containerSelector);
    var info = resolve({ element: wrap || element });
    if (!info.channel) info = resolve({ element: element });
    return cleanText(info.subId || info.channel || "");
  }

  function hostOf(url) {
    try {
      return String(new URL(url).hostname || "").toLowerCase();
    } catch (err) {
      return "";
    }
  }

  // .cp-pick-card 자체가 <a> 이거나 .cp-pick-card 안의 <a href> 를 클릭한 경우 모두 처리
  function trackPickClick(event) {
    var target = event && event.target;
    var anchor = target && target.closest ? target.closest("a[href]") : null;
    if (!anchor) return;
    var card = anchor.closest(".cp-pick-card");
    if (!card) return;
    var href = anchor.getAttribute("href") || "";
    if (!href) return;
    var url = anchor.href || href;
    var nameEl = card.querySelector(".cp-pick-name");
    var params = {
      post_slug: postSlugFrom(card),
      channel: currentChannel(card),
      product_name: cleanText(nameEl ? nameEl.textContent : ""),
      brand_store: hostOf(url),
      link_url: url
    };
    /* GA4(gtag.js)가 없거나 차단된 환경에서는 아무것도 보내지 않고 링크 이동만 그대로 진행합니다. */
    if (typeof window.gtag !== "function") return;
    try {
      window.gtag("event", PICK_CLICK_EVENT, params);
    } catch (err) {
      /* 이벤트 전송 실패가 카드 클릭을 막지 않도록 흡수합니다. */
    }
  }

  function bindPickClickTracking() {
    if (document.__nutriCpPickClickBound) return;
    document.__nutriCpPickClickBound = true;
    document.addEventListener("click", trackPickClick, true);
  }

  window.NutriCpWidget = {
    version: "1.6.0",
    config: cfg,
    channels: cfg.channels || {},
    canonicalChannel: canonicalChannel,
    resolve: resolve,
    isValidPickUrl: validPickUrl,
    pickStore: pickStore,
    renderPicks: renderPicks,
    getChannel: function (element) {
      return currentChannel(element || null);
    },
    get renderedPicks() {
      return renderedPicks;
    },
    getConfig: function (channel) {
      var key = canonicalChannel(channel);
      return channelInfo(key, key ? "lookup" : "default");
    },
    getParams: function (options) {
      return buildParams(resolve(options), null);
    },
    mounts: mounts
  };

  bindPickClickTracking();

  if (cfg.enabled === false) return;

  renderPicks();

  var containers = document.querySelectorAll(containerSelector);
  if (!containers.length) return;

  if (window.PartnersCoupang && typeof window.PartnersCoupang.G === "function") {
    mountAll();
    return;
  }

  /* 스크립트를 불러오는 동안에도 빈 상자가 보이지 않도록 로딩 문구를 먼저 넣습니다. */
  for (var c = 0; c < containers.length; c++) ensureStatus(containers[c]);

  var script = document.createElement("script");
  script.src = cfg.scriptUrl || "https://ads-partners.coupang.com/g.js";
  script.async = true;
  script.onload = function () { mountAll(); };
  script.onerror = function () { failAll("script-error"); };
  var scriptTimer = setTimeout(function () {
    if (!window.PartnersCoupang || typeof window.PartnersCoupang.G !== "function") failAll("script-timeout");
  }, SCRIPT_TIMEOUT_MS);
  script.addEventListener("load", function () { clearTimeout(scriptTimer); });
  script.addEventListener("error", function () { clearTimeout(scriptTimer); });
  document.head.appendChild(script);
})();
