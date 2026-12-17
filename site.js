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
    rules: '<path d="M4.5 4.2a2 2 0 0 1 2-2H20v16.6H6.5a2 2 0 0 0-2 2z"/><path d="M4.5 20.8a2 2 0 0 0 2 1.2H20v-3.2"/><path d="M8.5 7h7.5M8.5 11h7.5"/>'
  };
  var MENU = W.SITE_MENU = [
    { g: '', items: [['index.html', '대시보드', 'home']] },
    { g: '건강관리', items: [
      ['aftercare.html', '건강상담 및 사후관리', 'care', '상담 기록·사후관리·보호구 교육'],
      ['cardio.html', '뇌심혈관 위험평가', 'cardio', '검진 수치로 발병위험도 자동 계산'],
      ['stress.html', '직무스트레스 평가', 'stress', 'KOSS 단축형 · 근로자 QR 설문'],
      ['health.html', '보건일지', 'log', '하루 보건업무 기록·출력']] },
    { g: '위험성평가', items: [
      ['risk.html', '보건 위험성평가', 'risk', '공종별 보건 위험성평가표'],
      ['charm.html', '화학물질 위험성평가', 'charm', 'CHARM 방식 위험성 추정·결정']] },
    { g: '화학물질', items: [
      ['msds.html', 'MSDS 관리대장', 'msds', 'MSDS 등록·관리대장 출력'],
      ['warning.html', '경고표지 · 관리요령', 'warn', 'GHS 경고표지·작업공정별 관리요령'],
      ['edu.html', 'MSDS 교육일지', 'edu', '물질별 교육일지 작성·출력']] },
    { g: '자료', items: [['rules.html', '보건기준 핵심정리', 'rules', '산업보건기준 요약']] }
  ];
  var svg = W.siteIcon = function (n, sz) {
    return '<svg aria-hidden="true" width="' + (sz || 19) + '" height="' + (sz || 19) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + (I[n] || I.rules) + '</svg>';
  };
  var SHORT = W.SITE_SHORT = {"index.html": "대시보드", "aftercare.html": "건강상담·사후관리", "cardio.html": "뇌심혈관 위험평가", "stress.html": "직무스트레스 평가", "health.html": "보건일지", "risk.html": "보건 위험성평가", "charm.html": "화학물질 위험성평가", "msds.html": "MSDS 관리대장", "warning.html": "경고표지·관리요령", "edu.html": "MSDS 교육일지", "rules.html": "보건기준 핵심정리"};
  W.siteNav = function () {
    if (D.getElementById('snTop') || D.getElementById('madeBy') || !D.body) return;
    var mb = D.createElement('div'); mb.id = 'madeBy'; mb.className = 'made-by'; mb.textContent = 'Made by 한샘';
    D.body.appendChild(mb);
    var page = (W.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (page === 'index.html' || page === '') return;          // 대시보드에서는 메뉴 없음
    var cur = '';
    MENU.forEach(function (g) { g.items.forEach(function (it) { if (it[0] === page) cur = it[1]; }); });
    var h = '<div class="sn-bar" id="snTop" role="navigation" aria-label="대시보드로 이동"><div class="sn-in">' +
      '<a class="sn-home" href="index.html">' + svg('home', 17) + '<span>대시보드</span></a>' +
      '<span class="sn-path"><span class="sn-app">현장 보건관리</span>' + (cur ? '<span class="sn-sep">›</span><b>' + cur + '</b>' : '') + '</span>' +
      '<span class="sn-site">' + SITE.name + '</span></div></div>';
    var box = D.createElement('div'); box.className = 'sn-root'; box.innerHTML = h;
    D.body.insertBefore(box, D.body.firstChild);
  };
})(window);
