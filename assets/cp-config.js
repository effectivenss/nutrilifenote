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
 *   각 카드 = { badge, name, spec, points, note, url }
 *   - 글 HTML 의 <section class="cp-pick-cards" data-cp-picks="글-슬러그"> 와 연결됩니다.
 *   - url 이 비어 있거나 승인된 링크(https, link.coupang.com / coupang.com / smartstore.naver.com 호스트)가
 *     아니면 그 카드는 그리지 않습니다. 보이는 카드가 하나도 없으면 .cp-pick-cards
 *     영역 전체를 hidden 으로 두어 죽은 링크·빈 상자가 생기지 않습니다.
 *   - points : 카드에 짧게 보여 줄 핵심 숫자·구성 (최대 4줄, 선택 항목)
 *   - 카드 문구는 장점·핵심 숫자·구성·섭취/사용 편의 중심으로만 씁니다.
 *   - 링크가 승인되면 아래 해당 카드의 url 한 곳만 채우면 바로 노출됩니다.
 *     예) { badge: "여성 · 임신준비", name: "테라랩 피엠시톨", spec: "분말 · 1일 2회 1포",
 *           points: ["..."], note: "...", url: "https://smartstore.naver.com/theralab" }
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
        badge: "여성 · 임신준비",
        name: "테라랩 피엠시톨",
        spec: "분말 · 1일 2회, 1회 1포 · 30포(1세트)",
        points: [
          "4세대 활성형 엽산 400 μg DFE",
          "비타민 D 10 μg(400 IU) · 아연 8.5 mg · 비타민 C 100 mg",
          "이노시톨 · 치커리뿌리추출물 · 크랜베리 · 3종 혼합유산균",
          "식약처 품목제조신고 200400150831463"
        ],
        note: "비타민 D 10 μg(400 IU, 성인 충분섭취량 100%)을 핵심 영양소와 한 번에 챙기는 복합 설계형 제품",
        url: "https://smartstore.naver.com/theralab"
      },
      {
        badge: "남성 · 임신준비",
        name: "테라랩 제노스퍼",
        spec: "정 · 1일 2회, 1회 2정 · 120정",
        points: [
          "코엔자임Q10 100 mg · 셀레늄 66 μg",
          "엽산 400 μg DFE · 비타민 C 200 mg · 아연 25.5 mg",
          "L-아르지닌 · 이노시톨 · 비타민E · 해조칼슘",
          "식약처 품목제조신고 200400150831559"
        ],
        note: "비타민 D 10 μg(400 IU, 성인 충분섭취량 100%)을 핵심 영양소와 한 번에 챙기는 복합 설계형 제품",
        url: "https://smartstore.naver.com/theralab"
      }
    ],
    "omega3-epa-dha-compare": [
      {
        badge: "복합 설계형",
        name: "EPA+DHA 균형 설계 제품",
        spec: "1캡슐 EPA+DHA 합계 500~600 mg · 1일 1~2캡슐",
        points: [
          "총 오일량이 아닌 EPA+DHA 합계로 비교",
          "혈중 중성지질·혈행 개선 기준 0.5~2 g 범위",
          "1일 1~2캡슐로 기준 범위에 맞추기 좋은 구성"
        ],
        note: "EPA와 DHA의 합계를 기준으로 기능성 범위에 맞춘 복합 설계형 제품입니다.",
        url: ""
      },
      {
        badge: "고함량 설계형",
        name: "1캡슐 EPA+DHA 900 mg 전후 고함량 설계 제품",
        spec: "1캡슐 EPA+DHA 합계 800~900 mg · 1일 1캡슐",
        points: [
          "하루 1캡슐로 EPA+DHA 0.9~2 g 기준 범위",
          "기억력 개선 0.9~2 g · 건조한 눈 0.6~2.24 g",
          "하루 1캡슐로 섭취가 간편한 구성"
        ],
        note: "1캡슐에 EPA+DHA를 담아 하루 한 번으로 기준 범위를 채우기 좋은 고함량 설계형 제품입니다.",
        url: ""
      },
      {
        badge: "입문 설계형",
        name: "1일 1캡슐로 시작하는 입문 설계 제품",
        spec: "1일 EPA+DHA 500 mg 전후",
        points: [
          "기능성 인정 최소량 0.5 g에 맞춘 1일 1캡슐",
          "1캡슐로 1일 기준을 맞추는 단순한 구성",
          "처음 비교할 때 기준으로 삼기 좋은 용량"
        ],
        note: "처음 고를 때는 1일 1캡슐 제품으로 EPA+DHA 합계와 산패 지표를 확인해 보기 좋습니다.",
        url: ""
      }
    ],
    "child-vitamin-d-calcium-iron": [
      {
        badge: "단일 설계형",
        name: "1일 1정 비타민 D 단일제",
        spec: "1정 200~400 IU(5~10 μg)",
        points: [
          "1~11세 충분섭취량 5 μg(200 IU) 기준",
          "식약처 일일섭취량 3~10 μg(120~400 IU) 범위",
          "1일 1정으로 섭취가 간편한 구성"
        ],
        note: "1~11세 충분섭취량 5 μg(200 IU)을 기준으로 1일 1정 제품을 비교하기 좋습니다.",
        url: ""
      },
      {
        badge: "고함량 설계형",
        name: "1정 칼슘 300~500 mg 칼슘제",
        spec: "1정 칼슘 300~500 mg · 1~2세 상한 1,500 mg 기준",
        points: [
          "1정에 칼슘 300~500 mg",
          "1~2세 상한 1,500 mg 기준과 비교",
          "우유·유제품과 합산해 확인하기 좋은 구성"
        ],
        note: "1~2세 칼슘 상한은 1,500 mg입니다. 우유·유제품으로 먹는 칼슘까지 더해 1일 총량을 확인하세요.",
        url: ""
      },
      {
        badge: "복합 설계형",
        name: "비타민 D·칼슘·철을 담은 복합제",
        spec: "1일 1포 · 영양소별 1일 함량 표시 확인",
        points: [
          "비타민 D·칼슘·철을 한 제품으로",
          "영양소별 1일 함량 표시를 확인",
          "1일 1포로 섭취가 간편한 구성"
        ],
        note: "비타민 D는 μg, 칼슘·철은 mg 단위로 맞춰 연령별 기준과 하나씩 비교하면 쉽습니다.",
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
