/* HKC 站 · 本月登录人数统计 + 公共 MQTT 通道
   不依赖任何服务器：每台成功登录的设备往公共 MQTT 大厅发一条「保留消息」当标记，
   打开网页时把 hjmc/login/# 下的保留标记全收回来，按当前月份去重计数。
   另外提供「每台设备每月只能发 1 次验证码」的本地额度记录（省 EmailJS 每月 200 封）。
   2.0：页面里所有需要公共 MQTT 的功能（名字账户的云端取回等）都复用这一条连接，
   避免同一页面开多条 WebSocket 被公共 broker 限流。 */

(function () {
  var BROKER = 'wss://broker.emqx.io:8084/mqtt';
  var TOPIC = 'hjmc/login/';
  var T_NOTICE = 'hjmc/team/notice';

  function monthKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }
  var MONTH = monthKey();

  function devId() {
    var v = '';
    try { v = localStorage.getItem('mc_dev') || ''; } catch (e) {}
    if (!v) {
      v = 'd' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
      try { localStorage.setItem('mc_dev', v); } catch (e) {}
    }
    return v;
  }
  var DEV = devId();

  var seen = {}, cbs = [], noticeCbs = [], extra = {}, keep = [], waiters = [];
  var sock = null, pid = 1, connected = false, tries = 0, started = false;

  function enc(s) { return new TextEncoder().encode(s); }
  function dec(b) { return new TextDecoder().decode(b); }
  function vi(n) { var o = [], d; do { d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 0x80; o.push(d); } while (n > 0); return o; }
  function sp(s) { var b = Array.prototype.slice.call(enc(s)); return [b.length >> 8, b.length & 255].concat(b); }
  function send(a) { if (sock && sock.readyState === 1) { try { sock.send(new Uint8Array(a)); return true; } catch (e) { return false; } } return false; }
  function pack(t, body) { return [t].concat(vi(body.length)).concat(body); }
  function sub(t) { var id = (pid = pid % 60000 + 1); return send(pack(0x82, [id >> 8, id & 255].concat(sp(t)).concat([0]))); }
  function pub(t, p, retain) { return send(pack(retain ? 0x31 : 0x30, sp(t).concat(Array.prototype.slice.call(enc(p))))); }

  function count() {
    var n = 0;
    for (var k in seen) { if (seen[k] === MONTH) n++; }
    return n;
  }
  function fire() {
    var n = count();
    for (var i = 0; i < cbs.length; i++) { try { cbs[i](n, MONTH); } catch (e) {} }
  }

  function onMsg(u8) {
    var type = u8[0] >> 4, i = 1, mult = 1, len = 0, d;
    do { d = u8[i++]; len += (d & 127) * mult; mult *= 128; } while (d & 128);
    var p = u8.subarray(i, i + len);
    if (type === 2) {
      if (p[1] === 0) {
        connected = true; tries = 0;
        sub(TOPIC + '#'); sub(T_NOTICE);
        for (var m = 0; m < keep.length; m++) { sub(keep[m]); }
        pubSelf();
        var w = waiters; waiters = [];
        for (var n = 0; n < w.length; n++) { try { w[n](); } catch (e) {} }
      }
      return;
    }
    if (type === 3) {
      var tl = (p[0] << 8) | p[1];
      var topic = dec(p.subarray(2, 2 + tl));
      var body = dec(p.subarray(2 + tl));
      if (topic === T_NOTICE) {
        try {
          var nn = JSON.parse(body);
          if (nn && nn.text) {
            for (var j = 0; j < noticeCbs.length; j++) { try { noticeCbs[j](nn.text, nn); } catch (e) {} }
          }
        } catch (e) {}
        return;
      }
      if (extra[topic]) { try { extra[topic](body); } catch (e) {} }
      if (topic.indexOf(TOPIC) !== 0) return;
      var dev = topic.slice(TOPIC.length);
      if (!dev) return;
      try {
        var o = JSON.parse(body);
        seen[dev] = o && o.m ? String(o.m) : '';
      } catch (e) { return; }
      fire();
    }
  }

  function connect() {
    try { sock = new WebSocket(BROKER, 'mqtt'); } catch (e) { return; }
    var s = sock;
    s.binaryType = 'arraybuffer';
    s.onopen = function () {
      var cid = sp('hkclogin_' + DEV + '_' + Date.now().toString(36));
      send(pack(0x10, [0, 4, 77, 81, 84, 84, 4, 0x02, 0, 60].concat(cid)));
    };
    s.onmessage = function (ev) { try { onMsg(new Uint8Array(ev.data)); } catch (e) {} };
    s.onclose = function () { if (sock === s) { connected = false; sock = null; } setTimeout(connect, Math.min(15000, 1500 * (++tries))); };
    s.onerror = function () {};
  }

  function pubSelf() {
    var ok = false;
    try { ok = localStorage.getItem('mc_ms_v') === '1'; } catch (e) {}
    if (!ok) return;
    if (!connected) return;
    pub(TOPIC + DEV, JSON.stringify({ m: MONTH, t: Date.now() }), true);
  }

  function start() {
    if (started) return;
    started = true;
    connect();
    setInterval(function () { send([0xC0, 0x00]); }, 50000);
    setInterval(function () { if (!connected) pubSelf(); }, 8000);
  }

  /* 每设备每月额度：本机这个月已经发过几次验证码 */
  function sentInfo() {
    try { return JSON.parse(localStorage.getItem('mc_sent_' + MONTH) || 'null') || null; } catch (e) { return null; }
  }
  function markSent(mail) {
    try { localStorage.setItem('mc_sent_' + MONTH, JSON.stringify({ mail: mail, t: Date.now() })); } catch (e) {}
  }

  window.MCCount = {
    month: MONTH,
    dev: DEV,
    start: start,
    count: count,
    publishLogin: pubSelf,
    onChange: function (cb) { if (typeof cb === 'function') { cbs.push(cb); try { cb(count(), MONTH); } catch (e) {} } },
    onNotice: function (cb) { if (typeof cb === 'function') { noticeCbs.push(cb); } },
    sentInfo: sentInfo,
    markSent: markSent,
    monthKey: monthKey,

    /* --- 通用通道（名字账户等共用这一条连接） --- */
    pub: function (t, p, retain) { return pub(t, p, retain); },
    sub: function (t) { if (keep.indexOf(t) < 0) keep.push(t); return sub(t); },
    on: function (t, cb) { extra[t] = cb; },
    isReady: function () { return connected; },
    whenReady: function (cb, ms) {
      if (typeof cb !== 'function') return;
      if (connected) { try { cb(); } catch (e) {} return; }
      waiters.push(cb);
      start();
      setTimeout(function () { var i = waiters.indexOf(cb); if (i >= 0) waiters.splice(i, 1); }, ms || 8000);
    }
  };
})();
