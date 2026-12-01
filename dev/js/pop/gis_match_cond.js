/* gis_match_cond (화면정의서 UI-DA01-004-P02) 연관 발령 변경 — openPop()이 열 때마다 실행(location = 팝업 주소의 쿼리, dlg = 팝업 dialog) */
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
  $('matchArea').value = Q.get('area') || 'event';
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
  function toggleMiddleList() {
    var list = $('addMiddleList'),
      open = list.hidden;
    list.hidden = !open;
    $('addMiddleTrigger').setAttribute('aria-expanded', String(open));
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
    popOk('gisMatch', { before: bv, after: av, types: types, area: $('matchArea').value });
  }
  drawTypes();
  return {
    addType: typeof addType === 'function' ? addType : undefined,
    drawTypes: typeof drawTypes === 'function' ? drawTypes : undefined,
    fillAddMain: typeof fillAddMain === 'function' ? fillAddMain : undefined,
    fillAddMiddle: typeof fillAddMiddle === 'function' ? fillAddMiddle : undefined,
    removeType: typeof removeType === 'function' ? removeType : undefined,
    saveMatch: typeof saveMatch === 'function' ? saveMatch : undefined,
    toggleMiddle: typeof toggleMiddle === 'function' ? toggleMiddle : undefined,
    toggleMiddleList: typeof toggleMiddleList === 'function' ? toggleMiddleList : undefined,
    typeKey: typeof typeKey === 'function' ? typeKey : undefined
  };
};
DAMS_POP['gis_match_cond'].names = [
  'addType',
  'drawTypes',
  'fillAddMain',
  'fillAddMiddle',
  'removeType',
  'saveMatch',
  'toggleMiddle',
  'toggleMiddleList',
  'typeKey'
];
