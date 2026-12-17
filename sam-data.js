/*!
 * sam-data.js — 작업환경측정·CHARM 자료 저장소 (이 브라우저 localStorage → auth.js가 Firebase로 자동 동기화)
 * 측정자료 수정 권한은 작업환경측정 화면에만 있고, CHARM은 검토 완료된 측정자료를 읽기만 합니다.
 */
(function (w) {
  'use strict';
  const WK = 'sam_wem_v1', CK = 'sam_charm_v1', OLD = 'sams_sep_measurements_v3';
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } };
  const write = (k, v) => { localStorage.setItem(k, JSON.stringify(v)); w.dispatchEvent(new CustomEvent('sam-data', {detail: k})); };
  const uid = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const now = () => new Date().toISOString();
  const MEAS_FIELDS = ['date', 'agency', 'process', 'factor', 'cas', 'kind', 'special', 'value', 'unit', 'limit', 'limitUnit', 'basis', 'docRef'];

  function wem() {
    const d = read(WK, null) || {records: [], processes: {}, actions: {}};
    d.records = Array.isArray(d.records) ? d.records : []; d.processes = d.processes || {}; d.actions = d.actions || {};
    // 이전 시험판(ChatGPT 미리보기) 자료가 있으면 한 번만 옮깁니다.
    if (!d.migrated) {
      const old = (() => { try { return JSON.parse(localStorage.getItem(OLD) || '[]'); } catch (e) { return []; } })();
      if (Array.isArray(old) && old.length && !d.records.length) {
        d.records = old.map(o => ({id: o.id || uid(), date: o.date || '', agency: o.agency || '', process: o.process || '', factor: o.factor || '', cas: '', kind: 'chemical', special: false,
          value: o.value, unit: o.unit === 'mg/m³' ? 'mg/m³' : (o.unit || 'ppm'), limit: o.limit, limitUnit: o.limitUnit === 'mg/m³' ? 'mg/m³' : (o.limitUnit || 'ppm'), basis: o.basis || 'TWA',
          docRef: o.documentRef || '', memo: o.product ? `제품: ${o.product}` : '', status: '검토대기', reviewer: '', reviewedAt: '', revision: 1, history: [{at: now(), what: '이전 시험판에서 옮김'}]}));
      }
      d.migrated = true;
    }
    return d;
  }
  const saveWem = d => write(WK, d);

  function upsertRecord(rec, J) {
    const d = wem(); const i = d.records.findIndex(r => r.id === rec.id); const prev = i >= 0 ? d.records[i] : null;
    const row = {...prev, ...rec, id: rec.id || uid(), updatedAt: now()};
    const changed = prev && MEAS_FIELDS.some(k => String(prev[k] ?? '') !== String(row[k] ?? ''));
    row.revision = (prev?.revision || 0) + (prev ? (changed ? 1 : 0) : 1);
    if (changed && prev.status === '검토완료') { row.status = '검토대기'; row.reviewer = ''; row.reviewedAt = ''; }
    if (!row.status) row.status = '검토대기';
    if (row.status === '검토완료' && !String(row.reviewer || '').trim()) throw new Error('검토 완료로 바꾸려면 검토자 이름이 필요합니다.');
    if (row.status === '검토완료' && !row.reviewedAt) row.reviewedAt = now();
    const j = J ? J(row) : {ok: true};
    if (!j.ok) throw new Error(j.errs.join(' / '));
    for (const k of ['date', 'process', 'factor']) if (!String(row[k] || '').trim()) throw new Error({date: '측정일', process: '공정(단위작업장소)', factor: '유해인자'}[k] + '을(를) 입력하세요.');
    row.history = [...(prev?.history || []), {at: row.updatedAt, what: prev ? (changed ? `수정(개정 ${row.revision})${prev.status === '검토완료' ? ' → 검토 다시 필요' : ''}` : `상태: ${row.status}`) : '등록'}].slice(-40);
    if (i >= 0) d.records[i] = row; else d.records.unshift(row);
    saveWem(d); return row;
  }
  function removeRecord(id) { const d = wem(); d.records = d.records.filter(r => r.id !== id); delete d.actions[id]; saveWem(d); }
  function setProcess(name, patch) { const d = wem(); d.processes[name] = {...(d.processes[name] || {}), ...patch}; saveWem(d); }
  function setAction(id, patch) { const d = wem(); d.actions[id] = {...(d.actions[id] || {}), ...patch, updatedAt: now()}; saveWem(d); }

  /** CHARM이 쓰는 읽기 전용 목록: 검토 완료 + TWA 기준 */
  const reviewed = () => wem().records.filter(r => r.status === '검토완료' && (r.basis || 'TWA') === 'TWA');

  /** CHARM 평가가 연결한 측정자료가 지금도 유효한지 */
  function linkState(link) {
    if (!link || !link.id) return {ok: false, msg: ''};
    const r = wem().records.find(x => x.id === link.id);
    if (!r) return {ok: false, msg: '연결한 측정자료가 삭제됐습니다'};
    if (r.status !== '검토완료') return {ok: false, msg: '측정자료가 검토 대기로 바뀌었습니다'};
    if (Number(r.revision) !== Number(link.rev)) return {ok: false, msg: '측정자료가 수정됐습니다 · 다시 연결해 주세요'};
    if ((r.basis || 'TWA') !== 'TWA') return {ok: false, msg: 'TWA 측정값만 쓸 수 있습니다'};
    return {ok: true, rec: r};
  }

  function charm() { const d = read(CK, null) || {evals: []}; d.evals = Array.isArray(d.evals) ? d.evals : []; return d; }
  function saveEval(ev) {
    const d = charm(); const i = d.evals.findIndex(e => e.id === ev.id);
    const row = {...ev, id: ev.id || uid(), updatedAt: now(), createdAt: ev.createdAt || now()};
    if (i >= 0) d.evals[i] = row; else d.evals.unshift(row);
    write(CK, d); return row;
  }
  function removeEval(id) { const d = charm(); d.evals = d.evals.filter(e => e.id !== id); write(CK, d); }

  /** MSDS 관리대장(msds.html) 등록 제품 — 읽기 전용 */
  function msdsProducts() {
    try { const reg = JSON.parse(localStorage.getItem('msds_reg') || '[]'); return Array.isArray(reg) ? reg : []; } catch (e) { return []; }
  }

  w.SamData = {WK, CK, uid, wem, upsertRecord, removeRecord, setProcess, setAction, reviewed, linkState, charm, saveEval, removeEval, msdsProducts};
})(window);
