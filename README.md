# 미국 가족여행 & 초등입학 실전 가이드

아이와 함께하는 미국 서부 가족여행 준비와 2027학년도 초등 입학 준비를 한 페이지에 담은
**정적(static) 사이트**입니다. 빌드 도구 없이 HTML·CSS·JS 세 파일로 바로 배포됩니다.

- 모바일 우선 반응형 · 다크/라이트 테마 · 탭 3개
- 인터랙티브: 팁·세금·환율 계산기, 저장되는 체크리스트 2종, D-day
- 수익화 준비: `config.js` 한 파일에서 AdSense와 제휴 링크를 켜고 끕니다
- 개인정보 수집 없음: 체크 상태·날짜는 사용자 브라우저(localStorage)에만 저장

---

## 1. 파일 구조

```
moms-guide-site/
├── index.html      # 모든 글 콘텐츠 + 구조 (SEO/OG/JSON-LD 포함)
├── styles.css      # 디자인 시스템 (라이트/다크, 반응형, 인쇄 스타일)
├── app.js          # 탭·테마·계산기·체크리스트·D-day·광고/제휴 렌더
├── config.js       # ★ 수익화 설정 (AdSense ID, 제휴 링크, 고지 문구)
├── robots.txt      # 검색엔진 수집 허용
├── sitemap.xml     # 사이트맵 (배포 주소로 수정 필요)
├── .nojekyll       # GitHub Pages에서 Jekyll 처리 생략
└── README.md
```

의존성은 **Google Fonts(Noto Sans KR / Noto Serif KR)** 하나뿐입니다. 폰트 로딩이 실패해도
시스템 한글 폰트로 자연스럽게 대체됩니다.

---

## 2. GitHub Pages 배포 (5분)

### 방법 A — 웹 화면에서 업로드

1. GitHub에서 새 저장소를 만듭니다. 이름 예: `family-guide` (Public 권장)
2. 저장소 → **Add file → Upload files** 로 이 폴더의 파일 **전부**를 올립니다.
   (`.nojekyll`처럼 점으로 시작하는 파일도 반드시 포함)
3. **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main` / `/ (root)` → Save
4. 1~2분 뒤 `https://<아이디>.github.io/family-guide/` 에서 열립니다.

### 방법 B — git 명령

```bash
cd moms-guide-site
git init
git add .
git commit -m "init: family guide site"
git branch -M main
git remote add origin https://github.com/<아이디>/family-guide.git
git push -u origin main
```

푸시 후 **Settings → Pages** 에서 브랜치를 `main` / root로 지정합니다.

### 배포 후 반드시 고칠 것

1. `config.js`의 `baseUrl` 을 실제 주소로 변경
2. `sitemap.xml`의 `https://hjcho1982-arch.github.io/moms-guide/` 를 실제 주소로 변경
3. (선택) 커스텀 도메인: **Settings → Pages → Custom domain** 에 도메인을 넣고,
   저장소 루트에 `CNAME` 파일(도메인 한 줄)을 추가합니다.

---

## 3. 수익화 설정

### 3-1. Google AdSense

`config.js`:

```js
adsense: {
  enabled: true,                          // 광고 켜기
  client: "ca-pub-1234567890123456",      // 내 AdSense 게시자 ID
  slots: {
    top: "1111111111",                    // 광고 단위별 슬롯 번호
    inArticle: "2222222222",
    footer: "3333333333"
  },
  showPlaceholderWhenDisabled: false
}
```

- `enabled: false` 이면 광고 코드를 **전혀 넣지 않습니다.** 심사 전에도 페이지가 깔끔합니다.
- 심사 전 레이아웃을 미리 보고 싶으면 `showPlaceholderWhenDisabled: true` — 회색 자리만 표시됩니다.
- 광고 위치는 `index.html`의 `<div class="ad-slot" data-ad="top|inArticle|footer">` 세 곳입니다.
- 광고가 붙은 뒤에는 페이지 상단·하단에 **개인정보처리방침 링크**를 추가하는 것이 좋습니다
  (AdSense 정책상 필요. 현재 footer에 개인정보·제휴 고지 문구가 있습니다).

### 3-2. 제휴 링크 (쿠팡파트너스 등)

`config.js`의 `affiliate.items` 배열에서 각 항목의 `url`만 채우면 카드가 링크로 바뀝니다.

```js
{
  id: "powerbank",
  category: "travel",          // travel | school
  emoji: "🔋",
  title: "기내 반입용 보조배터리",
  desc: "카드에 보이는 설명",
  note: "작은 주의 문구 (선택)",
  ctaLabel: "쿠팡에서 보기",
  url: "https://link.coupang.com/a/XXXXXX"   // 비어 있으면 "링크 준비 중" 표시
}
```

- `rel="sponsored nofollow"`, `target="_blank"` 가 자동으로 붙습니다.
- 공정위 고지 문구는 `affiliate.disclosure` 에서 수정합니다.
- 카테고리 필터(전체/여행/입학)는 `category` 값으로 자동 생성됩니다.

---

## 4. 콘텐츠 수정 가이드

- **글**: `index.html`에서 `<article class="card" id="...">` 블록을 찾아 고칩니다.
  섹션 id는 그대로 두면 외부 링크(`#travel-car` 등)가 계속 동작합니다.
- **체크리스트 항목**: `app.js`의 `CHECKLISTS` 객체에서 문자열만 바꾸면 됩니다.
  항목을 추가/삭제하면 진행률이 자동으로 다시 계산됩니다.
- **탭 추가**: `index.html`에 `.tab` 버튼 + `.panel` 섹션을 추가하고
  `app.js`의 `["travel","school","tools"]` 배열에 이름을 넣습니다.
- **계산기 기본 환율**: `index.html`의 `#tipRate` `value`(현재 1350)와
  계산기 아래 안내 문구를 함께 갱신하세요.

> 가격·일정·수수료는 바뀝니다. `index.html` 하단 footer의 **정보 기준일**을 실제 수정일로 바꿔 주세요.

---

## 5. 검증 결과 (2026-12-17)

| 항목 | 결과 |
|---|---|
| `node --check` (JS 문법) | `config.js`, `app.js` 오류 0 |
| HTML 태그 균형 / 중복 id | 위반 0, id 52개 고유 |
| 내부 앵커·리소스 경로 | 깨진 링크 0 (`styles.css`, `config.js`, `app.js` 존재 확인) |
| DOM 통합 테스트 (미니 DOM + 실제 app.js) | 25개 시나리오 통과 |
| — 탭·테마·딥링크 | 탭 3개 전환, 다크/라이트 토글·저장, `#travel-car` 딥링크 정상 |
| — 계산기 | 60 / 9.5% / 15% / 4명 → $74.70, 1인 $18.68, 약 100,845원 |
| — 체크리스트 | 여행 24개·입학 25개 렌더, 체크/해제/초기화, localStorage 저장 |
| — 수익화 | AdSense off → 빈 슬롯, on → `ins` 3개 삽입, 제휴 링크 `rel=sponsored` |

> 실제 브라우저 렌더링(폰트·레이아웃)은 배포 후 한 번 눈으로 확인하세요.
> 확인할 것: ① 모바일에서 표 가로 스크롤 ② 다크 모드 색 대비 ③ 계산기 숫자 입력 시 키패드.

---

## 6. 접근성·성능 메모

- 시맨틱 구조(`header/nav/main/section/article/footer`), `role="tablist"` + 키보드 화살표 이동
- 포커스 링, `aria-live` 결과 영역, 스킵 링크, `prefers-reduced-motion` 대응
- 폰트를 제외한 외부 요청 0 (광고를 켜기 전까지)
- 이미지 없이 CSS만으로 구성 → 첫 로딩이 매우 가볍습니다
- 자바스크립트가 꺼져 있어도 세 영역의 글은 모두 보입니다(`<noscript>` 처리)

---

## 7. 라이선스·고지

콘텐츠는 일반적인 정보 제공 목적입니다. 정부 지원금·입학 일정·항공/테마파크 요금은
공식 기관 공고가 우선이며, 이 사이트는 그 대체가 아닙니다.
