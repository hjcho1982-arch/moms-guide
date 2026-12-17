/* =========================================================
   app.js — 인터랙션
   의존성 없음. config.js의 설정만 읽어서 동작합니다.
   ========================================================= */
(function () {
  "use strict";

  var CONFIG = window.SITE_CONFIG || {};
  var ADS = CONFIG.adsense || {};
  var AFF = CONFIG.affiliate || {};

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------------- storage ---------------- */
  var store = {
    get: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    },
    del: function (key) {
      try { window.localStorage.removeItem(key); } catch (e) {}
    }
  };

  /* =========================================================
     1. 테마 (라이트 / 다크)
     ========================================================= */
  var THEME_KEY = "mgguide.theme";
  var themeBtn = $("#themeToggle");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeBtn) {
      var isDark = theme === "dark";
      themeBtn.setAttribute("aria-pressed", String(isDark));
      themeBtn.setAttribute("aria-label", isDark ? "라이트 모드로 바꾸기" : "다크 모드로 바꾸기");
      var icon = $(".theme-icon", themeBtn);
      if (icon) icon.textContent = isDark ? "☀️" : "🌙";
    }
  }

  function initTheme() {
    var saved = store.get(THEME_KEY, null);
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved === "dark" || saved === "light" ? saved : (prefersDark ? "dark" : "light"));

    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
        store.set(THEME_KEY, next);
      });
    }
  }

  /* =========================================================
     2. 탭
     ========================================================= */
  var TAB_KEY = "mgguide.tab";
  var tabs = $$(".tab");
  var panels = $$(".panel");

  function activateTab(name, opts) {
    opts = opts || {};
    var found = false;
    tabs.forEach(function (tab) {
      var on = tab.dataset.tab === name;
      if (on) found = true;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (panel) {
      var on = panel.id === "panel-" + name;
      panel.classList.toggle("is-active", on);
      if (on) { panel.removeAttribute("hidden"); } else { panel.setAttribute("hidden", ""); }
    });
    if (!found) return;
    store.set(TAB_KEY, name);
    if (opts.focus) {
      var active = tabs.filter(function (t) { return t.dataset.tab === name; })[0];
      if (active) active.focus();
    }
    if (opts.scroll) {
      var nav = $(".tabs");
      var top = nav ? nav.getBoundingClientRect().bottom + window.scrollY - 4 : 0;
      window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
    }
  }

  function initTabs() {
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        activateTab(tab.dataset.tab, { scroll: true });
      });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        activateTab(tabs[next].dataset.tab, { focus: true });
      });
    });

    var saved = store.get(TAB_KEY, "travel");
    var initial = ["travel", "school", "tools"].indexOf(saved) > -1 ? saved : "travel";

    // 해시로 들어온 경우(#travel-car 등) 해당 카드가 있는 탭을 먼저 연다
    var hash = (window.location.hash || "").replace("#", "");
    if (hash && hash !== "top") {
      var target = document.getElementById(hash);
      if (target) {
        var panel = target.closest(".panel");
        if (panel) {
          initial = panel.id.replace("panel-", "");
          activateTab(initial);
          window.setTimeout(function () {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 60);
          return;
        }
      }
    }
    activateTab(initial);
  }

  /* =========================================================
     3. 읽기 진행률
     ========================================================= */
  function initReadProgress() {
    var bar = $("#readProgress");
    if (!bar) return;
    var ticking = false;

    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct + "%";
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* =========================================================
     4. 광고 슬롯
     ========================================================= */
  function adUnitHtml(key, isPlaceholder) {
    var label = (ADS.labels && ADS.labels[key]) || "광고";
    if (isPlaceholder) {
      return (
        '<div class="ad-unit">' +
          '<span class="ad-label">AD</span>' +
          '<p class="ad-placeholder">' + esc(label) + ' 영역<br>' +
          'config.js에서 AdSense ID와 슬롯 번호를 입력하면 표시됩니다</p>' +
        '</div>'
      );
    }
    return "";
  }

  function hasRealAdsense() {
    var client = ADS.client || "";
    var slots = ADS.slots || {};
    var anySlot = Object.keys(slots).some(function (k) { return !!slots[k]; });
    return !!client && !/^ca-pub-0{6,}/.test(client) && anySlot;
  }

  function loadAdSenseScript(client) {
    if (document.getElementById("adsbygoogle-js")) return;
    var s = document.createElement("script");
    s.id = "adsbygoogle-js";
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(client);
    document.head.appendChild(s);
  }

  function initAds() {
    var hosts = $$(".ad-slot");
    var enabled = !!ADS.enabled;
    var real = enabled && hasRealAdsense();

    if (real) loadAdSenseScript(ADS.client);

    hosts.forEach(function (host) {
      var key = host.dataset.ad || "";
      host.removeAttribute("aria-hidden");

      if (!enabled && !ADS.showPlaceholderWhenDisabled) {
        host.innerHTML = ""; // 심사 전에는 아무것도 넣지 않는다
        return;
      }
      if (!real) {
        host.innerHTML = adUnitHtml(key, true);
        return;
      }

      var slotId = (ADS.slots || {})[key] || "";
      if (!slotId) { host.innerHTML = adUnitHtml(key, true); return; }

      host.innerHTML =
        '<div class="ad-unit">' +
          '<span class="ad-label">AD</span>' +
          '<ins class="adsbygoogle" style="display:block" ' +
            'data-ad-client="' + esc(ADS.client) + '" ' +
            'data-ad-slot="' + esc(slotId) + '" ' +
            'data-ad-format="auto" ' +
            'data-full-width-responsive="true"></ins>' +
        '</div>';

      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    });
  }

  /* =========================================================
     5. 제휴 큐레이션
     ========================================================= */
  var currentFilter = "all";

  function pickCardHtml(item) {
    var cat = item.category === "school" ? "school" : "travel";
    var catLabel = cat === "school" ? "입학" : "여행";
    var url = (item.url || "").trim();
    var cta = url
      ? '<a class="pick-cta" href="' + esc(url) + '" target="_blank" rel="noopener sponsored nofollow">' +
          esc(item.ctaLabel || AFF.ctaLabel || "자세히 보기") + ' <span aria-hidden="true">↗</span></a>'
      : '<span class="pick-cta is-disabled">링크 준비 중</span>';

    return (
      '<article class="pick-card">' +
        '<div class="pick-top">' +
          '<span class="pick-badge ' + cat + '">' + catLabel + '</span>' +
          '<span class="pick-emoji" aria-hidden="true">' + esc(item.emoji || "🛍️") + '</span>' +
        '</div>' +
        '<h3 class="pick-title">' + esc(item.title) + '</h3>' +
        '<p class="pick-desc">' + esc(item.desc) + '</p>' +
        (item.note ? '<p class="pick-note">' + esc(item.note) + '</p>' : "") +
        cta +
      '</article>'
    );
  }

  function renderPicks() {
    var grid = $("#picksGrid");
    if (!grid) return;
    var items = (AFF.items || []).filter(function (item) {
      return currentFilter === "all" || item.category === currentFilter;
    });
    grid.innerHTML = items.length
      ? items.map(pickCardHtml).join("")
      : '<p class="section-sub">해당 카테고리의 큐레이션이 아직 없습니다.</p>';
  }

  function initAffiliate() {
    var section = $("#picks");
    if (!section) return;
    if (!AFF.enabled) { section.setAttribute("hidden", ""); return; }

    var disclosure = $("#affiliateDisclosure");
    if (disclosure) disclosure.textContent = AFF.disclosure || "";

    $$(".filter").forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentFilter = btn.dataset.filter || "all";
        $$(".filter").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        renderPicks();
      });
    });
    renderPicks();
  }

  /* =========================================================
     6. 팁 · 세금 · 환율 계산기
     ========================================================= */
  var usdFmt = function (n) {
    return "$" + (Number.isFinite(n) ? n : 0).toLocaleString("en-US", {
      minimumFractionDigits: 2, maximumFractionDigits: 2
    });
  };
  var krwFmt = function (n) {
    return Math.round(Number.isFinite(n) ? n : 0).toLocaleString("ko-KR") + "원";
  };

  function initTipCalc() {
    var form = $("#tipForm");
    if (!form) return;

    var el = {
      subtotal: $("#tipSubtotal"),
      tax: $("#tipTax"),
      percent: $("#tipPercent"),
      people: $("#tipPeople"),
      rate: $("#tipRate"),
      total: $("#tipTotal"),
      totalKrw: $("#tipTotalKrw"),
      subOut: $("#tipSubtotalOut"),
      taxOut: $("#tipTaxOut"),
      tipOut: $("#tipTipOut"),
      perOut: $("#tipPerOut"),
      perKrwOut: $("#tipPerKrwOut")
    };

    function num(input, fallback, min) {
      var v = parseFloat(input.value);
      if (!Number.isFinite(v) || v < 0) v = fallback;
      if (typeof min === "number" && v < min) v = min;
      return v;
    }

    function update() {
      var subtotal = num(el.subtotal, 0);
      var taxRate = num(el.tax, 0);
      var tipRate = num(el.percent, 0);
      var people = Math.max(1, Math.round(num(el.people, 1, 1)));
      var rate = num(el.rate, 1350, 1);

      var tax = subtotal * taxRate / 100;
      var tip = subtotal * tipRate / 100;
      var total = subtotal + tax + tip;
      var per = total / people;

      el.total.textContent = usdFmt(total);
      el.totalKrw.textContent = "약 " + krwFmt(total * rate);
      el.subOut.textContent = usdFmt(subtotal);
      el.taxOut.textContent = usdFmt(tax);
      el.tipOut.textContent = usdFmt(tip);
      el.perOut.textContent = usdFmt(per);
      el.perKrwOut.textContent = krwFmt(per * rate);

      $$(".preset", form).forEach(function (b) {
        b.classList.toggle("is-active", parseFloat(b.dataset.tip) === tipRate);
      });
    }

    $$("input", form).forEach(function (input) {
      input.addEventListener("input", update);
      input.addEventListener("change", update);
    });

    $$(".preset", form).forEach(function (btn) {
      btn.addEventListener("click", function () {
        el.percent.value = btn.dataset.tip;
        update();
      });
    });

    update();
  }

  /* =========================================================
     7. 체크리스트
     ========================================================= */
  var CHECKLISTS = {
    travel: [
      {
        title: "서류 · 예약",
        items: [
          "여권 유효기간 6개월 이상 확인 (아이 여권 포함)",
          "ESTA 신청·승인 확인 (1인 $40.62, 2년 유효)",
          "항공권 좌석 지정 완료 — 가족 좌석 붙여 앉기",
          "숙소 예약 확인 — 리조트피·주차비 포함 여부",
          "렌터카 계약서에 추가 운전자 이름 등록",
          "테마파크 티켓 + 파크 예약(Park Reservation) 완료",
          "여행자보험 가입 (해외 의료비 직접 청구 여부)",
          "국립공원 3곳 이상이면 연간권 검토"
        ]
      },
      {
        title: "돈 · 통신",
        items: [
          "카드 해외결제 한도 상향 · 원화결제(DCC) 거절 설정",
          "소액 현금 200~300달러 준비 (팁·주차)",
          "유심 또는 eSIM 개통/준비",
          "휴대폰 오프라인 지도 저장",
          "아이 태블릿 콘텐츠 미리 다운로드"
        ]
      },
      {
        title: "짐",
        items: [
          "보조배터리 160Wh 이하 · 1인 2개 이하 · 기내 가방에",
          "110V 어댑터 + 멀티탭",
          "액체류 100ml 이하 · 1L 지퍼백",
          "아이 여분 옷 1벌 · 양말 · 얇은 담요",
          "상비약(해열제·소화제·밴드·체온계) · 처방약 원용기",
          "여권·ESTA·항공권 종이 사본"
        ]
      },
      {
        title: "출국 당일",
        items: [
          "공항 3시간 전 도착",
          "위탁수하물 무게 확인",
          "보조배터리가 위탁 가방에 없는지 재확인",
          "숙소 영문 주소 캡처 (입국 심사용)",
          "국제운전면허증 · 면허증 원본 지참"
        ]
      }
    ],
    school: [
      {
        title: "12월",
        items: [
          "취학통지서 발급 (정부24 12.3~12.20)",
          "예비소집 일시 확인 · 달력에 등록",
          "예비소집 참석 준비 (통지서 · 아이 동반)",
          "여행 등으로 불참 시 학교·주민센터 사전 연락",
          "조기입학·입학연기 해당 여부 확인 (12.31까지)"
        ]
      },
      {
        title: "1~2월",
        items: [
          "우리 지역 입학준비금 공고 확인 (교육청 + 시·군·구)",
          "정부24 혜택알리미 가입 · 알림 설정",
          "만 4~6세 예방접종 4종 완료 확인",
          "예방접종 확인서 출력",
          "치과 · 시력 검진",
          "초등돌봄·방과후 신청",
          "키즈워치폰 요금제 비교"
        ]
      },
      {
        title: "준비물",
        items: [
          "학교 준비물 안내문 확인 (사지 말아야 할 것 포함)",
          "책가방 무게·어깨끈 확인",
          "필통 · 2B 연필 · 지우개 · 자",
          "색연필 · 크레파스 · 가위 · 풀",
          "실내화 · 실내화주머니 (지급 여부 확인)",
          "물병 · 우산 · 여분 양말",
          "가방·실내화·물병·필통에 이름 붙이기"
        ]
      },
      {
        title: "입학 전",
        items: [
          "입학식 일시 · 반 배정 확인",
          "등하교 경로 · 통학 방법 점검",
          "급식 알레르기 · 건강조사 제출",
          "비상 연락처 학교에 제출",
          "아동수당 지급 계좌 확인 (25일 지급)",
          "입학준비금 포인트 사용 기한 메모"
        ]
      }
    ]
  };

  function checklistStoreKey(key) { return "mgguide.check." + key; }

  function getChecked(key) {
    var v = store.get(checklistStoreKey(key), []);
    return Array.isArray(v) ? v : [];
  }

  function updateProgress(key) {
    var host = $('[data-checklist="' + key + '"]');
    var bar = $("#" + key + "Bar");
    var text = $("#" + key + "ProgressText");
    if (!host) return;

    var inputs = $$('input[type="checkbox"]', host);
    var total = inputs.length;
    var done = inputs.filter(function (i) { return i.checked; }).length;
    var pct = total ? Math.round((done / total) * 100) : 0;

    if (bar) {
      bar.setAttribute("aria-valuenow", String(pct));
      var fill = $("span", bar);
      if (fill) fill.style.width = pct + "%";
    }
    if (text) text.textContent = done + " / " + total;
  }

  function renderChecklist(key) {
    var host = $('[data-checklist="' + key + '"]');
    var data = CHECKLISTS[key];
    if (!host || !data) return;

    var checked = getChecked(key);
    var idx = 0;
    var html = "";

    data.forEach(function (group) {
      html += '<div class="check-group"><h3>' + esc(group.title) + "</h3>";
      group.items.forEach(function (label) {
        var id = key + "-" + idx++;
        var on = checked.indexOf(id) > -1;
        html +=
          '<label class="check-item">' +
            '<input type="checkbox" data-id="' + id + '"' + (on ? ' checked class="done"' : "") + ">" +
            '<span class="check-text">' + esc(label) + "</span>" +
          "</label>";
      });
      html += "</div>";
    });

    host.innerHTML = html;
    updateProgress(key);
  }

  function initChecklists() {
    Object.keys(CHECKLISTS).forEach(function (key) {
      renderChecklist(key);

      var host = $('[data-checklist="' + key + '"]');
      if (!host) return;

      host.addEventListener("change", function (e) {
        var input = e.target;
        if (!input || input.type !== "checkbox") return;
        input.classList.toggle("done", input.checked);
        var id = input.dataset.id;
        var checked = getChecked(key);
        var at = checked.indexOf(id);
        if (input.checked && at === -1) checked.push(id);
        if (!input.checked && at > -1) checked.splice(at, 1);
        store.set(checklistStoreKey(key), checked);
        updateProgress(key);
      });

      var reset = $('[data-reset="' + key + '"]');
      if (reset) {
        reset.addEventListener("click", function () {
          store.del(checklistStoreKey(key));
          renderChecklist(key);
          reset.blur();
        });
      }
    });
  }

  /* =========================================================
     8. D-day
     ========================================================= */
  function initDday() {
    var dep = $("#ddayDeparture");
    var sch = $("#ddaySchool");
    var out = $("#ddayResult");
    if (!dep || !sch || !out) return;

    var KEY = "mgguide.dday";
    var saved = store.get(KEY, {}) || {};

    if (saved.departure) dep.value = saved.departure;
    if (saved.school) sch.value = saved.school;

    function daysUntil(value) {
      if (!value) return null;
      var target = new Date(value + "T00:00:00");
      if (isNaN(target.getTime())) return null;
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      return Math.round((target.getTime() - today.getTime()) / 86400000);
    }

    function label(days) {
      if (days === 0) return "D-DAY";
      return days > 0 ? "D-" + days : "D+" + Math.abs(days);
    }

    function pretty(value) {
      var d = new Date(value + "T00:00:00");
      if (isNaN(d.getTime())) return "";
      return (d.getMonth() + 1) + "월 " + d.getDate() + "일";
    }

    function card(name, value, days) {
      return (
        '<div class="dday-card">' +
          '<div><div class="dday-name">' + esc(name) + "</div>" +
          '<div class="dday-date">' + esc(pretty(value)) + "</div></div>" +
          '<div class="dday-num' + (days === 0 ? " is-today" : "") + '">' + esc(label(days)) + "</div>" +
        "</div>"
      );
    }

    function render() {
      var d1 = daysUntil(dep.value);
      var d2 = daysUntil(sch.value);
      var html = "";
      if (d1 !== null) html += card("출국까지", dep.value, d1);
      if (d2 !== null) html += card("입학식·예비소집까지", sch.value, d2);
      out.innerHTML = html || '<p class="dday-empty">날짜를 선택하면 D-day가 표시됩니다.</p>';
    }

    function save() {
      store.set(KEY, { departure: dep.value || "", school: sch.value || "" });
      render();
    }

    dep.addEventListener("change", save);
    sch.addEventListener("change", save);
    render();
  }

  /* =========================================================
     9. 시작
     ========================================================= */
  function init() {
    initTheme();
    initTabs();
    initReadProgress();
    initAds();
    initAffiliate();
    initTipCalc();
    initChecklists();
    initDday();

    var year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());

    // 사이트 이름을 config에서 한 번 더 반영 (원하면 무시됨)
    if (CONFIG.siteName) {
      var og = document.querySelector('meta[property="og:site_name"]');
      if (og) og.setAttribute("content", CONFIG.siteName);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
