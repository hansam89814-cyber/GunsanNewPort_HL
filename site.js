/*!
 * site.js — 새만금항 신항 방파제(연장) 축조공사 보건관리 공통 스크립트
 * 1) 이 사이트 전용 저장 공간 (다른 현장 사이트와 자료가 섞이지 않게 'smg:' 접두어 사용)
 * 2) 색상 테마 10종
 * 3) 왼쪽 공통 메뉴
 * 모든 화면의 <head> 맨 앞에서 불러옵니다.
 */
(function (W) {
  'use strict';
  var D = W.document;

  /* ---------------- 현장 정보 ---------------- */
  var SITE = W.SITE = {
    name: '새만금항 신항 방파제(연장) 축조공사',
    short: '새만금 신항 방파제',
    place: '전북특별자치도 군산시 요죽5길 21',
    lat: 35.9645, lon: 126.5945   // 군산 오식도동(요죽5길) 부근 — 기상 예보용 대략 좌표
  };

  /* ---------------- 공종 목록 (모든 서식 공통) ---------------- */
  SITE.works = ['해상', '고압분사', 'DCM', '사석쌓기', '잠수부'];

  /* ---------------- 1) 전용 저장 공간 ---------------- */
  var P = 'smg:';
  try {
    var LS = W.localStorage, SP = Storage.prototype;
    var g = SP.getItem, s = SP.setItem, r = SP.removeItem, k = SP.key, c = SP.clear;
    var lenD = Object.getOwnPropertyDescriptor(SP, 'length');
    var mine = function () {
      var a = [], n = lenD.get.call(LS);
      for (var i = 0; i < n; i++) { var x = k.call(LS, i); if (x && x.indexOf(P) === 0) a.push(x); }
      return a;
    };
    SP.getItem = function (x) { return this === LS ? g.call(this, P + x) : g.call(this, x); };
    SP.setItem = function (x, v) { return this === LS ? s.call(this, P + x, v) : s.call(this, x, v); };
    SP.removeItem = function (x) { return this === LS ? r.call(this, P + x) : r.call(this, x); };
    SP.key = function (i) { if (this !== LS) return k.call(this, i); var a = mine(); return a[i] == null ? null : a[i].slice(P.length); };
    SP.clear = function () { if (this !== LS) return c.call(this); mine().forEach(function (x) { r.call(LS, x); }); };
    Object.defineProperty(SP, 'length', { configurable: true, enumerable: true,
      get: function () { return this === LS ? mine().length : lenD.get.call(this); } });
  } catch (e) { /* 저장소를 쓸 수 없는 환경 */ }
  try {
    var IF = IDBFactory.prototype, io = IF.open, idl = IF.deleteDatabase;
    IF.open = function (n, v) { return v === undefined ? io.call(this, P + n) : io.call(this, P + n, v); };
    IF.deleteDatabase = function (n) { return idl.call(this, P + n); };
  } catch (e) {}

  /* ---------------- 2) 색상 테마 ---------------- */
  // c1 주색 · c1d 진한색 · c1l 연한 바탕 · c2 포인트 · bg 화면 바탕
  var THEMES = W.SITE_THEMES = [
    { id: 'teal',   name: '딥 틸',     c1: '#0e6378', c1d: '#094656', c1l: '#d3edf3', c2: '#5fc0d6', bg: '#eef3f4' },
    { id: 'navy',   name: '네이비',     c1: '#1a2f57', c1d: '#0f1d3a', c1l: '#dce5f4', c2: '#7fa3dc', bg: '#eef1f6' },
    { id: 'ocean',  name: '오션 블루',  c1: '#0857a8', c1d: '#063f7c', c1l: '#d6e7fa', c2: '#6fb0ee', bg: '#eef3f9' },
    { id: 'forest', name: '포레스트',   c1: '#245a41', c1d: '#173d2c', c1l: '#d5ebdd', c2: '#79c29a', bg: '#eef4f0' },
    { id: 'sage',   name: '세이지',     c1: '#46685a', c1d: '#2f4a3e', c1l: '#dce9e1', c2: '#9fc4ad', bg: '#f0f4f1' },
    { id: 'slate',  name: '슬레이트',   c1: '#34434f', c1d: '#1f2a33', c1l: '#dde3e9', c2: '#95aabd', bg: '#f0f2f5' },
    { id: 'plum',   name: '플럼',       c1: '#5a3b7a', c1d: '#3f2757', c1l: '#e6dcf2', c2: '#b597da', bg: '#f3f1f7' },
    { id: 'terra',  name: '테라코타',   c1: '#974629', c1d: '#6e321d', c1l: '#f6ddd2', c2: '#e39c82', bg: '#f7f2ef' },
    { id: 'ochre',  name: '오커',       c1: '#865a0b', c1d: '#5e3f06', c1l: '#f4e4c0', c2: '#dcb35f', bg: '#f7f4ec' },
    { id: 'coral',  name: '차콜·코랄',  c1: '#23272d', c1d: '#101215', c1l: '#e3e6ea', c2: '#ec7353', bg: '#f1f2f4' }
  ];
  var tid = 'slate';   // 기본 색: 슬레이트
  try { tid = W.localStorage.getItem('site_theme') || 'slate'; } catch (e) {}
  W.applyTheme = function (id, save) {
    var t = THEMES.filter(function (x) { return x.id === id; })[0] || THEMES[5];
    var st = D.documentElement.style;
    ['c1', 'c1d', 'c1l', 'c2', 'bg'].forEach(function (n) { st.setProperty('--' + n, t[n]); });
    st.setProperty('--c1t', 'rgba(255,255,255,.86)');
    D.documentElement.setAttribute('data-theme', t.id);
    if (save) { try { W.localStorage.setItem('site_theme', t.id); } catch (e) {} }
    return t;
  };
  W.applyTheme(tid);
  // 근로자 설문 화면(QR로 접속)은 메뉴 없이
  if (/(?:^|[?&])c=/.test(W.location.search) && /stress\.html$/.test(W.location.pathname)) D.documentElement.classList.add('wk');
  // 현장 공용 계정 로그인 + 클라우드 자동 저장 (근로자 QR 설문 화면은 제외)
  if (!D.documentElement.classList.contains('wk') && D.readyState === 'loading') {
    ['https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
     'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
     'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
     'site-sync.js'].forEach(function (u) { D.write('<script src="' + u + '"><\/script>'); });
  }

  /* ---------------- 3) 공통 메뉴 ---------------- */
  var I = {
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.8" cy="9.3" r="2.5"/><path d="M15.6 14.2c2.6.1 4.3 1.8 4.9 4.6"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    care: '<path d="M20.8 8.6a5 5 0 0 0-8.8-3.2 5 5 0 0 0-8.8 3.2c0 5.6 8.8 11.4 8.8 11.4s8.8-5.8 8.8-11.4z"/><path d="M8 11.5h2.2l1.3-2.2 1.8 4.4 1.3-2.2H17"/>',
    cardio: '<path d="M12 21s-8.5-5.4-8.5-11.2A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.5 2.6C20.5 15.6 12 21 12 21z"/><path d="M12 7.2V4M9.5 3.5h5"/>',
    stress: '<circle cx="12" cy="12" r="9.2"/><path d="M8.8 9.3v1.2M15.2 9.3v1.2"/><path d="M7.3 15.6c.8-.9 1.6-.9 2.4 0s1.6.9 2.4 0 1.6-.9 2.4 0 1.6.9 2.2 0"/>',
    log: '<rect x="4.5" y="3.5" width="15" height="18" rx="2"/><path d="M8.5 2.5v3M15.5 2.5v3M8 10h8M8 14h8M8 18h5"/>',
    risk: '<path d="m12 2.8 8.5 3.6v5.8c0 5.3-3.7 8.2-8.5 9.2-4.8-1-8.5-3.9-8.5-9.2V6.4z"/><path d="m8.5 12.2 2.4 2.4 4.6-5"/>',
    charm: '<path d="M9.5 3h5M10.5 3v5.5L5 18.5A1.8 1.8 0 0 0 6.6 21h10.8a1.8 1.8 0 0 0 1.6-2.5L13.5 8.5V3"/><path d="M7.5 14.5h9"/>',
    msds: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v3h6V3"/><path d="M9 11h6M9 15h6M9 18.5h3"/>',
    warn: '<path d="M12 2.8 21.2 12 12 21.2 2.8 12z"/><path d="M12 8v5M12 16.2v.1"/>',
    edu: '<path d="m2.5 9 9.5-4.8L21.5 9 12 13.8z"/><path d="M6.5 11v5c3 2.6 8 2.6 11 0v-5M21.5 9v5.5"/>',
    env: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><path d="M3 20.5h18"/>',
    rules: '<path d="M4.5 4.2a2 2 0 0 1 2-2H20v16.6H6.5a2 2 0 0 0-2 2z"/><path d="M4.5 20.8a2 2 0 0 0 2 1.2H20v-3.2"/><path d="M8.5 7h7.5M8.5 11h7.5"/>'
  };
  var MENU = W.SITE_MENU = [
    { g: '', items: [['index.html', '대시보드', 'home']] },
    { g: '근로자', hub: ['workerhub.html', '근로자 관리', 'people', '근로자 이력관리 · 신규채용자 준수사항'], items: [
      ['workers.html', '근로자 이력관리', 'people', '재직·고령자·취약근로자·건강진단 이력'],
      ['newworker/', '신규채용자 준수사항', 'log', '근로자 핸드폰 서류 작성 · 출력 · 이력관리 자동 추가']] },
    { g: '건강관리', items: [
      ['aftercare.html', '건강상담 및 사후관리', 'care', '상담 기록·사후관리·보호구 교육'],
      ['cardio.html', '뇌심혈관 위험평가', 'cardio', '검진 수치로 발병위험도 자동 계산'],
      ['stress.html', '직무스트레스 평가', 'stress', 'KOSS 단축형 · 근로자 QR 설문']] },
    { g: '위험성평가', hub: ['riskhub.html', '위험성평가', 'risk', '보건 위험성평가 · 화학물질 위험성평가'], items: [
      ['risk.html', '보건 위험성평가', 'risk', '공종별 보건 위험성평가표'],
      ['charm.html', '화학물질 위험성평가', 'charm', 'CHARM 방식 위험성 추정·결정']] },
    { g: '화학물질', items: [
      ['msds.html', 'MSDS 관리대장', 'msds', 'MSDS 등록·관리대장 출력'],
      ['warning.html', '경고표지 · 관리요령', 'warn', 'GHS 경고표지·작업공정별 관리요령']] },
    { g: '교육일지', hub: ['eduhub.html', '교육일지', 'edu', '특별안전교육일지 · MSDS 교육일지'], items: [
      ['spedu.html', '특별안전교육일지', 'log', '작업별 특별교육 내용 자동 입력·사진대지'],
      ['edu.html', 'MSDS 교육일지', 'edu', '물질별 MSDS 교육일지 작성·출력']] },
    { g: '작업환경', items: [['workenv.html', '작업환경측정', 'env', '결과표 첨부·초과 판정·다음 측정일']] },
    { g: '자료', items: [['rules.html', '보건기준 핵심정리', 'rules', '산업보건기준 요약']] }
  ];
  var svg = W.siteIcon = function (n, sz) {
    return '<svg aria-hidden="true" width="' + (sz || 19) + '" height="' + (sz || 19) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + (I[n] || I.rules) + '</svg>';
  };
  var SHORT = W.SITE_SHORT = {"index.html": "대시보드", "aftercare.html": "건강상담·사후관리", "cardio.html": "뇌심혈관 위험평가", "stress.html": "직무스트레스 평가", "health.html": "보건일지", "risk.html": "보건 위험성평가", "charm.html": "화학물질 위험성평가", "msds.html": "MSDS 관리대장", "warning.html": "경고표지·관리요령", "edu.html": "MSDS 교육일지", "spedu.html": "특별안전교육일지", "eduhub.html": "교육일지", "riskhub.html": "위험성평가", "workerhub.html": "근로자 관리", "rules.html": "보건기준 핵심정리", "workenv.html": "작업환경측정", "workers.html": "근로자 이력관리"};
  W.siteNav = function () {
    if (D.getElementById('snTop') || D.getElementById('madeBy') || !D.body) return;
    var mb = D.createElement('div'); mb.id = 'madeBy'; mb.className = 'made-by'; mb.textContent = 'Made by 한샘';
    D.body.appendChild(mb);
    var page = (W.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (page === 'index.html' || page === '') return;          // 대시보드에서는 메뉴 없음
    var cur = '';
    MENU.forEach(function (g) { if (g.hub && g.hub[0] === page) cur = g.hub[1]; g.items.forEach(function (it) { if (it[0] === page) cur = it[1]; }); });
    var h = '<div class="sn-bar" id="snTop" role="navigation" aria-label="대시보드로 이동"><div class="sn-in">' +
      '<a class="sn-home" href="index.html">' + svg('home', 17) + '<span>대시보드</span></a>' +
      '<div class="sn-menu" id="snMenu"><button type="button" class="sn-mbtn" id="snMbtn" aria-haspopup="true" aria-expanded="false">' +
        '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>' +
        '<span>바로가기</span><i class="sn-caret">▾</i></button>' +
        '<div class="sn-pop" id="snPop" role="menu">' + MENU.filter(function (g) { return g.g; }).map(function (g) {
          return '<div class="sn-grp"><div class="sn-gt">' + g.g + '</div>' + g.items.map(function (it) {
            return '<a role="menuitem" href="' + it[0] + '"' + (it[0] === page ? ' class="on" aria-current="page"' : '') + '>' + svg(it[2], 16) + '<span>' + it[1] + '</span></a>';
          }).join('') + '</div>';
        }).join('') + '</div></div>' +
      '<span class="sn-path"><span class="sn-app">현장 보건관리</span>' + (cur ? '<span class="sn-sep">›</span><b>' + cur + '</b>' : '') + '</span>' +
      '<span class="sn-site">' + SITE.name + '</span></div></div>';
    var box = D.createElement('div'); box.className = 'sn-root'; box.innerHTML = h;
    D.body.insertBefore(box, D.body.firstChild);
    // 묶음 탭 (교육일지·위험성평가 등 hub가 있는 묶음끼리 바로 이동)
    MENU.forEach(function (g) {
      if (!g.hub || !g.items.some(function (it) { return it[0] === page; })) return;
      var tb = D.createElement('div'); tb.className = 'sn-tabs'; tb.setAttribute('role', 'tablist');
      tb.innerHTML = '<a class="sn-tl" href="' + g.hub[0] + '">' + g.g + ' ›</a>' + g.items.map(function (it) {
        return '<a role="tab" href="' + it[0] + '"' + (it[0] === page ? ' class="on" aria-selected="true"' : '') + '>' + svg(it[2], 16) + '<span>' + it[1] + '</span></a>';
      }).join('');
      box.appendChild(tb);
    });
    // 바로가기 메뉴 열고 닫기
    var menu = D.getElementById('snMenu'), btn = D.getElementById('snMbtn');
    var setOpen = function (on) { menu.classList.toggle('open', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false'); };
    btn.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!menu.classList.contains('open')); });
    D.addEventListener('click', function (e) { if (!menu.contains(e.target)) setOpen(false); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  };
})(window);

/* ---------------- 공종 칸 → 드롭다운 (목록 + 직접 입력) ---------------- */
(function (W) {
  'use strict';
  var D = W.document;
  var SEL = ['#e_trade', '#eProcess', 'input[data-k="dae"]', 'input[data-work]'];   // 교육일지 공종 · CHARM 공정 · 위험성평가 공종(대)
  var CUSTOM = '__direct';
  var css = D.createElement('style');
  css.textContent = '@media screen{.ws-hide{display:none!important}.ws-sel+input:not(.ws-hide){margin-top:6px}}' +
    '.ws-sel{width:100%;box-sizing:border-box;cursor:pointer}@media print{.ws-sel{display:none!important}}';
  (D.head || D.documentElement).appendChild(css);
  var fire = function (el) { ['input', 'change'].forEach(function (t) { el.dispatchEvent(new Event(t, { bubbles: true })); }); };
  var list = [];
  function sync(o) {
    var v = (o.inp.value || '').trim(), works = W.SITE.works;
    if (!v) { o.sel.value = o.direct ? CUSTOM : ''; }
    else if (works.indexOf(v) >= 0) { o.sel.value = v; o.direct = false; }
    else { o.sel.value = CUSTOM; o.direct = true; }
    o.inp.classList.toggle('ws-hide', o.sel.value !== CUSTOM);
    o.last = o.inp.value;
  }
  function enhance(inp) {
    if (inp.dataset.ws) return; inp.dataset.ws = '1';
    var sel = D.createElement('select');
    sel.className = (inp.className ? inp.className + ' ' : '') + 'ws-sel';
    sel.setAttribute('aria-label', '공종 선택');
    sel.innerHTML = '<option value="">공종 선택</option>' + W.SITE.works.map(function (w) { return '<option value="' + w + '">' + w + '</option>'; }).join('') +
      '<option value="' + CUSTOM + '">직접 입력</option>';
    inp.parentNode.insertBefore(sel, inp);
    if (!inp.placeholder) inp.placeholder = '공종을 직접 입력하세요';
    var o = { inp: inp, sel: sel, direct: false, last: null };
    sel.addEventListener('change', function (e) {
      e.stopPropagation();
      if (sel.value === CUSTOM) {
        o.direct = true; if (W.SITE.works.indexOf(inp.value.trim()) >= 0) { inp.value = ''; fire(inp); }
        inp.classList.remove('ws-hide'); inp.focus();
      } else { o.direct = false; inp.value = sel.value; inp.classList.add('ws-hide'); fire(inp); }
      o.last = inp.value;
    });
    sel.addEventListener('input', function (e) { e.stopPropagation(); });
    inp.addEventListener('input', function () { o.last = inp.value; });
    inp.addEventListener('ws-sync', function () { sync(o); });
    sync(o); list.push(o);
  }
  function scan() { SEL.forEach(function (q) { D.querySelectorAll(q).forEach(enhance); }); }
  function start() {
    scan();
    new MutationObserver(function () { clearTimeout(start.t); start.t = setTimeout(scan, 30); }).observe(D.body, { childList: true, subtree: true });
    // 화면이 공종 값을 다시 채운 경우(불러오기 등)에 맞춰 드롭다운도 바꿈
    setInterval(function () { list = list.filter(function (o) { return D.contains(o.inp); }); list.forEach(function (o) { if (o.inp.value !== o.last && D.activeElement !== o.inp) sync(o); }); }, 700);
  }
  D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', start) : start();
})(window);

