/* gis_match_cond (화면정의서 UI-DA01-008) 연관 발령 변경 — openPop()이 열 때마다 실행(location = 팝업 주소의 쿼리, dlg = 팝업 dialog) */
DAMS_POP['gis_match_cond'] = function (location, dlg) {
  var Q = new URLSearchParams(location.search),
    baseType = Q.get('type') || '호우',
    mainType = Q.get('main') || '자연재난',
    types = [],
    before = Q.get('before'),
    after = Q.get('after'),
    legacy = Q.get('hours'),
    $ = function (id) {
      return document.getElementById(id);
    };
  try {
    types = JSON.parse(Q.get('types') || '[]');
  } catch (e) {
    types = [];
  }
  if (!types.length) types = [{ main: mainType, mid: baseType }];
  $('popTit').textContent = '연관 발령 변경 — ' + baseType;
  $('matchBefore').value = before !== null ? before : legacy !== null ? legacy : 3;
  $('matchAfter').value = after !== null ? after : legacy !== null ? legacy : 3;
  /* 연관 재난지역(2026-12-21): 발생지역(기본, 삭제 불가) + 시도·시군구 추가. areas=[{sido:시도 정식명, sgg:시군구명|''(시도 전체)}], 시도·시군구 목록: 목업은 SENDER 이름 사용, 개발은 법정동 코드 기준(2026-12-22 확정) */
  var evRg = [],
    areas = [];
  try {
    evRg = JSON.parse(Q.get('rg') || '[]');
  } catch (e) {}
  try {
    areas = JSON.parse(Q.get('areas') || '[]');
  } catch (e) {}
  var SIDOS = [],
    SGGS = {};
  Object.keys(SENDER).forEach(function (k) {
    var i = k.indexOf(' ');
    if (i < 0) {
      SIDOS.push(k);
      SGGS[k] = SGGS[k] || [];
    } else (SGGS[k.slice(0, i)] = SGGS[k.slice(0, i)] || []).push(k.slice(i + 1));
  });
  /* 직제순(2026-12-22 확정, GIS상황판 JKS·JIK와 같은 순서): SENDER 등록 순서와 다른 시도·충청남도만 보정 */
  SIDOS = [
    '서울특별시',
    '전남광주통합특별시',
    '부산광역시',
    '대구광역시',
    '인천광역시',
    '대전광역시',
    '울산광역시',
    '세종특별자치시',
    '경기도',
    '강원특별자치도',
    '충청북도',
    '충청남도',
    '전북특별자치도',
    '경상북도',
    '경상남도',
    '제주특별자치도'
  ];
  SGGS['충청남도'] = [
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
  ];
  var selSggs = [];
  function areaKey(a) {
    return a.sido + '|' + a.sgg;
  }
  function hasArea(sd, sg) {
    return areas.some(function (a) {
      return a.sido === sd && (!a.sgg || a.sgg === sg);
    });
  }
  function fillAddSido() {
    var v = $('addSido').value,
      av = SIDOS.filter(function (sd) {
        return !hasArea(sd, '');
      });
    $('addSido').innerHTML =
      '<option value="">시도 선택</option>' +
      av
        .map(function (x) {
          return '<option value="' + x + '">' + x + '</option>';
        })
        .join('');
    if (av.indexOf(v) > -1) $('addSido').value = v;
    fillAddSgg();
  }
  function fillAddSgg() {
    selSggs = [];
    var sd = $('addSido').value,
      a = (SGGS[sd] || []).filter(function (sg) {
        return !hasArea(sd, sg);
      });
    $('addSggList').innerHTML = sd
      ? '<label class="match-multi-option"><input type="checkbox" value="" onchange="toggleSgg(this.value,this.checked)"> 시도 전체</label>' +
        a
          .map(function (x) {
            return (
              '<label class="match-multi-option"><input type="checkbox" value="' +
              x +
              '" onchange="toggleSgg(this.value,this.checked)"> ' +
              x +
              '</label>'
            );
          })
          .join('')
      : '';
    $('addSggTrigger').disabled = !sd;
    $('addSggTrigger').innerHTML = '시군구 선택 <i class="ri-arrow-down-s-line"></i>';
    $('addSggList').hidden = true;
    $('addSggTrigger').setAttribute('aria-expanded', 'false');
    $('addAreaBtn').disabled = true;
  }
  function toggleSggList() {
    openList($('addSggTrigger'), $('addSggList'), $('addSggList').hidden);
  }
  function toggleSgg(v, on) {
    if (v === '') {
      $('addSggList')
        .querySelectorAll('input')
        .forEach(function (x) {
          if (x.value !== '') {
            x.checked = false;
            x.disabled = on;
          }
        });
      selSggs = on ? [''] : [];
    } else {
      selSggs = selSggs.filter(function (x) {
        return x !== v;
      });
      if (on) selSggs.push(v);
    }
    $('addSggTrigger').innerHTML =
      (selSggs[0] === '' ? '시도 전체' : selSggs.length ? selSggs.length + '개 선택' : '시군구 선택') +
      ' <i class="ri-arrow-down-s-line"></i>';
    $('addAreaBtn').disabled = !selSggs.length;
  }
  function drawAreas() {
    var base = evRg.length
      ? evRg[0] + (evRg.length > 1 ? ' 외 ' + (evRg.length - 1) + '곳' : '')
      : '선택한 재난의 발생지역';
    $('matchAreas').innerHTML =
      '<span class="match-type base" title="' +
      evRg.join(', ') +
      '">발생지역 · ' +
      base +
      '</span>' +
      areas
        .map(function (a) {
          return (
            '<span class="match-type">' +
            a.sido +
            ' · ' +
            (a.sgg || '전체') +
            '<button type="button" aria-label="' +
            a.sido +
            ' ' +
            (a.sgg || '전체') +
            ' 삭제" onclick="removeArea(\'' +
            areaKey(a) +
            '\')"><i class="ri-close-line"></i></button></span>'
          );
        })
        .join('');
    fillAddSido();
    popResize();
  }
  function addArea() {
    var sd = $('addSido').value;
    if (!sd || !selSggs.length) {
      alertMsg('시도와 시군구를 선택해 주세요.', { ico: 'wn' });
      return;
    }
    if (selSggs[0] === '') {
      areas = areas.filter(function (a) {
        return a.sido !== sd;
      });
      areas.push({ sido: sd, sgg: '' });
    } else
      selSggs.forEach(function (sg) {
        if (!hasArea(sd, sg)) areas.push({ sido: sd, sgg: sg });
      });
    drawAreas();
  }
  function removeArea(k) {
    areas = areas.filter(function (a) {
      return areaKey(a) !== k;
    });
    drawAreas();
  }
  var categories = {},
    mains = [];
  Object.keys(HZ).forEach(function (k) {
    var h = HZ[k];
    if (!categories[h[3]]) {
      categories[h[3]] = [];
      mains.push(h[3]);
    }
    if (categories[h[3]].indexOf(h[4]) < 0) categories[h[3]].push(h[4]);
  });
  function fillAddMain() {
    var selected = $('addMain').value,
      available = mains.filter(function (main) {
        return categories[main].some(function (mid) {
          return !types.some(function (t) {
            return t.main === main && t.mid === mid;
          });
        });
      });
    $('addMain').innerHTML =
      '<option value="">대분류 선택</option>' +
      available
        .map(function (x) {
          return '<option value="' + x + '">' + x + '</option>';
        })
        .join('');
    if (available.indexOf(selected) > -1) $('addMain').value = selected;
    fillAddMiddle();
  }
  var selectedMids = [];
  function fillAddMiddle() {
    selectedMids = [];
    var main = $('addMain').value,
      a = (categories[main] || []).filter(function (mid) {
        return !types.some(function (t) {
          return t.main === main && t.mid === mid;
        });
      });
    $('addMiddleList').innerHTML = a
      .map(function (x) {
        return (
          '<label class="match-multi-option"><input type="checkbox" value="' +
          x +
          '" onchange="toggleMiddle(this.value,this.checked)"> ' +
          x +
          '</label>'
        );
      })
      .join('');
    $('addMiddleTrigger').disabled = !main || !a.length;
    $('addMiddleTrigger').innerHTML = '중분류 선택 <i class="ri-arrow-down-s-line"></i>';
    $('addMiddleList').hidden = true;
    $('addMiddleTrigger').setAttribute('aria-expanded', 'false');
    $('addTypeBtn').disabled = true;
  }
  /* 다중선택 옵션박스(2026-12-21): 팝업 본문 스크롤 안에 갇히지 않게 fixed로 띄우고, 아래 공간이 모자라면 위로 펼침 */
  function placeList(tg, list) {
    var r = tg.getBoundingClientRect(),
      h = Math.min(list.scrollHeight, 200),
      below = window.innerHeight - r.bottom - 6;
    list.style.left = r.left + 'px';
    list.style.width = r.width + 'px';
    if (below >= h || below >= r.top - 6) {
      list.style.top = r.bottom + 3 + 'px';
      list.style.bottom = 'auto';
      list.style.maxHeight = Math.max(80, Math.min(200, below)) + 'px';
    } else {
      list.style.top = 'auto';
      list.style.bottom = window.innerHeight - r.top + 3 + 'px';
      list.style.maxHeight = Math.max(80, Math.min(200, r.top - 6)) + 'px';
    }
  }
  function openList(tg, list, open) {
    list.hidden = !open;
    tg.setAttribute('aria-expanded', String(open));
    if (open) placeList(tg, list);
  }
  function closeLists() {
    [
      ['addMiddleTrigger', 'addMiddleList'],
      ['addSggTrigger', 'addSggList']
    ].forEach(function (x) {
      if (!$(x[1]).hidden) openList($(x[0]), $(x[1]), false);
    });
  }
  document.addEventListener('mousedown', function (ev) {
    if (!ev.target.closest('.match-multi')) closeLists();
  });
  window.addEventListener('resize', closeLists);
  document.addEventListener(
    'scroll',
    function (ev) {
      if (!(ev.target.closest && ev.target.closest('.match-multi-list'))) closeLists();
    },
    true
  );
  function toggleMiddleList() {
    openList($('addMiddleTrigger'), $('addMiddleList'), $('addMiddleList').hidden);
  }
  function toggleMiddle(value, checked) {
    if (checked) {
      if (selectedMids.indexOf(value) < 0) selectedMids.push(value);
    } else {
      selectedMids = selectedMids.filter(function (x) {
        return x !== value;
      });
    }
    $('addMiddleTrigger').innerHTML =
      (selectedMids.length ? selectedMids.length + '개 선택' : '중분류 선택') + ' <i class="ri-arrow-down-s-line"></i>';
    $('addTypeBtn').disabled = !selectedMids.length;
  }
  function typeKey(x) {
    return x.main + '|' + x.mid;
  }
  function drawTypes() {
    $('matchTypes').innerHTML = types
      .map(function (x, i) {
        return (
          '<span class="match-type ' +
          (!i ? 'base' : '') +
          '">' +
          x.main +
          ' · ' +
          x.mid +
          (i
            ? '<button type="button" aria-label="' +
              x.mid +
              ' 삭제" onclick="removeType(\'' +
              typeKey(x) +
              '\')"><i class="ri-close-line"></i></button>'
            : '') +
          '</span>'
        );
      })
      .join('');
    fillAddMain();
    popResize();
  }
  function addType() {
    var main = $('addMain').value;
    if (!main || !selectedMids.length) {
      alertMsg('재난 대분류와 중분류를 선택해 주세요.', { ico: 'wn' });
      return;
    }
    selectedMids.forEach(function (mid) {
      var v = { main: main, mid: mid };
      if (
        !types.some(function (x) {
          return typeKey(x) === typeKey(v);
        })
      )
        types.push(v);
    });
    drawTypes();
  }
  function removeType(v) {
    types = types.filter(function (x, i) {
      return !i || typeKey(x) !== v;
    });
    drawTypes();
  }
  function saveMatch() {
    var b = $('matchBefore').value.trim(),
      a = $('matchAfter').value.trim();
    if (b === '' || a === '') {
      alertMsg('발생 전·후 시간을 모두 입력해 주세요.', { ico: 'wn' });
      return;
    }
    var bv = Number(b),
      av = Number(a);
    if (!isFinite(bv) || !isFinite(av) || bv < 0 || av < 0) {
      alertMsg('발생 전·후 시간은 0 이상의 숫자로 입력해 주세요.', { ico: 'wn' });
      return;
    }
    if (!types.length) {
      alertMsg('연관 재난유형을 하나 이상 선택해 주세요.', { ico: 'wn' });
      return;
    }
    popOk('gisMatch', { before: bv, after: av, types: types, areas: areas });
  }
  drawTypes();
  drawAreas();
  return {
    addArea: typeof addArea === 'function' ? addArea : undefined,
    addType: typeof addType === 'function' ? addType : undefined,
    areaKey: typeof areaKey === 'function' ? areaKey : undefined,
    closeLists: typeof closeLists === 'function' ? closeLists : undefined,
    drawAreas: typeof drawAreas === 'function' ? drawAreas : undefined,
    drawTypes: typeof drawTypes === 'function' ? drawTypes : undefined,
    fillAddMain: typeof fillAddMain === 'function' ? fillAddMain : undefined,
    fillAddMiddle: typeof fillAddMiddle === 'function' ? fillAddMiddle : undefined,
    fillAddSgg: typeof fillAddSgg === 'function' ? fillAddSgg : undefined,
    fillAddSido: typeof fillAddSido === 'function' ? fillAddSido : undefined,
    hasArea: typeof hasArea === 'function' ? hasArea : undefined,
    openList: typeof openList === 'function' ? openList : undefined,
    placeList: typeof placeList === 'function' ? placeList : undefined,
    removeArea: typeof removeArea === 'function' ? removeArea : undefined,
    removeType: typeof removeType === 'function' ? removeType : undefined,
    saveMatch: typeof saveMatch === 'function' ? saveMatch : undefined,
    toggleMiddle: typeof toggleMiddle === 'function' ? toggleMiddle : undefined,
    toggleMiddleList: typeof toggleMiddleList === 'function' ? toggleMiddleList : undefined,
    toggleSgg: typeof toggleSgg === 'function' ? toggleSgg : undefined,
    toggleSggList: typeof toggleSggList === 'function' ? toggleSggList : undefined,
    typeKey: typeof typeKey === 'function' ? typeKey : undefined
  };
};
DAMS_POP['gis_match_cond'].names = [
  'addArea',
  'addType',
  'areaKey',
  'closeLists',
  'drawAreas',
  'drawTypes',
  'fillAddMain',
  'fillAddMiddle',
  'fillAddSgg',
  'fillAddSido',
  'hasArea',
  'openList',
  'placeList',
  'removeArea',
  'removeType',
  'saveMatch',
  'toggleMiddle',
  'toggleMiddleList',
  'toggleSgg',
  'toggleSggList',
  'typeKey'
];
