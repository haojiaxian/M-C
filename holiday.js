/* 节日自动活动 v1.0 —— HKC · 我的世界网页版
   到节日自动启用：顶部祝福条 + 节日动态壁纸；节日一过自动恢复原壁纸。
   调试：?festival=<节日id 或 中文名> 预览；?festival=off 关闭。 */
(function () {
  if (window.__hkcFest) return;
  window.__hkcFest = true;

  /* ---------------- 农历节日表（2026–2045，由农历算法生成） ---------------- */
  var LUNAR = {
    "2026-02-16":"chuxi","2026-02-17":"chunjie","2026-03-03":"yuanxiao","2026-06-19":"duanwu","2026-08-19":"qixi","2026-09-25":"zhongqiu",
    "2026-10-18":"chongyang","2027-01-15":"laba","2027-02-05":"chuxi","2027-02-06":"chunjie","2027-02-20":"yuanxiao","2027-06-09":"duanwu",
    "2027-08-08":"qixi","2027-09-15":"zhongqiu","2027-10-08":"chongyang","2028-01-04":"laba","2028-01-25":"chuxi","2028-01-26":"chunjie",
    "2028-02-09":"yuanxiao","2028-05-28":"duanwu","2028-08-26":"qixi","2028-10-03":"zhongqiu","2028-10-26":"chongyang","2029-01-22":"laba",
    "2029-02-12":"chuxi","2029-02-13":"chunjie","2029-02-27":"yuanxiao","2029-06-16":"duanwu","2029-08-16":"qixi","2029-09-22":"zhongqiu",
    "2029-10-16":"chongyang","2030-01-11":"laba","2030-02-02":"chuxi","2030-02-03":"chunjie","2030-02-17":"yuanxiao","2030-06-05":"duanwu",
    "2030-08-05":"qixi","2030-09-12":"zhongqiu","2030-10-05":"chongyang","2031-01-01":"laba","2031-01-22":"chuxi","2031-01-23":"chunjie",
    "2031-02-06":"yuanxiao","2031-06-24":"duanwu","2031-08-24":"qixi","2031-10-01":"zhongqiu","2031-10-24":"chongyang","2032-01-20":"laba",
    "2032-02-10":"chuxi","2032-02-11":"chunjie","2032-02-25":"yuanxiao","2032-06-12":"duanwu","2032-08-12":"qixi","2032-09-19":"zhongqiu",
    "2032-10-12":"chongyang","2033-01-08":"laba","2033-01-30":"chuxi","2033-01-31":"chunjie","2033-02-14":"yuanxiao","2033-06-01":"duanwu",
    "2033-08-01":"qixi","2033-09-08":"zhongqiu","2033-10-01":"chongyang","2034-01-27":"laba","2034-02-18":"chuxi","2034-02-19":"chunjie",
    "2034-03-05":"yuanxiao","2034-06-20":"duanwu","2034-08-20":"qixi","2034-09-27":"zhongqiu","2034-10-20":"chongyang","2035-01-16":"laba",
    "2035-02-07":"chuxi","2035-02-08":"chunjie","2035-02-22":"yuanxiao","2035-06-10":"duanwu","2035-08-10":"qixi","2035-09-16":"zhongqiu",
    "2035-10-09":"chongyang","2036-01-05":"laba","2036-01-27":"chuxi","2036-01-28":"chunjie","2036-02-11":"yuanxiao","2036-05-30":"duanwu",
    "2036-08-28":"qixi","2036-10-04":"zhongqiu","2036-10-27":"chongyang","2037-01-23":"laba","2037-02-14":"chuxi","2037-02-15":"chunjie",
    "2037-03-01":"yuanxiao","2037-06-18":"duanwu","2037-08-17":"qixi","2037-09-24":"zhongqiu","2037-10-17":"chongyang","2038-01-12":"laba",
    "2038-02-03":"chuxi","2038-02-04":"chunjie","2038-02-18":"yuanxiao","2038-06-07":"duanwu","2038-08-07":"qixi","2038-09-13":"zhongqiu",
    "2038-10-07":"chongyang","2039-01-02":"laba","2039-01-23":"chuxi","2039-01-24":"chunjie","2039-02-07":"yuanxiao","2039-05-27":"duanwu",
    "2039-08-26":"qixi","2039-10-02":"zhongqiu","2039-10-26":"chongyang","2040-01-21":"laba","2040-02-11":"chuxi","2040-02-12":"chunjie",
    "2040-02-26":"yuanxiao","2040-06-14":"duanwu","2040-08-14":"qixi","2040-09-20":"zhongqiu","2040-10-14":"chongyang","2041-01-10":"laba",
    "2041-01-31":"chuxi","2041-02-01":"chunjie","2041-02-15":"yuanxiao","2041-06-03":"duanwu","2041-08-03":"qixi","2041-09-10":"zhongqiu",
    "2041-10-03":"chongyang","2041-12-30":"laba","2042-01-21":"chuxi","2042-01-22":"chunjie","2042-02-05":"yuanxiao","2042-06-22":"duanwu",
    "2042-08-22":"qixi","2042-09-28":"zhongqiu","2042-10-22":"chongyang","2043-01-18":"laba","2043-02-09":"chuxi","2043-02-10":"chunjie",
    "2043-02-24":"yuanxiao","2043-06-11":"duanwu","2043-08-11":"qixi","2043-09-17":"zhongqiu","2043-10-11":"chongyang","2044-01-07":"laba",
    "2044-01-29":"chuxi","2044-01-30":"chunjie","2044-02-13":"yuanxiao","2044-05-31":"duanwu","2044-07-31":"qixi","2044-10-05":"zhongqiu",
    "2044-10-29":"chongyang","2045-01-25":"laba","2045-02-16":"chuxi","2045-02-17":"chunjie","2045-03-03":"yuanxiao","2045-06-19":"duanwu",
    "2045-08-19":"qixi","2045-09-25":"zhongqiu","2045-10-18":"chongyang","2046-01-14":"laba","2046-02-05":"chuxi"
  };

  /* ---------------- 节日定义 ---------------- */
  var FEST = {
    newyear:   { name: '元旦',       tone: 'joy',    theme: 'festive',   line: '祝大家新年快乐！' },
    chunjie:   { name: '春节',       tone: 'joy',    theme: 'festive',   line: '祝大家春节快乐，新的一年顺顺利利！' },
    yuanxiao:  { name: '元宵节',     tone: 'joy',    theme: 'lantern',   line: '祝大家元宵节快乐，团团圆圆！' },
    qingming:  { name: '清明节',     tone: 'solemn', theme: 'solemn',    line: '慎终追远，思念长存。' },
    laodong:   { name: '劳动节',     tone: 'joy',    theme: 'festive',   line: '祝大家劳动节快乐，好好放个假！' },
    muqin:     { name: '母亲节',     tone: 'joy',    theme: 'warm',      line: '祝所有妈妈母亲节快乐！' },
    ertong:    { name: '儿童节',     tone: 'joy',    theme: 'kids',      line: '祝大家儿童节快乐！' },
    fuqin:     { name: '父亲节',     tone: 'joy',    theme: 'warm',      line: '祝所有爸爸父亲节快乐！' },
    duanwu:    { name: '端午节',     tone: 'joy',    theme: 'leaves',    line: '祝大家端午节快乐，记得吃粽子！' },
    qixi:      { name: '七夕',       tone: 'joy',    theme: 'lantern',   line: '祝大家七夕快乐！' },
    jiaoshi:   { name: '教师节',     tone: 'joy',    theme: 'warm',      line: '祝所有老师教师节快乐！' },
    zhongqiu:  { name: '中秋节',     tone: 'joy',    theme: 'moon',      line: '祝大家中秋节快乐，月圆人团圆！' },
    guoqing:   { name: '国庆节',     tone: 'solemn', theme: 'solemn',    line: '愿山河无恙，国泰民安。' },
    chongyang: { name: '重阳节',     tone: 'joy',    theme: 'leaves',    line: '祝大家重阳节安康，记得陪陪家里的老人。' },
    laba:      { name: '腊八节',     tone: 'joy',    theme: 'warm',      line: '祝大家腊八节快乐，喝碗腊八粥！' },
    chuxi:     { name: '除夕',       tone: 'joy',    theme: 'festive',   line: '祝大家除夕快乐，新年见！' },
    dongzhi:   { name: '冬至',       tone: 'joy',    theme: 'warm',      line: '祝大家冬至快乐，记得吃饺子。' },
    lieshi:    { name: '烈士纪念日', tone: 'solemn', theme: 'solemn',    line: '向所有为国捐躯的英雄致敬。' },
    gongji:    { name: '国家公祭日', tone: 'solemn', theme: 'solemn',    line: '铭记历史，珍爱和平。' },
    shengdan:  { name: '圣诞节',     tone: 'joy',    theme: 'snow',      line: '祝大家圣诞快乐！' }
  };

  /* 固定公历节日（月, 日, id） */
  var SOLAR = [
    [1, 1, 'newyear'], [5, 1, 'laodong'], [6, 1, 'ertong'], [9, 10, 'jiaoshi'],
    [9, 30, 'lieshi'], [10, 1, 'guoqing'], [12, 13, 'gongji'], [12, 25, 'shengdan']
  ];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function nDays(d) { return Math.round((d - new Date(d.getFullYear(), 0, 1)) / 86400000); }

  /* 清明、冬至（21 世纪通用算式） */
  function qingmingDay(y) { var n = y % 100; return Math.floor(n * 0.2422 + 4.81) - Math.floor(n / 4); }
  function dongzhiDay(y) { var n = y % 100; return Math.floor(n * 0.2422 + 21.94) - Math.floor(n / 4); }
  /* 母亲节＝5 月第二个周日；父亲节＝6 月第三个周日 */
  function nthSunday(y, m, n) {
    var first = new Date(y, m - 1, 1).getDay();
    var day = 1 + ((7 - first) % 7) + (n - 1) * 7;
    return day;
  }

  function solarMap(y) {
    var map = {};
    SOLAR.forEach(function (s) { map[y + '-' + pad(s[0]) + '-' + pad(s[1])] = s[2]; });
    map[y + '-04-' + pad(qingmingDay(y))] = 'qingming';
    map[y + '-12-' + pad(dongzhiDay(y))] = 'dongzhi';
    map[y + '-05-' + pad(nthSunday(y, 5, 2))] = 'muqin';
    map[y + '-06-' + pad(nthSunday(y, 6, 3))] = 'fuqin';
    return map;
  }

  function findFest(d) {
    var key = ymd(d);
    if (LUNAR[key]) return { id: LUNAR[key], m: d.getMonth() + 1, d: d.getDate() };
    var s = solarMap(d.getFullYear())[key];
    if (s) return { id: s, m: d.getMonth() + 1, d: d.getDate() };
    return null;
  }

  /* ---------------- 顶部祝福条 ---------------- */
  var CSS = '' +
    'body.hkc-fest{padding-top:calc(46px + env(safe-area-inset-top,0px)) !important;}' +
    'body.hkc-fest #bgvid{display:none !important;}' +
    'body.hkc-fest::before{background:radial-gradient(120% 75% at 50% 0%,rgba(6,10,14,.06) 0%,rgba(6,10,14,.42) 55%,rgba(6,10,14,.72) 100%),linear-gradient(180deg,rgba(6,10,14,.16) 0%,rgba(6,10,14,.62) 100%) !important;}' +
    '#hkcFestCv{position:fixed;inset:0;z-index:0;width:100%;height:100%;display:block;}' +
    '#hkcFestBar{position:fixed;top:0;left:0;right:0;z-index:900;display:flex;align-items:center;gap:10px;' +
    'padding:calc(9px + env(safe-area-inset-top,0px)) 14px 9px;font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif;' +
    'font-size:15px;line-height:1.45;letter-spacing:.02em;box-shadow:0 2px 14px rgba(0,0,0,.45);}' +
    '#hkcFestBar.joy{background:linear-gradient(90deg,#8c1414 0%,#c2331f 55%,#a8231a 100%);color:#fff5e6;' +
    'border-bottom:2px solid rgba(255,196,74,.75);}' +
    '#hkcFestBar.solemn{background:linear-gradient(90deg,#161a21 0%,#1e242e 100%);color:#d7dde6;' +
    'border-bottom:1px solid rgba(190,160,90,.55);}' +
    '#hkcFestBar .ico{flex:0 0 auto;font-size:16px;opacity:.95;}' +
    '#hkcFestBar .txt{flex:1 1 auto;min-width:0;font-weight:700;text-shadow:1px 1px 0 rgba(0,0,0,.35);}' +
    '#hkcFestBar .x{flex:0 0 auto;width:26px;height:26px;border:0;border-radius:4px;cursor:pointer;' +
    'background:rgba(255,255,255,.16);color:#fff;font-size:15px;line-height:26px;padding:0;}' +
    '#hkcFestBar .x:hover{background:rgba(255,255,255,.28);}' +
    '@media(max-width:560px){#hkcFestBar{font-size:13.5px;gap:8px;padding-left:10px;padding-right:8px;}body.hkc-fest{padding-top:calc(42px + env(safe-area-inset-top,0px)) !important;}}';

  function injectCSS() {
    var st = document.createElement('style');
    st.id = 'hkcFestStyle';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function banner(fest, info) {
    var f = FEST[fest];
    var txt = '今天是' + info.m + '月' + info.d + '日，';
    if (f.tone === 'joy') {
      txt += f.line;
    } else {
      txt += f.name + '。' + f.line;
    }
    var bar = document.createElement('div');
    bar.id = 'hkcFestBar';
    bar.className = f.tone === 'joy' ? 'joy' : 'solemn';
    bar.innerHTML = '<span class="ico">' + (f.tone === 'joy' ? '🎉' : '🕯') + '</span>' +
      '<span class="txt"></span>' +
      '<button class="x" title="收起提示" aria-label="收起">×</button>';
    bar.querySelector('.txt').textContent = txt;
    bar.querySelector('.x').onclick = function () { bar.remove(); };
    document.body.appendChild(bar);
  }

  /* ---------------- 节日动态壁纸（Canvas） ---------------- */
  var THEMES = {
    fireworks: { sky: [[30, 38, 74], [10, 12, 26]], accent: '#ffd24a', mode: 'fireworks' },
    festive:   { sky: [[78, 20, 22], [24, 6, 10]],  accent: '#ffcf5a', mode: 'fireworks' },
    lantern:   { sky: [[48, 26, 70], [12, 8, 24]],  accent: '#ffb347', mode: 'lantern' },
    moon:      { sky: [[14, 24, 50], [5, 7, 16]],  accent: '#ffe9a8', mode: 'moon' },
    kids:      { sky: [[28, 50, 44], [8, 14, 16]],  accent: '#7ee0a8', mode: 'confetti' },
    warm:      { sky: [[66, 40, 18], [16, 10, 8]],  accent: '#ffc978', mode: 'bokeh' },
    leaves:    { sky: [[22, 50, 32], [6, 14, 10]],  accent: '#9ad86a', mode: 'leaves' },
    snow:      { sky: [[32, 42, 60], [10, 12, 22]], accent: '#dff0ff', mode: 'snow' },
    solemn:    { sky: [[22, 26, 32], [8, 9, 12]],   accent: '#cbb47a', mode: 'solemn' }
  };

  function startTheme(themeKey) {
    var T = THEMES[themeKey] || THEMES.fireworks;
    var cv = document.createElement('canvas');
    cv.id = 'hkcFestCv';
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, DPR = 1;
    var parts = [], bursts = [], t = 0, last = performance.now();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      DPR = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth = window.innerWidth;
      H = cv.clientHeight = window.innerHeight;
      cv.width = Math.floor(W * DPR);
      cv.height = Math.floor(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function rnd(a, b) { return a + Math.random() * (b - a); }

    function sky() {
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgb(' + T.sky[0].join(',') + ')');
      g.addColorStop(1, 'rgb(' + T.sky[1].join(',') + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    function spawn() {
      var m = T.mode;
      if (m === 'fireworks') {
        if (Math.random() < 0.09) {
          bursts.push({ x: rnd(W * .12, W * .88), y: rnd(H * .12, H * .52), r: 0, life: 0,
            hue: [45, 12, 190, 320][Math.floor(Math.random() * 4)] });
        }
        if (parts.length < 120) parts.push({ x: rnd(0, W), y: -10, vy: rnd(8, 22), vx: rnd(-4, 4), s: rnd(1, 2.4), a: rnd(.3, .9), k: 'dot', hue: 45 });
        if (Math.random() < 0.02 && parts.length < 130) {
          parts.push({ x: rnd(W * .06, W * .94), y: H + 60, vy: rnd(-9, -18), vx: rnd(-2, 2), s: rnd(10, 18), a: rnd(.45, .8), k: 'lantern', hue: 28, ph: Math.random() * 6.28 });
        }
      } else if (m === 'lantern') {
        if (parts.length < 26 && Math.random() < 0.08) parts.push({ x: rnd(W * .08, W * .92), y: H + 40, vy: rnd(-14, -30), vx: rnd(-3, 3), s: rnd(9, 20), a: rnd(.5, .95), k: 'lantern', hue: 28, ph: Math.random() * 6.28 });
      } else if (m === 'confetti') {
        if (parts.length < 90) parts.push({ x: rnd(0, W), y: -14, vy: rnd(24, 58), vx: rnd(-16, 16), s: rnd(3, 7), a: rnd(.6, 1), k: 'rect', hue: rnd(0, 360), rot: rnd(0, 6.28), vr: rnd(-3, 3) });
      } else if (m === 'bokeh') {
        if (parts.length < 26) parts.push({ x: rnd(0, W), y: rnd(H * .2, H * 1.15), vy: rnd(-8, -20), vx: rnd(-4, 4), s: rnd(6, 26), a: rnd(.10, .30), k: 'glow', hue: 36 });
      } else if (m === 'leaves') {
        if (parts.length < 34) parts.push({ x: rnd(-40, W + 40), y: rnd(-30, H * .3), vy: rnd(12, 30), vx: rnd(-14, 6), s: rnd(5, 12), a: rnd(.35, .8), k: 'leaf', hue: rnd(80, 130), rot: rnd(0, 6.28), vr: rnd(-2, 2) });
      } else if (m === 'snow') {
        if (parts.length < 130) parts.push({ x: rnd(0, W), y: -8, vy: rnd(14, 44), vx: rnd(-8, 8), s: rnd(1.2, 3.6), a: rnd(.35, .9), k: 'dot', hue: 200 });
      } else if (m === 'solemn') {
        if (parts.length < 40) parts.push({ x: rnd(0, W), y: rnd(H * .3, H * 1.1), vy: rnd(-6, -14), vx: rnd(-2, 2), s: rnd(1, 2.6), a: rnd(.12, .38), k: 'dot', hue: 44 });
      }
    }

    function drawPart(p, dt) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.k === 'lantern') p.x += Math.sin(t * 1.4 + p.ph) * 8 * dt;
      if (p.k === 'rect' || p.k === 'leaf') p.rot += p.vr * dt;
      ctx.globalAlpha = p.a;
      if (p.k === 'dot') {
        ctx.fillStyle = 'hsl(' + p.hue + ',90%,' + (p.hue > 100 ? 88 : 70) + '%)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.2832); ctx.fill();
      } else if (p.k === 'rect') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = 'hsl(' + p.hue + ',85%,62%)';
        ctx.fillRect(-p.s, -p.s * .55, p.s * 2, p.s * 1.1); ctx.restore();
      } else if (p.k === 'leaf') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = 'hsl(' + p.hue + ',58%,48%)';
        ctx.beginPath(); ctx.ellipse(0, 0, p.s * 1.5, p.s * .55, 0, 0, 6.2832); ctx.fill(); ctx.restore();
      } else if (p.k === 'lantern') {
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 2.6);
        g.addColorStop(0, 'rgba(255,190,110,.95)');
        g.addColorStop(.45, 'rgba(240,120,60,.55)');
        g.addColorStop(1, 'rgba(240,120,60,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 2.6, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#ffd9a0';
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.s * .62, p.s * .78, 0, 0, 6.2832); ctx.fill();
      } else if (p.k === 'glow') {
        var g2 = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s);
        g2.addColorStop(0, 'rgba(255,205,140,' + p.a + ')');
        g2.addColorStop(1, 'rgba(255,205,140,0)');
        ctx.fillStyle = g2;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      return p.y > H + 80 || p.y < -140 || p.x < -140 || p.x > W + 140;
    }

    function drawBursts(dt) {
      for (var i = bursts.length - 1; i >= 0; i--) {
        var b = bursts[i];
        b.life += dt;
        if (b.life > 1.5) { bursts.splice(i, 1); continue; }
        var prog = b.life / 1.5;
        if (prog < .35) {
          ctx.strokeStyle = 'hsla(' + b.hue + ',90%,75%,' + (1 - prog) + ')';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(b.x, b.y + 60); ctx.lineTo(b.x, b.y - 40 * prog); ctx.stroke();
        }
        if (prog > .3) {
          var r = 90 * (prog - .3) / .7;
          var n = 26;
          for (var k = 0; k < n; k++) {
            var ang = k / n * 6.2832;
            var px = b.x + Math.cos(ang) * r, py = b.y + Math.sin(ang) * r * .9;
            ctx.globalAlpha = Math.max(0, 1 - prog) * .9;
            ctx.fillStyle = 'hsl(' + b.hue + ',95%,72%)';
            ctx.beginPath(); ctx.arc(px, py, 1.9, 0, 6.2832); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }
    }

    function drawMoon() {
      var cx = W * .78, cy = H * .22, R = Math.min(W, H) * .11;
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 3.2);
      g.addColorStop(0, 'rgba(255,240,200,.55)');
      g.addColorStop(.35, 'rgba(255,235,180,.16)');
      g.addColorStop(1, 'rgba(255,235,180,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 3.2, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#fff6dd'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.fill();
      ctx.fillStyle = 'rgba(230,215,180,.35)';
      ctx.beginPath(); ctx.arc(cx - R * .3, cy - R * .2, R * .18, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + R * .25, cy + R * .3, R * .12, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = .18; ctx.fillStyle = '#ffffff';
      for (var i = 0; i < 40; i++) {
        var sx = (i * 97 % 1000) / 1000 * W, sy = (i * 43 % 1000) / 1000 * H * .6;
        ctx.fillRect(sx, sy, 1.4, 1.4);
      }
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000);
      last = now; t += dt;
      sky();
      if (T.mode === 'moon') drawMoon();
      if (T.mode === 'solemn') {
        ctx.globalAlpha = .5;
        var g = ctx.createLinearGradient(0, H * .55, 0, H);
        g.addColorStop(0, 'rgba(120,132,150,0)');
        g.addColorStop(1, 'rgba(120,132,150,.16)');
        ctx.fillStyle = g; ctx.fillRect(0, H * .55, W, H * .45); ctx.globalAlpha = 1;
      }
      spawn();
      for (var i = parts.length - 1; i >= 0; i--) { if (drawPart(parts[i], dt)) parts.splice(i, 1); }
      if (T.mode === 'fireworks') drawBursts(dt);
      requestAnimationFrame(frame);
    }

    function seed() {
      var n = T.mode === 'snow' ? 90 : (T.mode === 'confetti' ? 70 : 44);
      for (var i = 0; i < n; i++) spawn();
      for (var j = 0; j < parts.length; j++) parts[j].y = Math.random() * H;
      if (T.mode === 'fireworks') {
        bursts.push({ x: W * .28, y: H * .30, r: 0, life: .45, hue: 45 });
        bursts.push({ x: W * .70, y: H * .18, r: 0, life: .80, hue: 12 });
        bursts.push({ x: W * .52, y: H * .40, r: 0, life: 1.05, hue: 190 });
      }
    }

    resize();
    window.addEventListener('resize', resize);
    if (reduce) { sky(); return; }
    seed();
    frame(performance.now());
  }

  /* ---------------- 启动 ---------------- */
  function resolvePreview() {
    var q = (location.search.match(/[?&]festival=([^&]+)/) || [])[1];
    if (!q) return null;
    q = decodeURIComponent(q).toLowerCase();
    if (q === 'off' || q === '0') return 'off';
    if (FEST[q]) return q;
    for (var k in FEST) if (FEST[k].name === decodeURIComponent(q)) return k;
    if (LUNAR && LUNAR[q]) return LUNAR[q];
    return null;
  }

  function apply(preview) {
    var now = new Date();
    var info, id;
    var pv = preview === undefined ? resolvePreview() : preview;
    if (pv === 'off') { document.documentElement.setAttribute('data-fest', 'off'); return; }
    if (pv) {
      id = pv; info = { m: now.getMonth() + 1, d: now.getDate() };
    } else {
      var f = findFest(now);
      if (!f) return;
      id = f.id; info = { m: f.m, d: f.d };
    }
    if (!FEST[id]) return;
    document.documentElement.setAttribute('data-fest', id);
    injectCSS();
    document.body.classList.add('hkc-fest');
    banner(id, info);
    startTheme(FEST[id].theme);
  }

  function boot() {
    try { apply(); } catch (e) { console.warn('[fest]', e); }
    // 每隔 10 分钟重新判断（跨零点了就自动换回原壁纸）
    setInterval(function () {
      var pv = resolvePreview();
      if (pv) return;
      var f = findFest(new Date());
      var cur = document.documentElement.getAttribute('data-fest');
      if ((f && f.id) !== cur) location.reload();
    }, 600000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
