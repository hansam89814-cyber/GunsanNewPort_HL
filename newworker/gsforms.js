/* ══ 새만금항 신항 방파제(연장) 축조공사 — 신규채용자 서류 3종 (HL 양식) ══
   1) 신규채용자 안전교육 및 보호구 수령확인서
   2) 신규채용 건강문진표 (폭염 문항 포함)
   3) 근골격계질환 증상조사표 [별지 제2호서식]  */
(function (W) {
  const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ck = b => b ? '☑' : '□';
  const FONT = "'맑은 고딕','Malgun Gothic',sans-serif";
  const sigImg = (src, h) => src ? '<img src="' + src + '" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);height:' + (h || 26) + 'px;max-width:92%">' : '';
  const ymd = t => { const d = new Date(t || Date.now()); return [d.getFullYear(), d.getMonth() + 1, d.getDate()]; };
  const page = (inner, pad) => '<div class="gsForm" style="box-sizing:border-box;width:740px;background:#fff;color:#000;font-family:' + FONT + ';padding:' + (pad || '14px 22px') + '">' + inner + '</div>';

  /* ───────── 1. 신규채용자 안전교육 및 보호구 수령확인서 ───────── */
  const PPE = [['helmet', '안전모'], ['shoes', '안전화'], ['lifevest', '구명동의'], ['mask', '방진마스크'], ['goggle', '보안경/보안면'], ['ear', '귀마개'], ['etc', '기타']];
  function receipt(r, opt) {
    opt = opt || {};
    const C = 'border:1px solid #555;padding:2px 5px;font-size:11.5px;line-height:1.35;vertical-align:middle;position:relative';
    const L = C + ';background:#d9d9d9;font-weight:700;white-space:nowrap';
    const td = (t, st, a) => '<td ' + (a || '') + ' style="' + C + ';' + (st || '') + '">' + t + '</td>';
    const lab = (t, a) => '<td ' + (a || '') + ' style="' + L + '">' + t + '</td>';
    const [Y, M, D] = ymd(r.submittedAt);
    const kor = !r.nation || r.nation === '대한민국', fam = r.family || {}, ppe = r.ppeItems || [], bp = r.bp || {};
    const b = String(r.birth || '');
    const psig = r.ppeSig || r.signature;
    const sec = t => '<tr><td colspan="8" style="' + C + ';background:#d9d9d9;text-align:center;font-weight:700;text-decoration:underline;text-underline-offset:3px">' + t + '</td></tr>';
    const pledge = ['상기 지급받은 <b>개인보호구는 현장 출입 시 반드시 착용</b>하고 올바르게 관리하겠습니다.', '현장내 이동시 <b>지정된 통로를 이용</b>하며, <b>지정장소 외 흡연을 하지 않겠습니다.</b>', '<b>현장 내 모든 위험장소에 승인없이 출입하지 않으며, 위험사항 발견 즉시 관리감독자에게 통보하겠습니다.</b>', '모든 작업에 있어 <b>작업순서 및 안전수칙을 준수</b>하고 <b>불안전행동을 하지 않겠습니다.</b>', '<b>모든 기계기구는 사용 전 승인을 득</b>하고, <b>폭발성·발화성·인화성 물질 취급시 화재예방 조치</b>를 하겠습니다', '<b>작업과 무관한 장비나 기계를 허락없이 작동시키거나 사용하는 위험한 행동을 삼가겠습니다.</b>', '전기 작업시 반드시 <b>절연용 보호구를 착용</b>하며, 전기기기는 반드시 <b>접지 후 사용</b>하겠습니다.', '<b>유해·위험 기계기구의 안전장치 및 안전시설물은 임의로 제거하지 않겠습니다.</b>', '쾌적한 작업환경 조성을 위하여 <b>작업 전·중·후 정리정돈 철저</b>히 실시하겠습니다.', '본인은 산업안전보건법 제6조에 따라 산업재해 예방을 위한 기준을 성실히 준수하겠습니다.'];
    const ctab = (title, purpose, items, keep, v, note) => '<div style="font-size:10.5px;font-weight:700;margin:6px 0 3px">▣ ' + title + '</div>'
      + '<table style="width:88%;border-collapse:collapse;font-size:10px;line-height:1.35;text-align:center"><tr><td style="border:1px solid #777;font-weight:700;width:30%">수집·이용 목적</td><td style="border:1px solid #777;font-weight:700">수집·이용 항목</td><td style="border:1px solid #777;font-weight:700;width:20%">보유기간</td></tr><tr><td style="border:1px solid #777">' + purpose + '</td><td style="border:1px solid #777">' + items + '</td><td style="border:1px solid #777">' + keep + '</td></tr></table>'
      + '<div style="font-size:9.8px;line-height:1.4;margin-top:3px">※ ' + note + '<br>※ 위와 같이 ' + title.replace(/에 관한 동의$/, '') + '에 동의하십니까? <span style="background:#e3e3e3;padding:1px 26px;margin-left:6px"><b>동의함</b> &nbsp;' + ck(v === '동의함') + '</span><span style="background:#e3e3e3;padding:1px 26px"><b>동의하지 않음</b> &nbsp;' + ck(v === '동의안함') + '</span></div>';
    const bpTxt = (bp.sys1 || bp.sys2) ? '고 ' + e(bp.sys2 || bp.sys1) + ' / 저 ' + e(bp.dia2 || bp.dia1) + ' mmHg' : '고 &nbsp; &nbsp; 저 &nbsp; &nbsp; mmHg';
    return page(
      '<table style="width:100%;border-collapse:collapse;table-layout:fixed;border:2px solid #111"><colgroup><col style="width:19%"><col style="width:16%"><col style="width:9%"><col style="width:16%"><col style="width:10%"><col style="width:10%"><col style="width:10%"><col style="width:10%"></colgroup>'
      + '<tr><td colspan="8" style="background:#00007f;color:#fff;text-align:center;font-size:19px;font-weight:800;padding:6px 0">신규채용자 안전교육 및 보호구 수령확인서</td></tr>'
      + '<tr>' + lab('성 명') + td('<b>' + e(r.name) + '</b>', 'text-align:center') + lab('생년월일') + td(e(b.slice(0, 6)), 'text-align:center') + lab('국적') + td(ck(kor) + ' 내국 ' + ck(!kor) + ' 외국(' + (kor ? '&nbsp;&nbsp;&nbsp;' : e(r.nation)) + ')', 'text-align:center', 'colspan="3"') + '</tr>'
      + '<tr>' + lab('소속 회사명') + td(e(r.company), 'text-align:center') + lab('직종') + td(e(r.trade), 'text-align:center') + lab('동종경력') + td(e(r.careerY || '') + ' 년', 'text-align:center', 'colspan="3"') + '</tr>'
      + '<tr>' + lab('주소<br>(현거주지)', 'rowspan="2"') + td(e(r.address), '', 'colspan="3" rowspan="2"') + lab('전화번호') + td(e(r.phone), 'text-align:center', 'colspan="3"') + '</tr>'
      + '<tr>' + lab('비상연락') + td(e(r.guardian) + '<span style="float:right">(가족)</span>', '', 'colspan="3"') + '</tr>'
      + '<tr>' + lab('채 용 일 자') + td(Y + ' 년 ' + M + ' 월 ' + D + ' 일', '', 'colspan="3"') + lab('가족사항') + td(ck(fam.f) + '부 ' + ck(fam.m) + '모 ' + ck(fam.s) + '처 ' + ck(fam.cm || fam.cf) + '자녀 ( ' + (fam.cm || '&nbsp;') + ' 남 ' + (fam.cf || '&nbsp;') + ' 녀)', 'text-align:center;white-space:nowrap', 'colspan="3"') + '</tr>'
      + '<tr>' + lab('이전 근무지') + td('회사명: ' + e(r.prevWork) + ' &nbsp; 현장명: ' + e(r.prevSite), '', 'colspan="3"') + lab('혈액형') + td(['A', 'B', 'O', 'AB'].map(t => t + '형' + ck(r.blood === t)).join(' '), 'text-align:center;white-space:nowrap', 'colspan="3"') + '</tr>'
      + '<tr>' + lab('혈 압') + td('<u>' + bpTxt + '</u>', '', 'colspan="3"') + lab('혈압관리방법') + td(e(r.bpCare || ''), '', 'colspan="3"') + '</tr>'
      + '<tr>' + '<td rowspan="2" style="' + L + ';text-align:center">개인보호구<br><br>수령확인(서명)</td>' + PPE.map(([k, n]) => td(n, 'background:#d9d9d9;text-align:center;font-weight:700;font-size:11px')).join('') + '</tr>'
      + '<tr>' + PPE.map(([k]) => td(ppe.includes(k) && psig ? sigImg(psig, 20) : '<span style="color:#bbb">서명</span>', 'text-align:center;height:26px')).join('') + '</tr>'
      + sec('근로자 서약서')
      + '<tr><td colspan="8" style="' + C + ';font-size:10.2px;line-height:1.75;padding:5px 8px">' + pledge.map((p, i) => (i + 1) + '. ' + p).join('<br>') + '<br><br><b>▣ 산업안전보건법 제6조 (근로자의 의무) 근로자는 이법과 이법에 의한 명령으로 정하는 산업재해 예방을 위한 기준을 준수하여야 하며, 사업주 또는 기타 관계인이 실시하는 산업재해의 예방에 관한 조치에 따라야 한다.</b></td></tr>'
      + sec('개인정보 수집 및 이용동의서')
      + '<tr><td colspan="8" style="' + C + ';padding:6px 8px">'
      + '<div style="font-size:10px;line-height:1.5">HL디앤아이한라는 근로자 안전보건관리를 위하여 관련 법령에 따라 신속하고 원활한 업무 처리를 위해 개인정보보호법 제15조에 의거 아래와 같이 귀하의 개인정보, 고유식별정보, 민감정보, 생체정보 수집 및 이용 동의를 받고자 합니다.</div>'
      + ctab('개인정보 수집·이용에 관한 동의', '안전보건관리 위한 기본정보 확인<br>산업재해조사표 및 재해조사보고서 작성', '성명, 생년월일, 국적, 소속, 주소, 연락처,<br>병력사항, 가족사항, 고용형태, 근무형태, 경력 및 자격사항 등', '이용목적 달성시까지', r.consentPersonal, '근로자는 위의 개인정보 수집·이용에 대한 동의를 거부할 권리가 있으며, 동의를 거부할 경우 현장 출입, 안전보건교육 등 회사 안전보건 업무 처리에 제한을 받을 수 있습니다.')
      + ctab('고유식별정보 수집·이용에 관한 동의', '산업재해조사표 작성', '주민등록번호, 외국인등록번호', '이용목적 달성시까지', r.consentUnique, '근로자는 위의 고유식별정보 수집·이용에 대한 동의를 거부할 권리가 있으며, 동의를 거부할 경우 재해조사 등 회사 업무처리에 제한을 받을 수 있습니다.')
      + ctab('민감정보 수집·이용에 관한 동의', '근로자 보건관리 및 산업재해 조사표 작성', '건강정보', '이용목적 달성시까지', r.consentSensitive, '근로자는 위의 민감정보 수집·이용에 대한 동의를 거부할 권리가 있으며, 동의를 거부할 경우 안전·보건관리 등 회사 업무 처리에 제한을 받을 수 있습니다.')
      + '</td></tr>'
      + '<tr><td colspan="8" style="' + C + ';font-size:10.2px;line-height:1.6;padding:4px 8px">현장에서 근무하는 기간 동안 상기사항 및 안전수칙을 준수하고 산업안전보건법(제6조 근로자의 의무, 제25조 근로자 준수사항)을 준수하여 재해예방에 적극적으로 노력하며 이에 불응시에는 현장책임자의 지시에 따라 퇴사할 것이며, 위에 기재한 사항이 사실임을 서약합니다.</td></tr>'
      + '<tr><td colspan="4" style="' + C + ';font-weight:700">기초안전보건교육 수료일 : ' + (r.eduDate ? e(r.eduDate.replace(/-/g, '. ')) : '&nbsp; &nbsp; 년 &nbsp; 월 &nbsp; 일') + '</td><td colspan="4" style="' + C + ';text-align:right;font-weight:700">작성일자 : ' + Y + ' 년 ' + M + ' 월 ' + D + ' 일</td></tr>'
      + '<tr><td colspan="4" style="' + C + ';background:#99ccff;text-align:center;font-weight:700">안전.보건교육 실시자</td><td colspan="4" style="' + C + ';background:#c6d9f1;text-align:center;font-weight:700">근 로 자</td></tr>'
      + '<tr>' + td('<b>회사명</b>', 'background:#d9d9d9;text-align:center') + td('<b>HL D&amp;I HALLA</b>', 'text-align:center') + td('<b>교육자</b>', 'text-align:center') + td(e(opt.educator || '') + '<span style="float:right">(서명)</span>', '') + td('성 명 : <b>' + e(r.name) + '</b> <span style="float:right">(서명)</span>' + (r.signature ? '<img src="' + r.signature + '" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);height:26px">' : ''), 'height:30px;text-align:center', 'colspan="4"') + '</tr>'
      + '<tr><td colspan="8" style="' + C + ';text-align:center;font-size:14px;font-weight:800;padding:5px">' + (opt.logo ? '<img src="' + opt.logo + '" style="height:16px;vertical-align:-2px"> ' : '<b>HL D&amp;I Halla</b> ') + e(/현장$/.test(opt.site||'') ? opt.site : (opt.site || '새만금신항방파제(연장)축조공사') + '현장') + '</td></tr>'
      + '</table>');
  }

  /* ───────── 2. 신규채용 건강문진표 ───────── */
  const HQ = [
    ['smoke', '현재 흡연을 하고 있습니까? ( 하루 흡연양 : {smokePerDay} 개비 ), ( 흡연기간 : {smokeYears} 년 )'],
    ['drink', '평소 술을 드십니까? ( 주간 음주횟수 : {drinkDays} 회 ), ( 1회 음주량 : {drinkAmt} 병 )'],
    ['famHx', '심혈관계 질환에 대한 가족력이 있습니까? ( {famHx} )'],
    ['diag', '진단받은 질환이 있으십니까?(고혈압, 당뇨 외) ( {diagText} )'],
    ['chest', '작업 중 이유 없이 가슴두근거림/답답함/통증 또는 목덜미, 뒷머리가 당기는 두통을 경험 하신 적이 있습니까?'],
    ['stroke', '작업 중 한 쪽이 캄캄해지면서 잘 안보이거나, 한 쪽 팔과 다리에 힘이 빠지거나 저리는 경험이 있으셨습니까?'],
    ['mskTx', '근골격계 질환과 관련하여 수술을 받거나, 진료를 받으신 적이 있으십니까?(or 다친경험) {mskParts}'],
    ['asthma', '천식이 있습니까?'],
    ['tinnitus', '귀에서 소리(이명)가 나는 경우가 있습니까?'],
    ['injury', '산재경험이 있으십니까? (발생일: {accDate} 내용: {accPart} )'],
    ['heatIll', '<span style="color:#0000ff">&lt;폭염&gt; 온열질환으로 병원에 내원하여 치료를 받으신적이 있습니까? (해당년도 : {heatYear} )</span>', 1],
    ['rest7', '<span style="color:#0000ff">&lt;폭염&gt; 당현장 투입 전, 7일 이상 연속으로 건설현장 작업을 쉬었거나 근무하지 않은적이 있습니까? (쉬었거나, 근무를 안했으면 “예” 체크)</span>', 1]];
  const MSK_PARTS = ['손', '손가락', '손목', '팔', '팔꿈치', '어깨', '목', '허리', '발', '다리'];
  function health(r, opt) {
    opt = opt || {}; const h = r.hq || {}, bp = r.bp || {};
    const C = 'border:1px solid #444;padding:3px 6px;font-size:11.5px;line-height:1.45;vertical-align:middle;position:relative';
    const td = (t, st, a) => '<td ' + (a || '') + ' style="' + C + ';' + (st || '') + '">' + t + '</td>';
    const fill = (s) => s.replace(/\{(\w+)\}/g, (m, k) => {
      if (k === 'famHx') return ['협심증', '심근경색', '뇌졸증'].map(x => ck((h.famHxList || []).includes(x)) + x).join(' / ');
      if (k === 'mskParts') return MSK_PARTS.map(x => ck((h.mskPartList || []).includes(x)) + x).join(' ') + ' ' + ck(!!h.mskEtc) + '기타( ' + e(h.mskEtc || '') + ' )';
      const v = h[k] != null && h[k] !== '' ? h[k] : (r[k] != null ? r[k] : '');
      return '<u>&nbsp;' + (e(v) || '&nbsp;&nbsp;&nbsp;') + '&nbsp;</u>';
    });
    const yn = (k, blue) => { const v = h[k]; const c = blue ? ';color:#0000ff' : ''; return td(ck(v === '예') + '예', 'text-align:center;width:9%' + c) + td(ck(v === '아니오') + '아니오', 'text-align:center;width:11%' + c); };
    const meds = h.meds || [];
    const [Y, M, D] = ymd(r.submittedAt);
    const sig = r.signature ? '<img src="' + r.signature + '" style="height:24px;vertical-align:middle">' : '<span style="color:#888">( 서명 )</span>';
    const cons = (lab, v) => '<td colspan="2" style="' + C + ';text-align:center;font-weight:700;font-size:13px"><span style="color:#e00000">동의함 ' + ck(v === '동의함') + '</span> 동의안함 ' + ck(v === '동의안함') + '</td>';
    const kv = (a, b) => '<td style="' + C + ';background:#f3f3f3;text-align:center;font-size:10.5px;width:19%">' + a + '</td><td style="' + C + ';font-size:10.5px">' + b + '</td>';
    return page(
      '<table style="width:100%;border-collapse:collapse;table-layout:fixed">'
      + '<tr><td colspan="7" style="' + C + ';background:#dfe7f7;text-align:center;font-size:19px;font-weight:800;padding:7px">신규채용 건강문진표</td></tr>'
      + '<tr><td colspan="7" style="' + C + ';background:#d9d9d9;font-weight:700;font-size:11px">※ 본 문진표는 여러분들의 작업배치 조정 및 건강관리 및 건강증진을 위한 목적으로만 활용됩니다.</td></tr>'
      + '<tr>' + td('소속회사', 'width:12%') + td(e(r.company), '', 'colspan="2"') + td('직 종', 'width:13%') + td(e(r.trade), 'width:17%') + td('혈압 기록지 부착<br><br>( ' + e(bp.sys2 || bp.sys1 || '&nbsp;&nbsp;') + ' / ' + e(bp.dia2 || bp.dia1 || '&nbsp;&nbsp;') + ' mmHg )', 'text-align:center', 'colspan="2" rowspan="3"') + '</tr>'
      + '<tr>' + td('성 명') + td('<b>' + e(r.name) + '</b>', '', 'colspan="2"') + td('생년월일') + td(e(String(r.birth || '').slice(0, 6))) + '</tr>'
      + '<tr>' + td('연 락 처') + td(e(r.phone), '', 'colspan="4"') + '</tr>'
      + '<tr>' + td('*복용하는 약에 체크하세요, ( ' + ck(meds.includes('혈압약')) + '혈압약, ' + ck(meds.includes('당뇨약')) + '당뇨약, ' + ck(meds.includes('기타')) + '기타( ' + e(h.medsEtc || '') + ' ), ' + ck(meds.includes('없음')) + '없음 )', '', 'colspan="7"') + '</tr>'
      + HQ.map(([k, q, blue], i) => '<tr>' + td((blue ? '<span style="color:#0000ff">' : '') + (i + 1) + ') ' + (blue ? '</span>' : '') + fill(q), '', 'colspan="5"') + yn(k, blue) + '</tr>').join('')
      + '<tr><td style="' + C + ';background:#f9eded;text-align:center;font-weight:700;font-size:13px" colspan="2">근골격계 질환관련<br>당일 통보 동의</td><td colspan="3" style="' + C + ';font-weight:700">당일 작업중 발생한 ‘근골격계 질환’ 관련 <span style="color:#e00000;text-decoration:underline">자각증상발생시</span> (허리,손목,발목,어깨,인대 등)즉각 관리자에게 당일내 전달 및 보고할 것.</td><td colspan="2" style="' + C + ';background:#f9eded;text-align:center;font-weight:700;font-size:13px">성 명 : ' + (h.mskNotify ? sig : '<span style="color:#888">( 서명 )</span>') + '</td></tr>'
      + '</table>'
      + '<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin-top:-1px">'
      + '<tr><td colspan="4" style="' + C + ';background:#dfe7f7;text-align:center;font-weight:700">개인 정보 제공 및 활용 동의서</td></tr>'
      + '<tr><td colspan="2" style="' + C + ';background:#eee;text-align:center;color:#e00000;font-weight:700;font-size:11px">개인정보 수집 및 활용동의서</td><td colspan="2" style="' + C + ';background:#eee;text-align:center;color:#e00000;font-weight:700;font-size:11px">건강진단(일반,배치전,특수검진)결과표 활용동의서</td></tr>'
      + '<tr>' + kv('수집 개인정보 항목', '성명, 생년월일, 전화번호,<br>진료기록(소견서)') + kv('수집 고유식별정보 항목', '개인결과표에 기재된 인적사항 및 결과항목. <span style="color:#e00000">우편물개봉 후 사본보관,기록후, 원본제공</span>') + '</tr>'
      + '<tr>' + kv('수집 및 이용목적', '개인식별, 작업중 재해발생시 처리,<br>공지사항 전달, 개인 사후관리 등') + kv('수집 및 이용목적', '검진결과 사후관리목적') + '</tr>'
      + '<tr>' + kv('보유 및 이용기간', '프로젝트 종료 후 3년') + kv('보유 및 이용기간', '프로젝트 종료 후 3년') + '</tr>'
      + '<tr>' + cons('개인', h.cPersonal) + cons('검진', h.cExam) + '</tr>'
      + '<tr><td colspan="2" style="' + C + ';background:#eee;text-align:center;color:#e00000;font-weight:700;font-size:11px">제3자 제공동의</td><td colspan="2" style="' + C + ';background:#eee;text-align:center;color:#e00000;font-weight:700;font-size:11px">민감정보 수집 및 이용동의</td></tr>'
      + '<tr>' + kv('개인정보를 제공받는 자', '발주처, 국가기관, 국가투자기관,<br>금융기관') + kv('수집하는 항목', '혈액형,혈압,맥박수,음주량,주소,건강진단결과 등') + '</tr>'
      + '<tr>' + kv('제공받는자의 이용목적 /<br>제공 개인정보 항목', '발주처등에 취급 위탁 /<br>수집한개인정보의 항목') + kv('수집 및 이용목적', '현장출입 시 본인식별,<br>작업 전 건강상태 판단') + '</tr>'
      + '<tr>' + kv('보유,이용 기간', '프로젝트 종료 후 3년') + kv('보유 및 이용기간', '프로젝트 종료 후 3년') + '</tr>'
      + '<tr>' + cons('3자', h.cThird) + cons('민감', h.cSensitive) + '</tr>'
      + '<tr><td colspan="4" style="' + C + ';font-size:11px">귀하는 개인정보 활용에 대하여 거부할 권리가 있으며, 동의를 거부할 경우 정보서비스 및 기타지원 활동등에 대한 제한을 받을 수 있습니다. 본인은 위의 동의서 내용을 충분히 숙지하였으며, 개인정보 수집 및 활용에 동의합니다.</td></tr>'
      + '</table>'
      + '<div style="margin-top:6px">' + (opt.logo ? '<img src="' + opt.logo + '" style="height:18px">' : '<b>HL D&amp;I Halla</b>') + '</div>'
      + '<div style="text-align:center;font-weight:800;font-size:14px;margin-top:4px">위의 내용은 사실과 다름이 없으며 미 고지 및 거짓 고지에 대한 책임은 본인에게 있음을 서약합니다.</div>'
      + '<div style="text-align:center;font-weight:800;font-size:14px;margin-top:6px">' + Y + ' . ' + M + ' . ' + D + ' . &nbsp; 성명 : ' + e(r.name) + ' ' + sig + '</div>'
      + '<div style="text-align:right;font-weight:700;font-size:12px;margin-top:4px">' + e(opt.site || '새만금신항방파제(연장)축조공사') + ' 현장</div>');
  }

  /* ───────── 3. 근골격계질환 증상조사표 ───────── */
  const PARTS = [['neck', '목'], ['shoulder', '어깨'], ['arm', '팔/팔꿈치'], ['hand', '손/손목/손가락'], ['waist', '허리'], ['leg', '다리/발']];
  const Q2 = ['1일 미만', '1일 - 1주일 미만', '1주일 - 1달 미만', '1달 - 6개월 미만', '6개월 이상'];
  const Q3 = ['약한 통증', '중간 통증', '심한 통증', '매우 심한 통증'];
  const Q4 = ['6개월에 1번', '2-3달에 1번', '1달에 1번', '1주일에 1번', '매일'];
  const Q6 = ['병원·한의원 치료', '약국치료', '병가, 산재', '작업 전환', '해당사항 없음', '기타'];
  function msk(r, opt) {
    opt = opt || {}; const m = r.msk || {};
    const C = 'border:1px solid #333;padding:3px 6px;font-size:11.5px;line-height:1.5;vertical-align:middle';
    const L = C + ';background:#d9d9d9;font-weight:700;text-align:center';
    const [Y, M, D] = ymd(r.submittedAt);
    const opts = (arr, v, multi) => arr.map(x => ck(multi ? (v || []).includes(x) : v === x) + ' ' + x).join(' &nbsp;');
    const age = m.age != null && m.age !== '' ? m.age : '';
    const P = m.parts || {};
    const cell = (k, arr, field, multi, sideOnly) => {
      const p = P[k] || {}; if (!p.on) return arr.map(x => '□ ' + x).join('<br>');
      if (multi) return arr.map(x => ck((p[field] || []).includes(x)) + ' ' + x + (x === '기타' ? ' ( ' + e(p.q6etc || '') + ' )' : '')).join('<br>');
      return arr.map(x => ck(p[field] === x) + ' ' + x).join('<br>');
    };
    const row = (label, html, st) => '<tr><td style="' + L + ';text-align:left;font-size:10.5px;width:13%">' + label + '</td>' + html + '</tr>';
    const per = (fn) => PARTS.map(([k]) => '<td style="' + C + ';font-size:9.8px;line-height:1.75;vertical-align:top">' + fn(k) + '</td>').join('');
    return page(
      '<div style="font-size:12px">[별지 제2호서식] (2018. 2. 9. 신설) <b style="font-size:14px">작성일자 : ' + Y + '. ' + M + '. ' + D + '.</b></div>'
      + '<div style="text-align:center;font-size:19px;font-weight:700;text-decoration:underline;margin:14px 0 10px">근골격계질환 증상조사표(제4조 관련)</div>'
      + '<div style="font-size:12.5px;margin-bottom:3px">I. 아래 사항을 직접 기입해 주시기 바랍니다.</div>'
      + '<table style="width:100%;border-collapse:collapse;table-layout:fixed"><colgroup><col style="width:16%"><col style="width:36%"><col style="width:16%"><col style="width:32%"></colgroup>'
      + '<tr><td style="' + L + '">성 명</td><td style="' + C + '"><b>' + e(r.name) + '</b></td><td style="' + L + '">연 령</td><td style="' + C + '">만 ' + e(age) + ' 세</td></tr>'
      + '<tr><td style="' + L + '">성 별</td><td style="' + C + '">' + ck(r.gender === '남' || r.gender === 'M') + ' 남 ' + ck(r.gender === '여' || r.gender === 'F') + ' 여</td><td style="' + L + '">현 직장경력</td><td style="' + C + '">' + e(m.curY ?? '') + ' 년 ' + e(m.curM ?? '') + ' 개월째 근무 중</td></tr>'
      + '<tr><td style="' + L + '">작업부서</td><td style="' + C + '">(업체명) ' + e(r.company) + '<br>작업(수행작업) ' + e(r.trade) + '</td><td style="' + L + '">결혼여부</td><td style="' + C + '">' + ck(m.married === '기혼') + ' 기혼 ' + ck(m.married === '미혼') + ' 미혼</td></tr>'
      + '<tr><td style="' + L + '">현재하고 있는 작업(구체적으로)</td><td colspan="3" style="' + C + '">작 업 내 용 : ' + e(m.jobNow || '') + '<br>작 업 기 간 : ' + e(m.jobNowY || '') + ' 년 ' + e(m.jobNowM || '') + ' 개월째 하고 있음</td></tr>'
      + '<tr><td style="' + L + '">1일 근무시간</td><td colspan="3" style="' + C + '">' + e(m.hours || '') + ' 시간 &nbsp; 근무 중 휴식시간(식사시간 제외) ' + e(m.restMin || '') + ' 분씩 ' + e(m.restCnt || '') + ' 회 휴식</td></tr>'
      + '<tr><td style="' + L + '">현작업을 하기 전에 했던 작업</td><td colspan="3" style="' + C + '">작 업 내 용 : ' + e(m.jobPrev || '') + '<br>작 업 기 간 : ' + e(m.jobPrevY || '') + ' 년 ' + e(m.jobPrevM || '') + ' 개월 동안 했음</td></tr></table>'
      + '<div style="font-size:12px;line-height:1.7;margin-top:10px">'
      + '1. 규칙적인(한번에 30분 이상, 1주일에 적어도 2-3회 이상) 여가 및 취미활동을 하고 계시는 곳에 표시(∨)하여 주십시오.<br>' + opts(['게임 등 컴퓨터 관련 활동', '피아노, 드럼펫 등 악기연주', '뜨개질, 붓글씨 등', '테니스, 축구, 농구, 골프 등 스포츠 활동', '해당사항 없음'], m.hobby, true) + '<br><br>'
      + '2. 귀하의 하루 평균 가사노동시간(밥하기, 빨래하기, 청소하기, 2살 미만의 아이 돌보기 등)은 얼마나 됩니까?<br>' + opts(['거의 하지 않는다', '1시간 미만', '1-2시간 미만', '2-3시간 미만', '3시간 이상'], m.house) + '<br><br>'
      + '3. 귀하는 의사로부터 다음과 같은 질병에 대해 진단을 받은 적이 있습니까?(해당 질병에 체크)<br>(보기 : ' + opts(['류머티스 관절염', '당뇨병', '루프스병', '통풍', '알코올중독'], m.dxList, true) + ')<br>' + ck(m.dx === '아니오') + ' 아니오 ' + ck(m.dx === '예') + ' 예(‘예’인 경우 현재상태는 ? ' + ck(m.dxState === '완치') + ' 완치 ' + ck(m.dxState === '치료나 관찰 중') + ' 치료나 관찰 중)<br><br>'
      + '4. 과거에 운동 중 혹은 사고(교통사고, 넘어짐, 추락 등)로 인해 손/손가락/손목, 팔/팔꿈치, 어깨, 목, 허리, 다리/발 부위를 다친 적인 있습니까?<br>' + ck(m.inj === '아니오') + ' 아니오 ' + ck(m.inj === '예') + ' 예 (‘예’인 경우 상해 부위는 ? ' + opts(['손/손가락/손목', '팔/팔꿈치', '어깨', '목', '허리', '다리/발'], m.injParts, true) + ')<br><br>'
      + '5. 현재 하시는 일의 육체적 부담 정도는 어느 정도라고 생각 합니까?<br>' + opts(['전혀 힘들지 않음', '견딜만 함', '약간 힘듦', '힘듦', '매우 힘듦'], m.burden) + '</div>'
      + '<div style="font-size:12px;line-height:1.7;margin-top:12px">II. <b><u>지난 1년 동안</u></b> 손/손가락/손목, 팔/팔꿈치, 어깨, 목, 허리, 다리/발 중 어느 한 부위에서라도 귀하의 작업과 관련하여 통증이나 불편함(통증, 쑤시는 느낌, 뻣뻣함, 화끈거리는 느낌, 무감각 혹은 찌릿찌릿함 등)을 느끼신 적이 있습니까?<br>'
      + ck(m.pain === '아니오') + ' 아니오(수고하셨습니다. 설문을 다 마치셨습니다.)<br>' + ck(m.pain === '예') + ' 예(“예”라고 답하신 분은 아래 표의 <b>통증부위</b>에 체크(∨)하고, 해당 통증부위의 <b>세로줄</b>로 내려가며 해당사항에 체크(∨)해 주십시오)</div>'
      + '<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin-top:4px">'
      + '<tr><td style="' + L + ';width:13%">통증 부위</td>' + PARTS.map(([k, n]) => '<td style="' + L + '">' + n + '<br>( ' + ((P[k] || {}).on ? '∨' : '&nbsp;') + ' )</td>').join('') + '</tr>'
      + row('1. 통증의 구체적 부위는?', PARTS.map(([k]) => '<td style="' + C + ';font-size:9.8px;line-height:1.75;vertical-align:top">' + (k === 'neck' || k === 'waist' ? '' : cell(k, ['오른쪽', '왼쪽', '양쪽 모두'], 'side')) + '</td>').join(''))
      + row('2. 한번 아프기 시작하면 통증 기간은 <u>얼마 동안</u> 지속됩니까?', per(k => cell(k, Q2, 'q2')))
      + row('3. 그때의 아픈 정도는 <u>어느 정도</u> 입니까?(보기 참조)', per(k => cell(k, Q3, 'q3')))
      + '<tr><td style="' + L + '">&lt;보기&gt;</td><td colspan="6" style="' + C + ';font-size:9.8px;line-height:1.6"><b>약한 통증</b> : 약간 불편한 정도이나 작업에 열중할 때는 못 느낀다<br><b>중간 통증</b> : 작업 중 통증이 있으나 귀가 후 휴식을 취하면 괜찮다<br><b>심한 통증</b> : 작업 중 통증이 비교적 심하고 귀가 후에도 통증이 계속된다<br><b>매우 심한 통증</b> : 통증 때문에 작업은 물론 일상생활을 하기가 어렵다</td></tr>'
      + row('4. <u>지난 1년 동안</u> 이러한 증상을 얼마나 자주 경험하셨습니까?', per(k => cell(k, Q4, 'q4')))
      + row('5. <u>지난 1주일 동안</u>에도 이러한 증상이 있었습니까?', per(k => cell(k, ['아니오', '예'], 'q5')))
      + row('6. <u>지난 1년 동안</u> 이러한 통증으로 인해 어떤 일이 있었습니까?', per(k => cell(k, Q6, 'q6', true)))
      + '</table>'
      + '<table style="width:96%;margin:10px auto 0;border-collapse:collapse"><tr><td style="' + L + '">유의사항</td></tr><tr><td style="' + C + ';font-size:10px;line-height:1.8">- 부담작업을 수행하는 근로자가 직접 읽어보고 문항을 체크합니다.<br>- 증상조사표를 작성할 경우 증상을 과대 또는 과소 평가 해서는 안됩니다.<br>- 증상조사 결과는 근골격계질환의 이환을 부정 또는 입증하는 근거나 반증자료로 활용할 수 없습니다.</td></tr></table>', '14px 26px');
  }

  W.GSFORMS = { receipt, health, msk, PPE, HQ, MSK_PARTS, PARTS, Q2, Q3, Q4, Q6 };
})(window);
