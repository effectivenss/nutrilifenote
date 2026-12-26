/*
 * assets/cp-config.js 의 NUTRI_CP_CONFIG 값을 읽어
 * 페이지 안의 .cp-widget-wrap 영역에 쿠팡 파트너스 위젯을 붙입니다.
 * 페이지마다 이 파일과 cp-config.js를 한 번씩 불러오면 됩니다.
 */
(function () {
  "use strict";
  var cfg = window.NUTRI_CP_CONFIG;
  if (!cfg || cfg.enabled === false) return;

  var container = cfg.container || ".cp-widget-wrap";
  if (!document.querySelector(container)) return;

  function mount() {
    if (!window.PartnersCoupang || typeof window.PartnersCoupang.G !== "function") return;
    try {
      new window.PartnersCoupang.G({
        id: cfg.bannerId,
        template: cfg.template || "carousel",
        trackingCode: cfg.trackingCode,
        width: cfg.width || "100%",
        height: String(cfg.height || "140"),
        tsource: cfg.tsource || "",
        container: container
      });
    } catch (err) {
      /* 위젯을 표시하지 못해도 본문과 계산기는 그대로 동작합니다. */
    }
  }

  if (window.PartnersCoupang && typeof window.PartnersCoupang.G === "function") {
    mount();
    return;
  }

  var script = document.createElement("script");
  script.src = cfg.scriptUrl || "https://ads-partners.coupang.com/g.js";
  script.async = true;
  script.onload = mount;
  script.onerror = function () {};
  document.head.appendChild(script);
})();
