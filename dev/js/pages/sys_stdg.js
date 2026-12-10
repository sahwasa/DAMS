/* 법정동 코드관리 | 재난 예경보 통합관리시스템 */
/* 법정동 샘플(목업) — 실제 값은 행정표준코드관리시스템 법정동코드 전체자료. 좌표는 목업용 근사값.
   [법정동코드, 법정동명, 약어명, 위도, 경도, 사용여부] — 상위법정동코드·레벨은 코드에서 계산, 공간데이터 내용(경계 WKT)은 기준점 둘레 12각형(레벨별 반경: 시도 0.35 · 시군구 0.12 · 읍면동 0.03 · 리 0.012도)
   단말기 상세(plat_device_detail) 샘플 법정동코드와 맞춤. 미사용 예: 경상북도 군위군(2023-07-01 대구광역시 편입) */
/* 샘플 데이터 R0 → sys_stdg.data.js */
function lvl(cd) {
  return /0{8}$/.test(cd) ? 1 : /0{5}$/.test(cd) ? 2 : /00$/.test(cd) ? 3 : 4;
}
function upper(cd) {
  var l = lvl(cd);
  return l === 1
    ? ''
    : l === 2
      ? cd.slice(0, 2) + '00000000'
      : l === 3
        ? cd.slice(0, 5) + '00000'
        : cd.slice(0, 8) + '00';
}
var SPAN = { 1: 0.35, 2: 0.12, 3: 0.03, 4: 0.012 },
  LVN = { 1: '시도', 2: '시군구', 3: '읍면동', 4: '리' };
/* 경계 WKT(목업): 기준점 둘레 12각형, 꼭짓점마다 반경을 조금씩 흔들어 경계처럼 보이게. 경도 위도 순, 첫 점 = 끝 점 */
function wkt(la, lo, d, k) {
  var pts = [];
  for (var j = 0; j < 12; j++) {
    var a = (j / 12) * Math.PI * 2,
      rr = d * (0.75 + 0.25 * Math.abs(Math.sin(k * 7 + j * 3)));
    pts.push((lo + rr * 1.2 * Math.cos(a)).toFixed(6) + ' ' + (la + rr * Math.sin(a)).toFixed(6));
  }
  pts.push(pts[0]);
  return 'MULTIPOLYGON(((' + pts.join(', ') + ')))';
}
var BJ = R0.map(function (r, i) {
  var l = lvl(r[0]),
    d = SPAN[l];
  return {
    cd: r[0],
    up: upper(r[0]),
    nm: r[1],
    ab: r[2],
    lv: l,
    lat: r[3],
    lon: r[4],
    geom: wkt(r[3], r[4], d, i),
    reg:
      r[0].slice(0, 2) === '27' && r[0] !== '2700000000'
        ? '2023-07-01 00:10:00'
        : '2026-11-02 09:' + String(10 + (i % 40)).padStart(2, '0') + ':00',
    rgtr: 'system',
    use: r[5]
  };
});
var $ = function (s) {
    return document.querySelector(s);
  },
  F = [],
  PS = 15;
function sidoOf(b) {
  return b.nm.split(' ')[0];
}
function fillSido() {
  var s = $('#srchSido');
  s.innerHTML =
    '<option value="">전체</option>' +
    BJ.filter(function (b) {
      return b.lv === 1;
    })
      .map(function (b) {
        return '<option>' + b.nm + '</option>';
      })
      .join('');
  fillSgg();
}
function fillSgg() {
  var sd = $('#srchSido').value,
    s = $('#srchSgg');
  s.innerHTML =
    '<option value="">전체</option>' +
    BJ.filter(function (b) {
      return b.lv === 2 && sidoOf(b) === sd;
    })
      .map(function (b) {
        return '<option value="' + b.cd.slice(0, 5) + '">' + b.nm.split(' ')[1] + '</option>';
      })
      .join('');
  s.disabled = !sd;
}
function filter() {
  var sd = $('#srchSido').value,
    sg = $('#srchSgg').value,
    lv = $('#srchLvl').value,
    us = $('#srchUse').value,
    kw = $('#srchKwd').value.trim();
  F = BJ.filter(function (b) {
    return (
      (!sd || sidoOf(b) === sd) &&
      (!sg || b.cd.slice(0, 5) === sg) &&
      (!lv || b.lv === +lv) &&
      (!us || b.use === us) &&
      (!kw || b.cd.indexOf(kw) > -1 || b.nm.indexOf(kw) > -1 || b.ab.indexOf(kw) > -1)
    );
  });
  F.sort(function (a, b) {
    return a.cd < b.cd ? -1 : 1;
  });
  $('#bjdCnt').textContent = F.length;
  var p = $('#pgBtns');
  p.dataset.total = Math.max(1, Math.ceil(F.length / PS));
  p.dataset.page = 1;
  initPaging(p.parentNode);
  draw(1);
}
function c6(v) {
  return v.toFixed(6);
}
function draw(pg) {
  var s = (pg - 1) * PS,
    a = F.slice(s, s + PS);
  $('#bjdTableBody').innerHTML = a.length
    ? a
        .map(function (b, i) {
          return (
            '<tr><td>' +
            (F.length - s - i) +
            '</td><td>' +
            b.cd +
            '</td><td>' +
            (b.up || '-') +
            '</td><td class="t-l" title="' +
            b.nm +
            '">' +
            b.nm +
            '</td><td>' +
            (b.ab || '-') +
            '</td><td title="' +
            LVN[b.lv] +
            '">' +
            b.lv +
            ' (' +
            LVN[b.lv] +
            ')</td>' +
            '<td>' +
            c6(b.lat) +
            '</td><td>' +
            c6(b.lon) +
            '</td><td class="t-l" title="' +
            b.geom +
            '">' +
            b.geom.slice(0, 46) +
            '…</td>' +
            '<td title="' +
            b.reg +
            '">' +
            b.reg.slice(0, 16) +
            '</td><td>' +
            b.rgtr +
            '</td><td><span class="badge' +
            (b.use === 'Y' ? ' sc' : '') +
            '">' +
            (b.use === 'Y' ? '사용' : '미사용') +
            '</span></td></tr>'
          );
        })
        .join('')
    : '<tr class="nodata"><td colspan="12">검색된 결과가 없습니다.</td></tr>';
  if (window.mGrid)
    try {
      mGrid();
    } catch (e) {}
}
function applySize() {
  PS = +$('#pageSize').value;
  filter();
  msg('한 페이지에 ' + PS + '건씩 표시합니다.');
}
window.onPage = function (p) {
  draw(p);
};
/* TODO(API): 검색 조건(form)으로 목록 조회 API 호출 후 목록·건수·페이징 갱신 */
window.onSearch = function () {
  filter();
  return true;
};
document.getElementById('bjdSearch').addEventListener('reset', function () {
  setTimeout(function () {
    fillSgg();
    filter();
  }, 0);
});
fillSido();
filter();

function applySize() {
  var n = +document.getElementById('pageSize').value,
    c = +document.querySelector('.sub-head .cnt b').textContent.replace(/,/g, ''),
    p = document.querySelector('.paging');
  p.dataset.total = Math.max(1, Math.ceil(c / n));
  p.dataset.page = 1;
  initPaging(p.parentNode);
  msg('페이지당 ' + n + '건으로 목록을 조회하였습니다.');
}
