/* 연계현황 모니터링 | 재난 예경보 통합관리시스템 */
document.querySelector('.page-head').appendChild(document.getElementById('headBtns'));
var T = new Date(),
  timer = null;
function p2(n) {
  return String(n).padStart(2, '0');
}
function refreshDashboard() {
  T = new Date(T.getTime() + 30000);
  drawNdms();
  document.getElementById('lastUpdateTime').textContent =
    T.getFullYear() +
    '-' +
    p2(T.getMonth() + 1) +
    '-' +
    p2(T.getDate()) +
    ' ' +
    p2(T.getHours()) +
    ':' +
    p2(T.getMinutes()) +
    ':' +
    p2(T.getSeconds());
  msg('연계현황을 갱신하였습니다. (' + document.getElementById('lastUpdateTime').textContent + ')');
}
function setAuto(on) {
  clearInterval(timer);
  timer = on ? setInterval(refreshDashboard, 30000) : null;
  msg(on ? '자동갱신을 시작합니다. (30초 주기)' : '자동갱신을 중지하였습니다.');
}
/* 연계기관 데이터(계정관리 등록 10개 기관, 직제순): [기관, 세션 ok|dg(정상/끊김), 금일 발령, 제원정보 최종 수신시각, 전체 단말기, 수신 단말기, 연결, 끊김, 전일대비 증감, 상태정보 최종 수신시각] — 단말기현황(394/387/7)과 맞춤 */
/* 샘플 데이터 SD → warn_monitor.data.js */
/* 제원정보 전일 대비 변동(신규·제외 대수) — 표의 '전일대비 증감'(순증감) = 신규 − 제외 */
/* 상태정보 직전 수신(1시간 전) 대비 새로 끊긴 단말기 수 */
var CHG = {
  '전남광주 함평군': [1, 0],
  울산광역시: [2, 1],
  '경기 안성시': [0, 1],
  '충북 청주시': [1, 1],
  '충남 공주시': [0, 2]
};
var ST = { ok: ['정상', 'sc'], dg: ['끊김', 'dg'] };
/* 시도 통합플랫폼 하위 시군구 단말기(2026-12-17): 시군구에 자체 플랫폼이 없으면 시군구 담당자가 시도 플랫폼으로 발령 → 발령 건수는 시도(본청)로 집계,
   단말기는 법정동 코드로 시군구 구분 — [시군구, 전체 단말기, 수신 단말기, 연결, 끊김, 전일대비 증감], 합 = 시도 행. 전일대비 신규·제외는 SGC */
var SGT = {
  울산광역시: [
    ['중구', 14, 14, 14, 0, '0'],
    ['남구', 20, 20, 19, 1, '0'],
    ['동구', 18, 18, 18, 0, '+1'],
    ['북구', 16, 16, 15, 1, '0'],
    ['울주군', 28, 28, 27, 1, '0']
  ]
};
var SGC = { '울산광역시 동구': [1, 0], '울산광역시 울주군': [1, 1] },
  OPEN = {};
function sgToggle(e, k) {
  e.stopPropagation();
  OPEN[k] = !OPEN[k];
  drawTerm();
}
/* 금일 발령 상세(시도 → 하위 시군구): 시도 통합플랫폼은 본청 + 관할 시군구 발령, 시군구 통합플랫폼은 해당 시군구 발령 — 직제순 */
var ISS = {
  울산광역시: [
    ['본청', 2],
    ['중구', 1],
    ['남구', 2],
    ['동구', 1],
    ['북구', 0],
    ['울주군', 1]
  ]
};
function orgTip(e, i) {
  e.stopPropagation();
  var old = document.getElementById('orgTip'),
    d = SD[i];
  if (old) {
    old.remove();
    if (old.dataset.i == i) return;
  }
  var nm = d[0].replace(/청$/, ''),
    w = nm.split(' '),
    sd = w[0],
    sg = w.slice(1).join(' '),
    SDN = {
      서울특별시: '서울특별시',
      대구: '대구광역시',
      울산광역시: '울산광역시',
      경기: '경기도',
      강원: '강원특별자치도',
      충북: '충청북도',
      충남: '충청남도',
      전남광주: '전남광주통합특별시'
    },
    rows = ISS[d[0]] || [[sg, d[2]]],
    full = SDN[sd] || sd,
    t = document.createElement('div'),
    w2 = rows.length > 8,
    cell = function (r) {
      return (
        '<th' +
        (r[1] ? '' : ' class="z"') +
        '><i class="ri-corner-down-right-line"></i>' +
        r[0] +
        '</th><td' +
        (r[1] ? '' : ' class="z"') +
        '>' +
        r[1] +
        '건</td>'
      );
    };
  t.className = 'layer org-tip' + (w2 ? ' w2' : '');
  t.id = 'orgTip';
  t.dataset.i = i;
  t.innerHTML =
    '<div class="layer-h">' +
    nm +
    ' 금일 발령 <b class="c-pri">' +
    d[2] +
    '</b>건<button type="button" class="close" title="닫기" onclick="this.closest(\'.org-tip\').remove()"><i class="ri-close-line"></i></button></div>' +
    '<p class="ot-sd">' +
    (ISS[d[0]] ? '시도 통합플랫폼 — 본청 + 관할 시군구 발령' : '시군구 통합플랫폼 — 해당 시군구 발령') +
    '</p><table class="ot-t">' +
    (w2 ? '<colgroup><col class="c-nm"><col class="c-v"><col class="c-nm"><col class="c-v"></colgroup>' : '') +
    '<tbody>' +
    '<tr class="p"><th' +
    (w2 ? ' colspan="3"' : '') +
    '>' +
    full +
    '</th><td>' +
    d[2] +
    '건</td></tr>' +
    (w2
      ? rows
          .reduce(function (a, r, k) {
            if (k % 2 === 0) a.push([r]);
            else a[a.length - 1].push(r);
            return a;
          }, [])
          .map(function (pr) {
            return '<tr>' + pr.map(cell).join('') + (pr.length < 2 ? '<th></th><td></td>' : '') + '</tr>';
          })
          .join('')
      : rows
          .map(function (r) {
            return '<tr' + (r[1] ? '' : ' class="z"') + '>' + cell(r) + '</tr>';
          })
          .join('')) +
    '</tbody></table>';
  document.body.appendChild(t);
  var r = e.currentTarget.getBoundingClientRect();
  t.style.left = Math.min(innerWidth - t.offsetWidth - 8, r.left + scrollX) + 'px';
  var top = r.bottom + 6;
  if (top + t.offsetHeight > innerHeight - 8) top = Math.max(8, innerHeight - 8 - t.offsetHeight);
  t.style.top = top + scrollY + 'px';
}
document.addEventListener('click', function (e) {
  var t = document.getElementById('orgTip');
  if (t && !t.contains(e.target)) t.remove();
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    var t = document.getElementById('orgTip');
    t && t.remove();
  }
});
/* 재난정보 연계현황(2026-12-01 종류 확정: 기상특보·홍수 예경보·산불·산사태 예보·지진 5종): 연계로 받는 재난정보 데이터(NDMS 직접 수신 대신 우회 수신 예정, 2026-12-01) 종류 — [데이터, 제공기관, 연계주기, 주기(초, 최종 수신시각 계산용 — 0이면 매일 정해진 시각), 매일 수신시각, 상태 ok 정상|wn 지연|no 수신 없음(수신 이력 없음)|na 미지원(연계 미지원), 2026-12-18 운영 화면 기준 추가 — ok|wn(지연)] — ref/데이터셋연계현황표_20261116.xlsx */
var NDMS = [
  ['기상특보', '기상청', '10분', 600, '', 'ok'],
  ['홍수 예경보', '홍수통제소', '10초', 10, '', 'wn'],
  ['산불', '산림청', '1분', 60, '', 'no'],
  ['산사태 예보', '산림청', '1일', 0, '02:40:00', 'na'],
  ['지진', '기상청', '10초', 10, '', 'na']
];
function ndmsTm(d) {
  if (!d[3]) return d[4];
  var t = new Date(T.getTime() - (d[5] === 'wn' ? d[3] * 3 : 0)),
    q = d[3] * 1000;
  t = new Date(Math.floor(t.getTime() / q) * q + ((d[3] % 7) + 2) * 1000);
  return p2(t.getHours()) + ':' + p2(t.getMinutes()) + ':' + p2(t.getSeconds());
}
var NST = {
  ok: ['정상', 'sc', ''],
  wn: ['지연', 'wn', ' · 수신 지연(연계주기 2회 이상 미수신)'],
  no: ['수신 없음', 'nr', ' · 수신 이력 없음'],
  na: ['미지원', 'nr', ' · 연계 미지원']
};
function ndmsHas(d) {
  return d[5] === 'ok' || d[5] === 'wn';
}
function drawNdms() {
  document.getElementById('monNdms').innerHTML = NDMS.map(function (d) {
    var st = NST[d[5]];
    return (
      '<li class="' +
      d[5] +
      '" title="' +
      d[0] +
      ' — 제공: ' +
      d[1] +
      ' · 연계주기: ' +
      d[2] +
      st[2] +
      '"><i class="dot"></i><div class="nm"><b>' +
      d[0] +
      '</b><small>' +
      d[1] +
      ' · ' +
      d[2] +
      ' 주기</small></div><div class="rt"><span class="badge ' +
      st[1] +
      '">' +
      st[0] +
      '</span><span class="tm" title="최종 수신시각">' +
      (ndmsHas(d) ? ndmsTm(d) : '-') +
      '</span></div></li>'
    );
  }).join('');
  var has = NDMS.filter(ndmsHas).length;
  document.getElementById('ndmsSum').innerHTML =
    '<span>수신 이력<b class="c-sc">' +
    has +
    '</b></span><span>데이터 <b class="c-pri">' +
    NDMS.length +
    '</b>종</span>';
}
/* 연계기관 현황(세션·금일 발령 + 단말기 상태정보·제원정보 통합) */
/* 최종 수신 일시: 한 줄 YYYY-MM-DD HH:MM(초는 title), 현재 시각보다 늦은 시각이면 전날(2026-12-01) */
function rcvTm(tm) {
  var d = new Date(T.getTime()),
    n = p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds());
  if (tm > n) d.setDate(d.getDate() - 1);
  return (
    '<span class="rcv-tm" title="' +
    dt(d.getTime()).slice(0, 10) +
    ' ' +
    tm +
    '">' +
    dt(d.getTime()).slice(0, 10) +
    ' ' +
    tm.slice(0, 5) +
    '</span>'
  );
}
function drawTerm() {
  var t = [0, 0, 0, 0];
  document.querySelector('#rcvTerminal tbody').innerHTML = SD.map(function (d) {
    t[0] += d[4];
    t[1] += d[5];
    t[2] += d[6];
    t[3] += d[7];
    var c = CHG[d[0]] || [0, 0],
      dv =
        d[8] === '0' ? '' : ' <span class="rcv-dv ' + (d[8][0] === '+' ? 'c-sc' : 'c-dg') + '">(' + d[8] + ')</span>';
    var tt = c[0] || c[1] ? ' title="전일대비 신규 ' + c[0] + ' · 제외 ' + c[1] + '"' : '';
    var sg = SGT[d[0]],
      op = sg && OPEN[d[0]],
      nm = d[0].replace(/청$/, ''),
      nmc = sg
        ? '<button type="button" class="sg-tg" aria-expanded="' +
          !!op +
          '" title="시군구별 단말기 ' +
          (op ? '접기' : '펼치기') +
          ' (' +
          sg.length +
          '곳)" onclick="sgToggle(event,\'' +
          d[0] +
          '\')"><i class="ri-arrow-' +
          (op ? 'down' : 'right') +
          '-s-line"></i>' +
          nm +
          '</button>'
        : nm,
      sub = op
        ? sg
            .map(function (g) {
              var c2 = SGC[d[0] + ' ' + g[0]] || [0, 0],
                dv2 =
                  g[5] === '0'
                    ? ''
                    : ' <span class="rcv-dv ' + (g[5][0] === '+' ? 'c-sc' : 'c-dg') + '">(' + g[5] + ')</span>',
                tt2 = c2[0] || c2[1] ? ' title="전일대비 신규 ' + c2[0] + ' · 제외 ' + c2[1] + '"' : '';
              return (
                '<tr class="sg-row' +
                (d[1] === 'dg' ? ' ng' : '') +
                '"><td class="t-l"><i class="ri-corner-down-right-line"></i>' +
                g[0] +
                '</td><td class="c-dis" title="시도 통합플랫폼 세션">-</td><td class="c-dis" title="발령은 시도(본청) 건수로 집계">-</td><td class="c-dis">' +
                rcvTm(d[3]) +
                '</td><td class="t-r"' +
                tt2 +
                '>' +
                g[2] +
                dv2 +
                '</td><td class="t-r">' +
                g[3] +
                '</td><td class="t-r' +
                (g[4] ? ' c-dg' : '') +
                '">' +
                g[4] +
                '</td><td class="c-dis">' +
                rcvTm(d[9]) +
                '</td></tr>'
              );
            })
            .join('')
        : '';
    return (
      '<tr' +
      (d[1] === 'dg' ? ' class="ng"' : '') +
      (sg ? ' data-sd' : '') +
      '><td class="t-l">' +
      nmc +
      '</td><td><span class="badge ' +
      ST[d[1]][1] +
      '">' +
      ST[d[1]][0] +
      '</span></td><td><button type="button" class="mon-n" title="시도·시군구별 발령 건수 보기" onclick="orgTip(event,' +
      SD.indexOf(d) +
      ')"><b>' +
      d[2] +
      '</b>건</button></td><td>' +
      rcvTm(d[3]) +
      '</td><td class="t-r"' +
      tt +
      '>' +
      d[5] +
      dv +
      '</td><td class="t-r">' +
      d[6] +
      '</td><td class="t-r' +
      (d[7] ? ' c-dg' : '') +
      '">' +
      d[7] +
      '</td><td' +
      (d[1] === 'dg' ? ' class="c-dg"' : '') +
      '>' +
      rcvTm(d[9]) +
      '</td></tr>' +
      sub
    );
  }).join('');
  var ok = SD.filter(function (d) {
      return d[1] === 'ok';
    }).length,
    is = SD.reduce(function (a, d) {
      return a + d[2];
    }, 0);
  document.getElementById('termCnt').innerHTML = '기관<b>' + SD.length + '</b>곳 / 단말기<b>' + t[0] + '</b>대';
  document.getElementById('sumSes').innerHTML =
    '<span class="c-sc">' +
    ok +
    '</span>' +
    (SD.length - ok ? ' · <span class="c-dg">' + (SD.length - ok) + '</span>' : '');
  document.getElementById('sumIss').textContent = is + '건';
  document.getElementById('sumCon').textContent = t[2];
  document.getElementById('sumBad').innerHTML = t[3] ? '<span class="c-dg">' + t[3] + '</span>' : '0';
  document.getElementById('sumRcv').textContent = t[1];
}
/* 금일 수신 현황(재난정보·발령정보 통합, 최신순) */
/* 샘플 데이터 FEED·FK → warn_monitor.data.js */
/* (2026-11-19 국장 보고 시연) 시각은 현재 시각 기준, 금일 수신 현황은 시연 상황(js/scn-data.js)과 같은 재난·발령. E(연계 장애) 부여 시 서울특별시 끊김 */
var HH = p2(T.getHours()),
  HM = p2(Math.max(0, T.getHours() - 1));
SD.forEach(function (d) {
  d[9] = HH + d[9].slice(2);
});
function scnApply() {
  var e = SCN.on('E'),
    x = SD.filter(function (d) {
      return d[0] === '강원 철원군';
    })[0];
  x[1] = e ? 'dg' : 'ok';
  if (e) x[9] = HM + x[9].slice(2);
  var d = scnData(),
    f = [],
    ts = function (x) {
      return x.slice(11, 19);
    };
  d.ev.forEach(function (x) {
    f.push([
      x.tm.slice(11, 16) + ':' + p2((x.tm.charCodeAt(15) * 7) % 60),
      'occur',
      x.tit.replace(/\s*\(.*\)$/, ''),
      x.tm.slice(11, 16) + ' ' + (x.ev === 'EQW' ? '발생' : '발표')
    ]);
  });
  Object.keys(d.is).forEach(function (k) {
    var i = d.is[k];
    if (HIST[k] || i.tm.slice(0, 10) !== scnDay()) return;
    f.push([ts(i.tm), 'issue', i.tit, '발령 ' + ts(i.tm), org2(i)]);
  });
  f.sort(function (a, b) {
    return a[0] < b[0] ? 1 : -1;
  });
  var low = f.length ? f[f.length - 1][0] : '99';
  FEED = f.concat(
    FEED0.filter(function (x) {
      return x[0] < low && !/포항|울산 동구·북구 강풍/.test(x[2]);
    })
  );
}
function scnDay() {
  return dt(Date.now()).slice(0, 10);
}
function org2(i) {
  var n = i.rg[0].split(' ');
  return /^(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남광주|전남|경북|경남|제주)$/.test(n[0])
    ? n[0] + ' ' + i.sgg
    : (SHN[i.sido] || '') + ' ' + i.sgg;
}
var FEED0 = FEED.slice();
scnApply();
document.getElementById('lastUpdateTime').textContent = dt(Date.now(), 1);
window.onScnFire = function (k) {
  if (k !== 'E') return;
  scnApply();
  drawNdms();
  drawTerm();
  drawFeed();
  kpi();
  refreshDashboard();
};
function feedTab(b, k) {
  FK = k;
  [].forEach.call(document.querySelectorAll('#feedTab li'), function (l) {
    l.classList.toggle('on', l.contains(b));
  });
  drawFeed();
}
/* 재난정보 출처(연계 수신 원천): 기상특보·지진/지진해일=기상청, 산사태·산불=산림청, 홍수예보=발표기관명(권역별 홍수통제소, dams_if.tb_flod_frcst_trn.prsntn_inst_nm — 수신 여부 확인 필요) */
var FSRC = {
  '15:00:31': '낙동강홍수통제소',
  '09:30:29': '금강홍수통제소',
  '03:30:33': '한강홍수통제소',
  '14:20:27': '산림청',
  '08:50:35': '산림청'
};
function drawFeed() {
  var a = FEED.filter(function (f) {
    return !FK || f[1] === FK;
  });
  document.getElementById('monFeed').innerHTML = a
    .map(function (f) {
      var o = f[1] === 'occur';
      return (
        '<li class="' +
        (o ? 'oc' : 'is') +
        '" onclick="location.href=\'' +
        (o ? 'warn_occur' : 'warn_issue') +
        '.html\'"><time>' +
        f[0] +
        '</time><span class="tl-k">' +
        (o ? '재난정보' : '발령정보') +
        '</span>' +
        '<span class="tl-src">' +
        (o ? '출처: ' + (FSRC[f[0]] || '기상청') : '발령기관: ' + f[4]) +
        '</span>' +
        '<p>' +
        f[2] +
        '<em>' +
        f[3] +
        '</em></p></li>'
      );
    })
    .join('');
  var n = FEED.filter(function (f) {
    return f[1] === 'occur';
  }).length;
  document.getElementById('feedCnt').innerHTML =
    '재난정보<b>' + n + '</b>건 / 발령정보<b>' + (FEED.length - n) + '</b>건';
}
/* 종합 상태 */
function kpi() {
  var nHas = NDMS.filter(ndmsHas).length,
    nW = NDMS.filter(function (d) {
      return d[5] === 'wn';
    }),
    nLate = nW
      .map(function (d) {
        return d[0];
      })
      .join(', '),
    N = SD.length,
    ok = SD.filter(function (d) {
      return d[1] === 'ok';
    }).length,
    nO = FEED.filter(function (f) {
      return f[1] === 'occur';
    }).length,
    dev = SD.reduce(function (a, d) {
      return a + d[4];
    }, 0),
    rcv = SD.reduce(function (a, d) {
      return a + (d[1] === 'ok' ? d[5] : 0);
    }, 0),
    bad = SD.reduce(function (a, d) {
      return a + d[7];
    }, 0),
    con = SD.reduce(function (a, d) {
      return a + d[6];
    }, 0),
    dd = SD.reduce(function (a, d) {
      return a + +d[8];
    }, 0),
    nw = 0,
    dl = 0,
    lt = SD.filter(function (d) {
      return d[1] !== 'ok';
    }),
    late = lt.length,
    lateNm = lt
      .map(function (d) {
        return d[0];
      })
      .join(', ');
  Object.keys(CHG).forEach(function (k) {
    nw += CHG[k][0];
    dl += CHG[k][1];
  });
  document.getElementById('monKpi').innerHTML =
    '<div class="' +
    (nW.length ? 'wn' : '') +
    '"><dl><dt>재난정보 연계현황</dt><dd title="재난정보 데이터 ' +
    NDMS.length +
    '종 중 수신 이력 있는 데이터 ' +
    nHas +
    '종' +
    (nLate ? ' · 지연: ' + nLate : '') +
    '">' +
    nHas +
    '<small>/ ' +
    NDMS.length +
    '</small></dd><dd class="s">수신 이력 있는 데이터' +
    (nLate ? ' · <span class="c-wn">지연 ' + nW.length + '</span>' : '') +
    '</dd></dl></div>' +
    '<div class="' +
    (ok < N ? 'dg' : '') +
    '"><dl><dt>연계기관 연결상태</dt><dd>' +
    ok +
    '<small>/ ' +
    N +
    '</small></dd><dd class="s">' +
    (N - ok ? '<span class="c-dg">끊김 ' + (N - ok) + '</span>' : '전 기관 정상') +
    '</dd></dl></div>' +
    '<div class="' +
    (bad ? 'dg' : '') +
    '"><dl><dt>단말기 상태정보</dt><dd' +
    (late ? ' title="상태정보(1시간 1회) 수신이 늦은 기관: ' + lateNm + '"' : '') +
    '><small>끊김</small> ' +
    bad +
    '<small>대</small></dd></dl></div>' +
    '<div><dl><dt>단말기 제원정보</dt><dd title="전일 대비 제원정보 변동 단말기(연계기관 합계)' +
    (nw + dl ? ' · 순증감 ' + (nw - dl > 0 ? '+' : '') + (nw - dl) + '대' : '') +
    '"><small>신규</small> ' +
    nw +
    ' <small>· 제외</small> ' +
    dl +
    '<small>대</small></dd></dl></div>' +
    '<div class="in"><dl><dt>금일 재난정보 수신</dt><dd>' +
    nO +
    '<small>건</small></dd><dd class="s">최근 ' +
    (FEED.filter(function (f) {
      return f[1] === 'occur';
    })[0] || ['--:--'])[0].slice(0, 5) +
    '</dd></dl></div>' +
    '<div class="in"><dl><dt>금일 재난발령 수신</dt><dd>' +
    (FEED.length - nO) +
    '<small>건</small></dd><dd class="s">최근 ' +
    (FEED.filter(function (f) {
      return f[1] === 'issue';
    })[0] || ['--:--'])[0].slice(0, 5) +
    '</dd></dl></div>';
}
kpi();
drawNdms();
drawFeed();
drawTerm();

timer = setInterval(refreshDashboard, 30000);
/* 장애 알림(SFR-04): 시각(배너) + 청각(경고음) — 목업은 화면 진입 1초 후 1회 */
/* 장애 알림은 시연 상황 E(Shift+N)로 발생 — 화면 진입 시 자동 알림 삭제(2026-11-19) */
refreshDashboard = (function (f) {
  return function () {
    T = new Date(Date.now() - 30000);
    f();
  };
})(refreshDashboard);
