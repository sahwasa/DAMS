/* sys_disaster_form (화면정의서 UI-DA01-040) 상세 재난코드 등록 — openPop()이 열 때마다 실행(location = 팝업 주소의 쿼리, dlg = 팝업 dialog) */
DAMS_POP['sys_disaster_form'] = function (location, dlg) {
  var EX = [
    ['mt', 'm_dsstr_msgtype'],
    ['ca', 'm_dsstr_ctgry'],
    ['ur', 'm_dsstr_urgnc'],
    ['ce', 'm_dsstr_crtnty'],
    ['pr', 'm_dsstr_prrt'],
    ['bf', 'm_dsstr_brdcst'],
    ['sy', 'm_dsstr_symbol']
  ];
  var Q = new URLSearchParams(location.search),
    edit = Q.get('mode') === 'edit',
    f = document.getElementById('dsstrForm'),
    codes = (Q.get('codes') || '').split(',');
  if (Q.get('lclas')) document.getElementById('m_dsstr_lclas').textContent = Q.get('lclas');
  if (Q.get('mclas')) document.getElementById('m_dsstr_mclas').textContent = Q.get('mclas');
  if (edit) {
    document.getElementById('popTit').textContent = '상세 재난코드 수정';
    document.title = document.title.replace('등록', '수정');
    f.m_dsstr_code.value = Q.get('cd');
    f.m_dsstr_code.readOnly = true;
    document.getElementById('cdMsg').textContent = '코드는 수정할 수 없습니다.';
    f.m_dsstr_name.value = Q.get('nm') || '';
    f.m_dsstr_svrt.value = Q.get('sv') || '';
    EX.forEach(function (k) {
      if (Q.get(k[0])) f[k[1]].value = Q.get(k[0]);
    });
    f.m_dsstr_use.checked = Q.get('use') !== 'N';
    f.m_dsstr_use.onchange();
  }
  function symPv() {
    var p = document.getElementById('symPv');
    p.className = 'hz-ico l lv-' + f.m_dsstr_prrt.value;
    p.firstChild.src = 'images/hazard_icon/' + f.m_dsstr_symbol.value + '.png';
  }
  if (edit && HZ[Q.get('cd')]) {
    if (!Q.get('sy')) f.m_dsstr_symbol.value = HZ[Q.get('cd')][1];
    if (!Q.get('pr')) f.m_dsstr_prrt.value = HZ[Q.get('cd')][2];
  }
  symPv();
  f.m_dsstr_prrt.addEventListener('change', symPv);
  function save() {
    if (!checkReq(f)) return;
    var cd = f.m_dsstr_code.value.trim().toUpperCase();
    if (!/^[A-Z0-9]+$/.test(cd)) {
      f.m_dsstr_code.classList.add('err');
      alertMsg('코드는 영문 대문자와 숫자만 입력할 수 있습니다.', { ico: 'wn', focus: f.m_dsstr_code });
      return;
    }
    if (!edit && codes.indexOf(cd) > -1) {
      f.m_dsstr_code.classList.add('err');
      alertMsg('이미 등록된 코드입니다.', { ico: 'wn', focus: f.m_dsstr_code });
      return;
    }
    confirmMsg('저장하시겠습니까?', function () {
      popOk('disaster', {
        cd: cd,
        nm: f.m_dsstr_name.value.trim(),
        use: f.m_dsstr_use.checked ? 'Y' : 'N',
        sv: f.m_dsstr_svrt.value,
        ex: EX.reduce(function (o, k) {
          o[k[0]] = f[k[1]].value;
          return o;
        }, {})
      });
    });
  }
  return {
    save: typeof save === 'function' ? save : undefined,
    symPv: typeof symPv === 'function' ? symPv : undefined
  };
};
DAMS_POP['sys_disaster_form'].names = ['save', 'symPv'];
