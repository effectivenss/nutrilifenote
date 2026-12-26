/*
 * 쿠팡 파트너스 공통 설정 + 대상별 채널(5종) subId / tsource 매핑
 * ------------------------------------------------------------
 * - trackingCode : 쿠팡 파트너스 추적 코드 (공통)
 * - bannerId     : 추천 상품 다이나믹 배너 ID (공통)
 * - container    : 위젯을 넣을 요소의 CSS 선택자
 * - subId / tsource : 채널을 알 수 없는 허브·공통 페이지의 기본값 ("" 유지)
 * - channels     : 대상별 채널 5개의 subId(채널 ID) / tsource 매핑
 *
 * assets/cp-widget.js 가 아래 우선순위로 채널을 판단해
 * new PartnersCoupang.G({ ..., subId, tsource }) 로 넘깁니다.
 *   1) 배너 요소(.cp-ad-box / .cp-widget-wrap 또는 그 상위)의 data-cp-channel·data-channel,
 *      <html>·<body>의 data-cp-channel·data-channel
 *   2) URL 경로의 채널 세그먼트 (예: /men/, /women/, /kids/, /senior/, /pregnancy/)
 *   3) URL 쿼리 ?channel=men (홈 채널 필터 등)
 *   4) 해당 없음 → 기본값 "" (허브·공통 페이지)
 *
 * - 채널이 하나뿐인 글은 배너 요소에 data-cp-channel="women" 처럼 채널을 적어 주면
 *   그 채널 ID가 자동으로 붙습니다.
 * - 여러 채널에 함께 걸리는 공통 글은 아무것도 적지 않으면 기본값 "" 로 나가고,
 *   ?channel=women 처럼 채널이 명시된 링크로 들어온 경우에만 해당 채널 ID가 붙습니다.
 * - aliases : 저장소 슬러그(child)와 영문 관용 표현(kids)을 모두 인식합니다.
 * - subId / tsource 를 채널마다 따로 바꾸고 싶으면 아래 채널 항목의 값을 고치면 됩니다.
 */
window.NUTRI_CP_CONFIG = {
  enabled: true,
  trackingCode: "AF4996371",
  bannerId: 1072283,
  template: "carousel",
  width: "100%",
  height: "140",
  subId: "",
  tsource: "",
  container: ".cp-widget-wrap",
  scriptUrl: "https://ads-partners.coupang.com/g.js",
  channels: {
    men: {
      label: "남성",
      subId: "nutrimen02",
      tsource: "nutrimen02",
      aliases: ["men", "male"]
    },
    women: {
      label: "여성",
      subId: "nutriwomen01",
      tsource: "nutriwomen01",
      aliases: ["women", "female"]
    },
    child: {
      label: "어린이",
      subId: "nutrikids01",
      tsource: "nutrikids01",
      aliases: ["child", "kids", "kid"]
    },
    senior: {
      label: "중장년",
      subId: "nutrisenior01",
      tsource: "nutrisenior01",
      aliases: ["senior"]
    },
    pregnancy: {
      label: "임신준비·임산부",
      subId: "nutripreg01",
      tsource: "nutripreg01",
      aliases: ["pregnancy", "pregnant", "preg"]
    }
  }
};
