/* 단말기통계 | 재난 예경보 통합관리시스템 */
function changePeriodType(v) {
  var m = { year: ['selYear'], month: ['selYear', 'selMonth'], yrange: ['yearRange'], custom: ['periodRange'] }[v];
  ['selYear', 'selMonth', 'yearRange', 'periodRange'].forEach(function (id) {
    document.getElementById(id).hidden = m.indexOf(id) < 0;
  });
}
/* 지역: 시도별(원본) / 시군구별(시도 값을 시군구로 나눠 생성 — 합계 동일) */
/* 샘플 데이터 UNIT·ORIG·SPLIT·W·ADJ → stat_device.data.js */
function num(t) {
  return +String(t).replace(/[^0-9.]/g, '');
}
function split(n) {
  var a = W.map(function (w) {
      return Math.floor(n * w);
    }),
    r = n - a[0] - a[1] - a[2],
    i = 0;
  while (r-- > 0) a[i++ % 3]++;
  return a;
}
/* 시군구마다 끊김 건수에 편차(합계는 유지) */
function splitAdj(n) {
  var a = split(n),
    b = [Math.round(a[0] * ADJ[0]), Math.round(a[1] * ADJ[1])];
  b.push(n - b[0] - b[1]);
  return b;
}
function hli(nm, ok, ng) {
  var T = ok + ng,
    d = ((ng / T) * 100).toFixed(1);
  return (
    '<li title="' +
    nm +
    ' — 연결 ' +
    ok.toLocaleString() +
    ' · 끊김 ' +
    ng.toLocaleString() +
    '"><span class="lb">' +
    nm +
    '</span><span class="bar"><span class="cl-sc" style="width:' +
    ((ok / T) * 100).toFixed(2) +
    '%"></span><span class="cl-dg" style="width:' +
    ((ng / T) * 100).toFixed(2) +
    '%"></span></span><span class="v">연결 <b class="c-sc">' +
    (100 - d).toFixed(1) +
    '%</b> · 끊김 <b class="c-dg">' +
    d +
    '%</b></span></li>'
  );
}
function hc(v) {
  return v < 1.6 ? 'h1' : v < 2.2 ? 'h2' : v < 2.8 ? 'h3' : 'h4';
}
function grpRow(tr) {
  return tr.outerHTML
    .replace(/^<tr[^>]*>/, '<tr class="grp">')
    .replace(/class="heat h\d"/g, 'class="t-r"')
    .replace(/ title="[^"]*"/g, '');
}
/* 지역 선택: 시도별 = [전국|시도(표의 시도 전체, 직제순)], 시군구별 = [시도(시군구 데이터가 있는 시도)] > [시군구 전체|시군구] — 2026-11-18 */
function SIDOS() {
  var t = document.createElement('tbody');
  t.innerHTML = ORIG.tb || document.getElementById('deviceRegionTbody').innerHTML;
  return [].filter
    .call(t.rows, function (r) {
      return !r.classList.contains('tot') && r.cells[0].textContent.indexOf('기타') < 0;
    })
    .map(function (r) {
      return r.cells[0].textContent;
    });
}
/* 시도 선택상자는 약칭 표시(값은 전체 이름) — 검색 한 줄 폭 확보(2026-11-19) */
function sdShort(x) {
  var M = {
    전남광주통합특별시: '전남광주',
    충청북도: '충북',
    충청남도: '충남',
    전북특별자치도: '전북',
    경상북도: '경북',
    경상남도: '경남',
    강원특별자치도: '강원',
    제주특별자치도: '제주',
    세종특별자치시: '세종',
    경기도: '경기'
  };
  return M[x] || x.replace(/(특별시|광역시)$/, '');
}
/* 지역(검색) = [전국|시도] > [전체|시군구] — 시도별·시군구별은 검색 밖 표출방식(#regionUnit)으로 이동(2026-12-01) */
function rgOpts() {
  var SL = document.getElementById('rgSido'),
    GL = document.getElementById('rgSgg'),
    k = SL.value;
  if (!SL.dataset.u) {
    var o = SIDOS();
    SL.innerHTML =
      '<option value="">전국</option>' +
      o
        .map(function (x) {
          return '<option value="' + x + '" title="' + x + '">' + sdShort(x) + '</option>';
        })
        .join('');
    SL.value = o.indexOf(k) > -1 ? k : '';
    SL.dataset.u = 1;
  }
  var sp = SPLIT[SL.value];
  if (GL.dataset.sd !== SL.value) {
    GL.innerHTML =
      '<option value="">전체</option>' +
      (sp
        ? sp[1]
            .map(function (g) {
              return '<option>' + g + '</option>';
            })
            .join('')
        : '');
    GL.dataset.sd = SL.value;
  }
  GL.disabled = !sp;
}
/* 선택 변경은 선택 목록만 바꾸고, 통계 적용은 [검색](onSearch에서 지역 조건이 바뀌었으면 setUnit) — 2026-11-18 */
/* 시군구를 고르면 표출은 시군구별 */
function rUnit() {
  return document.getElementById('rgSgg').value ? 'sgg' : document.getElementById('regionUnit').value;
}
function rgKey() {
  return document.getElementById('rgSido').value + '|' + document.getElementById('rgSgg').value;
}
var RGKEY = '|';
function rgChg() {
  document.getElementById('rgSgg').value = '';
  rgOpts();
}
function keepRow(h, nm) {
  var t = document.createElement('tbody');
  t.innerHTML = h;
  [].slice.call(t.rows).forEach(function (r) {
    if (r.cells[0].textContent !== nm) r.remove();
  });
  return t.innerHTML;
}
function setUnit(u) {
  var SL = document.getElementById('rgSido');
  rgOpts();
  RGKEY = rgKey();
  var SEL = SL.value,
    SG = document.getElementById('rgSgg').value;
  if (SG) u = 'sgg';
  UNIT = u;
  document.getElementById('regionUnit').value = u;
  var tb = document.getElementById('deviceRegionTbody'),
    hb = document.querySelector('#deviceRegionHeatmap tbody'),
    ch = document.getElementById('deviceRegionChart');
  if (!ORIG.tb) {
    ORIG.tb = tb.innerHTML;
    ORIG.hb = hb ? hb.innerHTML : '';
    ORIG.ch = ch.innerHTML;
  }
  var sg = u === 'sgg',
    lb = sg ? '시군구' : '시도';
  document.getElementById('regionColTh').textContent = lb;
  document.getElementById('unitSub').textContent = '(' + lb + ' 단위)';
  document.getElementById('regTit').textContent = lb + '별 통계';
  if (!sg) {
    tb.innerHTML = SEL ? keepRow(ORIG.tb, SEL) : ORIG.tb;
    if (hb) hb.innerHTML = SEL ? keepRow(ORIG.hb, SEL) : ORIG.hb;
    ch.innerHTML = ORIG.ch;
    if (SEL)
      [].slice.call(ch.children).forEach(function (li) {
        if (li.querySelector('.lb').textContent !== SEL) li.remove();
      });
  } else {
    var t = document.createElement('tbody'),
      h = document.createElement('tbody');
    t.innerHTML = ORIG.tb;
    h.innerHTML = ORIG.hb;
    var rows = [],
      hrows = [],
      etc = '',
      hetc = '',
      tot = '',
      htot = '',
      li = [];
    [].forEach.call(t.rows, function (tr) {
      var c = tr.cells,
        nm = c[0].textContent,
        sp = SPLIT[nm];
      if (tr.classList.contains('tot')) {
        tot = SEL ? '' : tr.outerHTML;
        return;
      }
      if (!sp) {
        if (SEL) return;
        etc = tr.outerHTML.replace('기타 시도', '기타 시군구');
        li.push({ nm: '기타 시군구', ok: num(c[3].textContent), ng: num(c[4].textContent), etc: 1 });
        return;
      }
      if (SEL && nm !== SEL) return;
      rows.push({ h: grpRow(tr) });
      var v = [1, 2, 4].map(function (i) {
        return (i === 4 ? splitAdj : split)(num(c[i].textContent));
      });
      sp[1].forEach(function (g, j) {
        if (SG && g !== SG) return;
        var tot2 = v[1][j],
          ng = v[2][j],
          ok = tot2 - ng,
          rt = ((ok / tot2) * 100).toFixed(1) + '%',
          n = sp[0] + ' ' + g;
        rows.push({
          k: ng / tot2,
          h:
            '<tr class="clk sgc" onclick="showRegionDetail(this)"><td class="t-l">' +
            n +
            '</td><td class="t-r">' +
            v[0][j] +
            '</td><td class="t-r">' +
            tot2.toLocaleString() +
            '</td><td class="t-r">' +
            ok.toLocaleString() +
            '</td><td class="t-r">' +
            ng.toLocaleString() +
            '</td><td class="t-r">' +
            rt +
            '</td></tr>'
        });
        li.push({ nm: n, ok: ok, ng: ng, k: ng / tot2 });
      });
    });
    [].forEach.call(h.rows, function (tr) {
      var c = tr.cells,
        nm = c[0].textContent,
        sp = SPLIT[nm];
      if (tr.classList.contains('tot')) {
        htot = SEL ? '' : tr.outerHTML;
        return;
      }
      if (!sp) {
        hetc = SEL ? '' : tr.outerHTML.replace(/기타 시도/g, '기타 시군구');
        return;
      }
      if (SEL && nm !== SEL) return;
      hrows.push(grpRow(tr));
      sp[1].forEach(function (g, j) {
        if (SG && g !== SG) return;
        var n = sp[0] + ' ' + g,
          td = '';
        for (var i = 1; i < c.length; i++) {
          var b = num(c[i].textContent),
            ng = Math.max(0.5, (100 - b) * ADJ[j]),
            r = (100 - ng).toFixed(1),
            m = /설치 (\d+)대/.exec(c[i].title || ''),
            ins = m ? split(+m[1])[j] : 0,
            md = (c[i].title || '').split(' — ')[0].replace(nm + ' ', '');
          td +=
            i < c.length - 1
              ? '<td class="heat ' +
                hc(ng) +
                '" title="' +
                n +
                ' ' +
                md +
                ' — 설치 ' +
                ins +
                '대 · 접속률 ' +
                r +
                '%">' +
                r +
                '%</td>'
              : '<td class="t-r"><b>' + r + '%</b></td>';
        }
        hrows.push(td ? '<tr class="sgc"><td class="t-l">' + n + '</td>' + td + '</tr>' : '');
      });
    });
    /* 직제순 유지(정렬하지 않음) */ tb.innerHTML =
      rows
        .map(function (r) {
          return r.h;
        })
        .join('') +
      etc +
      tot;
    li.sort(function (a, b) {
      return a.etc ? 1 : b.etc ? -1 : 0;
    });
    ch.innerHTML = li
      .map(function (x) {
        return hli(x.nm, x.ok, x.ng);
      })
      .join('');
  }
  window.onSearch(document.getElementById('schForm'));
  drawRg();
  msg(
    (sg ? '시군구별' : '시도별') +
      (SEL ? '(' + SEL + (SG ? ' ' + SG : '') + ')' : '') +
      ' 비교로 지역별 단말기 통계를 조회하였습니다.'
  );
}
/* 지역별 단말기 상태(연결·끊김 비율): 지역별 표의 지역 행(시도별 = 시도 + 기타, 시군구별 = 시군구 + 기타)에서 그림 */
function drawRg() {
  var el = document.getElementById('rgChart');
  if (!el) return;
  var D = [].filter
      .call(document.querySelectorAll('#deviceRegionTbody tr.clk'), function (tr) {
        return !tr.hidden;
      })
      .map(function (tr) {
        var c = tr.cells,
          ok = num(c[3].textContent),
          ng = num(c[4].textContent),
          t = ok + ng;
        return {
          n: c[0].textContent,
          ins: num(c[1].textContent),
          ok: ok,
          ng: ng,
          rr: ((ok / t) * 100).toFixed(1),
          rt: ((ng / t) * 100).toFixed(1)
        };
      }),
    N = D.map(function (d) {
      return d.n;
    }),
    sh = function (n) {
      if (/^기타/.test(n)) return n;
      if (n.indexOf(' ') > 0) return n;
      /* 시군구는 '울산 중구'처럼 시도 약칭 유지(전국 시군구별에서 같은 이름 구분) */ return n
        .replace(/통합특별시$/, '')
        .replace(/(특별자치도|특별자치시|광역시|특별시|도)$/, '')
        .replace(/^(충청|전라|경상)(남|북)$/, function (m, a, b) {
          return a[0] + b;
        });
    },
    tt = function (d) {
      return (
        d.n +
        '<br>설치 ' +
        d.ins.toLocaleString() +
        '대 · 연결 ' +
        d.ok.toLocaleString() +
        ' · 끊김 ' +
        d.ng.toLocaleString() +
        '<br>접속률 ' +
        d.rr +
        '%'
      );
    };
  document.getElementById('rgTit2').textContent = (UNIT === 'sgg' ? '시군구별' : '시도별') + ' 설치 현황';
  var nar = ecNar(el);
  el.style.height = (RGM === 'h' ? Math.max(220, D.length * 32 + 44) : Math.max(354, D.length * 20 + 60)) + 'px';
  var ch = echarts.getInstanceByDom(el);
  if (ch) {
    ch.clear();
    ch.resize();
  }
  var PN = ecNar(el); /* 도넛: 가운데 합계를 원 중심에 맞춤(textVerticalAlign), 좁은 화면은 범례를 아래로 */
  if (RGM === 'd') {
    if (PN) {
      el.style.height = 250 + (el.offsetWidth < 420 ? D.length : Math.ceil(D.length / 2)) * 24 + 'px';
      var c2 = echarts.getInstanceByDom(el);
      c2 && c2.resize();
    }
    var ins = D.reduce(function (s, d) {
        return s + d.ins;
      }, 0),
      P = [
        '#3e55e1',
        '#2b9bd8',
        '#00a37a',
        '#f5930b',
        '#8e6bd6',
        '#e0587a',
        '#5cb85c',
        '#d8a227',
        '#4b7bec',
        '#20b2aa',
        '#ff7f50',
        '#9aa6ee',
        '#6c8ebf',
        '#c97b63',
        '#7fb069',
        '#b07fc0',
        '#8e8e8e'
      ];
    return EC(el, {
      tooltip: {
        trigger: 'item',
        formatter: function (p) {
          return p.marker + tt(D[p.dataIndex]) + '<br>설치 비중 ' + p.percent + '%';
        }
      },
      title: {
        text: ins.toLocaleString(),
        subtext: '설치 대수',
        left: PN ? '50%' : '30%',
        top: PN ? 88 : 'middle',
        textAlign: 'center',
        textVerticalAlign: 'middle',
        textStyle: { fontSize: 22, fontWeight: 700, color: STC.tt },
        subtextStyle: { fontSize: 12, color: STC.gray },
        itemGap: 2
      },
      legend: ecLegend({
        type: PN ? 'plain' : 'scroll',
        orient: PN ? 'horizontal' : 'vertical',
        top: PN ? 230 : 'middle',
        width: PN ? '92%' : undefined,
        right: PN ? 'auto' : '2%',
        left: PN ? 'center' : 'auto',
        icon: 'circle',
        itemGap: 8,
        formatter: function (n) {
          var d = D.filter(function (x) {
            return x.n === n;
          })[0];
          return sh(n) + '  ' + ((d.ins / ins) * 100).toFixed(1) + '%  (접속률 ' + d.rr + '%)';
        }
      }),
      series: [
        {
          type: 'pie',
          radius: ['44%', '72%'],
          center: [PN ? '50%' : '30%', PN ? 115 : '50%'],
          radius: PN ? [60, 98] : ['44%', '72%'],
          label: { show: false },
          itemStyle: { borderColor: '#fff', borderWidth: 2 },
          data: D.map(function (d, i) {
            return { name: d.n, value: d.ins, itemStyle: { color: /기타/.test(d.n) ? '#c6c6c6' : P[i % P.length] } };
          })
        }
      ]
    });
  }
  /* 설치 대수가 중심(막대 길이), 접속률은 보조 — 전체 접속률보다 낮은 지역은 빨강으로 표시 */
  var tok = D.reduce(function (s, d) {
      return s + d.ok;
    }, 0),
    tall = D.reduce(function (s, d) {
      return s + d.ok + d.ng;
    }, 0),
    avg = tall ? +((tok / tall) * 100).toFixed(1) : 100,
    low = function (d) {
      return +d.rr < avg;
    },
    NOTE = [
      {
        type: 'text',
        left: 8,
        bottom: 4,
        style: { text: '접속률 빨강 = 전체 접속률(' + avg + '%) 미만', fill: STC.gray, fontSize: 11 }
      }
    ];
  if (RGM === 'v') {
    var mn = Math.floor(
      Math.min.apply(
        null,
        D.map(function (d) {
          return +d.rr;
        })
      ) - 1
    );
    return EC(el, {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: function (ps) {
          return tt(D[ps[0].dataIndex]);
        }
      },
      legend: ecLegend({ data: ['설치 대수', '접속률'] }),
      grid: { left: 52, right: 48, top: 46, bottom: D.length > 6 ? 78 : 44 },
      graphic: NOTE,
      xAxis: ecCat(N.map(sh), {
        axisLabel: { color: STC.tx, fontSize: 11, interval: 0, rotate: D.length > 6 ? 35 : 0 }
      }),
      yAxis: [
        ecVal(Object.assign(ecAxName('설치 대수(대)'), { axisLabel: { color: STC.gray, fontSize: 11 } })),
        ecVal(
          Object.assign(ecAxName('접속률(%)', 1), {
            min: Math.min(95, mn),
            max: 100,
            interval: 1,
            splitLine: { show: false },
            axisLabel: { color: STC.gray, fontSize: 11 }
          })
        )
      ],
      series: [
        {
          name: '설치 대수',
          type: 'bar',
          barMaxWidth: 32,
          itemStyle: { color: STC.pri || '#3e55e1', borderRadius: [3, 3, 0, 0] },
          label: {
            show: D.length <= 12,
            position: 'top',
            fontSize: 11,
            fontWeight: 600,
            color: STC.tt,
            formatter: function (p) {
              return p.value.toLocaleString();
            }
          },
          data: D.map(function (d) {
            return d.ins;
          })
        },
        {
          name: '접속률',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'circle',
          symbolSize: 7,
          lineStyle: { width: 2, color: STC.sc },
          itemStyle: { color: STC.sc },
          data: D.map(function (d) {
            return { value: +d.rr, itemStyle: { color: low(d) ? STC.dg : STC.sc } };
          })
        }
      ]
    });
  }
  EC(el, {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function (ps) {
        return tt(D[ps[0].dataIndex]);
      }
    },
    legend: { show: false },
    grid: { left: nar ? 84 : 130, right: nar ? 118 : 168, top: 12, bottom: 28 },
    graphic: NOTE,
    xAxis: ecVal({ splitLine: { show: false }, axisLabel: { show: false } }),
    yAxis: ecCat(nar ? N.map(sh) : N, {
      inverse: true,
      axisLabel: {
        color: STC.tt,
        fontSize: 12,
        fontWeight: 600,
        interval: 0,
        width: nar ? 76 : 120,
        overflow: 'truncate'
      }
    }),
    series: [
      {
        name: '설치 대수',
        type: 'bar',
        barMaxWidth: 16,
        itemStyle: { color: STC.pri || '#3e55e1', borderRadius: [0, 3, 3, 0] },
        data: D.map(function (d) {
          return d.ins;
        }),
        label: {
          show: true,
          position: 'right',
          formatter: function (p) {
            var d = D[p.dataIndex];
            return '{b|' + d.ins.toLocaleString() + '대}{a|  접속률 }' + (low(d) ? '{c|' : '{g|') + d.rr + '%}';
          },
          rich: {
            a: { color: STC.tx, fontSize: 12 },
            b: { color: STC.tt, fontWeight: 700, fontSize: 12 },
            g: { color: STC.sc, fontWeight: 700, fontSize: 12 },
            c: { color: STC.dg, fontWeight: 700, fontSize: 12 }
          }
        }
      }
    ]
  });
}
function showRegionDetail(tr) {
  tr.parentNode.querySelectorAll('tr').forEach(function (x) {
    x.classList.toggle('on', x === tr);
  });
  msg(tr.cells[0].textContent + ' 단말기 상태 통계를 표출합니다.');
}
/* 매체구분별 단말기 상태 [매체, 설치, 전체, 연결, 끊김] — 매체별 표와 같은 값. DMM(2026-11-12 설치 대수 주요·접속률 보조): h 가로 막대(설치 대수 + 접속률 라벨) · v 세로 막대(설치 대수) + 접속률 선(오른쪽 축) · d 비율(설치 대수 비중 도넛) */
/* 차트 종류 전환(공통): 버튼 그룹 선택 표시 → 모드 변수 저장 → 다시 그림 */
var RGM = 'h',
  DSM = 'c';
function chMode(b, v, m, f) {
  b.parentNode.querySelectorAll('button').forEach(function (x) {
    x.className = 'btn s ico ' + (x === b ? 'btn-pri' : 'btn-line');
  });
  window[v] = m;
  window[f]();
  msg(b.closest('.card-h').firstChild.textContent.trim() + ' 차트를 ' + b.title + '(으)로 표시합니다.');
}
var DM = [
    ['자동음성통보', 580, 175740, 172579, 3161],
    ['재해문자전광판', 360, 109080, 107558, 1522],
    ['마을방송', 412, 124836, 121750, 3086],
    ['자동우량경보', 100, 30300, 29586, 714]
  ],
  DMM = 'h',
  MPAL = ['#3e55e1', '#2b9bd8', '#00a37a', '#f5930b'];
function dmMode(b, m) {
  b.parentNode.querySelectorAll('button').forEach(function (x) {
    x.className = 'btn s ico ' + (x === b ? 'btn-pri' : 'btn-line');
  });
  DMM = m;
  drawDm();
  msg('매체구분별 단말기 설치 현황을 ' + b.title + '(으)로 표시합니다.');
}
function drawDm() {
  var el = document.getElementById('deviceTypeChart');
  var D = DM.map(function (r) {
      return {
        n: r[0],
        ins: r[1],
        t: r[2],
        ok: r[3],
        ng: r[4],
        rt: ((r[4] / r[2]) * 100).toFixed(1),
        rr: ((r[3] / r[2]) * 100).toFixed(1)
      };
    }),
    N = D.map(function (d) {
      return d.n;
    }),
    ins = D.reduce(function (s, d) {
      return s + d.ins;
    }, 0),
    tt = function (d) {
      return (
        d.n +
        '<br>설치 ' +
        d.ins.toLocaleString() +
        '대 · 연결 ' +
        d.ok.toLocaleString() +
        ' · 끊김 ' +
        d.ng.toLocaleString() +
        '<br>접속률 ' +
        d.rr +
        '%'
      );
    };
  var PN =
    ecNar(
      el
    ); /* 설치 대수 + 접속률(2026-12-01 다시 표시). 도넛: 가운데 합계를 원 중심에 맞춤, 좁은 화면은 범례를 아래로 */
  if (DMM === 'd')
    return EC(el, {
      tooltip: {
        trigger: 'item',
        formatter: function (p) {
          return p.marker + tt(D[p.dataIndex]) + ' · 설치 비중 ' + p.percent + '%';
        }
      },
      title: {
        text: ins.toLocaleString(),
        subtext: '설치 대수',
        left: PN ? '50%' : '26%',
        top: PN ? Math.round(el.clientHeight * 0.36) - 27 : 'middle',
        textAlign: 'center',
        textVerticalAlign: 'middle',
        textStyle: { fontSize: 22, fontWeight: 700, color: STC.tt },
        subtextStyle: { fontSize: 12, color: STC.gray },
        itemGap: 2
      },
      legend: ecLegend({
        orient: PN ? 'horizontal' : 'vertical',
        top: PN ? '72%' : 'middle',
        right: PN ? 'auto' : '4%',
        left: PN ? 'center' : 'auto',
        icon: 'circle',
        itemGap: 12,
        formatter: function (n) {
          var d = D.filter(function (x) {
            return x.n === n;
          })[0];
          return n + '  ' + ((d.ins / ins) * 100).toFixed(1) + '%  (접속률 ' + d.rr + '%)';
        }
      }),
      series: [
        {
          type: 'pie',
          radius: ['46%', '76%'],
          center: [PN ? '50%' : '26%', PN ? '36%' : '50%'],
          label: { show: false },
          itemStyle: { borderColor: '#fff', borderWidth: 2 },
          data: D.map(function (d, i) {
            return { name: d.n, value: d.ins, itemStyle: { color: MPAL[i] } };
          })
        }
      ]
    });
  /* 주요 지표 = 설치 대수(막대), 보조 지표 = 접속률 — 전체 접속률보다 낮은 매체는 빨강 */
  var tok = D.reduce(function (s, d) {
      return s + d.ok;
    }, 0),
    tall = D.reduce(function (s, d) {
      return s + d.t;
    }, 0),
    avg = +((tok / tall) * 100).toFixed(1),
    low = function (d) {
      return +d.rr < avg;
    },
    NOTE = [
      {
        type: 'text',
        left: 8,
        bottom: 4,
        style: { text: '접속률 빨강 = 전체 접속률(' + avg + '%) 미만', fill: STC.gray, fontSize: 11 }
      }
    ];
  if (DMM === 'v')
    return EC(el, {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: function (ps) {
          return tt(D[ps[0].dataIndex]);
        }
      },
      legend: ecLegend({ data: ['설치 대수', '접속률'] }),
      grid: { left: 52, right: 48, top: 46, bottom: 44 },
      graphic: NOTE,
      xAxis: ecCat(N, { axisLabel: { color: STC.tx, fontSize: 12, interval: 0 } }),
      yAxis: [
        ecVal(Object.assign(ecAxName('설치 대수(대)'), { axisLabel: { color: STC.gray, fontSize: 11 } })),
        ecVal(
          Object.assign(ecAxName('접속률(%)', 1), {
            min: 95,
            max: 100,
            interval: 1,
            splitLine: { show: false },
            axisLabel: { color: STC.gray, fontSize: 11 }
          })
        )
      ],
      series: [
        {
          name: '설치 대수',
          type: 'bar',
          barMaxWidth: 56,
          itemStyle: { color: STC.pri, borderRadius: [3, 3, 0, 0] },
          label: {
            show: true,
            position: 'top',
            fontSize: 12,
            fontWeight: 600,
            color: STC.tt,
            formatter: function (p) {
              return p.value.toLocaleString() + '대';
            }
          },
          data: D.map(function (d) {
            return d.ins;
          })
        },
        {
          name: '접속률',
          type: 'line',
          yAxisIndex: 1,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: { width: 2, color: STC.sc },
          itemStyle: { color: STC.sc },
          label: {
            show: true,
            position: 'top',
            distance: 6,
            fontSize: 11,
            fontWeight: 700,
            backgroundColor: '#fff',
            borderColor: '#d8d8d8',
            borderWidth: 1,
            borderRadius: 3,
            padding: [2, 4],
            formatter: function (p) {
              return p.value + '%';
            },
            color: STC.sc
          },
          data: D.map(function (d) {
            return {
              value: +d.rr,
              itemStyle: { color: low(d) ? STC.dg : STC.sc },
              label: { color: low(d) ? STC.dg : STC.sc }
            };
          })
        }
      ]
    });
  var nar = ecNar(el);
  EC(el, {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function (ps) {
        return tt(D[ps[0].dataIndex]);
      }
    },
    legend: { show: false },
    grid: { left: nar ? 92 : 104, right: nar ? 118 : 168, top: 12, bottom: 28 },
    graphic: NOTE,
    xAxis: ecVal({ splitLine: { show: false }, axisLabel: { show: false } }),
    yAxis: ecCat(N, { inverse: true, axisLabel: { color: STC.tt, fontSize: 12, fontWeight: 600, interval: 0 } }),
    series: [
      {
        name: '설치 대수',
        type: 'bar',
        barMaxWidth: 18,
        itemStyle: { color: STC.pri, borderRadius: [0, 3, 3, 0] },
        data: D.map(function (d) {
          return d.ins;
        }),
        label: {
          show: true,
          position: 'right',
          formatter: function (p) {
            var d = D[p.dataIndex];
            return '{b|' + d.ins.toLocaleString() + '대}{a|  접속률 }' + (low(d) ? '{c|' : '{g|') + d.rr + '%}';
          },
          rich: {
            a: { color: STC.tx, fontSize: 12 },
            b: { color: STC.tt, fontWeight: 700, fontSize: 12 },
            g: { color: STC.sc, fontWeight: 700, fontSize: 12 },
            c: { color: STC.dg, fontWeight: 700, fontSize: 12 }
          }
        }
      }
    ]
  });
}
/* 기간 구분: 연간·연도 범위·기간 = 월별(2026년 12월은 집계 전), 월 = 일별 */
function days(y, m) {
  return new Date(y, m, 0).getDate();
}
/* 표출방식(2026-12-01): 검색 기간 안을 연도별·월별·일별 점으로(stPts) */
function fut(y, m) {
  return y > NOW[0] || (y === NOW[0] && m > NOW[1]);
}
function stSer() {
  var f = document.getElementById('schForm'),
    G = stGran(),
    P = stPts(f, G);
  P.forEach(function (p) {
    if (p.ms) {
      var v = p.ms.filter(function (m) {
        return !fut(p.y, m);
      });
      p.vm = v;
      p.em = v.length ? v[v.length - 1] : null;
    } else p.vm = fut(p.y, p.m) ? [] : [p.m];
  });
  return {
    P: P,
    lb: P.map(function (p) {
      return p.lb;
    }),
    G: G,
    day: G === 'd',
    iv: stIv(P),
    many: P.length > 16
  };
}
/* 설치 대수 추이(2026-11-12): 현재(2026-11 말) 설치 대수에서 이후 월별 신규 설치(TA, 전체)를 비중대로 빼서 과거 값을 만든다 — 매체별·지역별 합계가 같게 */
var TA = [14, 10, 16, 20, 24, 18, 12, 15, 22, 17, 13, 9],
  NOW = [2026, 11];
function insRem(y, m) {
  var s = 0,
    yy = y,
    mm = m;
  while (yy < NOW[0] || (yy === NOW[0] && mm < NOW[1])) {
    mm++;
    if (mm > 12) {
      mm = 1;
      yy++;
    }
    s += TA[mm - 1];
  }
  return s;
}
function insSer(fin, tot, S) {
  return S.P.map(function (p) {
    var y = p.y,
      m = p.ms ? p.em : p.m;
    if (m == null || fut(y, m)) return null;
    var r = insRem(y, m);
    if (p.d) {
      var part = TA[m - 1] * (1 - p.d / p.dd);
      if (y === NOW[0] && m === NOW[1]) part = 0;
      r += part;
    }
    return Math.max(0, Math.round(fin - (r * fin) / tot));
  });
}
/* 매체별 접속률 추이(꺾은선) — 접속률 = 100 − (매체 기준 끊김률 + 월별 변동: 여름철 장마·태풍기 하락) */
var DMV = [
  [-0.3, -0.3, -0.2, -0.1, 0, 0.3, 0.8, 0.6, 0.2, -0.1, -0.2, 0],
  [-0.2, -0.2, -0.1, 0, 0, 0.2, 0.5, 0.4, 0.1, 0, -0.1, 0],
  [-0.4, -0.3, -0.2, 0, 0.2, 0.6, 1.3, 1, 0.3, -0.1, -0.2, 0],
  [-0.6, -0.5, -0.3, -0.1, 0.3, 0.9, 1.6, 1.2, 0.2, -0.2, -0.3, 0]
];
function dmTr() {
  var S = stSer(),
    IN = DM.map(function (md) {
      return insSer(md[1], 1452, S);
    }),
    RR = DM.map(function (md, k) {
      var base = (md[4] / md[2]) * 100;
      return S.lb.map(function (lb, i) {
        if (IN[k][i] == null) return null;
        var mm = S.P[i].vm,
          v =
            base +
            mm.reduce(function (a, m) {
              return a + DMV[k][m - 1];
            }, 0) /
              Math.max(1, mm.length) +
            (S.day ? Math.sin(i * 1.7 + k * 2.3) * 0.35 + Math.sin(i * 0.45 + k) * 0.25 : 0);
        return Math.min(100, Math.round((100 - Math.max(0, v)) * 10) / 10);
      });
    });
  return { S: S, IN: IN, RR: RR };
}
/* 접속률 추이 표(차트 아래): 표출 단위 행(최근 먼저) × 매체 접속률, 전체 = 설치 대수 가중 평균, 칸 title에 설치 대수 */
function buildDmTr() {
  var T = dmTr(),
    S = T.S,
    tb = document.getElementById('dvTrTbody'),
    rows = [];
  if (!tb) return;
  S.P.forEach(function (p, i) {
    if (T.IN[0][i] == null) return;
    var ti = 0,
      tr = 0;
    var td = DM.map(function (md, k) {
      var n = T.IN[k][i],
        r = T.RR[k][i];
      ti += n;
      tr += n * r;
      return '<td class="t-r" title="' + md[0] + ' 설치 ' + n.toLocaleString() + '대">' + r.toFixed(1) + '%</td>';
    }).join('');
    rows.unshift(
      '<tr><td>' +
        (S.G === 'y'
          ? p.y + '년'
          : S.G === 'm'
            ? p.y + '-' + String(p.m).padStart(2, '0')
            : p.y + '-' + String(p.m).padStart(2, '0') + '-' + String(p.d).padStart(2, '0')) +
        '</td>' +
        td +
        '<td class="t-r" title="설치 합계 ' +
        ti.toLocaleString() +
        '대"><b>' +
        (tr / ti).toFixed(1) +
        '%</b></td></tr>'
    );
  });
  tb.innerHTML = rows.join('') || '<tr class="nodata"><td colspan="6">검색된 결과가 없습니다.</td></tr>';
  document.getElementById('dvTrTh').textContent = { y: '연도', m: '월', d: '일자' }[S.G];
  document.getElementById('dvTrCnt').textContent = rows.length;
}
function drawDmTrend() {
  var el = document.getElementById('dmTrend');
  if (!el) return;
  var T0 = dmTr(),
    S = T0.S;
  var L = S.lb;
  var ch = echarts.getInstanceByDom(el);
  if (ch) ch.clear();
  var IN = T0.IN,
    RR = T0.RR;
  EC(el, {
    zoom: true,
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: function (ps) {
        var i = ps[0].dataIndex;
        if (IN[0][i] == null) return ps[0].axisValue + '<br>집계 전';
        var t = IN.reduce(function (a, r) {
          return a + r[i];
        }, 0);
        return (
          ps[0].axisValue +
          '<br>' +
          DM.map(function (md, k) {
            return (
              '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;background:' +
              MPAL[k] +
              '"></span>' +
              md[0] +
              ' ' +
              IN[k][i].toLocaleString() +
              '대 · 접속률 ' +
              RR[k][i] +
              '%'
            );
          }).join('<br>') +
          '<br><b>설치 합계 ' +
          t.toLocaleString() +
          '대</b>'
        );
      }
    },
    legend: ecLegend({
      left: 'center',
      right: 'auto',
      data: DM.map(function (md) {
        return md[0];
      }),
      icon: 'rect',
      itemHeight: 10,
      itemWidth: 10
    }),
    grid: { left: 52, right: 44, top: 46, bottom: 26 },
    xAxis: ecCat(L, { axisLabel: { color: STC.tx, fontSize: 11, interval: S.iv } }),
    yAxis: [
      ecVal(Object.assign(ecAxName('설치 대수(대)'), { min: 0, axisLabel: { color: STC.gray, fontSize: 11 } })),
      ecVal(
        Object.assign(ecAxName('접속률(%)', 1), {
          min: 95,
          max: 100,
          interval: 1,
          splitLine: { show: false },
          axisLabel: { color: STC.gray, fontSize: 11 }
        })
      )
    ],
    series: DM.map(function (md, k) {
      return {
        name: md[0],
        type: 'bar',
        stack: 'ins',
        barMaxWidth: S.day ? 10 : 22,
        itemStyle: { color: MPAL[k], opacity: 0.35 },
        emphasis: { itemStyle: { opacity: 0.6 } },
        data: IN[k]
      };
    }).concat(
      DM.map(function (md, k) {
        return {
          name: md[0],
          type: 'line',
          yAxisIndex: 1,
          symbolSize: S.day ? 3 : 6,
          lineStyle: { width: 2 },
          itemStyle: { color: MPAL[k] },
          z: 3,
          data: RR[k]
        };
      })
    )
  });
}
/* 상태별 표 데이터(2026-11-12): 기간 유형이 월이면 일자별, 그 밖(연간·연도 범위·기간)은 월별 — 전체 = 설치 대수 × 일수(단말기마다 하루 1건 — 그날 최종 상태정보), 접속률은 월별 계절 변동(장마·태풍기 하락) + 일별 변동 */
function buildStatus() {
  var S = stSer(),
    tb = document.getElementById('deviceStatusTbody'),
    rows = [],
    T = [0, 0, 0];
  S.P.forEach(function (p) {
    var y = p.y,
      d = p.d,
      t = 0,
      ok = 0,
      ng = 0,
      any = 0,
      cur = 0;
    p.vm.forEach(function (m) {
      if (d && y === NOW[0] && m === NOW[1] && d > 11) return;
      if (y === NOW[0] && m === NOW[1]) cur = 1;
      var ins = insSer(1452, 1452, { P: [{ y: y, m: m, d: d, dd: p.dd }] })[0],
        dv =
          DMV.reduce(function (a, r) {
            return a + r[m - 1];
          }, 0) / DMV.length,
        n = d ? 1 : y === NOW[0] && m === NOW[1] ? 11 : days(y, m),
        rr = 98.1 - dv + (d ? Math.sin(d * 1.3 + m) * 0.35 + Math.sin(d * 0.47) * 0.2 : Math.sin(m * 1.9 + y) * 0.08),
        tt = ins * n,
        g = Math.round((tt * (100 - rr)) / 100);
      t += tt;
      ng += g;
      ok += tt - g;
      any = 1;
    });
    if (!any) return;
    T[0] += t;
    T[1] += ok;
    T[2] += ng;
    var k =
      S.G === 'y' ? String(y) : y + '-' + String(p.m).padStart(2, '0') + (d ? '-' + String(d).padStart(2, '0') : '');
    rows.unshift(
      '<tr><td' +
        (!d && cur ? ' title="집계 중(11일까지)"' : '') +
        '>' +
        k +
        '</td><td class="t-r">' +
        t.toLocaleString() +
        '</td><td class="t-r">' +
        ok.toLocaleString() +
        '</td><td class="t-r">' +
        ng.toLocaleString() +
        '</td><td class="t-r">' +
        ((ok / t) * 100).toFixed(1) +
        '%</td></tr>'
    );
  });
  tb.innerHTML =
    rows.join('') +
    '<tr class="tot"><td>합계</td><td class="t-r">' +
    T[0].toLocaleString() +
    '</td><td class="t-r">' +
    T[1].toLocaleString() +
    '</td><td class="t-r">' +
    T[2].toLocaleString() +
    '</td><td class="t-r">' +
    (T[0] ? ((T[1] / T[0]) * 100).toFixed(1) : '0.0') +
    '%</td></tr>';
  document.getElementById('dsTh').textContent = { y: '연도', m: '월', d: '일자' }[S.G];
  document.getElementById('dsCnt').textContent = rows.length;
  if (!document.getElementById('tabStatus').hidden) drawStatus();
}
/* 일자별 연결·끊김 추이: 상태별 표 데이터로 그림(연결=선·왼쪽 축, 끊김=막대·오른쪽 축) */
function drawStatus() {
  var el = document.getElementById('deviceStatusChart');
  if (!el) return;
  var R = [].filter
      .call(document.querySelectorAll('#deviceStatusTbody tr'), function (tr) {
        return !tr.classList.contains('tot');
      })
      .map(function (tr) {
        var k = tr.cells[0].textContent;
        return {
          k: k,
          d:
            k.length === 4
              ? k + '년'
              : k.length === 7
                ? +k.slice(5) + '월' + (+k.slice(0, 4) === NOW[0] && +k.slice(5) === NOW[1] ? '(~11일)' : '')
                : k.slice(5),
          ok: num(tr.cells[2].textContent),
          ng: num(tr.cells[3].textContent)
        };
      })
      .sort(function (a, b) {
        return a.k < b.k ? -1 : 1;
      }),
    IV =
      R.length > 40
        ? function (i) {
            return /-01$/.test(R[i].k);
          }
        : R.length > 16
          ? function (i) {
              return i === 0 || (i + 1) % 5 === 0;
            }
          : 0,
    X = ecCat(
      R.map(function (r) {
        return r.d;
      }),
      { axisLabel: { color: STC.tx, fontSize: 11, interval: IV } }
    );
  var ch = echarts.getInstanceByDom(el);
  if (ch) ch.clear();
  if (DSM === 's')
    return EC(el, {
      zoom: true,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: function (ps) {
          var r = R[ps[0].dataIndex];
          return (
            ps[0].name +
            '<br>연결 ' +
            r.ok.toLocaleString() +
            '건 (' +
            ps[0].value +
            '%)<br>끊김 ' +
            r.ng.toLocaleString() +
            '건 (' +
            ps[1].value +
            '%)'
          );
        }
      },
      legend: ecLegend({ left: 'center', right: 'auto', data: ['연결', '끊김'] }),
      grid: { left: 44, right: 12, top: 34, bottom: 26 },
      xAxis: X,
      yAxis: ecVal(
        Object.assign(ecAxName('(%)'), { min: 90, max: 100, interval: 2, axisLabel: { color: STC.gray, fontSize: 11 } })
      ),
      series: [
        {
          name: '연결',
          type: 'bar',
          stack: 't',
          barMaxWidth: 28,
          itemStyle: { color: STC.sc },
          data: R.map(function (r) {
            return +((r.ok / (r.ok + r.ng)) * 100).toFixed(1);
          })
        },
        {
          name: '끊김',
          type: 'bar',
          stack: 't',
          barMaxWidth: 28,
          itemStyle: { color: STC.dg },
          data: R.map(function (r) {
            return +((r.ng / (r.ok + r.ng)) * 100).toFixed(1);
          })
        }
      ]
    });
  if (DSM === 'l')
    return EC(el, {
      zoom: true,
      tooltip: {
        trigger: 'axis',
        formatter: function (ps) {
          var r = R[ps[0].dataIndex];
          return (
            ps[0].name +
            '<br>접속률 ' +
            ps[0].value +
            '%<br>연결 ' +
            r.ok.toLocaleString() +
            ' · 끊김 ' +
            r.ng.toLocaleString()
          );
        }
      },
      legend: ecLegend({ left: 'center', right: 'auto', data: ['접속률'] }),
      grid: { left: 44, right: 64, top: 34, bottom: 26 },
      xAxis: ecCat(
        R.map(function (r) {
          return r.d;
        }),
        { boundaryGap: false, axisLabel: { color: STC.tx, fontSize: 11, interval: IV } }
      ),
      yAxis: ecVal(
        Object.assign(ecAxName('(%)'), { min: 96, max: 100, interval: 1, axisLabel: { color: STC.gray, fontSize: 11 } })
      ),
      series: [
        {
          name: '접속률',
          type: 'line',
          symbolSize: 6,
          lineStyle: { width: 2, color: STC.sc },
          itemStyle: { color: STC.sc },
          areaStyle: { color: 'rgba(0,138,30,.08)' },
          label: { show: R.length <= 16, position: 'top', fontSize: 11, color: STC.tt, formatter: '{c}%' },
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: { color: STC.dg, type: 'dashed' },
            label: { formatter: '기준 98%', color: STC.dg, fontSize: 11 },
            data: [{ yAxis: 98 }]
          },
          data: R.map(function (r) {
            return +((r.ok / (r.ok + r.ng)) * 100).toFixed(1);
          })
        }
      ]
    });
  EC(el, {
    zoom: true,
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: function (v) {
        return v.toLocaleString() + '건';
      }
    },
    legend: ecLegend({ left: 'center', right: 'auto', data: ['연결', '끊김'] }),
    grid: { left: 52, right: 48, top: 46, bottom: 26 },
    xAxis: X,
    yAxis: [
      ecVal(Object.assign(ecAxName('연결(건)'), { scale: true, axisLabel: { color: STC.gray, fontSize: 11 } })),
      ecVal(
        Object.assign(ecAxName('끊김(건)', 1), {
          min: 0,
          position: 'right',
          splitLine: { show: false },
          axisLabel: { color: STC.gray, fontSize: 11 }
        })
      )
    ],
    series: [
      {
        name: '끊김',
        type: 'bar',
        yAxisIndex: 1,
        barMaxWidth: 28,
        itemStyle: { color: STC.dg, opacity: 0.45 },
        emphasis: { itemStyle: { opacity: 0.85 } },
        data: R.map(function (r) {
          return r.ng;
        })
      },
      {
        name: '연결',
        type: 'line',
        yAxisIndex: 0,
        symbolSize: 6,
        lineStyle: { width: 2, color: STC.sc },
        itemStyle: { color: STC.sc },
        data: R.map(function (r) {
          return r.ok;
        }),
        z: 3
      }
    ]
  });
}
function ymd(s) {
  var p = s.split(/[-\/]/);
  return new Date(+p[0], p[1] - 1, +p[2]);
}
/* 표출방식(검색영역 밖, 바로 적용): 매체별·접속상태 탭 = 기간 단위(연도별·월별·일별), 지역별 탭 = 지역 단위(시도별·시군구별) — 2026-12-01 */
/* 매체구분 필터는 매체별 탭에서 숨김(탭이 이미 매체별로 나눠 보여 줌 — 2026-12-01 사용자 요청) */
function dispTab(id) {
  var r = id === 'tabRegion';
  document.getElementById('devCond').hidden = id === 'tabType';
  document.getElementById('dispPer').hidden = r;
  document.getElementById('regionUnit').hidden = !r;
}
function dispChg() {
  drawDmTrend();
  buildDmTr();
  buildStatus();
  var e = document.getElementById('dispPer');
  msg('추이를 ' + e.selectedOptions[0].text + '로 표출합니다.');
}
/* 초기화: 검색 조건만(표출방식은 유지) */
document.querySelector('.sch-box').addEventListener('reset', function () {
  setTimeout(function () {
    setUnit(document.getElementById('regionUnit').value);
  });
});
window.onTab = function (id) {
  dispTab(id);
  if (id === 'tabType') {
    drawDmTrend();
    drawDm();
  }
  if (id === 'tabStatus') drawStatus();
  if (id === 'tabRegion') drawRg();
  msg({ tabType: '매체별', tabRegion: '지역별', tabStatus: '접속상태' }[id] + ' 단말기 통계를 조회하였습니다.');
};
/* TODO(API): 검색 조건(form)으로 목록 조회 API 호출 후 목록·건수·페이징 갱신 */
window.onSearch = function (f) {
  if (rgKey() !== RGKEY) {
    RGKEY = rgKey();
    setUnit(rUnit());
    return false;
  }
  var top = document.getElementById('schForm');
  var t = f.selPeriodType,
    p =
      t.value === 'custom'
        ? f.startDate.value + ' ~ ' + f.endDate.value
        : t.value === 'yrange'
          ? f.selYearFrom.value + '년 ~ ' + f.selYearTo.value + '년'
          : f.selYear.value + (t.value === 'month' ? ' ' + f.selMonth.value : '');
  if (t.value === 'yrange' && +f.selYearFrom.value > +f.selYearTo.value) {
    alertMsg('시작 연도는 끝 연도보다 늦을 수 없습니다.', { ico: 'wn', focus: f.selYearFrom });
    return false;
  }
  if (t.value === 'custom') {
    var a2 = ymd(f.startDate.value),
      b2 = ymd(f.endDate.value);
    if (isNaN(a2) || isNaN(b2) || a2 > b2 || (b2 - a2) / 864e5 > 365) {
      alertMsg('조회 기간은 최대 1년까지 선택할 수 있습니다.', { ico: 'wn', focus: '#startDate' });
      return false;
    }
  }
  /* 차트 제목 옆 조회조건: 기간 · 지역(전국/시도) · 매체(전체면 '전체 매체') */
  var sd = f.rgSido.value ? f.rgSido.value + (UNIT === 'sgg' && f.rgSgg.value ? ' ' + f.rgSgg.value : '') : '',
    md =
      f.selDevice.value && !document.getElementById('devCond').hidden
        ? f.selDevice.selectedOptions[0].text
        : '전체 매체',
    v = p + ' · ' + (sd || '전국') + ' · ' + md;
  document.querySelectorAll('[data-cond]').forEach(function (e) {
    e.textContent = v;
    e.title = '조회기간: ' + p + ' | 지역: ' + regionText(f) + ' | 매체: ' + md;
  });
  drawDm();
  drawDmTrend();
  buildDmTr();
  buildStatus();
  if (!document.getElementById('tabRegion').hidden) drawRg();
};
rgOpts();
window.onSearch(document.getElementById('schForm'));
document.getElementById('schForm').addEventListener('reset', function () {
  setTimeout(function () {
    window.onSearch(document.getElementById('schForm'));
  });
});
function regionText(f) {
  return (
    (UNIT === 'sgg' ? '시군구별' : '시도별') +
    (f.rgSido.value ? '(' + f.rgSido.value + (UNIT === 'sgg' && f.rgSgg.value ? ' ' + f.rgSgg.value : '') + ')' : '')
  );
}
document.querySelector('.sch-box').addEventListener('reset', function () {
  setTimeout(function () {
    changePeriodType(document.getElementById('selPeriodType').value);
  });
});
