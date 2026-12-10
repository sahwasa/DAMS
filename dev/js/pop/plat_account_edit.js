/* plat_account_edit (화면정의서 UI-DA01-019) 통합플랫폼 계정 수정 — openPop()이 열 때마다 실행(location = 팝업 주소의 쿼리, dlg = 팝업 dialog) */
DAMS_POP['plat_account_edit'] = function (location, dlg) {
  /* 계정관리 [수정] 전용(2026-12-01 — 연계기관 등록/수정 팝업과 분리): 연계 계정(IP·Password)·사용여부만 수정. ID는 연계기관현황의 통보발령주체(sender)를 텍스트로 표시(2026-12-03) */
  var Q = new URLSearchParams(location.search),
    $ = function (i) {
      return document.getElementById(i);
    },
    CD = Q.get('cd') || '4673000';
  $('edNm').textContent = Q.get('nm') || '전남광주통합특별시 구례군';
  $('edCd').textContent = CD;
  $('ed_ip').value = Q.get('ip') || '10.146.73.10';
  $('edId').textContent = senderOf($('edNm').textContent) || '-';
  if (Q.get('net') === '인터넷망') document.querySelector('[name=ed_net][value=인터넷망]').checked = true;
  if (Q.get('use') === 'N') {
    $('ed_use').checked = false;
    $('ed_use').nextElementSibling.textContent = '미사용';
  }
  /* 비밀번호는 초기화만(2026-12-01 자동생성 삭제): 확인 후 임시 비밀번호 즉시 발급(기존 비밀번호 접속 불가) */
  function resetPw() {
    confirmMsg(
      '초기화하면 기존 비밀번호로는 연계 접속이 되지 않습니다.\n비밀번호를 초기화하시겠습니까?',
      function () {
        var p = $('ed_pw');
        p.value = pwGen(12);
        pwEye(p.nextElementSibling, true);
        $('pwMsg').textContent = '임시 비밀번호가 발급되었습니다. 연계기관 담당자에게 전달하세요.';
        $('pwMsg').className = 'f-msg c-sc';
        alertMsg('비밀번호가 초기화되었습니다.\n임시 비밀번호를 연계기관 담당자에게 전달하세요.', { ico: 'sc' });
      },
      { danger: true }
    );
  }
  function saveAccount() {
    if (!checkReq($('acntForm'))) return;
    confirmMsg('변경한 내용을 저장하시겠습니까?', function () {
      popOk('acntEdit', {
        cd: CD,
        nm: $('edNm').textContent,
        net: document.querySelector('[name=ed_net]:checked').value,
        ip: $('ed_ip').value.trim(),
        id: $('edId').textContent,
        use: $('ed_use').checked ? 'Y' : 'N'
      });
    });
  }
  return {
    resetPw: typeof resetPw === 'function' ? resetPw : undefined,
    saveAccount: typeof saveAccount === 'function' ? saveAccount : undefined
  };
};
DAMS_POP['plat_account_edit'].names = ['resetPw', 'saveAccount'];
