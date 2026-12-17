/*!
 * sam-core.js — 화학물질 위험성평가(CHARM)·작업환경측정 공통 계산 모듈
 * 근거: 안전보건공단 「사업장 위험성평가에 관한 지침 해설서」 부록(화학물질 위험성 추정·결정, CHARM)
 *       산업안전보건법 시행규칙 제190조(작업환경측정 주기 및 횟수)
 * 브라우저에서는 window.SamCore, Node(시험)에서는 module.exports 로 씁니다. 화면 코드는 없습니다.
 */
(function (G) {
  'use strict';

  /* ---------------- 공통 ---------------- */
  const num = v => { if (v === null || v === undefined) return NaN; const s = String(v).replace(/,/g, '').trim(); return s === '' ? NaN : Number(s); };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const normH = h => String(h || '').toUpperCase().replace(/\s+/g, '').match(/H\d{3}/g) || [];
  const uniq = a => [...new Set(a)];

  /* ---------------- 유해성(중대성) ---------------- */
  // 방법 3: 유해·위험문구(H코드) 등급. 표에 없는 문구는 1(소).
  // 해설서 표 + 공단 CHARM 프로그램 분류(H304·H370·H371·H305·H336)를 함께 반영.
  const H_GRADE = {
    4: ['H300', 'H310', 'H330', 'H304', 'H334', 'H340', 'H341', 'H350', 'H351', 'H360', 'H361', 'H370', 'H372'],
    3: ['H301', 'H311', 'H331', 'H314', 'H317', 'H318', 'H335', 'H371', 'H373'],
    2: ['H302', 'H312', 'H332', 'H305'],
    1: ['H315', 'H319', 'H336', 'H362'],
  };
  const H_LOOKUP = {}; Object.entries(H_GRADE).forEach(([g, list]) => list.forEach(h => { H_LOOKUP[h] = Number(g); }));
  const CMR_H = ['H340', 'H341', 'H350', 'H351', 'H360', 'H361'];

  function hazardFromH(hcodes) {
    const hs = uniq(normH(Array.isArray(hcodes) ? hcodes.join(' ') : hcodes)).filter(h => /^H3/.test(h));
    if (!hs.length) return {grade: null, codes: []};
    let best = 1, by = [];
    hs.forEach(h => { const g = H_LOOKUP[h] || 1; if (g > best) { best = g; by = [h]; } else if (g === best) by.push(h); });
    return {grade: best, codes: by};
  }

  // 방법 2: 노출기준(TWA). 분진(mg/m³)·증기(ppm). STEL·C만 있거나 범위 밖이면 null(방법 3으로).
  function hazardFromOEL(value, unit) {
    const v = num(value); if (!(v > 0)) return null;
    const u = String(unit || '').toLowerCase().replace(/\s/g, '').replace('㎎/㎥', 'mg/m3').replace('mg/m³', 'mg/m3').replace('㎎/m³', 'mg/m3');
    if (u === 'ppm') { if (v <= 0.5) return 4; if (v <= 5) return 3; if (v <= 50) return 2; if (v <= 500) return 1; return null; }
    if (u === 'mg/m3') { if (v <= 0.01) return 4; if (v <= 0.1) return 3; if (v <= 1) return 2; if (v <= 10) return 1; return null; }
    return null;
  }

  /** 노출기준 글자에서 TWA 값을 뽑습니다. 예) "TWA 50ppm, STEL 75ppm", "TWA : 5 mg/㎥" */
  function parseOEL(text) {
    const s = String(text || '').replace(/㎎\/㎥|mg\/㎥|㎎\/m³|mg\/m³|mg\/m3/gi, 'mg/m3').replace(/,(?=\d{3})/g, '');
    const pick = re => { const m = re.exec(s); return m ? {value: Number(m[1]), unit: m[2].toLowerCase()} : null; };
    const twa = pick(/TWA[^0-9]{0,8}([0-9]*\.?[0-9]+)\s*(ppm|mg\/m3)/i);
    const stel = pick(/STEL[^0-9]{0,8}([0-9]*\.?[0-9]+)\s*(ppm|mg\/m3)/i);
    const c = pick(/(?:\bC\b|Ceiling|최고)[^0-9]{0,8}([0-9]*\.?[0-9]+)\s*(ppm|mg\/m3)/i);
    let any = null;
    if (!twa && !stel && !c) any = pick(/([0-9]*\.?[0-9]+)\s*(ppm|mg\/m3)/i);
    return {twa: twa || any, stel, c, raw: String(text || '')};
  }

  /**
   * 유해성 결정: 방법1(CMR) > 방법2(노출기준 TWA) > 방법3(H코드)
   * comp: {cmr:boolean, oelValue, oelUnit, hcodes, hIsProduct?:boolean}
   */
  function hazard(comp) {
    const hc = normH(Array.isArray(comp.hcodes) ? comp.hcodes.join(' ') : comp.hcodes);
    // 혼합물: 제품 MSDS 2항의 H코드는 성분별 정보가 아니므로 CMR 판정(방법 1)에 쓰지 않고 방법 3에서만 씁니다.
    const cmrByH = comp.hIsProduct ? [] : hc.filter(h => CMR_H.includes(h));
    if (comp.cmr || cmrByH.length) return {grade: 4, method: 1, basis: comp.cmr ? 'CMR 물질(발암성·생식세포변이원성·생식독성)' : `CMR 해당 문구 ${uniq(cmrByH).join(', ')}`};
    const og = hazardFromOEL(comp.oelValue, comp.oelUnit);
    if (og) return {grade: og, method: 2, basis: `노출기준 TWA ${comp.oelValue} ${comp.oelUnit}`};
    const hg = hazardFromH(hc);
    if (hg.grade) return {grade: hg.grade, method: 3, basis: `유해·위험문구 ${hg.codes.join(', ')}`};
    return {grade: null, method: 0, basis: 'CMR·노출기준·H코드 정보가 없어 유해성을 정할 수 없습니다'};
  }

  /* ---------------- 노출수준(가능성) ---------------- */
  function exposureFromRatio(pct) {
    const p = num(pct); if (!(p >= 0)) return null;
    if (p > 100) return 4; if (p > 50) return 3; if (p > 10) return 2; return 1;
  }

  /** 하루 취급량 등급: 3(대) ton·㎥ ≥1, 2(중) 1kg·1L 이상 ~ 1,000 미만, 1(소) 1,000g·1,000mL 미만 */
  function quantityGrade(amount, unit) {
    const a = num(amount); if (!(a > 0)) return null;
    const u = String(unit || '').toLowerCase();
    let base; // kg 또는 L 기준
    if (u === 'ton' || u === 't' || u === 'm3' || u === '㎥') base = a * 1000;
    else if (u === 'kg' || u === 'l' || u === 'ℓ') base = a;
    else if (u === 'g' || u === 'ml' || u === '㎖') base = a / 1000;
    else return null;
    if (base >= 1000) return 3; if (base >= 1) return 2; return 1;
  }

  /** 휘발성 등급(액체·가스·증기): 끓는점(℃)과 사용온도(℃, 기본 20) */
  function volatilityGrade(bp, useTemp) {
    const b = num(bp); if (!Number.isFinite(b)) return null;
    const x = Number.isFinite(num(useTemp)) ? num(useTemp) : 20;
    if (x === 20) { if (b < 50) return 3; if (b <= 150) return 2; return 1; }
    if (b < 2 * x + 10) return 3; if (b <= 5 * x + 50) return 2; return 1;
  }

  // 하루취급량 × 비산성/휘발성 → 노출수준
  const MATRIX = {dust: {3: {3: 4, 2: 4, 1: 2}, 2: {3: 3, 2: 3, 1: 2}, 1: {3: 2, 2: 1, 1: 1}},
                  vapor: {3: {3: 4, 2: 3, 1: 2}, 2: {3: 3, 2: 3, 1: 2}, 1: {3: 2, 2: 2, 1: 1}}};
  const VENT = {none: 0, lev: 1, closed: 2};
  const VENT_LABEL = {none: '해당 없음(전체환기·자연환기)', lev: '국소배기장치 설치', closed: '원격조작·완전밀폐'};

  /**
   * 노출수준 결정: 방법1(직업병 유소견자 D1) > 방법2(작업환경측정 결과) > 방법3(취급량·비산/휘발·밀폐환기)
   * x: {d1, ratio, form:'dust'|'vapor', qtyGrade, physGrade, vent}
   */
  function exposure(x) {
    if (x.d1) return {level: 4, method: 1, basis: '직업병 유소견자(D1) 발생'};
    const r = exposureFromRatio(x.ratio);
    if (r) return {level: r, method: 2, basis: `작업환경측정 노출기준 대비 ${Number(x.ratio).toFixed(1)}%`};
    const q = Number(x.qtyGrade), p = Number(x.physGrade), form = x.form === 'dust' ? 'dust' : 'vapor';
    if (!(q >= 1 && q <= 3) || !(p >= 1 && p <= 3)) return {level: null, method: 0, basis: '측정 결과가 없으면 하루 취급량과 ' + (form === 'dust' ? '비산성' : '휘발성') + '을 입력해야 합니다'};
    const before = MATRIX[form][q][p], v = VENT[x.vent] || 0, level = clamp(before - v, 1, 4);
    return {level, method: 3, before, ventDown: v,
      basis: `하루 취급량 ${q}등급 × ${form === 'dust' ? '비산성' : '휘발성'} ${p}등급 → ${before}${v ? `, ${VENT_LABEL[x.vent]} −${v}` : ''}`};
  }

  /* ---------------- 위험성 결정 ---------------- */
  function risk(level, grade, flags = {}) {
    const e = Number(level), h = Number(grade);
    if (!(e >= 1) || !(h >= 1)) return null;
    const score = e * h;
    let band;
    if (score >= 12) band = {label: '매우 높음', ok: false, action: '즉시 개선', cls: 'vhigh'};
    else if (score >= 5) band = {label: '높음', ok: false, action: '가능한 한 빨리 개선', cls: 'high'};
    else if (score >= 3) band = {label: '보통', ok: true, action: '연간계획에 따라 개선', cls: 'mid'};
    else band = {label: '낮음', ok: true, action: '필요에 따라 개선', cls: 'low'};
    let note = '';
    if (score === 4 && (flags.d1 || flags.cmr)) { band = {...band, ok: false}; note = '위험성 4이면서 직업병 유소견자(노출수준 4) 또는 CMR(유해성 4) → 허용 불가능'; }
    return {score, ...band, accept: band.ok ? '허용 가능' : '허용 불가능', note};
  }

  /* ---------------- GHS 그림문자 ---------------- */
  const GHS_OF = {};
  const put = (g, list) => list.forEach(h => { (GHS_OF[h] = GHS_OF[h] || []).push(g); });
  put('GHS01', ['H200', 'H201', 'H202', 'H203', 'H204', 'H240', 'H241']);
  put('GHS02', ['H220', 'H221', 'H222', 'H223', 'H224', 'H225', 'H226', 'H228', 'H230', 'H231', 'H232', 'H241', 'H242', 'H250', 'H251', 'H252', 'H260', 'H261']);
  put('GHS03', ['H270', 'H271', 'H272']);
  put('GHS04', ['H280', 'H281']);
  put('GHS05', ['H290', 'H314', 'H318']);
  put('GHS06', ['H300', 'H301', 'H310', 'H311', 'H330', 'H331']);
  put('GHS07', ['H302', 'H312', 'H332', 'H315', 'H317', 'H319', 'H335', 'H336', 'H420']);
  put('GHS08', ['H304', 'H334', 'H340', 'H341', 'H350', 'H351', 'H360', 'H361', 'H370', 'H371', 'H372', 'H373']);
  put('GHS09', ['H400', 'H410', 'H411']);
  const GHS_NAME = {GHS01: '폭발성', GHS02: '인화성', GHS03: '산화성', GHS04: '고압가스', GHS05: '부식성', GHS06: '급성독성', GHS07: '경고(자극성 등)', GHS08: '건강유해성', GHS09: '수생환경유해성'};

  /** H코드 → 그림문자. GHS 우선순위: 06이 있으면 07 생략, 05가 있으면 피부·눈 자극(H315·H319) 때문의 07 생략, 08(H334)이 있으면 피부 과민·자극의 07 생략 */
  function pictograms(hcodes) {
    const hs = uniq(normH(Array.isArray(hcodes) ? hcodes.join(' ') : hcodes));
    const set = new Set(); const why = {};
    hs.forEach(h => (GHS_OF[h] || []).forEach(g => { set.add(g); (why[g] = why[g] || []).push(h); }));
    if (set.has('GHS07')) {
      const reasons = why.GHS07;
      const drop = h => (set.has('GHS06')) || (set.has('GHS05') && ['H315', 'H319'].includes(h)) || (set.has('GHS08') && hs.includes('H334') && ['H315', 'H317', 'H319'].includes(h));
      const keep = reasons.filter(h => !drop(h));
      if (!keep.length) set.delete('GHS07'); else why.GHS07 = keep;
    }
    const list = [...set].sort();
    const signal = hs.some(h => /^H(200|201|202|203|204|220|222|224|225|228|230|231|240|241|242|250|251|260|261|270|271|300|310|330|304|314|318|334|340|350|360|370|372)$/.test(h)) ? '위험' : list.length ? '경고' : '';
    return {list: list.map(g => ({code: g, name: GHS_NAME[g], by: why[g]})), signal, unknown: hs.filter(h => /^H[234]/.test(h) && !GHS_OF[h])};
  }

  /* ---------------- 개선대책 추천 ---------------- */
  function suggestions(ev) {
    const out = [];
    const r = ev.risk; if (!r) return out;
    if (ev.hazard?.grade === 4 && ev.hazard.method === 1) out.push('CMR 물질: 대체물질 사용을 우선 검토하고 취급 근로자·시간을 최소화');
    if (ev.exposure?.method === 1) out.push('직업병 유소견자 발생 공정: 원인 유해인자 노출 즉시 차단, 특수건강진단 주기 단축 검토');
    if (ev.exposure?.method === 2 && Number(ev.ratio) > 100) out.push('노출기준 초과: 시료채취 완료일부터 60일 이내 개선 증명서류 또는 개선계획 제출, 3개월 주기 재측정 여부 확인');
    if (ev.vent !== 'closed' && r.score >= 5) out.push(ev.vent === 'lev' ? '국소배기장치 제어풍속·후드 위치 점검 및 성능 개선' : '발생원 국소배기장치 설치 또는 밀폐(원격조작) 검토');
    if (ev.form === 'dust' && r.score >= 3) out.push('습식 작업·집진기 사용으로 비산 억제, 방진마스크(특급 또는 1급) 착용');
    if (ev.form !== 'dust' && r.score >= 3) out.push('용기 밀폐 보관, 사용량 최소화, 방독마스크(해당 정화통) 착용');
    if (normH(ev.hcodes).some(h => /^H31[0-9]/.test(h))) out.push('화학물질용 보호장갑·보호복·보안경 착용, 세안·세척 설비 비치');
    if (r.score <= 2) out.push('현재 관리 수준 유지, MSDS 교육과 경고표지 부착 상태 정기 확인');
    out.push('개선 후 재평가(노출수준 다시 산정)');
    return uniq(out);
  }

  /* ---------------- 작업환경측정 ---------------- */
  const MEAS_UNITS = ['ppm', 'mg/m³', 'f/cc', 'dB(A)', '℃(WBGT)'];

  /** 측정치 판정: 노출기준 대비 %(TWA 기준), 초과·2배 이상 초과 */
  function judgeMeasurement(r) {
    const v = num(r.value), l = num(r.limit);
    const errs = [];
    if (!(v >= 0)) errs.push('측정치를 숫자로 입력하세요(0 이상)');
    if (!(l > 0)) errs.push('노출기준을 0보다 큰 숫자로 입력하세요');
    if (r.unit && r.limitUnit && r.unit !== r.limitUnit) errs.push('측정치와 노출기준의 단위가 다릅니다');
    if (errs.length) return {ok: false, errs};
    const pct = 100 * v / l;
    return {ok: true, errs: [], pct, over: v > l, over2: v >= 2 * l, label: v > l ? (v >= 2 * l ? '2배 이상 초과' : '초과') : '미만'};
  }

  const addMonths = (iso, n) => { const [y, m, d] = String(iso).split('-').map(Number); if (!y) return ''; const t = new Date(Date.UTC(y, m - 1 + n, d)); if (t.getUTCDate() !== d) t.setUTCDate(0); return t.toISOString().slice(0, 10); };
  const addDays = (iso, n) => { const [y, m, d] = String(iso).split('-').map(Number); if (!y) return ''; const t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); };

  /**
   * 공정(단위작업장소)별 다음 측정주기 — 시행규칙 제190조
   * records: 같은 공정의 측정 결과들 [{date, factor, kind:'chemical'|'noise'|'other', special:boolean, value, limit, unit, limitUnit}]
   * opts: {changedWithinYear:boolean, startDate:'YYYY-MM-DD'(신규·변경 가동일)}
   */
  function measurementCycle(records, opts = {}) {
    const rows = (records || []).filter(r => r && r.date).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (!rows.length) {
      if (opts.startDate) return {months: 0, due: addDays(opts.startDate, 30), reason: '신규 가동·변경으로 측정 대상이 된 날부터 30일 이내 최초 측정 (제190조 ①)'};
      return {months: 6, due: '', reason: '측정 결과가 없습니다. 측정 대상이 된 날부터 30일 이내 최초 측정 (제190조 ①)'};
    }
    const lastDate = rows[0].date;
    const latest = rows.filter(r => r.date === lastDate);
    const j = r => judgeMeasurement(r);
    // 3개월: 고시물질(특별관리물질 등) 노출기준 초과, 그 밖의 화학적 인자 2배 이상 초과
    const three = latest.filter(r => (r.kind || 'chemical') === 'chemical' && j(r).ok && (r.special ? j(r).over : j(r).over2));
    if (three.length) return {months: 3, due: addMonths(lastDate, 3), reason: `${three.map(r => r.factor).join(', ')}: ${three.some(r => r.special) ? '특별관리물질 등 노출기준 초과' : '노출기준 2배 이상 초과'} → 측정일부터 3개월에 1회 이상 (제190조 ① 단서)`};
    // 1년: 최근 1년 변화 없음 + 최근 2회 연속 노출기준 미만(소음은 85dB 미만), 사업주 판단으로 완화 가능
    const dates = [...new Set(rows.map(r => r.date))].slice(0, 2);
    let annual = false, why = '';
    if (dates.length === 2 && !opts.changedWithinYear) {
      const factors = [...new Set(rows.filter(r => dates.includes(r.date)).map(r => r.factor))];
      annual = factors.every(f => dates.every(d => {
        const rr = rows.filter(r => r.date === d && r.factor === f);
        return rr.length && rr.every(r => (r.kind === 'noise' ? num(r.value) < 85 : j(r).ok && !j(r).over));
      })) && !rows.some(r => dates.includes(r.date) && r.special);
      if (annual) why = '최근 1년 공정 변화 없음 + 최근 2회 연속 노출기준 미만 → 연 1회 이상으로 할 수 있음 (제190조 ②, 사업주 판단)';
    }
    if (annual) return {months: 12, due: addMonths(lastDate, 12), reason: why, optional: true, regularDue: addMonths(lastDate, 6)};
    return {months: 6, due: addMonths(lastDate, 6), reason: '정기 측정: 반기에 1회 이상 (제190조 ①)'};
  }

  const API = {num, normH, hazard, hazardFromH, hazardFromOEL, parseOEL, exposure, exposureFromRatio, quantityGrade, volatilityGrade, MATRIX, VENT, VENT_LABEL,
    risk, pictograms, GHS_NAME, suggestions, judgeMeasurement, measurementCycle, addMonths, addDays, MEAS_UNITS, H_GRADE};
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.SamCore = API;
})(typeof window !== 'undefined' ? window : globalThis);
