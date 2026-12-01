/* log_privacy_detail (화면정의서 UI-DA01-034-P01) 개인정보 접근이력 상세 — openPop()이 열 때마다 실행(location = 팝업 주소의 쿼리, dlg = 팝업 dialog) */
DAMS_POP['log_privacy_detail'] = function (location, dlg) {
  var Q = new URLSearchParams(location.search),
    $id = function (i) {
      return document.getElementById(i);
    };
  var SEB = { 조회: 'in', 입력: 'pri', 수정: 'wn', 삭제: 'dg' },
    se = Q.get('se') || '입력',
    subj = Q.get('subj') || '홍*동 외 1,249명',
    cnt = (function (m) {
      return m ? +m[1].replace(/,/g, '') + 1 : 1;
    })(subj.match(/외 ([\d,]+)명/));
  if (Q.get('dt')) {
    $id('v_dt').textContent = Q.get('dt');
    $id('v_user').textContent = Q.get('uid') + ' / ' + Q.get('nm') + ' (' + Q.get('org') + ')';
    $id('v_ip').textContent = Q.get('ip');
    $id('v_menu').textContent = Q.get('menu');
  }
  $id('v_se').innerHTML = '<span class="badge ' + SEB[se] + '">' + se + '</span>';
  $id('v_tot').textContent = cnt.toLocaleString();
  /* 정보주체 목록 = DB tb_prvc_prcs_hist.info_mnbd_cn(정보주체내용)을 나눠 표시. 처리건수·처리항목은 DB에 없어 삭제(2026-12-01) */
  var NM = ['김*영', '이*호', '박*수', '최*진', '정*민'],
    ID = ['mois_usr01', 'mois_usr02', 'mois_usr03', 'mois_usr04', 'mois_usr05'],
    h = '';
  var first = subj.split(/,| 외/)[0];
  for (var i = 0; i < Math.min(cnt, 5); i++)
    h += '<tr><td>' + (i + 1) + '</td><td>' + (i === 0 ? first : NM[i]) + '</td><td>' + ID[i] + '</td></tr>';
  $id('v_list').innerHTML = h;
  $id('v_pg').dataset.total = Math.ceil(cnt / 5);
  initPaging(document.querySelector('.pop-body'));
  return {};
};
DAMS_POP['log_privacy_detail'].names = [];
