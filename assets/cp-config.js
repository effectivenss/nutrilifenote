/*
 * 쿠팡 파트너스 공통 설정
 * ------------------------------------------------------------
 * 채널(파트너스 ID)이 새로 발급되거나 배너가 바뀌면
 * 이 파일의 값만 바꾸면 사이트의 모든 쿠팡 파트너스 영역에
 * 한 번에 반영됩니다.
 *
 * - trackingCode : 쿠팡 파트너스 추적 코드 (예: "AF4996371")
 * - bannerId     : 추천 상품 위젯/배너 ID (숫자)
 * - container    : 위젯을 넣을 요소의 CSS 선택자
 */
window.NUTRI_CP_CONFIG = {
  enabled: true,
  trackingCode: "AF4996371",
  bannerId: 1072283,
  template: "carousel",
  width: "100%",
  height: "140",
  tsource: "",
  container: ".cp-widget-wrap",
  scriptUrl: "https://ads-partners.coupang.com/g.js"
};
