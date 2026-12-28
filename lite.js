/* 轻量模式 v1.0 —— HKC · 我的世界网页版
   老配置电脑（硬盘 < 256GB 等）自动关闭动态壁纸、走静态首帧图、精简特效、缩小缓存占用。
   URL 参数：?lite=1 强制开启 / ?lite=0 强制关闭（会记住选择）。 */
(function () {
  if (window.__hkcLite) return;
  window.__hkcLite = true;

  var KEY = 'hkc-lite';
  var CACHE_NAME = 'mc-games-v1';

  /* ---------------- 样式 ---------------- */
  var CSS = '' +
    '#bgpic{position:fixed;inset:0;z-index:0;width:100%;height:100%;object-fit:cover;display:none;}' +
    '.hkc-lite #bgpic{display:block;}' +
    '.hkc-lite #bgvid,.hkc-lite #bg{display:none !important;}' +
    '.hkc-lite .row,.hkc-lite .modal,.hkc-lite .badge{-webkit-backdrop-filter:none !important;backdrop-filter:none !important;}' +
    '.hkc-lite .row{background:rgba(24,29,35,.94) !important;box-shadow:none !important;}' +
    '.hkc-lite .row:hover{transform:none !important;box-shadow:none !important;}' +
    '.hkc-lite .go:hover{transform:none !important;box-shadow:inset 0 2px 0 rgba(255,255,255,.25),0 4px 10px rgba(0,0,0,.3) !important;}' +
    '.hkc-lite .fact:hover{transform:none !important;}' +
    '.hkc-lite body,.hkc-lite .row,.hkc-lite .go{transition:none !important;}' +
    '#hkcLiteChip{position:fixed;left:10px;bottom:10px;z-index:800;display:flex;align-items:center;gap:8px;' +
    'max-width:calc(100vw - 20px);font:12px/1.45 "Microsoft YaHei","PingFang SC",system-ui,sans-serif;' +
    'color:#c7ced6;background:rgba(16,20,25,.86);border:1px solid rgba(255,255,255,.10);border-radius:8px;' +
    'padding:6px 9px;box-shadow:0 4px 14px rgba(0,0,0,.4);}' +
    '#hkcLiteChip b{color:#a8e07a;font-weight:700;}' +
    '#hkcLiteChip .nm{color:#e7ecef;}' +
    '#hkcLiteChip button{flex:0 0 auto;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);' +
    'color:#dfe4ea;border-radius:6px;padding:2px 7px;font-size:11px;cursor:pointer;white-space:nowrap;}' +
    '#hkcLiteChip button:hover{background:rgba(255,255,255,.14);}' +
    '#hkcLiteChip .x{border-color:transparent;background:transparent;color:#8c949c;padding:0 4px;font-size:13px;}' +
    '@media(max-width:560px){#hkcLiteChip{font-size:11px;left:6px;bottom:6px;padding:5px 7px;}}';

  function injectCSS() {
    if (document.getElementById('hkcLiteStyle')) return;
    var st = document.createElement('style');
    st.id = 'hkcLiteStyle';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------------- 磁盘 / 内存探测 ---------------- */
  /* 浏览器读不到「硬盘总容量」，只能取配额估算可用空间：quota ≈ 可用磁盘 × 60%。
     AUTO_FREE_GB 以下判定为小盘老机自动降级；SOFT_FREE_GB 以下只提示、一键可开。 */
  var AUTO_FREE_GB = 64, SOFT_FREE_GB = 256;

  function diskGB() {
    return new Promise(function (resolve) {
      try {
        var dbg = (location.search.match(/[?&]disk=(\d+)/) || [])[1];
        if (dbg) return resolve(parseInt(dbg, 10));
        if (!navigator.storage || !navigator.storage.estimate) return resolve(null);
        navigator.storage.estimate().then(function (e) {
          if (e && e.quota && e.quota > 0) resolve(e.quota / 0.6 / 1e9);
          else resolve(null);
        }).catch(function () { resolve(null); });
      } catch (e) { resolve(null); }
    });
  }

  function report() {
    var n = navigator, o = {};
    try { if (n.deviceMemory) o.ram = n.deviceMemory; } catch (e) {}
    try { if (n.hardwareConcurrency) o.cores = n.hardwareConcurrency; } catch (e) {}
    return o;
  }

  /* ---------------- 开关 ---------------- */
  var chipEl = null;

  function chip(title, sub, lite) {
    if (!chipEl) {
      chipEl = document.createElement('div');
      chipEl.id = 'hkcLiteChip';
      document.body.appendChild(chipEl);
    }
    chipEl.innerHTML = '';
    var s = document.createElement('span');
    s.className = 'nm';
    s.innerHTML = '<b>' + title + '</b>' + (sub ? ' · ' + sub : '');
    chipEl.appendChild(s);
    var b = document.createElement('button');
    b.textContent = lite ? '开启动态壁纸' : '开启轻量模式';
    b.onclick = function () { toggle(!lite); };
    chipEl.appendChild(b);
    var x = document.createElement('button');
    x.className = 'x';
    x.textContent = '×';
    x.title = '收起';
    x.onclick = function () { chipEl.style.display = 'none'; };
    chipEl.appendChild(x);
    chipEl.style.display = 'flex';
  }

  function killVideo() {
    var v = document.getElementById('bgvid');
    if (!v) return;
    try { v.pause(); } catch (e) {}
    try { v.removeAttribute('src'); v.load(); } catch (e) {}
  }

  function showPoster() {
    var pic = document.getElementById('bgpic');
    if (!pic) return;
    if (!pic.getAttribute('src')) pic.src = 'bg-poster.jpg';
    pic.style.display = 'block';
  }

  function trimCache(keep) {
    try {
      if (!window.caches) return;
      caches.open(CACHE_NAME).then(function (c) {
        return c.keys().then(function (keys) {
          var extra = keys.length - keep;
          if (extra <= 0) return;
          return Promise.all(keys.slice(0, extra).map(function (k) { return c.delete(k); }));
        });
      }).catch(function () {});
    } catch (e) {}
  }

  function enable(save) {
    window.HKC_LITE = true;
    document.documentElement.classList.add('hkc-lite');
    killVideo();
    showPoster();
    trimCache(2);
    if (save) { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  }

  function disable(save) {
    window.HKC_LITE = false;
    document.documentElement.classList.remove('hkc-lite');
    var v = document.getElementById('bgvid');
    if (v) {
      var ds = v.getAttribute('data-src');
      if (ds && !v.getAttribute('src')) { v.src = ds; try { v.load(); } catch (e) {} }
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    var pic = document.getElementById('bgpic');
    if (pic) { pic.removeAttribute('src'); pic.style.display = 'none'; }
    if (save) { try { localStorage.setItem(KEY, '0'); } catch (e) {} }
  }

  function toggle(on) {
    var g = window.__hkcDiskGB;
    var dt = g ? ('可用磁盘约 ' + Math.round(g) + 'GB') : '';
    if (on) { enable(true); chip('轻量模式已开启', '已手动开启 · ' + dt, true); }
    else { disable(true); chip('动态壁纸已开启', '已按你的选择恢复', false); }
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    injectCSS();
    var info = report();
    var extra = [];
    if (info.cores) extra.push(info.cores + ' 核');
    if (info.ram) extra.push(info.ram + 'GB 内存');

    if (window.HKC_LITE) { enable(false); }

    diskGB().then(function (g) {
      window.__hkcDiskGB = g;
      var dt = g ? ('可用磁盘约 ' + Math.round(g) + 'GB') : '';
      var small = !!(g && g < AUTO_FREE_GB);
      var tight = !!(g && g < SOFT_FREE_GB);
      var manual = !!window.HKC_LITE_MANUAL;
      /* 硬件明显够用（≥8GB 内存 且 ≥4 核）时，即使磁盘紧张也不强制降级，只提示 */
      var strong = !!(info.ram && info.ram >= 8 && info.cores && info.cores >= 4);
      if (small && !window.HKC_LITE && !manual && !strong) {
        enable(false);
        chip('轻量模式已开启', '空间偏小，已自动降级 · ' + dt, true);
      } else if (window.HKC_LITE) {
        var why = extra.length ? extra.join(' · ') : '已自动降级';
        chip('轻量模式已开启', why + (dt ? ' · ' + dt : ''), true);
      } else if ((tight || small) && !manual) {
        chip('可一键开启轻量模式', dt + ' · 关掉壁纸更省内存', false);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
