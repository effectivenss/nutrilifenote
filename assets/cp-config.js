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
 *
 * ------------------------------------------------------------------
 * 조건별 추천 제품 카드 (.cp-pick-cards)
 * ------------------------------------------------------------------
 * - picksContainer : 추천 제품 카드를 그릴 영역의 CSS 선택자 (기본 ".cp-pick-cards")
 * - picks          : 글 슬러그별 추천 카드 1~3개.
 *   각 카드 = { badge, name, spec, note, url }
 *   - 글 HTML 의 <section class="cp-pick-cards" data-cp-picks="글-슬러그"> 와 연결됩니다.
 *   - url 이 비어 있거나 https://link.coupang.com/... (또는 승인된 쿠팡 https 링크)가
 *     아니면 그 카드는 그리지 않습니다. 보이는 카드가 하나도 없으면 .cp-pick-cards
 *     영역 전체를 hidden 으로 두어 죽은 링크·빈 상자가 생기지 않습니다.
 *   - 실제 상품 링크가 승인되면 아래 해당 카드의 url 한 곳만 채우면 바로 노출됩니다.
 *     예) { badge: "가성비형", name: "...", spec: "...", note: "...", url: "https://link.coupang.com/a/XXXX" }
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
  picksContainer: ".cp-pick-cards",
  scriptUrl: "https://ads-partners.coupang.com/g.js",
  picks: {
    "vitamin-d-ul-guide": [
      {
        badge: "가성비형",
        name: "1정당 단가가 낮은 1,000 IU 전후 제품",
        spec: "1정 1,000 IU(25 μg) · 1일 1정",
        note: "19~64세 충분섭취량 10 μg의 250%, 상한섭취량 100 μg의 25%에 해당하는 용량입니다. 1정당 단가와 1,000 IU당 가격으로 비교하세요.",
        url: ""
      },
      {
        badge: "고함량형",
        name: "2,000~4,000 IU 고함량 제품",
        spec: "1정 2,000 IU 이상 · 1일 총량 4,000 IU 이하",
        note: "상한섭취량 100 μg(4,000 IU)을 넘지 않는 범위에서 종합비타민·칼슘제에 든 비타민 D까지 더해 1일 총량을 계산하세요.",
        url: ""
      },
      {
        badge: "입문용",
        name: "처음 시작하기 좋은 400~1,000 IU 제품",
        spec: "1정 400~1,000 IU · 1일 1정",
        note: "식사와 함께 섭취하는 방법이 일반적으로 안내됩니다. 라벨의 1회 섭취량과 1일 섭취 횟수를 확인하세요.",
        url: ""
      }
    ],
    "omega3-epa-dha-compare": [
      {
        badge: "가성비형",
        name: "EPA+DHA 1 g당 가격이 낮은 제품",
        spec: "1캡슐 EPA+DHA 합계 500~600 mg · 1일 1~2캡슐",
        note: "총 오일량이 아니라 EPA+DHA 합계로 1 g당 가격을 계산하세요. 혈중 중성지질·혈행 개선 기준은 0.5~2 g입니다.",
        url: ""
      },
      {
        badge: "고함량형",
        name: "1캡슐 EPA+DHA 900 mg 전후 고함량 제품",
        spec: "1캡슐 EPA+DHA 합계 800~900 mg · 1일 1캡슐",
        note: "기억력 개선 기준 0.9~2 g, 건조한 눈 기준 0.6~2.24 g 사이에서 원하는 기능성 문구를 확인하고 1일 양을 정하세요.",
        url: ""
      },
      {
        badge: "입문용",
        name: "1일 1캡슐로 시작하는 제품",
        spec: "1일 EPA+DHA 500 mg 전후",
        note: "기능성 인정 최소량 0.5 g을 기준으로, 처음에는 1일 1캡슐 제품이 1 g당 가격을 계산하기 편합니다.",
        url: ""
      }
    ],
    "child-vitamin-d-calcium-iron": [
      {
        badge: "가성비형",
        name: "1일 1정 비타민 D 단일제",
        spec: "1정 200~400 IU(5~10 μg)",
        note: "1~11세 충분섭취량은 5 μg(200 IU), 식약처 일일섭취량은 3~10 μg(120~400 IU)입니다. 1~2세 상한 30 μg(1,200 IU) 대비 비율을 확인하세요.",
        url: ""
      },
      {
        badge: "고함량형",
        name: "1정 칼슘 300~500 mg 칼슘제",
        spec: "1정 칼슘 300~500 mg · 1~2세 1일 총량 1,500 mg 이하",
        note: "1~2세 칼슘 상한은 1,500 mg입니다. 우유·유제품으로 먹는 칼슘까지 더해 1일 총량을 계산하세요.",
        url: ""
      },
      {
        badge: "입문용",
        name: "비타민 D·칼슘·철을 담은 복합제",
        spec: "1일 1포 · 영양소별 1일 함량 표시 확인",
        note: "비타민 D는 μg, 칼슘·철은 mg으로 단위를 통일해 연령별 상한과 하나씩 비교해야 합니다.",
        url: ""
      }
    ]
  },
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
