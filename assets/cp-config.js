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
 *   - url 이 비어 있거나 승인된 링크(https, link.coupang.com / coupang.com / smartstore.naver.com / vitalizm.kr 호스트)가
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
    "pregnancy-prep-supplements-guide": [
      {
        badge: "임신준비 여성 전용 건기식",
        name: "테라랩 피엠시톨",
        spec: "분말 · 1일 2회, 1회 1포 · 2.4 g × 30포(1세트)",
        points: [
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) — 1일 영양성분 기준치 100%",
          "미오이노시톨 4,000 mg · 비타민D 10 μg · 아연 8.5 mg",
          "비타민C 100 mg · 나이아신 · 판토텐산 · 비타민B1·B2·B6·B12까지 10종 기능성 원료",
          "패키지에 '임신을 준비하는 여성을 위한 건강기능식품' 표기"
        ],
        note: "활성엽산·미오이노시톨 4,000 mg·비타민D·아연을 한 번에 챙기는 임신준비 여성용 설계",
        url: "https://smartstore.naver.com/theralab"
      },
      {
        badge: "임신준비 남성 전용 건기식",
        name: "테라랩 제노스퍼",
        spec: "정 · 1일 2회, 1회 2정 · 1,000 mg × 120정",
        points: [
          "코엔자임Q10 100 mg — 정자 운동성 연구의 핵심 성분",
          "아연 25.5 mg(1일 영양성분 기준치 300%) · 셀레늄 66 μg · L-아르지닌",
          "Quatrefolic® 활성엽산 400 μg DFE · 비타민D 10 μg · 비타민B12 2.4 μg (각 100%)",
          "비타민C 200 mg · 비타민B6 30 mg까지 8종 복합 기능성"
        ],
        note: "예비 아빠가 제노스퍼를 챙길 때 예비 엄마가 피엠시톨을 함께 — 부부 동시 섭취 설계",
        url: "https://smartstore.naver.com/theralab"
      }
    ],
    "men-sleep-stress-testosterone-guide": [
      {
        badge: "임신준비 남성 전용 건기식",
        name: "테라랩 제노스퍼",
        spec: "정 · 1일 2회, 1회 2정 · 1,000 mg × 120정",
        points: [
          "코엔자임Q10 100 mg — 정자 운동성 연구의 핵심 성분",
          "아연 25.5 mg(기준치 300%) · L-아르지닌",
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) · 비타민D 10 μg (각 100%)",
          "비타민C 200% · 비타민B6 2,000% · 셀레늄 120% · B12 100%"
        ],
        note: "코엔자임Q10·아연·아르기닌에 활성엽산·비타민D·항산화까지 담은 8종 복합 기능성",
        url: "https://smartstore.naver.com/theralab"
      },
      {
        badge: "예비 엄마 · 임신준비",
        name: "테라랩 피엠시톨",
        spec: "분말 · 1일 2회, 1회 1포 · 2.4 g × 30포(1세트)",
        points: [
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) — 기준치 100%",
          "미오이노시톨 4,000 mg · 비타민D 10 μg · 아연 8.5 mg",
          "비타민C 100 mg · 비타민B군 4종까지 10종 기능성",
          "패키지에 '임신을 준비하는 여성을 위한 건강기능식품' 표기"
        ],
        note: "예비 아빠가 제노스퍼를 챙길 때 예비 엄마가 함께 챙기는 활성엽산·이노시톨 설계",
        url: "https://smartstore.naver.com/theralab"
      }
    ],
    "vitamin-d-ul-guide": [
      {
        badge: "임신준비 여성 전용 건기식",
        name: "테라랩 피엠시톨",
        spec: "분말 · 1일 2회, 1회 1포 · 2.4 g × 30포(1세트)",
        points: [
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) — 1일 영양성분 기준치 100%",
          "미오이노시톨 4,000 mg(1일 2포) + 비타민D 10 μg(400 IU · 100%)",
          "아연 8.5 mg · 비타민C 100 mg · 비타민B군까지 10종 기능성",
          "패키지에 '임신을 준비하는 여성을 위한 건강기능식품' 표기"
        ],
        note: "비타민 D 10 μg(400 IU)을 활성엽산·이노시톨과 한 번에 챙기는 임신준비 여성용 복합 건강기능식품",
        url: "https://smartstore.naver.com/theralab"
      },
      {
        badge: "임신준비 남성 전용 건기식",
        name: "테라랩 제노스퍼",
        spec: "정 · 1일 2회, 1회 2정 · 1,000 mg × 120정",
        points: [
          "코엔자임Q10 100 mg · 아연 25.5 mg(기준치 300%) · L-아르지닌",
          "활성엽산 400 μg DFE(식이엽산당량) · 비타민D 10 μg · 비타민B12 2.4 μg (각 100%)",
          "비타민C 200 mg(200%) · 비타민B6 30 mg(2,000%) · 셀레늄 66 μg(120%)",
          "패키지에 '임신을 준비하는 남성을 위한 건강기능식품' 표기"
        ],
        note: "코엔자임Q10·아연·활성엽산을 한 제품으로 챙기는 예비 아빠용 8종 복합 기능성",
        url: "https://smartstore.naver.com/theralab"
      }
    ],
    "omega3-epa-dha-compare": [
      {
        badge: "예비 엄마 · 임신준비",
        name: "테라랩 피엠시톨",
        spec: "분말 · 1일 2회, 1회 1포 · 2.4 g × 30포(1세트)",
        points: [
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) — 1일 기준치 100%",
          "미오이노시톨 4,000 mg + 비타민D 10 μg(400 IU · 100%)",
          "아연 8.5 mg · 비타민C 100 mg · 비타민B군까지 10종 기능성",
          "패키지에 '임신을 준비하는 여성을 위한 건강기능식품' 표기"
        ],
        note: "DHA·EPA와 함께 챙기는 예비 엄마의 임신준비 기본 설계",
        url: "https://smartstore.naver.com/theralab"
      },
      {
        badge: "예비 아빠 · 임신준비",
        name: "테라랩 제노스퍼",
        spec: "정 · 1일 2회, 1회 2정 · 1,000 mg × 120정",
        points: [
          "코엔자임Q10 100 mg · 아연 25.5 mg(기준치 300%) · L-아르지닌",
          "활성엽산 400 μg DFE(식이엽산당량) · 비타민D 10 μg · 비타민B12 2.4 μg (각 100%)",
          "비타민C 200 mg(200%) · 비타민B6 30 mg(2,000%) · 셀레늄 66 μg(120%)",
          "부부가 함께 챙기는 임신준비 루틴 · 8종 복합 기능성"
        ],
        note: "오메가3와 함께 예비 아빠가 챙기는 코엔자임Q10·아연·활성엽산 설계",
        url: "https://smartstore.naver.com/theralab"
      },
      {
        badge: "임신준비·임산부 철분",
        name: "테라랩 블러딧",
        spec: "정 · 1일 1회, 1회 1정 · 400 mg × 60정(2개월)",
        points: [
          "LIPOFeR™ 마이크로캡슐 활성철분 12 mg — 1일 기준치 100%",
          "Quatrefolic® 활성엽산 400 μg(100%) · 비타민C 110 mg(110%)",
          "비타민B6 1.1 mg · 비타민B12 1.3 μg 함께 설계 · 1일 1정",
          "건강한 혈액 관리를 위한 여성용 건강기능식품"
        ],
        note: "오메가3와 함께 챙기면 좋은 혈액 관리 — 철분에 활성엽산·비타민C까지 담은 5중 기능성",
        url: "https://smartstore.naver.com/theralab"
      }
    ],
    "child-vitamin-d-calcium-iron": [
      {
        badge: "성장기 철분 · 활성철분",
        name: "테라랩 블러딧",
        spec: "정 · 1일 1회, 1회 1정 · 400 mg × 60정(2개월)",
        points: [
          "LIPOFeR™ 리포퍼 활성철분 12 mg — 1일 영양성분 기준치 100%",
          "Quatrefolic® 활성엽산 400 μg(100%) · 비타민C 110 mg(110%)",
          "비타민B6 1.1 mg · 비타민B12 1.3 μg까지 담은 5중 기능성",
          "6세 이하는 과량섭취 주의 — 연령별 기준과 상담 후 선택"
        ],
        note: "비헴철·헴철 대신 고른 마이크로캡슐 활성철분 — 성장기 철분 보충을 살펴볼 때 참고하는 여성용 건강기능식품",
        url: "https://smartstore.naver.com/theralab"
      }
    ],
    "active-folate-vs-folic-acid-pregnancy": [
      {
        badge: "임신준비 여성 전용 건기식",
        name: "테라랩 피엠시톨",
        spec: "분말 · 1일 2회, 1회 1포 · 2.4 g × 30포(1세트)",
        points: [
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) — 기준치 100%",
          "패키지에 Quatrefolic® 네잎클로버 마크 + '임신을 준비하는 여성을 위한 건강기능식품'",
          "미오이노시톨 4,000 mg · 비타민D 10 μg(100%) · 아연 8.5 mg(100%)",
          "비타민C 100 mg · 비타민B군 4종까지 10종 기능성"
        ],
        note: "합성엽산(folic acid) 대신 활성형엽산을 고른 임신준비 여성용 복합 설계",
        url: "https://smartstore.naver.com/theralab"
      },
      {
        badge: "예비 아빠 · 임신준비",
        name: "테라랩 제노스퍼",
        spec: "정 · 1일 2회, 1회 2정 · 1,000 mg × 120정",
        points: [
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) — 기준치 100%",
          "코엔자임Q10 100 mg · 아연 25.5 mg(300%) · L-아르지닌",
          "비타민D 10 μg · 비타민B12 2.4 μg · 비타민C 200 mg · B6 30 mg",
          "패키지에 '임신을 준비하는 남성을 위한 건강기능식품' 표기"
        ],
        note: "남편도 합성엽산 대신 활성엽산으로 — 부부가 함께 챙기는 임신준비",
        url: "https://smartstore.naver.com/theralab"
      }
    ],
    "myo-inositol-pregnancy-guide": [
      {
        badge: "임신준비 여성 전용 건기식",
        name: "테라랩 피엠시톨",
        spec: "분말 · 1일 2회, 1회 1포 · 2.4 g × 30포(1세트)",
        points: [
          "미오이노시톨 4,000 mg(이노시톨 83.34% · 2,000 mg/포)",
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) · 비타민D 10 μg (각 100%)",
          "아연 8.5 mg · 비타민C 100 mg · 비타민B군 4종 · 유산균까지",
          "기타가공품이 아닌 10종 기능성 건강기능식품"
        ],
        note: "미오이노시톨 4,000 mg에 활성엽산·비타민D·아연까지 한 번에 챙기는 임신준비용 설계",
        url: "https://smartstore.naver.com/theralab"
      },
      {
        badge: "예비 아빠 · 임신준비",
        name: "테라랩 제노스퍼",
        spec: "정 · 1일 2회, 1회 2정 · 1,000 mg × 120정",
        points: [
          "코엔자임Q10 100 mg · 아연 25.5 mg(300%) · L-아르지닌",
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) · 비타민D 10 μg (각 100%)",
          "비타민C 200 mg · 비타민B6 30 mg · 셀레늄 66 μg · 비타민B12 2.4 μg",
          "패키지에 '임신을 준비하는 남성을 위한 건강기능식품' 표기"
        ],
        note: "부부가 함께 챙기는 임신준비 — 예비 아빠용 8종 복합 기능성",
        url: "https://smartstore.naver.com/theralab"
      }
    ],
    "men-pregnancy-prep-nutrients": [
      {
        badge: "임신준비 남성 전용 건기식",
        name: "테라랩 제노스퍼",
        spec: "정 · 1일 2회, 1회 2정 · 1,000 mg × 120정",
        points: [
          "코엔자임Q10 100 mg — 정자 운동성 연구의 핵심 성분",
          "아연 25.5 mg(기준치 300%) · L-아르지닌",
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) · 비타민D 10 μg (각 100%)",
          "비타민C 200% · 비타민B6 2,000% · 셀레늄 120% · B12 100%"
        ],
        note: "코엔자임Q10·아연·아르기닌 3대 핵심에 활성엽산·비타민D·항산화까지 담은 8종 복합 기능성",
        url: "https://smartstore.naver.com/theralab"
      },
      {
        badge: "예비 엄마 · 임신준비",
        name: "테라랩 피엠시톨",
        spec: "분말 · 1일 2회, 1회 1포 · 2.4 g × 30포(1세트)",
        points: [
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) — 기준치 100%",
          "미오이노시톨 4,000 mg · 비타민D 10 μg · 아연 8.5 mg",
          "비타민C 100 mg · 비타민B군 4종까지 10종 기능성",
          "패키지에 '임신을 준비하는 여성을 위한 건강기능식품' 표기"
        ],
        note: "예비 아빠가 제노스퍼를 챙길 때 예비 엄마가 함께 챙기는 활성엽산·이노시톨 설계",
        url: "https://smartstore.naver.com/theralab"
      }
    ],
    "liposomal-iron-pregnancy-guide": [
      {
        badge: "임신준비·임산부 철분",
        name: "테라랩 블러딧",
        spec: "정 · 1일 1회, 1회 1정 · 400 mg × 60정(2개월)",
        points: [
          "LIPOFeR™ 마이크로캡슐 활성철분 12 mg — 기준치 100%",
          "Quatrefolic® 활성엽산 400 μg(100%) · 비타민C 110 mg(110%)",
          "비타민B6 1.1 mg · 비타민B12 1.3 μg까지 5중 기능성",
          "1일 1정으로 활성철분과 활성엽산을 함께"
        ],
        note: "비헴철·헴철 대신 고른 마이크로캡슐 리포퍼 활성철분 — 활성엽산·비타민C를 한 정에 담은 설계",
        url: "https://smartstore.naver.com/theralab"
      },
      {
        badge: "예비 엄마 · 임신준비",
        name: "테라랩 피엠시톨",
        spec: "분말 · 1일 2회, 1회 1포 · 2.4 g × 30포(1세트)",
        points: [
          "Quatrefolic® 활성엽산 400 μg DFE(식이엽산당량) — 기준치 100%",
          "미오이노시톨 4,000 mg · 비타민D 10 μg · 아연 8.5 mg",
          "비타민C 100 mg · 비타민B군 4종까지 10종 기능성",
          "블러딧과 함께 활성엽산·활성철분 병행 설계"
        ],
        note: "활성철분(블러딧)과 활성엽산(피엠시톨)을 함께 챙기는 임신준비·임산부 루틴",
        url: "https://smartstore.naver.com/theralab"
      }
    ],
    "foot-nail-care-urea-guide": [
      {
        badge: "손발톱 케어 · 앰플",
        name: "솔티좀 큐어유 셀라팜 앰플",
        spec: "액상 · 20 mL · 브러시캡 + 네일파일 포함",
        points: [
          "대나무목초액·페퍼민트오일 — 손발톱 케어용 설계",
          "판테놀·글리세린·소듐하이알루로네이트·하이드롤라이즈드케라틴",
          "브러시로 손톱·발톱 전체에 고루 바르기",
          "씻고 완전히 말린 뒤 손발톱과 뿌리 쪽에 부드럽게 마사지"
        ],
        note: "손발톱용 20 mL 앰플 — 브러시 하나로 손톱·발톱 전체에 바르고 뿌리 쪽을 마사지하는 구성(네일파일 포함)",
        url: "https://smartstore.naver.com/sortizom/products/10140081049"
      },
      {
        badge: "넓은 발 피부 · 스프레이",
        name: "솔티좀 큐어유 푸디피아 올인원 스프레이",
        spec: "스프레이 · 120 mL",
        points: [
          "미세 거품 반응 포뮬러(하이드로젠퍼옥사이드) — 뷰티 루틴 관점의 넓은 부위 케어",
          "편백수·알로에베라추출물·병풀추출물 함유",
          "클로브잎오일·유칼립투스잎오일·티트리잎오일·라벤더오일",
          "글리세린·소듐하이알루로네이트·하이드롤라이즈드케라틴"
        ],
        note: "씻고 완전히 말린 뒤 발바닥·발가락 사이·신발 안쪽에 뿌려 쓰는 120 mL 스프레이 — 넓은 발 피부 케어용",
        url: "https://smartstore.naver.com/sortizom/products/13051547572"
      },
      {
        badge: "5단계 풀케어 세트",
        name: "솔티좀 5종 풀케어 솔루션 세트",
        spec: "셀라팜 앰플 20 mL + 올인원 스프레이 120 mL + Callus Softner 120 mL + 풋파일 1개 + 카밀렌 60 풋밤 플러스 30 mL",
        points: [
          "Callus Softner — 히비스커스꽃 추출물 10,000 ppm · 병풀 전면 표기",
          "카밀렌 60 풋밤 플러스 — 독일 살롱 처방 · 알레르기 주의성분 Free · 데일리 우레아 3% 밸런스",
          "앰플 관리 도구 — 브러시캡·네일파일",
          "연화 → 정리 → 씻고 말리기 → 앰플·스프레이 → 보습 5단계 구성"
        ],
        note: "5단계 풋케어 루틴을 한 세트에 담은 구성 — 앰플·스프레이·Callus Softner·풋파일·카밀렌 60 풋밤 플러스",
        url: "https://smartstore.naver.com/sortizom/products/13949381693"
      }
    ],
    "menopause-pomegranate-estrogen-guide": [
      {
        badge: "30~60대 여성 · 갱년기",
        name: "바이탈리즘 레드바이탈",
        spec: "액상 · 1일 1회, 1회 1포 · 10 g × 15포(150 g)",
        points: [
          "석류추출물(식약처 개별인정 제2015-28호) — 에스트로겐 3종 총 133 ppb 함유 확인(E1 83.5 · E2 10.9 · E3 38.6 ppb)",
          "석류추출물 인체시험 4항목 — 안면홍조·발한·MRS 11항목·MENQOL 29항목 개선",
          "6년근 홍삼농축액 — 진세노사이드 Rg1·Rb1·Rg3 함유",
          "비타민D 보강 함유 — 한 포에 담은 복합 설계"
        ],
        note: "석류추출물(제2015-28호)과 6년근 홍삼을 한 포에 담은 갱년기 여성용 복합 기능성 — 지표성분 엘라그산(Ellagic acid) 1.14 mg",
        url: "https://vitalizm.kr/shop_view/?idx=4"
      }
    ],
    "brittle-nails-care-guide": [
      {
        badge: "손발톱 케어 · 앰플",
        name: "솔티좀 큐어유 셀라팜 앰플",
        spec: "액상 · 20 mL · 브러시캡 + 네일파일 포함",
        points: [
          "대나무목초액·페퍼민트오일 — 손발톱 케어용 설계",
          "판테놀·글리세린·소듐하이알루로네이트·하이드롤라이즈드케라틴",
          "브러시로 손톱·발톱 전체에 고루 바르기",
          "씻고 완전히 말린 뒤 손발톱과 뿌리 쪽에 부드럽게 마사지"
        ],
        note: "손발톱용 20 mL 앰플 — 브러시 하나로 손톱·발톱 전체에 바르고 뿌리 쪽을 마사지하는 구성(네일파일 포함)",
        url: "https://smartstore.naver.com/sortizom/products/10140081049"
      },
      {
        badge: "5종 풀케어 세트",
        name: "솔티좀 5종 풀케어 솔루션 세트",
        spec: "셀라팜 앰플 20 mL + 올인원 스프레이 120 mL + Callus Softner 120 mL + 풋파일 1개 + 카밀렌 60 풋밤 플러스 30 mL",
        points: [
          "손톱·발톱 케어 — 셀라팜 앰플 20 mL(브러시캡·네일파일 포함)",
          "넓은 발 피부 — 푸디피아 올인원 스프레이 120 mL",
          "Callus Softner — 히비스커스꽃 추출물 10,000 ppm · 병풀 전면 표기",
          "카밀렌 60 풋밤 플러스 — 독일 살롱 처방 · 알레르기 주의성분 Free · 데일리 우레아 3% 밸런스"
        ],
        note: "손톱·발톱 앰플과 스프레이·연화제·풋파일·풋밤을 한 세트에 담은 5종 구성",
        url: "https://smartstore.naver.com/sortizom/products/13949381693"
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
