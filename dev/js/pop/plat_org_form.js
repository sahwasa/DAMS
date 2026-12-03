/* plat_org_form (화면정의서 UI-DA01-015) 연계기관 등록/수정 — openPop()이 열 때마다 실행(location = 팝업 주소의 쿼리, dlg = 팝업 dialog) */
DAMS_POP['plat_org_form'] = function (location, dlg) {
  var Q = new URLSearchParams(location.search),
    mode = Q.get('mode') || 'edit',
    $ = function (i) {
      return document.getElementById(i);
    };
  var SGG = {
    11: [
      '종로구',
      '중구',
      '용산구',
      '성동구',
      '광진구',
      '동대문구',
      '중랑구',
      '성북구',
      '강북구',
      '도봉구',
      '노원구',
      '은평구',
      '서대문구',
      '마포구',
      '양천구',
      '강서구',
      '구로구',
      '금천구',
      '영등포구',
      '동작구',
      '관악구',
      '서초구',
      '강남구',
      '송파구',
      '강동구'
    ],
    46: [
      '목포시',
      '여수시',
      '순천시',
      '나주시',
      '광양시',
      '동구',
      '서구',
      '남구',
      '북구',
      '광산구',
      '담양군',
      '곡성군',
      '구례군',
      '고흥군',
      '보성군',
      '화순군',
      '장흥군',
      '강진군',
      '해남군',
      '영암군',
      '무안군',
      '함평군',
      '영광군',
      '장성군',
      '완도군',
      '진도군',
      '신안군'
    ],
    26: [
      '중구',
      '서구',
      '동구',
      '영도구',
      '부산진구',
      '동래구',
      '남구',
      '북구',
      '해운대구',
      '사하구',
      '금정구',
      '강서구',
      '연제구',
      '수영구',
      '사상구',
      '기장군'
    ],
    27: ['중구', '동구', '서구', '남구', '북구', '수성구', '달서구', '달성군', '군위군'],
    28: [
      '제물포구',
      '영종구',
      '미추홀구',
      '연수구',
      '남동구',
      '부평구',
      '계양구',
      '서해구',
      '검단구',
      '강화군',
      '옹진군'
    ],
    30: ['동구', '중구', '서구', '유성구', '대덕구'],
    31: ['중구', '남구', '동구', '북구', '울주군'],
    36: [],
    41: [
      '수원시',
      '성남시',
      '의정부시',
      '안양시',
      '부천시',
      '광명시',
      '평택시',
      '동두천시',
      '안산시',
      '고양시',
      '과천시',
      '구리시',
      '남양주시',
      '오산시',
      '시흥시',
      '군포시',
      '의왕시',
      '하남시',
      '용인시',
      '파주시',
      '이천시',
      '안성시',
      '김포시',
      '화성시',
      '광주시',
      '양주시',
      '포천시',
      '여주시',
      '연천군',
      '가평군',
      '양평군'
    ],
    42: [
      '춘천시',
      '원주시',
      '강릉시',
      '동해시',
      '태백시',
      '속초시',
      '삼척시',
      '홍천군',
      '횡성군',
      '영월군',
      '평창군',
      '정선군',
      '철원군',
      '화천군',
      '양구군',
      '인제군',
      '고성군',
      '양양군'
    ],
    43: ['청주시', '충주시', '제천시', '보은군', '옥천군', '영동군', '증평군', '진천군', '괴산군', '음성군', '단양군'],
    44: [
      '천안시',
      '공주시',
      '당진시',
      '보령시',
      '아산시',
      '서산시',
      '논산시',
      '계룡시',
      '금산군',
      '부여군',
      '서천군',
      '청양군',
      '홍성군',
      '예산군',
      '태안군'
    ],
    45: [
      '전주시',
      '군산시',
      '익산시',
      '정읍시',
      '남원시',
      '김제시',
      '완주군',
      '진안군',
      '무주군',
      '장수군',
      '임실군',
      '순창군',
      '고창군',
      '부안군'
    ],
    47: [
      '포항시',
      '경주시',
      '김천시',
      '안동시',
      '구미시',
      '영주시',
      '영천시',
      '상주시',
      '문경시',
      '경산시',
      '의성군',
      '청송군',
      '영양군',
      '영덕군',
      '청도군',
      '고령군',
      '성주군',
      '칠곡군',
      '예천군',
      '봉화군',
      '울진군',
      '울릉군'
    ],
    48: [
      '창원시',
      '진주시',
      '통영시',
      '사천시',
      '김해시',
      '밀양시',
      '거제시',
      '양산시',
      '의령군',
      '함안군',
      '창녕군',
      '고성군',
      '남해군',
      '하동군',
      '산청군',
      '함양군',
      '거창군',
      '합천군'
    ],
    50: ['제주시', '서귀포시']
  }; /* 시도 코드별 시군구(행정안전부 직제순 전체) */
  /* 기관코드: 연계기관(시도|시군구)을 고르면 자동입력(수정 불가) — 연계기관현황 ORG 기관코드와 같음 */
  var CD = {
    '11|': '1100000',
    '11|종로구': '1111000',
    '11|중구': '1112000',
    '11|용산구': '1113000',
    '11|성동구': '1114000',
    '11|광진구': '1115000',
    '11|동대문구': '1116000',
    '11|중랑구': '1117000',
    '11|성북구': '1118000',
    '11|강북구': '1119000',
    '11|도봉구': '1120000',
    '11|노원구': '1121000',
    '11|은평구': '1122000',
    '11|서대문구': '1123000',
    '11|마포구': '1124000',
    '11|양천구': '1125000',
    '11|강서구': '1126000',
    '11|구로구': '1127000',
    '11|금천구': '1128000',
    '11|영등포구': '1129000',
    '11|동작구': '1130000',
    '11|관악구': '1131000',
    '11|서초구': '1132000',
    '11|강남구': '3220000',
    '11|송파구': '1134000',
    '11|강동구': '1135000',
    '46|': '4600000',
    '46|목포시': '4611000',
    '46|여수시': '4612000',
    '46|순천시': '4613000',
    '46|나주시': '4614000',
    '46|광양시': '4615000',
    '46|동구': '4616000',
    '46|서구': '4617000',
    '46|남구': '4618000',
    '46|북구': '4619000',
    '46|광산구': '4620000',
    '46|담양군': '4621000',
    '46|곡성군': '4622000',
    '46|구례군': '4623000',
    '46|고흥군': '4624000',
    '46|보성군': '4625000',
    '46|화순군': '4626000',
    '46|장흥군': '4627000',
    '46|강진군': '4628000',
    '46|해남군': '4629000',
    '46|영암군': '4630000',
    '46|무안군': '4631000',
    '46|함평군': '4632000',
    '46|영광군': '4633000',
    '46|장성군': '4634000',
    '46|완도군': '4635000',
    '46|진도군': '4636000',
    '46|신안군': '4637000',
    '26|': '2600000',
    '26|중구': '2611000',
    '26|서구': '2612000',
    '26|동구': '2613000',
    '26|영도구': '2614000',
    '26|부산진구': '2615000',
    '26|동래구': '2616000',
    '26|남구': '2617000',
    '26|북구': '2618000',
    '26|해운대구': '2619000',
    '26|사하구': '2620000',
    '26|금정구': '2621000',
    '26|강서구': '2622000',
    '26|연제구': '2623000',
    '26|수영구': '2624000',
    '26|사상구': '2625000',
    '26|기장군': '2626000',
    '27|': '2700000',
    '27|중구': '2711000',
    '27|동구': '2712000',
    '27|서구': '2713000',
    '27|남구': '2714000',
    '27|북구': '2715000',
    '27|수성구': '2716000',
    '27|달서구': '2717000',
    '27|달성군': '2718000',
    '27|군위군': '2719000',
    '28|': '2800000',
    '28|제물포구': '2811000',
    '28|영종구': '2812000',
    '28|미추홀구': '2813000',
    '28|연수구': '2814000',
    '28|남동구': '2815000',
    '28|부평구': '2816000',
    '28|계양구': '2817000',
    '28|서해구': '2818000',
    '28|검단구': '2819000',
    '28|강화군': '2820000',
    '28|옹진군': '2821000',
    '30|': '3000000',
    '30|동구': '3011000',
    '30|중구': '3012000',
    '30|서구': '3013000',
    '30|유성구': '3020000',
    '30|대덕구': '3015000',
    '31|': '3100000',
    '31|중구': '3110000',
    '31|남구': '3112000',
    '31|동구': '3140000',
    '31|북구': '3114000',
    '31|울주군': '3150000',
    '36|': '3600000',
    '41|': '4100000',
    '41|수원시': '4111000',
    '41|성남시': '4112000',
    '41|의정부시': '4113000',
    '41|안양시': '4114000',
    '41|부천시': '4130000',
    '41|광명시': '4116000',
    '41|평택시': '4117000',
    '41|동두천시': '4118000',
    '41|안산시': '4119000',
    '41|고양시': '4120000',
    '41|과천시': '4121000',
    '41|구리시': '4122000',
    '41|남양주시': '4123000',
    '41|오산시': '4124000',
    '41|시흥시': '4125000',
    '41|군포시': '4126000',
    '41|의왕시': '4127000',
    '41|하남시': '4128000',
    '41|용인시': '4129000',
    '41|파주시': '4130000',
    '41|이천시': '4131000',
    '41|안성시': '4132000',
    '41|김포시': '4133000',
    '41|화성시': '4134000',
    '41|광주시': '4135000',
    '41|양주시': '4136000',
    '41|포천시': '4137000',
    '41|여주시': '4138000',
    '41|연천군': '4139000',
    '41|가평군': '4140000',
    '41|양평군': '4141000',
    '42|': '4200000',
    '42|춘천시': '4211000',
    '42|원주시': '4212000',
    '42|강릉시': '4213000',
    '42|동해시': '4214000',
    '42|태백시': '4215000',
    '42|속초시': '4216000',
    '42|삼척시': '4217000',
    '42|홍천군': '4218000',
    '42|횡성군': '4219000',
    '42|영월군': '4220000',
    '42|평창군': '4221000',
    '42|정선군': '4222000',
    '42|철원군': '4223000',
    '42|화천군': '4224000',
    '42|양구군': '4225000',
    '42|인제군': '4226000',
    '42|고성군': '4227000',
    '42|양양군': '4228000',
    '43|': '4300000',
    '43|청주시': '4311000',
    '43|충주시': '4312000',
    '43|제천시': '4313000',
    '43|보은군': '4314000',
    '43|옥천군': '4315000',
    '43|영동군': '4316000',
    '43|증평군': '4317000',
    '43|진천군': '4318000',
    '43|괴산군': '4319000',
    '43|음성군': '4320000',
    '43|단양군': '4321000',
    '44|': '4490000',
    '44|천안시': '4492000',
    '44|공주시': '4493000',
    '44|당진시': '4413000',
    '44|보령시': '4497000',
    '44|아산시': '4495000',
    '44|서산시': '4416000',
    '44|논산시': '4417000',
    '44|계룡시': '4418000',
    '44|금산군': '4419000',
    '44|부여군': '4420000',
    '44|서천군': '4421000',
    '44|청양군': '4422000',
    '44|홍성군': '4423000',
    '44|예산군': '4424000',
    '44|태안군': '4425000',
    '45|': '4500000',
    '45|전주시': '4511000',
    '45|군산시': '4512000',
    '45|익산시': '4513000',
    '45|정읍시': '4514000',
    '45|남원시': '4515000',
    '45|김제시': '4516000',
    '45|완주군': '4517000',
    '45|진안군': '4518000',
    '45|무주군': '4519000',
    '45|장수군': '4520000',
    '45|임실군': '4521000',
    '45|순창군': '4522000',
    '45|고창군': '4523000',
    '45|부안군': '4524000',
    '47|': '4700000',
    '47|포항시': '4711000',
    '47|경주시': '4712000',
    '47|김천시': '4713000',
    '47|안동시': '4714000',
    '47|구미시': '4715000',
    '47|영주시': '4716000',
    '47|영천시': '4717000',
    '47|상주시': '4718000',
    '47|문경시': '4719000',
    '47|경산시': '4720000',
    '47|의성군': '4721000',
    '47|청송군': '4722000',
    '47|영양군': '4723000',
    '47|영덕군': '4724000',
    '47|청도군': '4725000',
    '47|고령군': '4726000',
    '47|성주군': '4727000',
    '47|칠곡군': '4728000',
    '47|예천군': '4729000',
    '47|봉화군': '4730000',
    '47|울진군': '4731000',
    '47|울릉군': '4732000',
    '48|': '4800000',
    '48|창원시': '4811000',
    '48|진주시': '4812000',
    '48|통영시': '4813000',
    '48|사천시': '4814000',
    '48|김해시': '4815000',
    '48|밀양시': '4816000',
    '48|거제시': '4817000',
    '48|양산시': '4818000',
    '48|의령군': '4819000',
    '48|함안군': '4820000',
    '48|창녕군': '4821000',
    '48|고성군': '4822000',
    '48|남해군': '4823000',
    '48|하동군': '4824000',
    '48|산청군': '4825000',
    '48|함양군': '4826000',
    '48|거창군': '4827000',
    '48|합천군': '4828000',
    '50|': '5000000',
    '50|제주시': '5011000',
    '50|서귀포시': '5012000'
  };
  function fillDestSigungu(v) {
    $('m_dest_sgg').innerHTML =
      '<option value="">시군구 선택</option>' +
      (SGG[v] || [])
        .map(function (x) {
          return '<option>' + x + '</option>';
        })
        .join('');
  }
  /* 연계기관명 = 시도(시도 기관) 또는 시도 + 시군구(시군구 기관) */
  function setNm() {
    var sd = $('m_dest_sido'),
      sg = $('m_dest_sgg').value,
      v = sd.value ? sd.options[sd.selectedIndex].text + (sg ? ' ' + sg : '') : '';
    $('m_dest_nm').value = v;
    $('m_dest_cd').value = sd.value ? CD[sd.value + '|' + sg] || '' : '';
    $('m_dest_nm_v').textContent = v ? '→ ' + v : '';
  }
  function viewCert() {
    var nm = VIA || $('m_dest_nm').value;
    openPop(
      'pop/plat_org_cert.html?' +
        new URLSearchParams({
          nm: nm,
          iss: $('m_dest_rsltdoc').children[1].textContent,
          integ: VIA ? '' : INTEG.join(','),
          hl: VIA ? $('m_dest_nm').value.split(' ').slice(1).join(' ') : ''
        }).toString(),
      900
    );
  }
  /* 운영여부 on/off: 운영 전환 시 운영시작일자 = 오늘(이미 있으면 유지) */
  var OPDT = '';
  function today() {
    var d = new Date(),
      p = function (n) {
        return String(n).padStart(2, '0');
      };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function operChg(el) {
    var v = el.checked;
    el.checked = !v;
    if (v && !document.querySelector('#m_dest_rsltdoc .badge.sc')) {
      alertMsg(
        '연계확인서가 발급되지 않은 기관은 운영으로 바꿀 수 없습니다.\n발급대상기관 목록에서 점검·발급 승인을 받으면 운영으로 전환됩니다.',
        { ico: 'wn' }
      );
      return;
    }
    confirmMsg(
      '운영여부를 [' +
        (v ? '운영' : '미운영') +
        ']으로 변경하시겠습니까?' +
        (v ? '' : '\n미운영으로 바꾸면 이 기관의 재난정보 전달·발령 수신이 중지됩니다.'),
      function () {
        el.checked = v;
        el.nextElementSibling.textContent = v ? '운영' : '미운영';
        if (v) {
          OPDT = OPDT && OPDT !== '-' ? OPDT : today();
        }
        $('m_dest_opdt').textContent = v ? OPDT : '-';
        $('m_dest_opdt').title = v ? '' : '미운영(마지막 운영시작일자 ' + (OPDT || '-') + ')';
        $('m_dest_opend').textContent = v ? '-' : today();
      },
      v ? {} : { ico: 'wn', danger: true }
    );
  }
  /* 연계확인서 발급 취소 */
  var CERT = '';
  function cancelCert() {
    if (VIA) {
      confirmMsg(
        '[' +
          $('m_dest_nm').value +
          ']을(를) ' +
          VIA +
          ' 시도 통합에서 해제하고\n연계확인서 발급을 취소하시겠습니까?\n자체 플랫폼으로 연계하려면 연계확인서 발급 대상기관(발급대기)에서 점검·발급을 받아야 합니다.',
        function () {
          CERT = 'cancel';
          $('m_dest_rsltdoc').innerHTML = '<span class="badge dg">통합 해제</span><span>' + today() + '</span>';
          var op = $('m_dest_oper'),
            was = op.checked;
          op.checked = false;
          op.nextElementSibling.textContent = '미운영';
          $('m_dest_opdt').textContent = '-';
          if (was) $('m_dest_opend').textContent = today();
          $('integMsg').innerHTML =
            '<i class="ri-node-tree"></i> 저장하면 ' +
            VIA +
            ' 시도 통합이 해제되고 연계확인서 발급 대상기관에 발급대기로 등록됩니다.';
        },
        { ico: 'wn', danger: true }
      );
      return;
    }
    confirmMsg(
      '[' +
        $('m_dest_nm').value +
        '] 연계확인서 발급을 취소하시겠습니까?' +
        (INTEG.length ? '\n통합 발급된 시군구 ' + INTEG.length + '곳도 함께 취소됩니다.' : '') +
        '\n취소하면 연계확인서가 무효 처리되고 운영여부가 미운영으로 바뀝니다.\n다시 운영하려면 발급대상기관 목록에서 점검·발급해야 합니다.',
      function () {
        CERT = 'cancel';
        $('m_dest_rsltdoc').innerHTML = '<span class="badge dg">발급취소</span><span>' + today() + '</span>';
        var op = $('m_dest_oper'),
          was = op.checked;
        op.checked = false;
        op.nextElementSibling.textContent = '미운영';
        $('m_dest_opdt').textContent = '-';
        $('m_dest_opdt').title = '미운영(마지막 운영시작일자 ' + (OPDT || '-') + ')';
        if (was) $('m_dest_opend').textContent = today();
        $('certMsg').textContent =
          '저장하면 발급 취소가 반영되고 운영여부는 미운영으로 바뀝니다.' +
          (was ? ' (재난정보 전달·발령 수신 중지)' : '');
        $('certMsg').className = 'f-msg err';
      },
      { ico: 'wn', danger: true }
    );
  }
  /* ID(sender) 중복확인(2026-12-03): 등록은 필수, 수정은 ID를 바꿨을 때만 다시 확인 */
  var SNDR0 = '',
    sndrOk = false;
  function sndrChg(el) {
    sndrOk = !!SNDR0 && el.value.trim() === SNDR0;
    el.classList.remove('err');
    var m = $('sndrMsg');
    m.textContent = sndrOk ? '' : '[중복확인] 필요';
    m.className = 'f-msg';
  }
  function checkSndr() {
    var el = $('m_dest_sndr'),
      v = el.value.trim(),
      m = $('sndrMsg');
    el.value = v;
    if (!v) {
      alertMsg('ID를 입력하세요.', { ico: 'wn', focus: '#m_dest_sndr' });
      return;
    }
    var dup = senderDup($('m_dest_nm').value, v);
    if (dup) {
      sndrOk = false;
      el.classList.add('err');
      m.textContent = '사용 불가';
      m.className = 'f-msg err';
      alertMsg('[' + dup + ']에서 이미 사용 중인 ID입니다.\n다른 ID를 입력하세요.', {
        ico: 'dg',
        focus: '#m_dest_sndr'
      });
      return;
    }
    sndrOk = true;
    el.classList.remove('err');
    m.textContent = '사용 가능';
    m.className = 'f-msg c-sc';
    alertMsg('사용 가능한 ID입니다.', { ico: 'sc' });
  }
  function saveDest() {
    if (!checkReq($('destForm'))) return;
    var sid = $('m_dest_sndr').value.trim();
    if (!sndrOk) {
      alertMsg('ID 중복확인을 해주세요.', { ico: 'wn', focus: '#btnChkSndr' });
      return;
    }
    confirmMsg(mode === 'new' ? '연계기관을 등록하시겠습니까?' : '변경한 내용을 저장하시겠습니까?', function () {
      popOk('dest', {
        mode: mode,
        nm: $('m_dest_nm').value,
        op: $('m_dest_oper').checked ? 'Y' : 'N',
        opdt: $('m_dest_opdt').textContent,
        opend: $('m_dest_opend').textContent,
        via: VIA,
        use: $('m_dest_use').checked ? 'Y' : 'N',
        cert: CERT,
        pic: $('m_pic_nm').value.trim(),
        dept: $('m_pic_dept_nm').value.trim(),
        jbgd: $('m_pic_jbgd_nm').value.trim(),
        tel: $('m_pic_telno').value.trim(),
        sndr: sid
      });
    });
  }
  /* 연계상태(2026-12-01, 읽기 — 목록 쿼리 lst): 운영이면 연계완료, 미운영이면 원래 상태(연계완료였으면 연계중 — 데이터는 계속 수신), 신규 등록은 미연계. 운영여부 표시가 바뀔 때마다 다시 계산 */
  var LSTC = {
    연계완료: ['sc', '연계확인서 발급이 완료되어 운영 중'],
    부적합: ['dg', '연계확인 점검 결과 부적합'],
    미연계: ['', '연계되지 않음(수신 데이터 없음)'],
    연계중: ['in', '데이터는 수신 중이나 미운영(연계확인서 발급 전)']
  };
  function lstSet() {
    var b = mode === 'new' ? '미연계' : Q.get('lst') || '연계완료',
      v = $('m_dest_oper').checked ? '연계완료' : b === '연계완료' ? '연계중' : b,
      e = $('m_dest_lnk_st');
    e.textContent = v;
    e.className = 'badge' + (LSTC[v][0] ? ' ' + LSTC[v][0] : '');
    e.title = LSTC[v][1];
  }
  /* 삭제: 연계된 데이터(수신 데이터·연계 계정·연계확인서 발급 이력·시도 통합)가 하나도 없을 때(연계상태 미연계)만 가능(2026-12-01) */
  function delDest() {
    var nm = $('m_dest_nm').value,
      why = [],
      st = Q.get('lst') || '';
    if (st && st !== '미연계') why.push('수신 데이터 (연계상태: ' + st + ')');
    if (Q.get('ac') === '1') why.push('연계 계정 (계정관리 등록)');
    if (Q.get('iss') || Q.get('hist')) why.push('연계확인서 발급 이력');
    if (INTEG.length) why.push('통합 발급 시군구 ' + INTEG.length + '곳');
    if (VIA) why.push(VIA + ' 시도 통합 발급');
    if (why.length) {
      alertMsg(
        '[' +
          nm +
          ']은(는) 연계된 데이터가 있어 삭제할 수 없습니다.\n- ' +
          why.join('\n- ') +
          '\n연계된 데이터가 없는 기관(연계상태: 미연계)만 삭제할 수 있습니다.',
        { ico: 'wn' }
      );
      return;
    }
    confirmMsg(
      '삭제한 연계기관은 복구할 수 없습니다.\n[' + nm + '] 연계기관을 삭제하시겠습니까?',
      function () {
        popOk('destDel', { nm: nm });
      },
      { ico: 'wn', danger: true }
    );
  }
  /* 모드: new(등록) / edit(수정) / view(사용자 권한 상세보기) */
  ['cd', 'ip'].forEach(function (k) {
    if (Q.get(k)) $('m_dest_' + k).value = Q.get(k);
  });
  /* 담당자 정보(목록 행 → 쿼리 pic·dept·jbgd·tel), 신규 등록은 빈 칸 */
  [
    ['pic', 'm_pic_nm'],
    ['dept', 'm_pic_dept_nm'],
    ['jbgd', 'm_pic_jbgd_nm'],
    ['tel', 'm_pic_telno']
  ].forEach(function (a) {
    var el = $(a[1]);
    if (mode === 'new') el.value = '';
    else if (Q.get(a[0]) != null) el.value = Q.get(a[0]);
  });
  if (!Q.get('sd') && mode !== 'new') {
    Q.set('sd', '44');
    Q.set('sg', '천안시');
    if (!Q.get('cd')) Q.set('cd', '4492000');
  }
  if (Q.get('sd')) {
    $('m_dest_sido').value = Q.get('sd');
    fillDestSigungu(Q.get('sd'));
    $('m_dest_sgg').value = Q.get('sg') || '';
    setNm();
    var nm = $('m_dest_nm').value;
    $('m_dest_desc').value = nm + ' 예경보 통합 연동';
  } else setNm();
  $('m_dest_sndr').value = Q.get('sndr') || senderOf($('m_dest_nm').value);
  SNDR0 = $('m_dest_sndr').value;
  sndrOk = !!SNDR0;
  (function () {
    var r = $('acntInfo'),
      e = $('m_dest_acnt');
    if (Q.get('ac') === '1') {
      e.textContent = '등록됨';
      e.className = 'badge in';
      e.title = '계정관리에 등록된 연계기관 — DAMS 직접 연계(연계 프로그램 설치)';
    }
  })();
  if (Q.get('use') === 'N') {
    $('m_dest_use').checked = false;
    $('m_dest_use').nextElementSibling.textContent = '미사용';
  }
  if (Q.get('iss')) $('m_dest_rsltdoc').children[1].textContent = Q.get('iss');
  /* 시도 통합 발급: 시도는 통합 발급 시군구 목록, 통합된 시군구는 시도 연계확인서로 발급됨(발급 취소는 시도에서) */
  var INTEG = (Q.get('integ') || '').split(',').filter(Boolean),
    VIA = Q.get('via') || '';
  if (INTEG.length) {
    $('integMsg').innerHTML =
      '<i class="ri-node-tree"></i> 통합 발급 시군구 <b>' + INTEG.length + '</b>곳 : ' + INTEG.join(', ');
    $('integMsg').hidden = false;
  }
  if (VIA) {
    var rd = $('m_dest_rsltdoc');
    rd.querySelector('.badge').outerHTML =
      '<span class="badge pri" title="자체 플랫폼 없이 시도 플랫폼으로 연계">시도 통합 발급</span>';
    $('btnCertCancel').innerHTML = '<i class="ri-close-circle-line"></i>통합 해제(발급 취소)';
    $('btnCertCancel').title = '자체 플랫폼으로 전환할 때 시도 통합을 해제하고 연계확인서 발급을 취소';
    $('integMsg').innerHTML =
      '<i class="ri-node-tree"></i> ' +
      VIA +
      ' 연계확인서로 통합 발급되었습니다. 자체 플랫폼으로 전환하면 [통합 해제(발급 취소)] 후 연계확인서 발급 대상기관에서 따로 점검·발급을 받습니다.';
    $('integMsg').hidden = false;
  }
  if (Q.get('opdt')) $('m_dest_opdt').textContent = Q.get('opdt');
  OPDT = $('m_dest_opdt').textContent;
  if (Q.get('op') === 'N') {
    $('m_dest_oper').checked = false;
    $('m_dest_oper').nextElementSibling.textContent = '미운영';
    $('m_dest_opdt').textContent = '-';
  }
  if (Q.get('opend')) $('m_dest_opend').textContent = Q.get('opend');
  if (Q.get('op') === 'N' || Q.get('cert') === 'N') {
    $('m_dest_rsltdoc').innerHTML = '<span class="badge">미발급</span>';
  }
  if (mode === 'new') {
    $('popTit').textContent = '연계기관 등록';
    $('btnDel').hidden = true;
    $('btnSave').innerHTML = '<i class="ri-add-line"></i>등록';
    ['m_dest_cd', 'm_dest_desc', 'm_dest_sndr'].forEach(function (i) {
      $(i).value = '';
    });
    SNDR0 = '';
    sndrOk = false;
    $('m_dest_sido').value = '';
    fillDestSigungu('');
    setNm();
    $('m_dest_reg').textContent = '등록 시 자동입력';
    $('m_dest_oper').checked = false;
    $('m_dest_oper').nextElementSibling.textContent = '미운영';
    $('m_dest_opdt').textContent = '-';
    OPDT = '';
    $('m_dest_upd').textContent = '-';
    $('m_dest_rsltdoc').innerHTML = '<span class="badge">미발급</span>';
  } else if (mode === 'view') {
    $('popTit').textContent = '연계기관 상세정보';
    document.querySelectorAll('#destForm .inp,#destForm .txa').forEach(function (e) {
      e.readOnly = true;
    });
    document.querySelectorAll('#destForm .sel,#m_dest_use,#m_dest_oper').forEach(function (e) {
      e.disabled = true;
    });
    $('btnCertCancel') && ($('btnCertCancel').hidden = true);
    $('m_dest_sido').closest('td').querySelector('.f-msg').hidden = true;
    document.querySelectorAll('#destForm .req').forEach(function (e) {
      e.classList.remove('req');
    });
    $('btnSave').hidden = true;
    $('btnDel').hidden = true;
    $('btnCancel').textContent = '닫기';
    $('btnChkSndr').hidden = true;
  }
  /* [삭제]는 연계상태가 미연계(연계된 데이터 없음)일 때만 표시 */
  if ((Q.get('lst') || '') !== '미연계') $('btnDel').hidden = true;
  new MutationObserver(lstSet).observe($('m_dest_oper').nextElementSibling, {
    childList: true,
    characterData: true,
    subtree: true
  });
  lstSet();
  return {
    checkSndr: typeof checkSndr === 'function' ? checkSndr : undefined,
    delDest: typeof delDest === 'function' ? delDest : undefined,
    fillDestSigungu: typeof fillDestSigungu === 'function' ? fillDestSigungu : undefined,
    lstSet: typeof lstSet === 'function' ? lstSet : undefined,
    operChg: typeof operChg === 'function' ? operChg : undefined,
    saveDest: typeof saveDest === 'function' ? saveDest : undefined,
    setNm: typeof setNm === 'function' ? setNm : undefined,
    sndrChg: typeof sndrChg === 'function' ? sndrChg : undefined,
    viewCert: typeof viewCert === 'function' ? viewCert : undefined
  };
};
DAMS_POP['plat_org_form'].names = [
  'checkSndr',
  'delDest',
  'fillDestSigungu',
  'lstSet',
  'operChg',
  'saveDest',
  'setNm',
  'sndrChg',
  'viewCert'
];
