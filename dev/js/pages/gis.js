/* GIS상황판 | 재난 예경보 통합관리시스템 */
/* ---------- 샘플 데이터 ---------- */
/* 재난 우선순위(priority 0~4, 2026-12-10) → [이름, 색, 배지] — 0·1 파랑 / 2 노랑 / 3·4 빨강 */
var LV = {
  0: ['테스트', '#3b82f6', 'in'],
  1: ['관심', '#3b82f6', 'in'],
  2: ['주의', '#eab308', 'wn'],
  3: ['경계', '#ef4444', 'dg'],
  4: ['심각', '#ef4444', 'dg']
};
function hzi(lv, ic, cls, alt) {
  return (
    '<i class="hz-ico lv-' +
    lv +
    (cls ? ' ' + cls : '') +
    '"><img src="' +
    hz(ic || 'default') +
    '" alt="' +
    (alt || '') +
    '" onerror="this.onerror=null;this.src=\'images/hazard_icon/default.png\'"></i>'
  );
}
var MD = {
  VNO: ['자동음성통보', 'ri-volume-up-line', '음성경보사이렌', 1200],
  LDB: ['재해문자전광판(지자체)', 'ri-tv-2-line', '전광판', 0],
  CDB: ['재해문자전광판(행안부)', 'ri-tv-2-line', '재해문자전광판', 0],
  VBS: ['마을방송', 'ri-broadcast-line', '마을방송', 800],
  RAS: ['자동우량경보', 'ri-rainy-line', '우량경보', 800],
  BIS: ['버스정보시스템', 'ri-bus-line', '버스정보안내기', 0]
};
/* 단말기 발령 실패사유(샘플) */
var FR = [
  '응답시간 초과(Timeout)',
  '단말기 통신 장애',
  '전광판 표출 오류',
  '음성 송출 실패(앰프 이상)',
  '전원 차단',
  '인증 실패(키 불일치)'
];
var RS = { s: ['성공', 'sc', '#008a1e'], f: ['실패', 'dg', '#eb003b'], n: ['미수신', '', '#8e8e8e'] };
var CAT = {
  자연재난: ['호우', '강풍', '지진', '대설', '태풍', '건조', '풍랑', '한파'],
  사회재난: ['산불', '미세먼지', '화재']
};
var SGG = {}; /* 발령 데이터의 시도·시군구로 채움(initSel) */
/* 시연 데이터·시각: js/scn-data.js (scnData) */
var EV, IS, LOCAL, EVM;
var GIS = document.querySelector('.gis');
var S = {
  ly: { lk: false, nc: true, un: false },
  tab: 'occur',
  ev: null,
  is: null,
  match: null,
  mode: 1,
  rng: true,
  media: {},
  lg: { hz: !matchMedia('(max-width:767px)').matches, dv: !matchMedia('(max-width:767px)').matches },
  evList: [],
  mList: [],
  lList: [],
  dv: [],
  dsel: null
};

/* ---------- 유틸 ---------- */
function $(id) {
  return document.getElementById(id);
}
function hz(ic) {
  return 'images/hazard_icon/' + ic + '.png';
}
/* 발령 주체 표시명: '울산 동구 통합플랫폼' → '울산 동구', '행정안전부 재해문자전광판' → '행정안전부' */
function org(i) {
  var n = i.sys.replace(/\s*(통합플랫폼|재해문자전광판)$/, '');
  return /^(행정안전부|서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남광주|전남|경북|경남|제주)/.test(
    n
  )
    ? n
    : (SH[i.sido] ? SH[i.sido] + ' ' : '') + n;
}
function tot(i) {
  return i.md.reduce(
    function (a, m) {
      return [a[0] + m[1], a[1] + m[2], a[2] + m[3], a[3] + m[4]];
    },
    [0, 0, 0, 0]
  );
}
function chips(a, n) {
  return (
    '<div class="chips">' +
    a
      .slice(0, n)
      .map(function (t) {
        return '<span>' + t + '</span>';
      })
      .join('') +
    (a.length > n
      ? '<button type="button" data-more="' +
        a.slice(n).join('|') +
        '" title="발령지역 더보기">+' +
        (a.length - n) +
        '</button>'
      : '') +
    '</div>'
  );
}
function sh(nm) {
  return nm.replace(/^(\S+)\s/, '');
}

/* ---------- 목록 ---------- */
function evCard(e) {
  var l = LV[e.lv];
  return (
    '<li class="gis-card' +
    (S.ev === e.id ? ' on' : '') +
    '" data-ev="' +
    e.id +
    '"><div class="gc-h"><span class="badge ' +
    l[2] +
    '">' +
    e.c.join(' &gt; ') +
    '</span><span>' +
    e.tm +
    '</span><span class="r">연관 발령 <b class="c-pri">' +
    e.iss.length +
    '</b>건</span></div><div class="gc-t">' +
    hzi(e.lv, e.ic, 's', e.c[1]) +
    '<span title="' +
    e.tit +
    '">' +
    e.tit +
    '</span></div>' +
    eqTxt(e) +
    chips(e.rg, 3) +
    '</li>'
  );
}
/* 지진 상세(연동 가이드라인 v1.5.3 지진 파라미터 Magnitude·Latitude·Longitude·Location·Depth) */
function eqTxt(e) {
  var q = e.eq;
  return q && e.epi
    ? '<div class="gc-eq" title="발생위치: ' +
        q.loc +
        '">규모 <b>' +
        q.mag.toFixed(1) +
        '</b> · 깊이 ' +
        q.dep +
        'km · 북위 ' +
        e.epi[1].toFixed(2) +
        '° 동경 ' +
        e.epi[0].toFixed(2) +
        '°</div>'
    : '';
}
function isCard(id) {
  var i = IS[id],
    t = tot(i),
    on = S.is === id;
  return (
    '<li class="gis-card' +
    (on ? ' on' : '') +
    '" data-iss="' +
    id +
    '"><div class="gc-h"><span class="badge ' +
    LV[i.lv][2] +
    '" title="' +
    i.sys +
    '">' +
    org(i) +
    '</span><span class="r">' +
    i.tm.slice(0, 16) +
    '</span></div><div class="gc-t">' +
    hzi(i.lv, i.ic, 's') +
    '<span title="' +
    i.tit +
    '">' +
    i.tit +
    '</span></div>' +
    chips(i.rg, 2) +
    '<div class="gc-f">전체 <b>' +
    t[0] +
    '</b><span class="c-sc">성공 <b>' +
    t[1] +
    '</b></span><span class="c-dg">실패 <b>' +
    t[2] +
    '</b></span><span class="na">미수신 <b>' +
    t[3] +
    '</b></span>' +
    ('<button type="button" class="btn s btn-line gc-dtl" onclick="event.stopPropagation();openIssue(\'' +
      id +
      '\')"><i class="ri-file-list-3-line"></i>상세보기</button>') +
    '</div>' +
    (on ? isDetail(i) : '') +
    '</li>'
  );
}
/* 지방정부발령 [상세보기] → 재난발령 상세 팝업(재난발령현황 하단 상세와 같은 내용, GIS·이미지 제외) */
var IC = {
  CW: ['자연재난', '한파'],
  HW: ['자연재난', '강풍'],
  HR: ['자연재난', '호우'],
  MF: ['사회재난', '산불'],
  EQ: ['자연재난', '지진'],
  HS: ['자연재난', '대설']
};
function openIssue(id) {
  var i = IS[id],
    hh = HZ[i.ev],
    c = hh ? [hh[3], hh[4]] : IC[String(i.ic).replace(/^\w+_/, '')] || ['자연재난', ''],
    nm = (i.tit.match(/^\[([^\]]+)\]/) || [0, ''])[1],
    o = {
      sys: i.sys,
      org: org(i),
      cat: c[0] + ' > ' + c[1] + (nm ? ' > ' + nm : ''),
      tit: i.tit.replace(/^\[[^\]]+\]\s*/, ''),
      tm: i.tm,
      end: i.end,
      rg: i.rg.join(', '),
      md: i.md
        .map(function (m) {
          return m.join(':');
        })
        .join(','),
      pl: i.pl.join(',')
    };
  openPop('pop/gis_issue_detail.html?' + new URLSearchParams(o).toString(), 900);
}
function isDetail(i) {
  return (
    '<div class="gc-d"><dl><dt>발령시각</dt><dd>' +
    i.tm +
    '</dd><dt>종료시각</dt><dd>' +
    i.end +
    '</dd><dt>발령지역</dt><dd>' +
    i.rg.join(', ') +
    '</dd></dl><table class="grid mini"><colgroup><col><col class="u-w44px"><col class="u-w44px"><col class="u-w44px"><col class="u-w50px"></colgroup><thead><tr><th>매체구분</th><th>전체</th><th>성공</th><th>실패</th><th>미수신</th></tr></thead><tbody>' +
    i.md
      .map(function (m) {
        return (
          '<tr><td class="t-l" title="' +
          MD[m[0]][0] +
          '">' +
          MD[m[0]][0] +
          '</td><td class="t-r">' +
          m[1] +
          '</td><td class="t-r">' +
          m[2] +
          '</td><td class="t-r">' +
          m[3] +
          '</td><td class="t-r">' +
          m[4] +
          '</td></tr>'
        );
      })
      .join('') +
    '</tbody></table></div>'
  );
}
function drawOccur() {
  $('gisDisasterList').innerHTML =
    S.evList.map(evCard).join('') || '<li class="gis-empty">검색된 결과가 없습니다.</li>';
  $('cntOccur').textContent = S.evList.length;
}
var SEEN = {};
function matchConditionText() {
  if (!S.ev) return '';
  var e = EVM[S.ev],
    m = S.match || { before: 3, after: 3, types: [{ main: e.c[0], mid: e.c[1] }], areas: [] };
  return (
    '발생시각 -' +
    m.before +
    '시간 / +' +
    m.after +
    '시간 · ' +
    m.types
      .map(function (x) {
        return x.main + ' > ' + x.mid;
      })
      .join(', ') +
    ' · 발생지역' +
    ((m.areas || []).length
      ? ' + ' +
        m.areas
          .map(function (x) {
            return regionShort(x.sido) + ' ' + (x.sgg || '전체');
          })
          .join(', ')
      : '')
  );
}
function drawMatch() {
  $('gisResultList').innerHTML =
    S.mList
      .map(function (k) {
        var h = isCard(k);
        if (SEEN[S.ev] && !SEEN[S.ev][k]) h = h.replace('class="gis-card', 'class="gis-card new');
        return h;
      })
      .join('') ||
    '<li class="gis-empty">연관된 재난발령이 없습니다.' +
      (S.ev && !EVM[S.ev].iss.length
        ? '<br><small>재난발생지역 중 연계지역은 지도에 미발령지역으로 표시됩니다.</small>'
        : '') +
      '</li>';
  $('cntMatch').textContent = S.mList.length + '건';
  $('matchCondition').textContent = matchConditionText();
  if (S.ev) {
    var m = (SEEN[S.ev] = SEEN[S.ev] || {});
    S.mList.forEach(function (k) {
      m[k] = 1;
    });
  }
}
function drawLocal() {
  $('localIssueList').innerHTML = S.lList.map(isCard).join('') || '<li class="gis-empty">검색된 결과가 없습니다.</li>';
  $('cntLocal').textContent = S.lList.length;
}
function drawLists() {
  drawOccur();
  if (S.ev) drawMatch();
  drawLocal();
}

/* ---------- 지도 (GeoMap: 통계청 행정경계 기본도) ---------- */
var MAP = $('gisMap'),
  ST = $('gmStage'),
  MAPI = GeoMap.interact(MAP, ST),
  CUR = {},
  MODE_NM = ['기본', '2D', '위성'];
var SH = {
  충청남도: '충남',
  충청북도: '충북',
  울산광역시: '울산',
  경상북도: '경북',
  강원특별자치도: '강원',
  부산광역시: '부산',
  경상남도: '경남',
  제주특별자치도: '제주',
  전남광주통합특별시: '전남광주',
  대구광역시: '대구',
  전북특별자치도: '전북'
};
function gq(n, sd) {
  n = n.replace(/\s*전역$/, '');
  return /^(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남광주|전남|경북|경남|제주)/.test(n)
    ? n
    : (SH[sd] ? SH[sd] + ' ' : '') + n;
}
function uniqF(a) {
  var m = {};
  return a.filter(function (f) {
    return m[f[0]] ? 0 : (m[f[0]] = 1);
  });
}
/* 미연계지역: 지방정부 재난 예경보 통합플랫폼이 DAMS와 연계되지 않은 시군구(샘플) — 지도에 회색 빗금 */
/* 연계지역: 계정관리 직접 연계 9개 기관 관할 + 재난발령을 보내는 지자체 플랫폼(샘플 IS) 관할(군위군은 2013 경계상 경북) — 파란 테두리 */
var LK_RG = [
    '전남 구례군',
    '전남 보성군',
    '전남 함평군',
    '울산',
    '경기 안성시',
    '강원 철원군',
    '충북 청주시',
    '충남 공주시',
    '경북 군위군'
  ],
  LK = null;
function lkAll() {
  return (
    LK ||
    (LK = uniqF(
      [].concat.apply(
        [],
        LK_RG.map(function (n) {
          return GeoMap.find(n);
        }).concat(
          Object.keys(IS).map(function (k) {
            return feats([IS[k].sgg], IS[k].sido);
          })
        )
      )
    ))
  );
}
function inLk(c) {
  return lkAll().some(function (f) {
    return c.indexOf(f[0]) === 0 || f[0].indexOf(c) === 0;
  });
}
/* 미연계지역 = 재난발생지역(시군구 단위) 중 연계지역이 아닌 곳 — 연계가 안 돼 발령이 나갈 수 없는 곳이라 재난을 선택했을 때만 표시(처음 화면·지방정부발령 탭은 표시 안 함) */
var NCEV = null;
function ncF(all) {
  var ev = NCEV;
  if (!ev || (!S.ly.nc && !all)) return [];
  var m = ev.fs.map(function (f) {
    return f[0];
  });
  return KRGEO.sgg.filter(function (g) {
    return (
      (ev.nat ||
        m.some(function (x) {
          return g[0].indexOf(x) === 0 || x.indexOf(g[0]) === 0;
        })) &&
      !inLk(g[0])
    );
  });
}
function lkF() {
  return S.ly.lk ? lkAll() : [];
}
/* 미발령지역 = 재난발생지역 ∩ 연계지역 중 연관 발령이 나가지 않은 읍면동(전국 재난은 시군구) — 점무늬 */
function unF(ev, hl) {
  if (!ev || !S.ly.un) return [];
  var m = hl.map(function (f) {
      return f[0];
    }),
    hit = function (c) {
      return m.some(function (x) {
        return c.indexOf(x) === 0 || x.indexOf(c) === 0;
      });
    };
  var units = ev.nat
    ? KRGEO.sgg
    : [].concat.apply(
        [],
        ev.fs.map(function (f) {
          return f[0].length <= 5
            ? KRGEO[f[0].length === 2 ? 'sgg' : 'emd'].filter(function (e) {
                return e[0].indexOf(f[0]) === 0;
              })
            : [f];
        })
      );
  var lk = lkAll().map(function (f) {
      return f[0];
    }),
    inLk = function (c) {
      return lk.some(function (x) {
        return c.indexOf(x) === 0 || x.indexOf(c) === 0;
      });
    };
  return units.filter(function (u) {
    return inLk(u[0]) && !hit(u[0]);
  });
}
function feats(rg, sd) {
  return uniqF(
    [].concat.apply(
      [],
      rg.map(function (n) {
        return GeoMap.find(gq(n, sd));
      })
    )
  );
}
/* 발령지역 안 단말기 기준점: 읍면동 중심(시군구 단위 발령이면 그 안의 읍면동) */
function anchors(fs) {
  return [].concat
    .apply(
      [],
      fs.map(function (f) {
        return f[0].length > 5
          ? [f]
          : KRGEO.emd.filter(function (e) {
              return e[0].indexOf(f[0]) === 0;
            });
      })
    )
    .map(GeoMap.centroid);
}
/* 기본도: fs(강조 지역) 없으면 전국 */
/* keep=밝게 둘 지역(재난발생지역, 없으면 발령지역), hl=노란 강조(선택한 발령의 발령지역) */
/* focus=지도 범위를 맞출 지역(재난 선택 중이면 재난발생지역 고정 → 발령을 골라도 화면 이동 없음) */
function base(keep, hl, focus, hl2, un, evb) {
  hl = hl || [];
  hl2 = hl2 || [];
  un = un || [];
  var all = uniqF(keep.concat(hl, hl2)),
    fz = focus && focus.length ? focus : hl.length ? hl : all,
    key = fz
      .map(function (f) {
        return f[0];
      })
      .join(','),
    r = MAP.getBoundingClientRect(),
    w = r.width,
    h = r.height,
    nat = !all.length;
  var P = GeoMap.proj(
      GeoMap.fit(
        nat
          ? [124.6, 33.05, 131, 38.7]
          : (function (b) {
              var d = (b[2] - b[0]) * 0.5;
              return [b[0], b[1], b[2] + d, b[3]];
            })(GeoMap.bbox(fz)),
        w,
        h,
        nat ? 0.02 : 0.16
      )
    ),
    sd = uniqF(
      all.map(function (f) {
        return [f[0].slice(0, 2)];
      })
    ).map(function (x) {
      return x[0];
    });
  var wide =
    !nat &&
    keep.length > 5 &&
    keep.every(function (f) {
      return f[0].length === 2;
    }); /* 전국 단위 재난: 읍면동 경계·라벨 생략, 시도 라벨만 */
  ST.innerHTML =
    GeoMap.svg(
      P,
      nat
        ? { emd: false, nc: ncF(), lk: lkF() }
        : { hl: hl, hl2: hl2, keep: keep, emdIn: sd, emd: !wide, nc: ncF(), un: un, lk: lkF(), evb: evb }
    ) +
    '<div class="gm-ly-lbl">' +
    (nat
      ? GeoMap.labels(P, 'sido') + GeoMap.labels(P, 'sgg')
      : wide
        ? GeoMap.labels(P, 'sido')
        : GeoMap.autoLabels(P, all)) +
    '</div><div class="gm-ly-sym" id="lySym"></div>';
  MAP.classList.toggle('nat', nat);
  var same = !nat && CUR.key === key && CUR.w === w && CUR.h === h;
  CUR = { P: P, w: w, h: h, nat: nat, emd: !nat, key: key };
  if (!same) MAPI.reset();
  return P;
}
/* 전국 보기에서 확대(zl≥2)하면 읍면동 경계를 한 번만 추가 */
var WZL = 1;
new MutationObserver(function () {
  var zl = +MAP.dataset.zl,
    ev = S.tab === 'occur' && S.ev ? EVM[S.ev] : null;
  if (ev && ev.sd && !S.is && zl !== WZL) {
    WZL = zl;
    render(true);
  } else WZL = zl;
}).observe(MAP, { attributes: true, attributeFilter: ['data-zl'] });
new MutationObserver(function () {
  if (CUR.nat && !CUR.emd && +MAP.dataset.zl > 1) {
    CUR.emd = true;
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('class', 'gm-emd');
    p.setAttribute('d', GeoMap.path(KRGEO.emd, CUR.P));
    var g = ST.querySelector('.gm-sgg');
    g.parentNode.insertBefore(p, g);
  }
}).observe(MAP, { attributes: true, attributeFilter: ['data-zl'] });
function px(c) {
  var q = CUR.P(c);
  return [(q[0] * CUR.w) / 100, (q[1] * CUR.h) / 100];
}
function ll(p) {
  var B = CUR.P.B;
  return [B.x0 + (p[0] / CUR.w) * (B.x1 - B.x0), B.y1 - (p[1] / CUR.h) * (B.y1 - B.y0)];
}
/* 재난 심볼(전국 보기): 화면상 28px 안에 겹치면 빨간 클러스터 */
function sym1(x, kind) {
  var P = CUR.P;
  if (kind === 'ev')
    return (
      '<button type="button" class="gm-sym hz ev' +
      (S.ev === x.id ? ' on' : '') +
      '" style="' +
      GeoMap.at(P, x.pos) +
      '" data-ev="' +
      x.id +
      '" title="' +
      x.tit +
      '">' +
      hzi(x.lv, x.ic, 'l', x.nm) +
      '<em>[' +
      x.rg[0].replace(/^\S+\s/, '') +
      '] ' +
      x.nm +
      '</em></button>'
    );
  return (
    '<button type="button" class="gm-sym hz is' +
    (S.is === x.id ? ' on' : '') +
    '" style="' +
    GeoMap.at(CUR.P, x.pos) +
    '" data-iss="' +
    x.id +
    '" title="' +
    x.tit +
    '">' +
    hzi(x.lv, x.ic, '', x.tit) +
    '</button>'
  );
}
function hzSyms(list, kind) {
  var g = [];
  list = [].concat.apply(
    [],
    list.map(function (x) {
      return x.parts || [x];
    })
  );
  /* 전국 재난의 시도별 심볼(piece)은 묶지 않고 시도마다 표시 */
  list.forEach(function (x) {
    var p = px(x.pos);
    if (
      x.piece === 2 &&
      g.some(function (c) {
        return c.a[0].id === x.id && Math.hypot(c.p[0] - p[0], c.p[1] - p[1]) < 28;
      })
    )
      return;
    var c = x.piece
      ? null
      : g.filter(function (c) {
          return !c.pc && Math.hypot(c.p[0] - p[0], c.p[1] - p[1]) < 28;
        })[0];
    c ? c.a.push(x) : g.push({ p: p, a: [x], pc: x.piece });
  });
  return g
    .map(function (c) {
      var a = c.a;
      return a.length > 1
        ? GeoMap.cluster(
            CUR.P,
            a[0].pos[0],
            a[0].pos[1],
            a.length,
            'data-cl="' +
              kind +
              ':' +
              a
                .map(function (x) {
                  return x.id;
                })
                .join(',') +
              '"'
          )
        : sym1(a[0], kind);
    })
    .join('');
}
/* 단말기: 매체별 실패·미수신 우선 3대는 개별 심볼, 나머지는 도넛 클러스터 */
function devList(i, all) {
  var a = [],
    rest = [0, 0, 0];
  i.md.forEach(function (m) {
    if (S.media[m[0]] === false) return;
    var r = [],
      x;
    for (x = 0; x < m[3]; x++) r.push('f');
    for (x = 0; x < m[4]; x++) r.push('n');
    for (x = 0; x < m[2]; x++) r.push('s');
    r.forEach(function (v, j) {
      if (all || j < 3 || r.length < 5) a.push({ md: m[0], r: v });
      else rest[v === 's' ? 0 : v === 'f' ? 1 : 2]++;
    });
  });
  return { a: a, rest: rest };
}
/* 겹치지 않게 나선형으로 자리 찾기 — 심볼 테두리까지 1순위 발령지역 안, 2순위 내륙(바다에 걸치지 않게), 3순위 중심만 내륙, 없으면 겹침만 피함 */
/* 겹치지 않게 나선형으로 자리 찾기 — 단말기는 반드시 발령지역 안(2026-11-19: 좁은 발령지역은 조금 겹쳐도 지역 밖으로 나가지 않게)
   1순위 심볼 테두리까지 발령지역 안·안 겹침, 2순위 중심만 발령지역 안·안 겹침, 3순위 발령지역 안·절반까지 겹침 허용, 4순위 발령지역 안, (발령지역 정보가 없을 때만) 내륙 */
function place(items) {
  var done = [];
  items.forEach(function (it) {
    var p = it.p,
      t,
      c,
      k,
      free = function (c, f) {
        return done.every(function (d) {
          return Math.hypot(d.q[0] - c[0], d.q[1] - c[1]) >= (d.r + it.r) * f;
        });
      },
      pts = function (c, m) {
        return [
          [0, 0],
          [m, 0],
          [-m, 0],
          [0, m],
          [0, -m],
          [m * 0.7, m * 0.7],
          [-m * 0.7, m * 0.7],
          [m * 0.7, -m * 0.7],
          [-m * 0.7, -m * 0.7]
        ].map(function (d) {
          return ll([c[0] + d[0], c[1] + d[1]]);
        });
      },
      inFs = function (c, m) {
        m = m || 0;
        return (
          it.fs &&
          it.fs.length &&
          pts(c, m).every(function (g) {
            return it.fs.some(function (f) {
              return GeoMap.inFeat(f, g[0], g[1]);
            });
          })
        );
      },
      land = function (c, m) {
        return pts(c, m).every(function (g) {
          return GeoMap.onLand(g[0], g[1]);
        });
      },
      m = Math.max(0, it.r - 2 / (it.st ? 4 / it.st : 1)),
      tests = [
        function (c) {
          return free(c, 1) && inFs(c, m);
        },
        function (c) {
          return free(c, 1) && inFs(c, 0);
        },
        function (c) {
          return free(c, 0.55) && inFs(c, 0);
        },
        function (c) {
          return free(c, 0.3) && inFs(c, 0);
        },
        function (c) {
          return inFs(c, 0);
        },
        function (c) {
          return free(c, 1) && land(c, m);
        },
        function (c) {
          return free(c, 1);
        }
      ];
    for (k = 0; k < tests.length; k++) {
      for (t = 0; t < 700; t++) {
        var an = t * 2.39996,
          rd = (it.st || 4) * Math.sqrt(t);
        c = [p[0] + Math.cos(an) * rd, p[1] + Math.sin(an) * rd];
        if (tests[k](c)) break;
      }
      if (t < 700) break;
    }
    if (k === tests.length) c = p;
    it.q = c;
    done.push(it);
  });
}
/* 여러 시·도 재난(전국 범위)을 선택했을 때: 관련 발령마다 단말기를 숫자 묶음 1개로(성공·실패 비율 도넛) — 묶음 클릭 → 요약 + [단말기 보기] */
function curZ() {
  return parseFloat(ST.style.getPropertyValue('--z')) || 1;
}
function wideDev(ids) {
  var it = ids.map(function (id) {
    var i = IS[id],
      t = tot(i);
    return { iss: id, t: t, fs: i.fs, p: px(i.pos), r: t[0] < 20 ? 13 : 16 };
  });
  place(it);
  return it
    .map(function (x) {
      var c = ll(x.q);
      return GeoMap.donut(
        CUR.P,
        c[0],
        c[1],
        x.t[0],
        x.t[1],
        x.t[2],
        'data-wdc="' +
          x.iss +
          '" title="' +
          org(IS[x.iss]) +
          ' · 단말기 ' +
          x.t[0] +
          '대 (성공 ' +
          x.t[1] +
          ' · 실패 ' +
          x.t[2] +
          ' · 미수신 ' +
          x.t[3] +
          ')"'
      );
    })
    .join('');
}
function devView(ids, z) {
  z = z || 1;
  var it = [],
    P = CUR.P,
    B = P.B,
    mpp = ((B.x1 - B.x0) * 111320 * Math.cos((((B.y0 + B.y1) / 2) * Math.PI) / 180)) / CUR.w;
  S.dv = [];
  ids.forEach(function (id) {
    var i = IS[id],
      d = devList(i, z > 1),
      n = d.rest[0] + d.rest[1] + d.rest[2];
    d.a.forEach(function (v, k) {
      v.iss = id;
      v.nm = i.pl[k % i.pl.length] + ' ' + MD[v.md][2];
      v.k = S.dv.length;
      S.dv.push(v);
      var q = px(i.anc[k % i.anc.length]);
      it.push({ v: v, fs: i.fs, p: [q[0], q[1] + 20 / z], r: 15 / z, st: 4 / z });
    });
    if (n)
      it.push({
        don: d.rest,
        n: n,
        iss: id,
        fs: i.fs,
        p: px(GeoMap.centroid(i.fs[0])),
        r: (n < 20 ? 23 : 29) / z,
        st: 4 / z
      });
  });
  place(
    it
      .filter(function (x) {
        return x.v;
      })
      .concat(
        it.filter(function (x) {
          return x.don;
        })
      )
  );
  var rg = '',
    h = '';
  it.forEach(function (x) {
    var c = ll(x.q);
    if (x.don) {
      h += GeoMap.donut(P, c[0], c[1], x.n, x.don[0], x.don[1], 'data-dcl="' + x.iss + '"');
      return;
    }
    var v = x.v,
      m = MD[v.md];
    if (S.rng && m[3]) {
      var d = ((2 * m[3]) / mpp).toFixed(1);
      rg += '<span class="gm-rng" style="' + GeoMap.at(P, c) + ';width:' + d + 'px;height:' + d + 'px"></span>';
    }
    h += GeoMap.dev(
      P,
      c[0],
      c[1],
      v.md,
      { s: 'ok', f: 'ng', n: 'off' }[v.r],
      'data-dev="' + v.k + '" title="' + v.nm + ' (' + RS[v.r][0] + ')"',
      S.dsel === v.k
    );
  });
  return rg + h;
}
/* 범례 레이어 토글(가청범위처럼 on/off): 연계지역 테두리·미연계지역·미발령지역(재난 선택 시) */
function LYI(k, cl, t) {
  return (
    '<li class="ly"><label><input type="checkbox" data-ly="' +
    k +
    '"' +
    (S.ly[k] ? ' checked' : '') +
    '><i class="lg-a ' +
    cl +
    '"></i>' +
    t +
    '</label></li>'
  );
}
var NCL = '';
function lyList() {
  return (
    LYI('lk', 'lk', '연계지역') +
    (S.tab === 'occur' && S.ev
      ? (ncF(1).length ? LYI('nc', 'nc', '미연계지역') : '') + LYI('un', 'un', '미발령지역')
      : '')
  );
}
function legend(kind, area, only) {
  var sel = S.is || (S.tab === 'occur' && S.ev),
    ex = sel
      ? '<ul class="ar">' +
        (area ? '<li><i class="lg-a"></i>' + area + '</li>' : '') +
        (S.tab === 'occur' && S.ev ? '<li><i class="lg-a lt"></i>연관 발령지역</li>' : '') +
        (S.tab === 'occur' && S.ev
          ? '<li><i class="lg-a ev"></i>재난발생지역</li>'
          : '<li><i class="lg-a dim"></i>발령지역 외</li>') +
        lyList() +
        '</ul>'
      : '<ul class="ar">' + lyList() + '</ul>';
  var h =
    kind === 'hz'
      ? GeoMap.legendHazard((sel ? '<li><i class="lg-a ev"></i>재난발생지역</li>' : '') + lyList())
      : GeoMap.legendDevice(S.media, S.rng, { off: '미수신', only: only, extra: ex, open: S.lg.dv });
  $('gmLgd').innerHTML = h;
  var d = $('gmLgd').firstChild;
  d.dataset.k = kind;
  if (kind === 'hz') d.open = S.lg.hz;
}
function mediaOf(ids) {
  var m = {};
  ids.forEach(function (id) {
    IS[id].md.forEach(function (x) {
      m[x[0]] = 1;
    });
  });
  return Object.keys(m);
}
/* 지도 그리기. symOnly=true면 기본도·확대 상태 유지하고 심볼만 다시 그림 */
function render(symOnly) {
  var h = '',
    lb,
    ids = null,
    keep = [],
    hl = [],
    hl2 = [],
    ev = S.tab === 'occur' && S.ev ? EVM[S.ev] : null;
  hideTip();
  /* 재난 선택: 발생지역 밖 dim / 발령까지 선택: + 발령지역 노랑. 지방정부발령 탭에서 발령만 선택: 발령지역 밖 dim + 노랑 */
  if (S.is) {
    ids = [S.is];
    hl = IS[S.is].fs;
    keep = ev ? ev.fs : hl;
    lb = org(IS[S.is]) + ' · ' + IS[S.is].tit;
  } else if (ev) {
    ids = S.mList;
    keep = ev.fs;
    lb = ev.nm + ' · 재난발생지역 · ' + (ids.length ? '연관 발령 ' + ids.length + '건 단말기' : '연관 발령 없음');
  }
  /* 재난 선택 시 연관 발령지역 전체 연한 노랑(선택 발령은 진한 노랑) */
  if (ev)
    hl2 = uniqF(
      [].concat.apply(
        [],
        S.mList
          .filter(function (k) {
            return k !== S.is;
          })
          .map(function (k) {
            return IS[k].fs;
          })
      )
    );
  NCEV = ev;
  if (!symOnly || !CUR.P) base(keep, hl, ev ? ev.fs : null, hl2, unF(ev, hl.concat(hl2)), ev && !ev.nat ? ev.fs : null);
  if (!ids) {
    h =
      S.tab === 'occur'
        ? hzSyms(S.evList, 'ev')
        : hzSyms(
            S.lList.map(function (k) {
              return IS[k];
            }),
            'is'
          );
    legend('hz');
    lb = '전국';
  } else if (ev && ev.sd && !S.is) {
    var zz = curZ();
    h = zz >= 2.5 ? devView(ids, zz) : wideDev(ids);
    legend('dv', '', mediaOf(ids));
    lb =
      ev.nm +
      ' · 재난발생지역 9개 시·도 · 관련 발령 ' +
      ids.length +
      '건 단말기' +
      (zz >= 2.5 ? '' : '(발령별 묶음 · 확대하면 개별 단말기)');
  } else if (ids.length) {
    h = devView(ids);
    legend('dv', hl.length ? '발령지역' : '', mediaOf(ids));
  } else legend('hz', '');
  if (ev && ev.epi)
    h +=
      '<span class="gm-epi" style="' +
      GeoMap.at(CUR.P, ev.epi) +
      '" title="진앙 ' +
      ev.epi[1] +
      'N, ' +
      ev.epi[0] +
      'E' +
      (ev.eq ? ' · 규모 ' + ev.eq.mag.toFixed(1) + ' · 깊이 ' + ev.eq.dep + 'km' : '') +
      '">' +
      hzi(ev.lv, ev.ic, 'l', ev.nm) +
      '<em>진앙</em></span>';
  $('lySym').innerHTML = h;
  $('mapLbl').textContent = '배경지도: ' + MODE_NM[S.mode - 1] + ' · ' + lb;
}
function mapMode(n) {
  S.mode = n;
  MAP.classList.remove('m1', 'm2', 'm3');
  MAP.classList.add('m' + n);
  $('gmMode').innerHTML = GeoMap.modeBtns(n, 'mapMode');
  $('mapLbl').textContent = $('mapLbl').textContent.replace(/배경지도: \S+/, '배경지도: ' + MODE_NM[n - 1]);
  msg('배경지도를 ' + ['기본(행정경계)', '2D(VWorld)', '위성(VWorld)'][n - 1] + '으로 전환했습니다.');
}
function resetView() {
  S.ev = null;
  S.is = null;
  $('asideDetail').hidden = true;
  GIS.classList.remove('dtl-on');
  drawLists();
  render();
  msg('전국 범위로 지도를 초기화했습니다.');
}

/* ---------- 툴팁 ---------- */
function tipBox(t, b) {
  return (
    '<div class="th"><b title="' +
    t +
    '">' +
    t +
    '</b><button type="button" data-x title="닫기"><i class="ri-close-line"></i></button></div><div class="tb">' +
    b +
    '</div>'
  );
}
function tip(el, html, pin) {
  var t = $('gisTip'),
    mb = $('gisMap').getBoundingClientRect(),
    r = el.getBoundingClientRect();
  t.innerHTML = html;
  t.hidden = false;
  t.dataset.pin = pin ? '1' : '';
  var x = r.right - mb.left + 8;
  if (x + 280 > mb.width) x = r.left - mb.left - 278;
  t.style.left = Math.max(8, x) + 'px';
  t.style.top = Math.max(8, Math.min(r.top - mb.top - 8, mb.height - t.offsetHeight - 8)) + 'px';
}
function hideTip() {
  $('gisTip').hidden = true;
}
function isTip(i) {
  var t = tot(i);
  return tipBox(
    org(i),
    '<dl><dt>발령제목</dt><dd>' +
      i.tit +
      '</dd><dt>발령시각</dt><dd>' +
      i.tm +
      '</dd><dt>발령지역</dt><dd>' +
      i.rg.join(', ') +
      '</dd><dt>전송결과</dt><dd>전체 ' +
      t[0] +
      ' · <span class="c-sc">성공 ' +
      t[1] +
      '</span> · <span class="c-dg">실패 ' +
      t[2] +
      '</span> · 미수신 ' +
      t[3] +
      '</dd></dl>'
  );
}
function sumBox(a) {
  return (
    '<div class="gis-sum"><div>전체<b>' +
    a[0] +
    '</b></div><div class="c-sc">성공<b class="c-sc">' +
    a[1] +
    '</b></div><div class="c-dg">실패<b class="c-dg">' +
    a[2] +
    '</b></div><div>미수신<b>' +
    a[3] +
    '</b></div></div>'
  );
}

/* ---------- 동작 ---------- */
function selectGroup(id) {
  var changed = S.ev !== id;
  S.ev = id;
  S.is = null;
  $('asideDetail').hidden = false;
  GIS.classList.add('dtl-on');
  var e = EVM[id];
  if (changed || !S.match) S.match = { before: 3, after: 3, types: [{ main: e.c[0], mid: e.c[1] }], areas: [] };
  $('dtlCtx').innerHTML = '선택한 재난발생정보<b>' + e.c.join(' &gt; ') + ' · ' + e.tit + '</b>';
  $('fMatch').reset();
  applyDetailFilter();
  drawOccur();
  render();
  msg('[' + e.nm + '] 재난과 연관된 재난발령 ' + S.mList.length + '건을 조회하였습니다.');
}
function selectIssue(id) {
  S.is = S.is === id ? null : id;
  S.dsel = null;
  drawLists();
  render();
  if (S.is) {
    var c = document.querySelector(
      '.gis-pnl:not([hidden]) [data-iss="' + id + '"],#gisResultList [data-iss="' + id + '"]'
    );
    c && c.scrollIntoView({ block: 'nearest' });
    var t = tot(IS[id]);
    msg(
      '발령 단말기 ' + t[0] + '대를 지도에 표출했습니다. (성공 ' + t[1] + ' · 실패 ' + t[2] + ' · 미수신 ' + t[3] + ')'
    );
  } else msg('발령 선택을 해제했습니다.');
}
/* 모바일: 연관 재난발령만 보이는 상태에서 재난발생현황 목록으로 돌아가기(선택·지도 유지) */
function backList() {
  GIS.classList.remove('dtl-on');
  var c = document.querySelector('#gisDisasterList .on');
  c && c.scrollIntoView({ block: 'nearest' });
  msg('재난발생현황 목록으로 돌아왔습니다.');
}
function closeDetail() {
  S.ev = null;
  S.is = null;
  $('asideDetail').hidden = true;
  GIS.classList.remove('dtl-on');
  drawLists();
  render();
  msg('상세 패널을 닫았습니다.');
}
function inRange(tm, fr, to) {
  var d = tm.slice(0, 10);
  return (!fr || d >= fr) && (!to || d <= to);
}
function badRange(a, b) {
  if ($(a).value && $(b).value && $(a).value > $(b).value) {
    alertMsg('기간 시작일이 종료일보다 늦습니다.', { ico: 'wn', focus: '#' + a });
    return true;
  }
}
function loadEvents() {
  if (badRange('dtGisFr', 'dtGisTo')) return;
  var l = $('selGisLclsf').value,
    c = $('selGisCategory').value,
    kw = $('keywordGis').value.trim(),
    fr = $('dtGisFr').value,
    to = $('dtGisTo').value;
  S.evList = EV.filter(function (e) {
    return (
      (!l || e.c[0] === l) &&
      (!c || e.c[1] === c) &&
      inRange(e.tm, fr, to) &&
      (!kw || (e.tit + e.nm + e.rg.join(' ')).indexOf(kw) > -1)
    );
  });
  if (
    S.ev &&
    !S.evList.some(function (e) {
      return e.id === S.ev;
    })
  ) {
    S.ev = null;
    S.is = null;
    $('asideDetail').hidden = true;
    GIS.classList.remove('dtl-on');
  }
  drawOccur();
  render();
  msg('재난발생정보 ' + S.evList.length + '건을 조회하였습니다.');
}
function regionShort(v) {
  var alias = {
    서울특별시: '서울',
    부산광역시: '부산',
    대구광역시: '대구',
    인천광역시: '인천',
    광주광역시: '광주',
    대전광역시: '대전',
    울산광역시: '울산',
    세종특별자치시: '세종',
    경기도: '경기',
    강원특별자치도: '강원',
    충청북도: '충북',
    충청남도: '충남',
    전라북도: '전북',
    전북특별자치도: '전북',
    전라남도: '전남',
    경상북도: '경북',
    경상남도: '경남',
    제주특별자치도: '제주',
    전남광주통합특별시: '전남광주'
  };
  v = alias[v] || String(v || '');
  var a = [
    '전남광주',
    '서울',
    '부산',
    '대구',
    '인천',
    '광주',
    '대전',
    '울산',
    '세종',
    '경기',
    '강원',
    '충북',
    '충남',
    '전북',
    '전남',
    '경북',
    '경남',
    '제주'
  ];
  for (var j = 0; j < a.length; j++) if (v.indexOf(a[j]) === 0) return a[j];
  return '';
}
function issueInEventArea(i, e) {
  return e.rg.some(function (a) {
    var r = regionShort(a),
      rest = r ? a.slice(a.indexOf(r) + r.length).trim() : a,
      city = rest.split(/\s+/)[0];
    return (
      i.rg.some(function (x) {
        return x.indexOf(a) === 0 || a.indexOf(x) === 0;
      }) ||
      (city &&
        (i.sgg === city ||
          i.rg.some(function (x) {
            return x.indexOf(city) > -1;
          }))) ||
      (!city && r && regionShort(i.sido) === r)
    );
  });
}
/* 연관 재난지역(2026-12-21): 발생지역 + 팝업에서 추가한 시도·시군구(시군구 빈 값=시도 전체) */
function issueInMatchArea(i, e, areas) {
  if (issueInEventArea(i, e)) return true;
  var ir = regionShort(i.sido);
  return (areas || []).some(function (a) {
    return regionShort(a.sido) === ir && (!a.sgg || i.sgg === a.sgg);
  });
}
/* 연관 재난발령 검색조건: 선택상자에는 연관 발령 조건(시간·재난유형·지역)에 드는 항목만 표시(2026-12-01) */
function matchBase() {
  var e = EVM[S.ev],
    mt = S.match || { before: 3, after: 3, types: [{ main: e.c[0], mid: e.c[1] }], areas: [] },
    et = new Date(e.tm.replace(' ', 'T')).getTime(),
    tk = mt.types.map(function (x) {
      return x.main + '|' + x.mid;
    });
  return Object.keys(IS).filter(function (k) {
    var i = IS[k],
      h = HZ[i.ev] || [],
      it = i.t || new Date(i.tm.replace(' ', 'T')).getTime();
    return (
      isFinite(it) &&
      it >= et - mt.before * 3600000 &&
      it <= et + mt.after * 3600000 &&
      tk.indexOf(h[3] + '|' + h[4]) > -1 &&
      issueInMatchArea(i, e, mt.areas)
    );
  });
}
function setOpts(id, all, list) {
  var el = $(id),
    v = el.value;
  el.innerHTML =
    '<option value="">' +
    all +
    '</option>' +
    list
      .map(function (x) {
        return '<option>' + x + '</option>';
      })
      .join('');
  el.value = list.indexOf(v) > -1 ? v : '';
  el.disabled = !list.length;
}
function uniq(a) {
  return a.filter(function (x, i) {
    return x && a.indexOf(x) === i;
  });
}
function matchOpts() {
  if (!S.ev) return;
  var base = matchBase(),
    T = (S.match && S.match.types) || [{ main: EVM[S.ev].c[0], mid: EVM[S.ev].c[1] }],
    order = Object.keys(SGG);
  setOpts(
    'selMatchLclsf',
    '대분류 전체',
    uniq(
      T.map(function (x) {
        return x.main;
      })
    )
  );
  var ml = $('selMatchLclsf').value;
  setOpts(
    'selMatchCategory',
    '중분류 전체',
    ml
      ? uniq(
          T.filter(function (x) {
            return x.main === ml;
          }).map(function (x) {
            return x.mid;
          })
        )
      : []
  );
  var sds = uniq(
    base.map(function (k) {
      return IS[k].sido;
    })
  ).sort(function (a, b) {
    return order.indexOf(a) - order.indexOf(b);
  });
  setOpts('selGisPlatform', '시도 전체', sds);
  var sd = $('selGisPlatform').value;
  var sg = uniq(
      base
        .filter(function (k) {
          return IS[k].sido === sd;
        })
        .map(function (k) {
          return IS[k].sgg;
        })
    ),
    so = SGG[sd] || [];
  setOpts(
    'selGisPlatform2',
    '시군구 전체',
    sd
      ? sg.sort(function (a, b) {
          return so.indexOf(a) - so.indexOf(b);
        })
      : []
  );
  return base;
}
function applyDetailFilter(m) {
  var base = matchOpts(),
    ml = $('selMatchLclsf').value,
    mc = $('selMatchCategory').value,
    sd = $('selGisPlatform').value,
    sg = $('selGisPlatform2').value,
    kw = $('keywordGisArea').value.trim();
  S.mList = base
    .filter(function (k) {
      var i = IS[k],
        h = HZ[i.ev] || [];
      return (
        (!ml || h[3] === ml) &&
        (!mc || h[4] === mc) &&
        (!sd || i.sido === sd) &&
        (!sg || i.sgg === sg) &&
        (!kw || ((i.tit || '') + ' ' + i.rg.join(' ')).indexOf(kw) > -1)
      );
    })
    .sort(function (a, b) {
      return (
        (IS[b].t || new Date(IS[b].tm.replace(' ', 'T')).getTime()) -
        (IS[a].t || new Date(IS[a].tm.replace(' ', 'T')).getTime())
      );
    });
  if (S.is && S.mList.indexOf(S.is) < 0) S.is = null;
  drawMatch();
  if (m) {
    render();
    msg('연관 재난발령 ' + S.mList.length + '건으로 필터링하였습니다.');
  }
}
function openMatchSettings() {
  if (!S.ev) return;
  var e = EVM[S.ev],
    m = S.match || { before: 3, after: 3, types: [{ main: e.c[0], mid: e.c[1] }], areas: [] },
    q = new URLSearchParams({
      type: e.c[1],
      main: e.c[0],
      before: m.before,
      after: m.after,
      types: JSON.stringify(m.types),
      rg: JSON.stringify(e.rg),
      areas: JSON.stringify(m.areas || [])
    }).toString();
  openPop('pop/gis_match_cond.html?' + q, 540);
}
window.onPopOk = function (key, data) {
  if (key !== 'gisMatch' || !data || !S.ev) return;
  S.match = { before: data.before, after: data.after, types: data.types, areas: data.areas || [] };
  applyDetailFilter(true);
};
function loadLocalIssues() {
  if (badRange('dtLocalFr', 'dtLocalTo')) return;
  var l = $('selLocalLclsf').value,
    c = $('selLocalCategory').value,
    sd = $('selLocalSido').value,
    sg = $('selLocalSgg').value,
    kw = $('keywordLocal').value.trim(),
    fr = $('dtLocalFr').value,
    to = $('dtLocalTo').value;
  S.lList = LOCAL.filter(function (k) {
    var i = IS[k],
      h = HZ[i.ev] || [];
    return (
      (!l || h[3] === l) &&
      (!c || h[4] === c) &&
      (!sd || i.sido === sd) &&
      (!sg || i.sgg === sg) &&
      inRange(i.tm, fr, to) &&
      (!kw || (i.sys + i.tit + i.rg.join(' ')).indexOf(kw) > -1)
    );
  });
  if (S.is && S.lList.indexOf(S.is) < 0) S.is = null;
  drawLocal();
  render();
  msg('지방정부 예·경보 발령 ' + S.lList.length + '건을 조회하였습니다.');
}
function fillCategory() {
  var a = CAT[$('selGisLclsf').value] || [];
  $('selGisCategory').innerHTML =
    '<option value="">중분류 전체</option>' +
    a
      .map(function (x) {
        return '<option>' + x + '</option>';
      })
      .join('');
}
function fillLocalCategory() {
  var a = CAT[$('selLocalLclsf').value] || [];
  $('selLocalCategory').innerHTML =
    '<option value="">중분류 전체</option>' +
    a
      .map(function (x) {
        return '<option>' + x + '</option>';
      })
      .join('');
}
function fillSigungu(s, t) {
  var a = SGG[s.value] || [];
  $(t).innerHTML =
    '<option value="">시군구 전체</option>' +
    a
      .map(function (x) {
        return '<option>' + x + '</option>';
      })
      .join('');
}
function toggleFlt(b) {
  var f = b.closest('.gis-flt'),
    off = f.classList.toggle('off');
  b.lastElementChild.className = off ? 'ri-add-line' : 'ri-subtract-line';
}
window.onTab = function (id) {
  S.tab = id === 'pnlOccur' ? 'occur' : 'local';
  S.ev = null;
  S.is = null;
  $('asideDetail').hidden = true;
  GIS.classList.remove('dtl-on');
  drawLists();
  render();
  msg(
    S.tab === 'occur'
      ? '재난발생현황 목록으로 전환했습니다.'
      : '지방정부 예·경보 발령 목록(최근 1개월)으로 전환했습니다.'
  );
};

/* 목록 클릭 */
document.querySelector('.gis').addEventListener('click', function (e) {
  var t = e.target,
    c;
  if ((c = t.closest('[data-more]'))) {
    e.stopPropagation();
    c.outerHTML = c.dataset.more
      .split('|')
      .map(function (x) {
        return '<span>' + x + '</span>';
      })
      .join('');
    return;
  }
  if (t.closest('#gisMap') || t.closest('.gc-d')) return;
  if ((c = t.closest('[data-ev]'))) selectGroup(c.dataset.ev);
  else if ((c = t.closest('[data-iss]'))) selectIssue(c.dataset.iss);
});
/* 지도 클릭·오버 */
MAP.addEventListener('click', function (e) {
  var t = e.target,
    c;
  if (t.closest('[data-x]')) {
    hideTip();
    return;
  }
  if ((c = t.closest('[data-cl]'))) {
    var p = c.dataset.cl.split(':'),
      ids = p[1].split(','),
      ev = p[0] === 'ev';
    tip(
      c,
      tipBox(
        '겹친 ' + (ev ? '재난발생정보' : '재난발령정보') + ' ' + ids.length + '건',
        '<ul class="tl">' +
          ids
            .map(function (k) {
              var x = ev ? EVM[k] : IS[k];
              return (
                '<li class="clk" data-' +
                (ev ? 'ev' : 'iss') +
                '="' +
                k +
                '">' +
                hzi(x.lv, x.ic, 's') +
                '<span title="' +
                x.tit +
                '">' +
                x.tit +
                '</span><em>' +
                x.tm.slice(5, 16) +
                '</em></li>'
              );
            })
            .join('') +
          '</ul>'
      ),
      1
    );
    return;
  }
  if ((c = t.closest('[data-ev]'))) {
    selectGroup(c.dataset.ev);
    return;
  }
  if ((c = t.closest('[data-iss]'))) {
    selectIssue(c.dataset.iss);
    return;
  }
  if ((c = t.closest('[data-dev]'))) {
    var v = S.dv[+c.dataset.dev],
      i = IS[v.iss],
      m = MD[v.md];
    S.dsel = v.k;
    MAP.querySelectorAll('.dev-sym').forEach(function (b) {
      b.classList.toggle('on', b === c);
    });
    tip(
      c,
      tipBox(
        v.nm,
        '<dl><dt>매체구분</dt><dd>' +
          m[0] +
          '</dd><dt>예경보 서버</dt><dd>' +
          i.sys +
          '</dd><dt>단말기주소</dt><dd>' +
          i.rg[0] +
          ' ' +
          v.nm.split(' ')[0] +
          ' 일원</dd><dt>발령결과</dt><dd><span class="badge ' +
          RS[v.r][1] +
          '">' +
          RS[v.r][0] +
          '</span> ' +
          (v.r === 's'
            ? i.tm.slice(11)
            : v.r === 'f'
              ? '<span class="c-dg">(실패: ' +
                FR[
                  [].reduce.call(
                    String(v.k) + v.nm,
                    function (h, ch) {
                      return h + ch.charCodeAt(0);
                    },
                    0
                  ) % FR.length
                ] +
                ')</span>'
              : '') +
          '</dd><dt>메모</dt><dd>' +
          (v.r === 'f'
            ? '재전송 1회 실패 · 담당자 확인 필요'
            : v.r === 'n'
              ? '수신 응답 없음 · 전원/통신 점검 필요'
              : '-') +
          '</dd><dt>가청범위</dt><dd>' +
          (m[3] ? m[3].toLocaleString() + 'm' : '-') +
          '</dd></dl>'
      ),
      1
    );
    return;
  }
  if ((c = t.closest('[data-wdc]'))) {
    var i = IS[c.dataset.wdc],
      tt = tot(i);
    tip(
      c,
      tipBox(
        org(i) + ' 발령 단말기 ' + tt[0] + '대',
        '<p class="u-mb6px u-fw600">' +
          i.tit +
          '</p>' +
          sumBox(tt) +
          '<p class="u-mt6px u-c-g60">지도를 확대하면 단말기가 하나씩 표시됩니다.</p>'
      ),
      1
    );
    return;
  }
  if ((c = t.closest('[data-dcl]'))) {
    var r = devList(IS[c.dataset.dcl]).rest,
      n = r[0] + r[1] + r[2];
    tip(
      c,
      tipBox(
        '단말기 클러스터 · ' + IS[c.dataset.dcl].sys,
        '<p class="u-mb6px">겹친 단말기 ' + n + '대의 발령결과 요약</p>' + sumBox([n, r[0], r[1], r[2]])
      ),
      1
    );
    return;
  }
  if (!t.closest('.gm-tip,.gm-lgd')) hideTip();
});
MAP.addEventListener('mouseover', function (e) {
  var c = e.target.closest('.gm-sym.is');
  if (!c || ($('gisTip').dataset.pin === '1' && !$('gisTip').hidden)) return;
  tip(c, isTip(IS[c.dataset.iss]), 0);
});
MAP.addEventListener('mouseout', function (e) {
  var c = e.target.closest('.gm-sym.is');
  if (c && $('gisTip').dataset.pin !== '1') hideTip();
});
MAP.addEventListener('wheel', hideTip, { passive: true });
MAP.addEventListener('change', function (e) {
  var t = e.target;
  if (t.dataset.ly) {
    S.ly[t.dataset.ly] = t.checked;
    var k = CUR.key;
    render();
    msg(
      { lk: '연계지역', nc: '미연계지역', un: '미발령지역' }[t.dataset.ly] +
        ' 레이어를 ' +
        (t.checked ? '켰습니다.' : '껐습니다.')
    );
    return;
  }
  if (t.dataset.md) {
    S.media[t.dataset.md] = t.checked;
    render(true);
    msg(MD[t.dataset.md][0] + ' 단말기 표출을 ' + (t.checked ? '켰습니다.' : '껐습니다.'));
  } else if (t.hasAttribute('data-rng')) {
    S.rng = t.checked;
    render(true);
    msg('단말기 가청범위 표출을 ' + (t.checked ? '켰습니다.' : '껐습니다.'));
  }
});
MAP.addEventListener(
  'toggle',
  function (e) {
    var d = e.target;
    if (d.classList && d.classList.contains('gm-lgd')) S.lg[d.dataset.k] = d.open;
  },
  true
);
var RSZ;
window.addEventListener('resize', function () {
  clearTimeout(RSZ);
  RSZ = setTimeout(function () {
    render();
  }, 150);
});

/* 데이터 구성(시연 상황 반영) + 행정경계 피처·심볼 위치 계산(지역별 1회 캐시) */
var GC = {},
  SDC = ['11', '36', '21', '22', '23', '25', '26', '29', '31', '32', '33', '34', '35', '37', '38', '39'],
  SDN = {
    11: '서울',
    21: '부산',
    22: '대구',
    23: '인천',
    24: '전남광주',
    25: '대전',
    26: '울산',
    29: '세종',
    31: '경기',
    32: '강원',
    33: '충북',
    34: '충남',
    35: '전북',
    36: '전남광주',
    37: '경북',
    38: '경남',
    39: '제주'
  };
function build() {
  var d = scnData();
  EV = d.ev;
  IS = d.is;
  LOCAL = d.loc;
  []
    .concat(
      EV,
      Object.keys(IS).map(function (k) {
        return IS[k];
      })
    )
    .forEach(function (x) {
      var h = x.ev && HZ[x.ev];
      if (h) {
        x.lv = h[2];
        x.ic = h[1];
      }
    });
  EVM = {};
  EV.forEach(function (e) {
    EVM[e.id] = e;
  });
  Object.keys(IS).forEach(function (k) {
    IS[k].id = k;
  });
  LK = null;
  EV.forEach(function (e) {
    var g = GC['e' + e.id];
    if (!g) {
      g = {};
      if (e.nat || e.sd) {
        g.fs = uniqF(
          [].concat.apply(
            [],
            (e.sd || SDC).map(function (c) {
              return GeoMap.find(c);
            })
          )
        );
        g.pos = GeoMap.centroid(g.fs[0]);
        /* 여러 시도 재난: 시도마다 심볼 1개(광주는 전남광주로 묶어 생략) */
        g.parts = g.fs
          .filter(function (f) {
            return f[0] !== '24';
          })
          .map(function (f) {
            return { pos: f[0] === '29' ? [127.27, 36.56] : GeoMap.centroid(f), rg: [SDN[f[0]] || f[1]], piece: 1 };
          });
      } else {
        g.fs = feats(e.rg);
        g.pos = e.epi || (g.fs.length ? GeoMap.centroid(g.fs[0]) : [127.8, 36.4]);
        /* 심볼 위치 규칙: 위·경도가 있는 재난(지진 진앙 epi)은 그 지점 1개, 그 밖은 발생지역마다 1개 */
        if (!e.epi && e.rg.length > 1)
          g.parts = e.rg.map(function (r) {
            var f = feats([r]);
            return { pos: f.length ? GeoMap.centroid(f[0]) : g.pos, rg: [r], piece: 2 };
          });
      }
      GC['e' + e.id] = g;
    }
    e.fs = g.fs;
    e.pos = g.pos;
    if (g.parts)
      e.parts = g.parts.map(function (p) {
        var o = Object.create(e);
        o.pos = p.pos;
        o.rg = p.rg;
        o.piece = p.piece;
        return o;
      });
  });
  Object.keys(IS).forEach(function (k) {
    var i = IS[k],
      g = GC['i' + k];
    if (!g) {
      g = { fs: feats(i.rg, i.sido) };
      g.anc = anchors(g.fs);
      g.pos = g.fs.length ? GeoMap.centroid(g.fs[0]) : [127.8, 36.4];
      GC['i' + k] = g;
    }
    i.fs = g.fs;
    i.anc = g.anc;
    i.pos = g.pos;
  });
  /* 기본 기간: 재난발생현황 최근 7일, 지방정부발령 최근 1개월(2026-11-19 결정) — 검색조건 날짜 기준으로 목록 구성 */
  S.evList = EV.filter(function (e) {
    return inRange(e.tm, $('dtGisFr').value, $('dtGisTo').value);
  });
  S.lList = LOCAL.filter(function (k) {
    return inRange(IS[k].tm, $('dtLocalFr').value, $('dtLocalTo').value);
  });
}
function setDefDates() {
  var n = new Date(),
    m = new Date(n);
  m.setMonth(m.getMonth() - 1);
  [
    ['dtGisFr', ymd(Date.now() - 6 * 864e5)],
    ['dtGisTo', ymd(Date.now())],
    ['dtLocalFr', ymd(m.getTime())],
    ['dtLocalTo', ymd(Date.now())]
  ].forEach(function (x) {
    $(x[0]).value = x[1];
    $(x[0]).defaultValue = x[1];
  });
}
/* 직제순(행정안전부 지자체 누리집, ref/지자체목록_행정안전부_20261110.json) — 시도·시군구 선택상자 정렬 */
var JIK = {
    서울특별시: [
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
    전남광주통합특별시: [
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
    부산광역시: [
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
    대구광역시: ['중구', '동구', '서구', '남구', '북구', '수성구', '달서구', '달성군', '군위군'],
    인천광역시: [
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
    대전광역시: ['동구', '중구', '서구', '유성구', '대덕구'],
    울산광역시: ['중구', '남구', '동구', '북구', '울주군'],
    세종특별자치시: [],
    경기도: [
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
    강원특별자치도: [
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
    충청북도: [
      '청주시',
      '충주시',
      '제천시',
      '보은군',
      '옥천군',
      '영동군',
      '증평군',
      '진천군',
      '괴산군',
      '음성군',
      '단양군'
    ],
    충청남도: [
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
    전북특별자치도: [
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
    경상북도: [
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
    경상남도: [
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
    제주특별자치도: ['제주시', '서귀포시']
  },
  JKS = Object.keys(JIK);
function jkSd(a, b) {
  var i = JKS.indexOf(a),
    j = JKS.indexOf(b);
  return (i < 0 ? 99 : i) - (j < 0 ? 99 : j);
}
function jkSg(sd, x) {
  var i = (JIK[sd] || []).indexOf(x);
  return i < 0 ? 999 : i;
}
function initSel() {
  var m = {};
  LOCAL.forEach(function (k) {
    var i = IS[k];
    (m[i.sido] = m[i.sido] || {})[i.sgg] = 1;
  });
  SGG = {};
  Object.keys(m)
    .sort(jkSd)
    .forEach(function (sd) {
      SGG[sd] = Object.keys(m[sd]).sort(function (a, b) {
        return jkSg(sd, a) - jkSg(sd, b);
      });
    });
  var o =
    '<option value="">시도 전체</option>' +
    Object.keys(SGG)
      .map(function (x) {
        return '<option>' + x + '</option>';
      })
      .join('');
  $('selLocalSido').innerHTML = o;
  $('selGisPlatform').innerHTML = o;
}
function ymd(ms) {
  return dt(ms).slice(0, 10);
}
/* 토스트 클릭(시연 상황): 최신 데이터로 다시 구성 후 해당 재난(·발령) 자동 선택. 토스트를 누르지 않으면 보던 화면 유지 */
window.scnFocus = function (f) {
  if (f.ev === 'SD' && !DT) DT = Date.now();
  setDefDates();
  $('fOccur').reset();
  build();
  initSel();
  if (S.tab !== 'occur') $('tabDisasterOcrn').click();
  $('fOccur').reset();
  if (!EVM[f.ev]) {
    drawLists();
    render();
    return;
  }
  selectGroup(f.ev);
  if (f.is && S.mList.indexOf(f.is) > -1) selectIssue(f.is);
  var c = document.querySelector('#gisDisasterList [data-ev="' + f.ev + '"]');
  c && c.scrollIntoView({ block: 'nearest' });
};
/* 보고 있는 재난에 연관된 발령이 새로 들어오면(토스트를 누르지 않아도) 연관 발령 목록·재난발령현황 건수·지도에 바로 반영(2026-11-19) */
window.onScnFire = function (k) {
  var st = SCN.steps.filter(function (x) {
    return x.k === k;
  })[0];
  if (!st || st.kind !== 'issue' || S.tab !== 'occur' || S.ev !== st.ev) return;
  var ev = S.ev,
    is = S.is;
  build();
  initSel();
  S.ev = ev;
  S.is = is && IS[is] ? is : null;
  applyDetailFilter();
  drawLists();
  render();
  var c = $('cntMatch');
  c.classList.remove('flash');
  void c.offsetWidth;
  c.classList.add('flash');
  msg(
    '보고 있는 재난에 연관된 재난발령 ' +
      (st.next ? 2 : 1) +
      '건이 추가되었습니다. (관련 발령 ' +
      S.mList.length +
      '건)'
  );
};
/* 1초 주기: 선택 중인 발령의 결과 도착(미수신 → 성공·실패), 태풍 선택 중 관련 발령 추가 도착 */
setInterval(function () {
  var now = Date.now(),
    ch = false,
    add = false,
    shown = (S.is ? [S.is] : []).concat(S.ev ? S.mList : []);
  shown.forEach(function (k, j) {
    var i = IS[k];
    if (!i || !i.mdF || RES[k]) return;
    if (!RT[k]) RT[k] = now + 3500 + j * 1200;
    else if (now >= RT[k]) {
      RES[k] = 1;
      i.md = i.mdF;
      ch = true;
    }
  });
  /* 화면에 띄우지 않은 발령도 수신 1분이 지나면 결과 도착 */
  Object.keys(IS).forEach(function (k) {
    var i = IS[k];
    if (i.mdF && !RES[k] && now - i.t > 60000) {
      RES[k] = 1;
      i.md = i.mdF;
      ch = true;
    }
  });
  if ((S.ev === 'SD' || S.ev === 'SD2') && F.D) {
    var n = TY.filter(function (r, k) {
      return (DT || F.D) + tyOff(k) <= now;
    }).length;
    if (n !== TYN) add = true;
  }
  if (add) {
    var ev = S.ev,
      is = S.is;
    build();
    S.ev = ev;
    S.is = is;
    applyDetailFilter();
    drawLists();
    render();
    var c = $('cntMatch');
    c.classList.remove('flash');
    void c.offsetWidth;
    c.classList.add('flash');
  } else if (ch) {
    drawLists();
    render(true);
  }
}, 1000);

/* 최초 로드: 아무것도 선택하지 않은 전국 지도(주소에 ?ev=재난&is=발령이 있으면 그 재난·발령 자동 선택 — 다른 화면에서 토스트·알림을 누른 경우) */
(function init() {
  var q = new URLSearchParams(location.search),
    qe = q.get('ev');
  if (qe === 'SD' && SCN.on('D') && Date.now() - SCN.on('D') < 15000) DT = Date.now();
  setDefDates();
  build();
  initSel();
  $('gmMode').innerHTML = GeoMap.modeBtns(1, 'mapMode');
  fillCategory();
  drawLists();
  render();
  if (qe && EVM[qe]) {
    history.replaceState(null, '', location.pathname);
    scnFocus({ ev: qe, is: q.get('is') });
  }
})();
