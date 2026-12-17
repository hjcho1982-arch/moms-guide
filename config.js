/* =========================================================
   config.js — 수익화 설정 파일
   ---------------------------------------------------------
   이 파일 하나만 고치면 사이트 전체의 광고·제휴 링크가 바뀝니다.
   HTML이나 app.js는 건드릴 필요가 없습니다.
   ========================================================= */
window.SITE_CONFIG = {
  siteName: "미국 가족여행 & 초등입학 실전 가이드",

  /* GitHub Pages 주소 (배포 후 실제 주소로 바꾸세요. 끝에 / 를 붙입니다) */
  baseUrl: "https://hjcho1982-arch.github.io/moms-guide/",

  /* -------------------------------------------------------
     1) Google AdSense
     -------------------------------------------------------
     · enabled: false  → 광고 코드를 전혀 넣지 않습니다.
                         (심사 전에도 페이지가 깔끔하게 보입니다)
     · enabled: true   → client와 slots를 채우면 해당 위치에 광고가 붙습니다.
     · showPlaceholderWhenDisabled: true 로 바꾸면 심사 전에도
       자리만 표시해서 레이아웃을 미리 확인할 수 있습니다.
     ------------------------------------------------------- */
  adsense: {
    enabled: false,
    client: "ca-pub-0000000000000000", // 예: ca-pub-1234567890123456
    slots: {
      top: "",        // 상단 배너 (반응형)
      inArticle: "",  // 본문 중간
      footer: ""      // 하단
    },
    showPlaceholderWhenDisabled: false,
    labels: {
      top: "상단 배너 광고",
      inArticle: "본문 중간 광고",
      footer: "하단 광고"
    }
  },

  /* -------------------------------------------------------
     2) 제휴(어필리에이트) 큐레이션
     -------------------------------------------------------
     · url 이 비어 있으면 카드가 "링크 준비 중"으로 표시됩니다.
       (링크를 넣기 전에도 레이아웃이 무너지지 않습니다)
     · 쿠팡파트너스라면 url 에 파트너스 링크를 넣고,
       ctaLabel 을 "쿠팡에서 보기"로 바꾸면 됩니다.
     · 공정위 고지 문구는 disclosure 에서 수정하세요.
     ------------------------------------------------------- */
  affiliate: {
    enabled: true,
    ctaLabel: "자세히 보기",
    disclosure:
      "이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. " +
      "상품 가격과 조건은 판매처 기준이며, 구매 결정은 정보 제공과 무관합니다.",
    items: [
      {
        id: "powerbank",
        category: "travel",
        emoji: "🔋",
        title: "기내 반입용 보조배터리 (20,000mAh 이하)",
        desc: "2026년 4월부터 1인 2개·160Wh 이하만 기내 반입이 가능합니다. 라벨에 Wh가 표시된 제품이 검색대에서 편합니다.",
        note: "구매 전 라벨의 Wh 표시를 확인하세요. 100Wh 초과는 항공사 승인이 필요합니다.",
        ctaLabel: "쿠팡에서 보기",
        url: "https://link.coupang.com/a/jyi3WfcBkO"
      },
      {
        id: "carryon",
        category: "travel",
        emoji: "🧳",
        title: "기내용 캐리어 20인치",
        desc: "아이와 함께라면 위탁 수하물이 늘어납니다. 기내 가방은 보조배터리·상비약·여분 옷만 넣는 크기로 나누는 것이 좋습니다.",
        note: "항공사별 기내 수하물 규격(무게·삼면 합)이 다르니 탑승 항공사 기준을 확인하세요.",
        ctaLabel: "쿠팡에서 보기",
        url: "https://link.coupang.com/a/jyjbXRa1OS"
      },
      {
        id: "esim",
        category: "travel",
        emoji: "📶",
        title: "미국 eSIM / 유심",
        desc: "도착 즉시 데이터가 필요합니다. 렌터카 내비게이션과 테마파크 앱 때문에 1인 1GB 이상은 잡아 두세요.",
        note: "아이 폰·워치에는 별도 회선이 필요합니다.",
        ctaLabel: "쿠팡에서 보기",
        url: "https://link.coupang.com/a/jyjenrfdzE"
      },
      {
        id: "adapter",
        category: "travel",
        emoji: "🔌",
        title: "110V 변환 어댑터 + 멀티탭",
        desc: "미국 콘센트는 한국과 모양이 다릅니다. 멀티탭 하나면 아이 태블릿·워치·보조배터리를 한 번에 충전할 수 있습니다.",
        note: "드라이어·고데기 같은 고출력 제품은 변압기 필요 여부를 확인하세요.",
        ctaLabel: "쿠팡에서 보기",
        url: "https://link.coupang.com/a/jyjhemHNdY"
      },
      {
        id: "disney-ticket",
        category: "travel",
        emoji: "🎢",
        title: "디즈니랜드 공식 티켓",
        desc: "티켓은 공식 사이트·앱에서 구매하고 파크 예약까지 완료해야 입장됩니다. 날짜별 요금이 다릅니다.",
        note: "라이트닝 레인은 사전 구매가 당일 구매보다 저렴합니다(2026년 10월 기준 $35부터).",
        ctaLabel: "공식 티켓 보기",
        url: ""
      },
      {
        id: "rentalcar",
        category: "travel",
        emoji: "🚗",
        title: "렌터카 비교 예약",
        desc: "같은 차라도 보험 포함 여부에 따라 총액이 크게 달라집니다. 예약 전 추가 운전자 조건과 보증금을 확인하세요.",
        note: "캘리포니아는 배우자 무료 추가 운전자 조건이 회사마다 다릅니다.",
        ctaLabel: "쿠팡트래블에서 보기",
        url: "https://link.coupang.com/a/jyjtMA7sES"
      },
      {
        id: "insurance",
        category: "travel",
        emoji: "🛡️",
        title: "가족 여행자보험",
        desc: "미국 의료비는 선불 요구가 많습니다. 해외 의료비 직접 청구가 되는지, 가족 전체 한도가 충분한지 확인하세요.",
        note: "렌터카 자기부담금 특약은 현지 보험과 중복되지 않게 조정하세요.",
        ctaLabel: "보험 비교하기",
        url: ""
      },
      {
        id: "backpack",
        category: "school",
        emoji: "🎒",
        title: "1학년 책가방",
        desc: "빈 가방 1kg 이하, A4 파일이 들어가는 크기, 등판 쿠션과 반사 소재. 6년 쓰는 물건이 아니라 1학년 체격에 맞추는 것이 우선입니다.",
        note: "학교에서 가방을 지정하는 경우가 있으니 안내문을 먼저 확인하세요.",
        ctaLabel: "쿠팡에서 보기",
        url: "https://link.coupang.com/a/jyjhRaVqQS"
      },
      {
        id: "kids-watch",
        category: "school",
        emoji: "⌚",
        title: "키즈워치폰",
        desc: "위치·통화·SOS 세 가지만 보면 됩니다. 등하교 알림과 배터리 지속 시간을 함께 비교하세요.",
        note: "기기 할부와 월 요금제가 따로입니다. 2년 약정 여부를 확인하세요.",
        ctaLabel: "쿠팡에서 보기",
        url: "https://link.coupang.com/a/jyjkl3pv6i"
      },
      {
        id: "name-label",
        category: "school",
        emoji: "🏷️",
        title: "이름 스티커 / 네임펜",
        desc: "가방·실내화·물병·필통·우산까지 전부 이름을 붙입니다. 100장 단위가 실용적입니다.",
        note: "옷·양말에도 이름을 붙이면 분실이 확 줄어듭니다.",
        ctaLabel: "쿠팡에서 보기",
        url: "https://link.coupang.com/a/jyjmQgHVts"
      },
      {
        id: "supplies",
        category: "school",
        emoji: "✏️",
        title: "1학년 학용품 세트",
        desc: "2B 연필·지우개·15cm 자·색연필·가위·풀·공책. 학교 지급 목록을 확인한 뒤 필요한 것만 채우세요.",
        note: "학교마다 '사지 마세요' 목록이 있습니다. 예비소집 배부물이 기준입니다.",
        ctaLabel: "쿠팡에서 보기",
        url: "https://link.coupang.com/a/jyjpcD0dhs"
      },
      {
        id: "watch-strap",
        category: "school",
        emoji: "🧦",
        title: "실내화 · 실내화주머니",
        desc: "학교에서 지급하는 곳도 있습니다. 확인 전에는 사지 않는 편이 안전합니다.",
        note: "한 사이즈 크게 사면 1년은 버팁니다.",
        ctaLabel: "쿠팡에서 보기",
        url: "https://link.coupang.com/a/jyjrU8oK6u"
      }
    ]
  }
};
