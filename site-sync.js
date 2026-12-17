/* =========================================================================
   site-sync.js — 새만금항 신항 방파제(연장) 축조공사 보건관리
   현장 공용 계정 로그인 + 클라우드(Firebase) 자동 저장
   - 현장 공용 아이디(gunsan)로 로그인한 사람만 자료를 보고 고칠 수 있습니다.
   - 각 화면이 이 기기에 저장하던 자료를 Firestore에 자동으로 올리고,
     다른 PC·휴대폰에서 로그인하면 같은 자료를 내려받습니다.
   - 이 파일은 site.js가 자동으로 불러옵니다. (근로자 QR 설문 화면 제외)
   ========================================================================= */
(function () {
  'use strict';
  var cfg = {
    apiKey: "AIzaSyCuOzDYaQ51XTDuforSvCgxw_91iKbmNOQ",
    authDomain: "gunsannewport-hl.firebaseapp.com",
    projectId: "gunsannewport-hl",
    storageBucket: "gunsannewport-hl.firebasestorage.app",
    messagingSenderId: "242455036389",
    appId: "1:242455036389:web:0ed7f2d9d083bcbbf8af0c"
  };
  var DOMAIN = '@newport-hl.site';          // 아이디 뒤에 자동으로 붙는 부분
  var SITE_ID = 'gunsan';                     // 현장 공용 아이디
  var ALLOWED = SITE_ID + DOMAIN;             // 로그인 허용 계정 (gunsan@newport-hl.site)
  var LS = window.localStorage;
  var SKIP = function (k) { return !k || /^firebase/i.test(k) || k.indexOf('sync_') === 0 || k.indexOf('site_') === 0; };
  var CHUNK = 200000;                         // Firestore 문서 1MB 제한 대비

  var css = document.createElement('style');
  css.textContent = [
    'html.sync-lock body>*:not(#syncAuth){visibility:hidden!important}',
    '#syncAuth{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:linear-gradient(160deg,var(--c1l,#dde3e9),#f7f8fa 65%);font-family:"Noto Sans KR","Malgun Gothic",system-ui,sans-serif}',
    '#syncAuth .box{width:min(380px,92vw);background:#fff;border:1px solid #e3e6ea;border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.12);padding:30px 26px}',
    '#syncAuth .logo{width:46px;height:46px;border-radius:13px;background:var(--c1,#34434f);color:#fff;display:grid;place-items:center;margin-bottom:14px}',
    '#syncAuth h1{margin:0 0 4px;font-size:22px;color:#1b2127}#syncAuth .sub{margin:0 0 20px;color:#6b747d;font-size:12.5px;line-height:1.5}',
    '#syncAuth label{display:block;font-size:13px;font-weight:700;color:#3c454e;margin:12px 0 5px}',
    '#syncAuth input{width:100%;box-sizing:border-box;padding:12px 13px;border:1px solid #d5dae0;border-radius:10px;font-size:16px}',
    '#syncAuth input:focus{outline:2px solid var(--c2,#95aabd);border-color:var(--c1,#34434f)}',
    '#syncAuth button{width:100%;margin-top:18px;padding:13px;border:0;border-radius:10px;background:var(--c1,#34434f);color:#fff;font-size:15px;font-weight:700;cursor:pointer}',
    '#syncAuth button:disabled{opacity:.5;cursor:wait}',
    '#syncAuth .msg{min-height:20px;margin-top:12px;font-size:13px;color:#b23b3b;line-height:1.5}#syncAuth .msg.ok{color:#1d7a46}',
    '#syncAuth .help{margin-top:14px;font-size:12px;color:#8a929a;line-height:1.6}',
    '#syncCloud{position:fixed;left:12px;bottom:12px;z-index:9991;display:flex;gap:6px;align-items:center;background:#fff;border:1px solid #e3e6ea;border-radius:99px;padding:5px 6px 5px 12px;box-shadow:0 4px 14px rgba(0,0,0,.08);font:12px "Noto Sans KR",system-ui,sans-serif;color:#3c454e}',
    '#syncCloud button{border:1px solid #d5dae0;background:#f5f6f8;color:var(--c1,#34434f);border-radius:99px;padding:5px 10px;font-size:12px;cursor:pointer}',
    '#syncCloud .err{color:#b23b3b}',
    '#syncBanner{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147482500;background:#fff8e6;border:1px solid #f0d58f;border-radius:10px;padding:9px 14px;font:13px "Noto Sans KR",system-ui,sans-serif;color:#4a3a10;box-shadow:0 6px 18px rgba(0,0,0,.1);max-width:92vw}',
    '#syncBanner button{margin-left:8px;border:0;background:var(--c1,#34434f);color:#fff;border-radius:7px;padding:5px 10px;cursor:pointer}',
    '@media print{#syncCloud,#syncBanner,#syncAuth{display:none!important}}'
  ].join('\n');
  document.head.appendChild(css);

  var onReady = function (fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); };
  document.documentElement.classList.add('sync-lock');

  if (!window.firebase || !firebase.initializeApp) {
    onReady(function () { showLogin('로그인 모듈을 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침 해주세요.', true); });
    return;
  }
  firebase.initializeApp(cfg);
  var auth = firebase.auth(), db = firebase.firestore();
  var device = LS.getItem('sync_device');
  if (!device) { device = Math.random().toString(36).slice(2) + Date.now().toString(36); LS.setItem('sync_device', device); }

  /* ---------- 이 기기 저장 → 클라우드 ---------- */
  var SP = Storage.prototype, oSet = SP.setItem, oRem = SP.removeItem;
  var signed = false, pulled = false, applying = false, timer = null, lastLocalWrite = 0;
  var pending = new Map();
  SP.setItem = function (k, v) { oSet.call(this, k, v); if (this === LS && !applying && !SKIP(k)) queue(k, String(v)); };
  SP.removeItem = function (k) { oRem.call(this, k); if (this === LS && !applying && !SKIP(k)) queue(k, null); };
  function queue(k, v) { pending.set(k, v); lastLocalWrite = Date.now(); if (!pulled) return; status('저장 중…'); clearTimeout(timer); timer = setTimeout(flush, 600); }
  var docId = function (k) { return 'k_' + encodeURIComponent(k).replace(/\./g, '%2E').replace(/\*/g, '%2A'); };
  var col = function () { return db.collection('sites').doc(SITE_ID).collection('kv'); };

  async function writeKey(k, v) {
    var id = docId(k), base = col().doc(id), old = await base.get().catch(function () { return null; });
    var oldN = old && old.exists ? (old.data().n || 1) : 1, batch = db.batch(), t = firebase.firestore.FieldValue.serverTimestamp();
    if (v === null) batch.set(base, { k: k, deleted: true, n: 1, t: t, dev: device });
    else if (v.length <= CHUNK) batch.set(base, { k: k, v: v, n: 1, t: t, dev: device });
    else {
      var n = Math.ceil(v.length / CHUNK);
      for (var i = 0; i < n; i++) batch.set(col().doc(id + '~' + i), { c: v.slice(i * CHUNK, (i + 1) * CHUNK) });
      batch.set(base, { k: k, v: null, n: n, t: t, dev: device });
    }
    var newN = v && v.length > CHUNK ? Math.ceil(v.length / CHUNK) : 0;
    for (var j = newN; j < oldN && oldN > 1; j++) batch.delete(col().doc(id + '~' + j));
    await batch.commit();
  }
  async function flush() {
    if (!signed || !pulled || !pending.size) return;
    var items = Array.from(pending); pending.clear();
    try { for (var i = 0; i < items.length; i++) await writeKey(items[i][0], items[i][1]); status('☁ 저장됨'); }
    catch (err) {
      items.forEach(function (x) { if (!pending.has(x[0])) pending.set(x[0], x[1]); });
      status(err && err.code === 'permission-denied' ? '저장 권한 없음 — 관리자 문의' : '저장 실패 — 인터넷 확인', true);
      console.warn('[sync]', err); clearTimeout(timer); timer = setTimeout(flush, 5000);
    }
  }
  window.SiteSync = { flush: function () { clearTimeout(timer); return flush(); }, pending: function () { return pending.size; } };
  window.addEventListener('beforeunload', function (e) { if (pending.size && pulled) { flush(); e.preventDefault(); e.returnValue = ''; } });

  /* ---------- 클라우드 → 이 기기 ---------- */
  async function pull() {
    var snap = await col().get(), docs = {}, chunks = {};
    snap.forEach(function (d) { var id = d.id, x = d.data(); if (id.indexOf('~') >= 0) chunks[id] = x.c || ''; else docs[id] = x; });
    var remote = new Map();
    Object.keys(docs).forEach(function (id) {
      var x = docs[id]; if (!x.k) return;
      if (x.deleted) { remote.set(x.k, null); return; }
      var v = x.v;
      if ((x.n || 1) > 1) { v = ''; for (var i = 0; i < x.n; i++) { if (!((id + '~' + i) in chunks)) { v = undefined; break; } v += chunks[id + '~' + i]; } }
      if (typeof v === 'string') remote.set(x.k, v);
    });
    var changed = false; applying = true;
    try {
      remote.forEach(function (v, k) {
        pending.delete(k);
        if (v === null) { if (LS.getItem(k) !== null) { oRem.call(LS, k); changed = true; } }
        else if (LS.getItem(k) !== v) { oSet.call(LS, k, v); changed = true; }
      });
    } finally { applying = false; }
    for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (!SKIP(k) && !remote.has(k) && !pending.has(k)) pending.set(k, LS.getItem(k)); }
    return changed;
  }
  function watch() {
    var first = true;
    col().onSnapshot(function (s) {
      if (first) { first = false; return; }
      var fromOther = s.docChanges().some(function (c) { var x = c.doc.data(); return x && x.k && x.dev && x.dev !== device; });
      if (fromOther && Date.now() - lastLocalWrite > 1500) banner('다른 기기에서 바뀐 내용이 있습니다.', '새로고침', function () { location.reload(); });
    }, function (err) { console.warn('[sync watch]', err); });
  }

  /* ---------- 로그인 상태 ---------- */
  auth.onAuthStateChanged(async function (user) {
    if (!user) { signed = false; onReady(function () { showLogin(); }); return; }
    if (String(user.email || '').toLowerCase() !== ALLOWED) { await auth.signOut(); onReady(function () { showLogin('이 현장 계정이 아닙니다.'); }); return; }
    signed = true;
    try {
      var changed = await pull(); pulled = true;
      if (changed && !sessionStorage.getItem('sync_reloaded')) { sessionStorage.setItem('sync_reloaded', '1'); location.reload(); return; }
      sessionStorage.removeItem('sync_reloaded');
      onReady(function () { hideLogin(); cloudChip(); status(pending.size ? '저장 중…' : '☁ 저장됨'); });
      if (pending.size) flush();
      watch();
    } catch (err) {
      console.warn('[sync pull]', err);
      onReady(function () { showLogin(err && err.code === 'permission-denied' ? '클라우드 접근 권한이 없습니다. Firestore 보안 규칙을 확인해 주세요.' : '자료를 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침 해주세요.', true); });
    }
  });

  /* ---------- 화면 ---------- */
  function showLogin(msg, fatal) {
    var el = document.getElementById('syncAuth');
    if (!el) {
      el = document.createElement('div'); el.id = 'syncAuth';
      var site = (window.SITE && SITE.name) || '';
      el.innerHTML = '<form class="box" autocomplete="on">' +
        '<div class="logo">' + (window.siteIcon ? siteIcon('risk', 24) : '') + '</div>' +
        '<h1>현장 보건관리</h1><p class="sub">' + site + '</p>' +
        '<label for="syncId">현장 아이디</label><input id="syncId" autocomplete="username" autocapitalize="off" spellcheck="false" required>' +
        '<label for="syncPw">비밀번호</label><input id="syncPw" type="password" autocomplete="current-password" required>' +
        '<button type="submit" id="syncBtn">로그인</button><div class="msg" id="syncMsg" aria-live="polite"></div>' +
        '<div class="help">한 번 로그인하면 이 기기에서는 다음부터 바로 열립니다.<br>아이디·비밀번호는 보건관리자에게 문의하세요.</div></form>';
      document.body.appendChild(el);
      var idIn = el.querySelector('#syncId');
      try { idIn.value = LS.getItem('sync_last_id') || ''; } catch (e) {}
      el.querySelector('form').addEventListener('submit', async function (e) {
        e.preventDefault(); var btn = el.querySelector('#syncBtn'); btn.disabled = true; setMsg('로그인 중…', true);
        var id = idIn.value.trim().toLowerCase(), email = id.indexOf('@') >= 0 ? id : id + DOMAIN;
        try { LS.setItem('sync_last_id', id); } catch (x) {}
        try { await auth.signInWithEmailAndPassword(email, el.querySelector('#syncPw').value); setMsg('자료 불러오는 중…', true); }
        catch (err) { setMsg(errText(err)); btn.disabled = false; }
      });
    }
    el.style.display = 'grid'; el.querySelector('#syncBtn').disabled = !!fatal;
    setMsg(msg || ''); if (!fatal) setTimeout(function () { var i = el.querySelector(el.querySelector('#syncId').value ? '#syncPw' : '#syncId'); i && i.focus(); }, 50);
  }
  function setMsg(t, ok) { var m = document.getElementById('syncMsg'); if (m) { m.textContent = t; m.className = 'msg' + (ok ? ' ok' : ''); } }
  function hideLogin() { var el = document.getElementById('syncAuth'); if (el) el.remove(); document.documentElement.classList.remove('sync-lock'); }
  function errText(err) {
    var c = err && err.code || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return '아이디 또는 비밀번호가 맞지 않습니다.';
    if (/too-many-requests/.test(c)) return '여러 번 틀려서 잠시 막혔습니다. 몇 분 뒤 다시 시도해 주세요.';
    if (/network/.test(c)) return '인터넷 연결을 확인하세요.';
    if (/user-disabled/.test(c)) return '사용이 중지된 계정입니다.';
    if (/unauthorized-domain|operation-not-allowed/.test(c)) return '로그인 설정이 아직 끝나지 않았습니다. 보건관리자에게 문의하세요.';
    return '로그인 실패: ' + (err && err.message || c);
  }
  function cloudChip() {
    if (document.getElementById('syncCloud')) return;
    var el = document.createElement('div'); el.id = 'syncCloud';
    el.innerHTML = '<span id="syncStatus">☁ 저장됨</span><button type="button" id="syncOut">로그아웃</button>';
    document.body.appendChild(el);
    el.querySelector('#syncOut').onclick = async function () {
      if (!confirm('로그아웃할까요?\n이 기기에 남아 있는 보건관리 자료를 함께 지웁니다.\n(클라우드 자료는 그대로 남아 있어 다시 로그인하면 불러옵니다)')) return;
      status('저장 마무리 중…'); clearTimeout(timer); await flush();
      if (pending.size && !confirm('아직 클라우드에 저장되지 않은 내용이 있습니다. 그래도 로그아웃할까요?')) return;
      applying = true; var keys = []; for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (!SKIP(k)) keys.push(k); } keys.forEach(function (k) { oRem.call(LS, k); }); applying = false;
      pending.clear(); pulled = false; await auth.signOut(); location.reload();
    };
  }
  function status(t, err) { var s = document.getElementById('syncStatus'); if (s) { s.textContent = t; s.className = err ? 'err' : ''; } }
  function banner(text, btnText, fn) {
    var b = document.getElementById('syncBanner'); if (!b) { b = document.createElement('div'); b.id = 'syncBanner'; document.body.appendChild(b); }
    b.textContent = text; if (btnText) { var x = document.createElement('button'); x.textContent = btnText; x.onclick = fn; b.appendChild(x); }
  }
})();
