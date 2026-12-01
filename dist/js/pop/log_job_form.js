/* log_job_form (화면정의서 UI-DA01-030-P01) 작업이력 등록 — openPop()이 열 때마다 실행(location = 팝업 주소의 쿼리, dlg = 팝업 dialog) */
DAMS_POP['log_job_form'] = function (location, dlg) {
  var Q = new URLSearchParams(location.search),
    $id = function (i) {
      return document.getElementById(i);
    };
  var auto = Q.get('mode') === 'auto',
    edit = Q.get('mode') === 'edit' || auto;
  if (edit) {
    document.title = document.title.replace('등록', '수정');
    $id('popTit').textContent = '작업이력 수정';
    var d = (Q.get('dt') || '').split(' ');
    $id('m_prcs_dt').value = d[0] || '';
    $id('m_prcs_dt_tm').value = d[1] || '';
    $id('m_job_se_cd').value = Q.get('se') || '';
    $id('m_job_cn').value = Q.get('cn') || '';
    $id('m_issue_cn').value = Q.get('issue') || '';
    $id('m_prcr_nm').value = Q.get('nm') || '';
    $id('btnDel').hidden = false;
    $id('btnSave').innerHTML = '<i class="ri-save-line"></i>수정';
  }
  /* 자동 등록 건(이중화 처리이력: 서버코드·프로세스명·처리내용·처리결과코드·처리일시) — 읽기 전용 */
  if (auto) {
    document.title = document.title.replace('수정', '상세');
    $id('popTit').textContent = '작업이력 상세(자동 등록)';
    document.querySelectorAll('#frm input,#frm select,#frm textarea').forEach(function (x) {
      x.disabled = true;
    });
    document.querySelectorAll('#frm .req').forEach(function (x) {
      x.classList.remove('req');
    });
    $id('btnDel').hidden = true;
    $id('btnSave').hidden = true;
    document.querySelector('.pop-foot .btn-line').textContent = '닫기';
    $id('frm').insertAdjacentHTML(
      'afterend',
      '<p class="f-msg mt8">이중화 처리이력에서 자동 등록된 건은 수정·삭제할 수 없습니다.</p>'
    );
  }
  function save() {
    if (!checkReq($id('frm'))) return;
    confirmMsg(edit ? '수정하시겠습니까?' : '저장하시겠습니까?', function () {
      popOk(edit ? 'edit' : 'save');
    });
  }
  function remove() {
    confirmMsg(
      '삭제된 데이터는 복구할 수 없습니다.\n작업이력을 삭제하시겠습니까?',
      function () {
        popOk('delete');
      },
      { ico: 'wn', danger: true }
    );
  }
  return {
    remove: typeof remove === 'function' ? remove : undefined,
    save: typeof save === 'function' ? save : undefined
  };
};
DAMS_POP['log_job_form'].names = ['remove', 'save'];
