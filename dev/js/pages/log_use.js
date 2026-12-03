/* 메뉴접근이력 | 재난 예경보 통합관리시스템 */
var TOTAL = 1284,
  P = 'use';
function setCnt(n, pages) {
  document.getElementById(P + 'Cnt').textContent = n.toLocaleString();
  var g = document.getElementById(P + 'Pg');
  g.dataset.total = pages;
  g.dataset.page = 1;
  initPaging(g.parentNode);
}
function pages(n) {
  return Math.max(1, Math.ceil(n / +document.getElementById(P + 'Size').value));
}
/* TODO(API): 검색 조건(form)으로 목록 조회 API 호출 후 목록·건수·페이징 갱신 */
window.onSearch = function (f) {
  var st = f.searchType,
    w = f.srchWrd;
  if (st) w.dataset.f = st.value; /* 검색어 유형 = 비교할 열 */
  var ss = [].slice.call(f.querySelectorAll('[data-f]')),
    tb = document.querySelector('.grid tbody'),
    n = 0,
    on = ss.some(function (s) {
      return s.value.trim();
    });
  tb.querySelectorAll('tr:not(.nodata)').forEach(function (tr) {
    var ok = ss.every(function (s) {
      var v = String(s.dataset.f)
          .split(',')
          .map(function (c) {
            return tr.cells[+c].textContent.trim();
          })
          .join(' '),
        x = s.value.trim();
      return !x || (s.tagName === 'INPUT' ? v.indexOf(x) > -1 : v === x);
    });
    tr.hidden = !ok;
    if (ok) n++;
  });
  tb.querySelector('.nodata').hidden = n > 0;
  if (on) setCnt(n, 1);
  else setCnt(TOTAL, pages(TOTAL));
  msg(n ? '조회가 완료되었습니다.' : '검색된 결과가 없습니다.');
  return false;
};
document.querySelector('.sch-box').addEventListener('reset', function () {
  setTimeout(function () {
    document.querySelectorAll('.grid tbody tr').forEach(function (tr) {
      tr.hidden = tr.classList.contains('nodata');
    });
    setCnt(TOTAL, pages(TOTAL));
  });
});
function applySize(p) {
  var s = +document.getElementById(P + 'Size').value,
    c = +document.getElementById(P + 'Cnt').textContent.replace(/,/g, '');
  setCnt(c, Math.max(1, Math.ceil(c / s)));
  msg('페이지당 ' + s + '건으로 목록을 조회하였습니다.');
}
