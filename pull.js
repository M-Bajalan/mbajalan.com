/* The first screen of the home page: a camera that only pulls back, from the cable to the finance view.

   Six pictures. Each one is a small print in the next, so one scale and one move per picture is the
   whole trick. The scroll drives it. Browsers with scroll timelines run it off the main thread, the
   others get the same keyframes from a scroll listener.
   With reduced motion, or text too large for one screen, all the pictures stand still, one under the
   other, each with its label.

   Every number in the pictures is invented. */
(function () {
  'use strict';
  var pin = document.querySelector('.pin'), stage = pin && pin.querySelector('.stage');
  if (!stage || !stage.animate) return;
  var calmer = matchMedia('(prefers-reduced-motion: reduce)').matches, still = calmer;
  var native = typeof ViewTimeline === 'function';
  var K = 5, END = .95, STEPS = 24, INK = 'var(--pen)';
  var CABLE = ['var(--w1)', 'var(--w2)', 'var(--w3)', 'var(--w4)', 'var(--w5)', 'var(--w6)', 'var(--w7)'];
  var seed;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function n1(v) { return Math.round(v * 10) / 10; }
  function rect(x, y, w, h, cls, more) { return '<rect class="' + cls + '" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '"' + (more || '') + '/>'; }
  function path(d, cls, more) { return '<path class="' + cls + '" d="' + d + '"' + (more || '') + '/>'; }
  function text(x, y, s, size, cls, more) { return '<text class="' + cls + '" x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + n1(size) + '"' + (more || '') + '>' + String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>'; }
  function turn(deg, x, y, s) { return '<g transform="rotate(' + deg + ' ' + n1(x) + ' ' + n1(y) + ')">' + s + '</g>'; }
  function leaf(x, y, w, h, u) { return rect(x + 5 * u, y + 9 * u, w, h, 'sh') + rect(x, y, w, h, 'p'); }
  /* The picture before this one lies here as a print, with a white edge. */
  function frame(b, u) { var e = 7 * u; return rect(b.x - e + 5 * u, b.y - e + 9 * u, b.w + 2 * e, b.h + 2 * e, 'sh') + rect(b.x - e, b.y - e, b.w + 2 * e, b.h + 2 * e, 'p'); }

  /* The numbers: six files, each written its own way, 62 in all, one of them unreadable. */
  var FILES = [['oct_sales(2).csv', 7], ['Copy of stock.xls', 9], ['BOOK1.XLSX', 12], ['new file.txt', 8], ['sales fix - use this.csv', 10], ['Report FINAL v3.xlsx', 16]];
  var WRITE = [
    function (v) { return v.toFixed(2).replace('.', ',').replace(/(\d)(\d{3}),/, '$1.$2,'); },
    function (v) { return String(Math.round(v * 10) / 10).replace('.', ','); },
    function (v) { return '+' + v.toFixed(1); },
    function (v) { return v.toFixed(2).replace(/(\d)(\d{3})\./, '$1 $2.'); },
    function (v) { return Math.round(v) + ' ctn'; },
    function (v) { return '"' + v.toFixed(2) + '"'; }
  ];
  function tidy(v) { return v.toFixed(2).replace(/(\d)(\d{3})\./, '$1,$2.'); }
  var numbers = [], count = [];
  seed = 7;
  FILES.forEach(function (f, i) { count[i] = f[1]; for (var k = 0; k < f[1]; k++) numbers.push({ file: i, v: 80 + rnd() * 1900 }); });
  var held = numbers.length - 14;
  count[numbers[held].file]--;

  /* 1. The rack, with a patch cable for each of the seven areas. The eight wires of the first picture run
     on out of its print: on one side they come together in the grey cable they belong to, on the other
     in its clear plug, still in their order, and that sits in a port like the others. */
  function network(W, H, b, tall, u) {
    var rows = tall ? 7 : 5, uh = H / rows, pw = (tall ? 23 : 40) * u, ph = pw * .84, per = tall ? 5 : 6, gap = pw * .2, ports = [], s = '', out = '', pins = '', on = '', off = '';
    var x0 = W * .035, x1 = W * .965;
    for (var y = 0; y < rows; y++) {
      var top = y * uh + uh * .1, h = uh * .66;
      s += rect(x0, top, x1 - x0, h, 'v d') + path('M' + n1(x0 + 12 * u) + ' ' + n1(top + h * .3) + 'v' + n1(h * .4) + 'M' + n1(x1 - 12 * u) + ' ' + n1(top + h * .3) + 'v' + n1(h * .4), 'd');
      var gw = per * (pw + gap) + gap * 2.4, groups = Math.floor((x1 - x0 - 48 * u) / gw), left = (W - groups * gw + gap * 2.4 + gap) / 2;
      for (var g = 0; g < groups; g++) for (var c = 0; c < per; c++) for (var r = 0; r < 2; r++) {
        var px = left + g * gw + c * (pw + gap), py = top + h * (r ? .55 : .12) + 6 * u;
        out += 'M' + n1(px) + ' ' + n1(py) + 'h' + n1(pw) + 'v' + n1(ph * .68) + 'h' + n1(-pw * .2) + 'v' + n1(ph * .28) + 'h' + n1(-pw * .6) + 'v' + n1(-ph * .28) + 'h' + n1(-pw * .2) + 'z';
        for (var q = 1; q < 5; q++) pins += 'M' + n1(px + pw * q / 5) + ' ' + n1(py) + 'v' + n1(ph * .26);
        var lamp = 'M' + n1(px) + ' ' + n1(py - 5.5 * u) + 'h' + n1(pw * .26) + 'M' + n1(px + pw * .74) + ' ' + n1(py - 5.5 * u) + 'h' + n1(pw * .26);
        if (rnd() > .42) on += lamp; else off += lamp;
        ports.push({ x: px + pw / 2, y: py + ph * .6, r: r, row: y, taken: false });
      }
    }
    s += path(out, 'hole d') + path(pins, 'd thin') + path(on, 'lamp') + path(off, 'lamp off');
    /* Taken by the print or by the wires, which are not drawn yet when the first port is asked for. */
    var covered = [];
    function busy(x, y, r, edge) { return x > b.x - edge && x < b.x + b.w + edge && y > b.y - edge && y < b.y + b.h + edge || covered.some(function (c) { return Math.hypot(c[0] - x, c[1] - y) < c[2] + r; }); }
    function near(x, y, not) {
      var best = null, far = 1e9;
      ports.forEach(function (o) {
        if (Math.abs(o.x - not) < pw * 1.6 || busy(o.x, o.y, pw * .5, 30 * u) || ports.some(function (p) { return p.taken && p.row === o.row && Math.abs(p.x - o.x) < pw; })) return;
        var d = Math.abs(o.x - x) + 1.4 * Math.abs(o.y - y);
        if (d < far) { far = d; best = o; }
      });
      best.taken = true;
      return best;
    }
    function cord(d, color, w) { return '<g fill="none" stroke-linecap="round">' + path(d, 'c', ' stroke="' + color + '" stroke-width="' + n1(w) + '"') + path(d, 'c', ' stroke="#000" stroke-opacity=".2" stroke-width="' + n1(w * .36) + '" transform="translate(0 ' + n1(w * .32) + ')"') + path(d, 'c', ' stroke="#fff" stroke-opacity=".16" stroke-width="' + n1(w * .19) + '" transform="translate(0 ' + n1(-w * .4) + ')"') + '</g>'; }
    function plug(o) { return rect(o.x - pw * .27, o.y - ph * .42, pw * .54, ph * .8, 'p d', ' rx="' + n1(2 * u) + '"'); }
    /* The cable we came out of. Its plug is in a port below the print, on a wide screen right of it, on a tall one
       left of it. At the other end the grey cable goes off to the edge of the picture, between two panels. */
    var P = near(W * (tall ? .18 : .62), uh * (tall ? 4.25 : 3.25)), wide = pw * .94, len = pw * 1.4, top = P.y + ph * .2 - len, face = '';
    var way = tall ? 1 : -1, thick = (tall ? 9 : 15) * u;
    var plugged = { to: function () { return [P.x, top]; }, dir: [0, 1], w: wide * .1, bend: tall ? [80, 90] : [190, 170], more: len * .84 };
    var coat = { to: function (p) { return [p[0] + way * (tall ? 74 : 140) * u, (Math.round(p[1] / uh - .93) + .93) * uh]; }, dir: [way, 0], w: thick * .093, bend: tall ? [30, 34] : [60, 60], more: 5 * u };
    var eight = wires(b, u, tall ? [plugged, coat] : [coat, plugged], covered);
    /* At the right end of the wires their order is the one a real plug shows on its contact side, at the left end the
       one on its latch side. So a tall screen gets the latch, with its edges between the wires so all eight stay in view. */
    if (tall) face = path('M' + n1(P.x - wide * .216) + ' ' + n1(top + len * .94) + 'V' + n1(top + len * .6) + 'h' + n1(wide * .108) + 'V' + n1(top + len * .13) + 'h' + n1(wide * .216) + 'V' + n1(top + len * .6) + 'h' + n1(wide * .108) + 'V' + n1(top + len * .94) + 'z', 'latch d');
    else {
      for (var i = 0; i < 8; i++) face += 'M' + n1(P.x + (i - 3.5) * wide * .108) + ' ' + n1(top + len * .72) + 'v' + n1(len * .2);
      face = path(face, 'gold', ' stroke-width="' + n1(wide * .06) + '"');
    }
    eight += rect(P.x - wide / 2, top, wide, len, 'clear d', ' rx="' + n1(2.4 * u) + '"') + face;
    eight += cord('M' + n1(coat.D[0]) + ' ' + n1(coat.D[1]) + 'H' + n1(tall ? W + thick : -thick), 'oklch(80% .012 95)', thick);
    /* the patch cables, one for each area. One that would touch the print or the eight wires is tried again further down */
    var cords = '', plugs = '';
    for (var e = 0, go = 0; e < 7 && go < 60; go++) {
      var A = near(rnd() * W, H * ((.08 + go / 9) % (tall ? .8 : .95))), B = near(A.x + (A.x > W / 2 ? -1 : 1) * W * (.12 + rnd() * .2), A.y + uh * (rnd() > .5 ? 1 : 0), A.x), dip = uh * (.5 + rnd() * .45), hit = false;
      for (var t = .05; t < 1; t += .05) { var k = t * t * (3 - 2 * t); hit = hit || busy(A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k + 3 * t * (1 - t) * dip, 4 * u, 9 * u); }
      if (hit) { A.taken = B.taken = false; continue; }
      cords += cord('M' + n1(A.x) + ' ' + n1(A.y) + 'C' + n1(A.x) + ' ' + n1(A.y + dip) + ' ' + n1(B.x) + ' ' + n1(B.y + dip) + ' ' + n1(B.x) + ' ' + n1(B.y), CABLE[(e * 3 + 1) % 7], (tall ? 5.9 : 7.8) * u);
      plugs += plug(A) + plug(B); e++;
    }
    return s + cords + plugs + eight;
  }

  /* The eight wires from the left end to the right one, through the print. They go straight on until the last one is
     out of the print, then bend to the point an end asks for (to, dir) and get as thin there as it says (w). */
  function wires(b, u, ends, covered) {
    var t = b.wires.w / K, tilt = b.wires.tilt, mid = [b.x + b.wires.x / K, b.y + b.wires.y / K], s = '', light = '', shade = '';
    var PAIR = ['var(--p1)', 'var(--p1)', 'var(--p2)', 'var(--p3)', 'var(--p3)', 'var(--p2)', 'var(--p4)', 'var(--p4)'], KNOTS = [-3, -2, -1.8, -1.6, -1.4, -1.2, -1, 1, 1.2, 1.4, 1.6, 1.8, 2, 3];
    function go(p, v, d) { return [p[0] + v[0] * d, p[1] + v[1] * d]; }
    function p2(p) { return Math.round(p[0] * 100) / 100 + ' ' + Math.round(p[1] * 100) / 100; }
    ends.forEach(function (o, n) {
      o.d = [(n ? 1 : -1) * Math.cos(tilt), (n ? 1 : -1) * Math.sin(tilt)];
      o.out = ((n ? b.x + b.w : b.x) - mid[0]) / o.d[0] + 4.77 * t * Math.abs(Math.tan(tilt)) + 2 * u;
      o.A = go(mid, o.d, o.out); o.D = o.to(o.A);
      o.B = go(o.A, o.d, o.bend[0] * u); o.C = go(o.D, o.dir, -o.bend[1] * u);
    });
    /* A point on wire i: e is -1 on its upper edge and 1 on its lower one. v is how far along from the middle of the
       print, below 0 to the left: straight to 1, in the bend to 2, straight again to 3. */
    function at(i, e, v) {
      var o = ends[v < 0 ? 0 : 1], way = v < 0 ? -1 : 1, f = Math.abs(v), q = Math.min(1, Math.max(0, f - 1)), n = 1 - q, k = q * q * (3 - 2 * q), one = t + (o.w - t) * k, p, d;
      if (f <= 1) { p = go(mid, o.d, f * o.out); d = o.d; }
      else if (f >= 2) { p = go(o.D, o.dir, (f - 2) * o.more); d = o.dir; }
      else {
        p = [0, 1].map(function (j) { return n * n * n * o.A[j] + 3 * n * n * q * o.B[j] + 3 * n * q * q * o.C[j] + q * q * q * o.D[j]; });
        d = [0, 1].map(function (j) { return n * n * (o.B[j] - o.A[j]) + 2 * n * q * (o.C[j] - o.B[j]) + q * q * (o.D[j] - o.C[j]); });
        var l = Math.hypot(d[0], d[1]); d = [d[0] / l, d[1] / l];
      }
      return go(p, [-way * d[1], way * d[0]], (i - 3.5) * (1.22 - .14 * k) * one + e * one / 2);
    }
    /* One edge as curves through the knots, and the strip between two of them. */
    function edge(i, e, knots, h) {
      return knots.map(function (z, m) {
        var p = at(i, e, z), a = knots[m - 1];
        if (!m) return p2(p);
        if (Math.abs(a + z) < 2 || Math.abs(a + z) > 4) return 'L' + p2(p);
        var g = (z - a) / 3 / h, q = at(i, e, a), v = at(i, e, a + h), x = at(i, e, z - h);
        return 'C' + p2([q[0] + (v[0] - q[0]) * g, q[1] + (v[1] - q[1]) * g]) + ' ' + p2([p[0] + (x[0] - p[0]) * g, p[1] + (x[1] - p[1]) * g]) + ' ' + p2(p);
      }).join('');
    }
    function strip(i, e, j, f) { return 'M' + edge(i, e, KNOTS, .001) + 'L' + edge(j, f, KNOTS.slice().reverse(), -.001) + 'z'; }
    /* The stripes go on in the step they have in the print, closer where the wire gets thinner. */
    function stripes(i) {
      var far = [], N = 480, d, s = '';
      function v(k) { return k * 6 / N - 3; }
      for (var k = 0; k <= N; k++) {
        var c = at(i, 0, v(k)), x = at(i, -1, v(k)), y = at(i, 1, v(k));
        far[k] = k ? far[k - 1] + Math.hypot(c[0] - d[0], c[1] - d[1]) / Math.hypot(x[0] - y[0], x[1] - y[1]) : 0; d = c;
      }
      var zero = far[N / 2];
      function when(d) { for (var k = 1; k <= N; k++) if (far[k] - zero >= d) return Math.max(-3, v(k - (far[k] - zero - d) / (far[k] - far[k - 1]))); return 3; }
      for (d = -Math.ceil(zero / 2.55) * 2.55; d < far[N] - zero; d += 2.55) s += 'M' + p2(at(i, -1, when(d + .5))) + 'L' + p2(at(i, -1, when(d + 1.37))) + 'L' + p2(at(i, 1, when(d + .37))) + 'L' + p2(at(i, 1, when(d - .5))) + 'z';
      return s;
    }
    /* dark between the wires, as in the print */
    s += path(strip(0, -1, 7, 1), 'c', ' fill="oklch(27% .05 185)"');
    for (var i = 0; i < 8; i++) {
      s += path(strip(i, -1, i, 1), 'c', ' fill="' + (i % 2 ? PAIR[i] : 'var(--p0)') + '"');
      if (i % 2 === 0) s += path(stripes(i), 'c', ' fill="' + PAIR[i] + '"');
      light += strip(i, -1, i, -.62); shade += strip(i, .28, i, 1);
    }
    for (var v = -2; v < 2.01; v += .05) { var x = at(0, -1, v), y = at(7, 1, v); covered.push([(x[0] + y[0]) / 2, (x[1] + y[1]) / 2, Math.hypot(x[0] - y[0], x[1] - y[1]) / 2]); }
    return s + path(light, 'c', ' fill="#fff" fill-opacity=".16"') + path(shade, 'c', ' fill-opacity=".2"');
  }

  /* 2. Four documents. The red line follows one amount back to where it began. */
  function erp(W, H, b, tall, u) {
    var dw = (tall ? 168 : 316) * u, dh = (tall ? 196 : 424) * u, f = (tall ? 11.5 : 21) * u, s = '';
    var at = tall ? [[.27, .2], [.71, .29], [.71, .63], [.27, .71]] : [[.135, .38], [.377, .635], [.623, .635], [.865, .38]], lean = tall ? [-3, 2, -2, 2.5] : [-3, 2, -1.5, 3];
    var qty = ['24 ctn', '18 ctn', '12 ctn', '10 ctn', '6 ctn'], sum = [394.55, 269.17, 184.27, 139, 71.23], total = '1,058.22', mark = [];
    ['Order', 'Delivery', 'Invoice', 'Journal entry'].forEach(function (name, i) {
      var cx = W * at[i][0], cy = H * at[i][1], x = cx - dw / 2, y = cy - dh / 2, m = 16 * u * (tall ? .7 : 1), lines = i === 3 ? 7 : 6, row = (dh - f * 3.6 - m) / (lines + .4), d = leaf(x, y, dw, dh, u);
      d += text(x + m, y + m + f, name, f * 1.15, 'b') + path('M' + n1(x + m) + ' ' + n1(y + m + f * 1.7) + 'h' + n1(dw - 2 * m), 'ink');
      for (var k = 0; k < lines; k++) {
        var by = y + m + f * 2 + row * (k + .8), end = x + dw - m, mid = x + dw * (i === 3 ? .55 : .6), last = k === lines - 1, bar = (.2 + ((k * 7 + i * 3) % 5) * .035) * dw;
        if (last) d += path('M' + n1(x + m) + ' ' + n1(by - row * .62) + 'h' + n1(dw - 2 * m), 'ink');
        if (i < 3 && !last) d += rect(x + m, by - f * .55, bar, f * .42, 'grey');
        if (i < 2 && !last) d += text(end, by, qty[k], f, 'e');
        if (i < 2 && last) d += text(end, by, '70 ctn', f, 'b e');
        if (i === 2) d += last ? text(end, by, total, f, 'b e') : text(mid, by, qty[k].split(' ')[0], f, 'e') + text(end, by, sum[k].toFixed(2), f, 'e');
        if (i === 3) d += last ? text(mid, by, total, f, 'b e') + text(end, by, total, f, 'b e') : k === 0 ? rect(x + m, by - f * .55, dw * .14, f * .42, 'grey') + text(mid, by, total, f, 'e') : '';
        if (i === 3 && !last) d += k ? rect(x + m + dw * .05, by - f * .55, dw * .16, f * .42, 'grey') + text(end, by, sum[k - 1].toFixed(2), f, 'e') : '';
      }
      /* the amount that is followed: the first line, on the journal the first credit. */
      var ring = i === 3 ? 1 : 0, ry = y + m + f * 2 + row * (ring + .8) - f * .34, len = (i === 2 ? (tall ? 11.4 : 11.6) : 6) * f * .6, wide = len * (i === 2 ? .58 : .72), rx = x + dw - m - len / 2, q = lean[i] * Math.PI / 180;
      d += '<ellipse class="red" cx="' + n1(rx) + '" cy="' + n1(ry) + '" rx="' + n1(wide) + '" ry="' + n1(f * .95) + '"/>';
      mark.push([cx + (rx - cx) * Math.cos(q) - (ry - cy) * Math.sin(q), cy + (rx - cx) * Math.sin(q) + (ry - cy) * Math.cos(q), wide, f * .95]);
      s += turn(lean[i], cx, cy, d);
    });
    var way = '';
    for (var i = 3; i > 0; i--) {
      var a = mark[i], c = mark[i - 1], loop = tall && i === 2, side = a[0] > c[0] || loop ? -1 : 1, ax = a[0] + (i === 1 ? 0 : loop ? 1 : side) * a[2], cx = c[0] - side * c[2], ay = a[1] - (i === 1 ? a[3] : 0), cy = c[1], pull = Math.abs(ax - cx) * .5;
      /* from the delivery it leaves over the top, on a phone the one before goes round by the margin */
      way += path('M' + n1(ax) + ' ' + n1(ay) + 'C' + (i === 1 ? n1(ax) + ' ' + n1(cy) : loop ? n1(ax + 26 * u) + ' ' + n1(ay) : n1(ax + side * pull) + ' ' + n1(ay)) + ' ' + (loop ? n1(cx + 26 * u) : n1(cx - side * pull)) + ' ' + n1(cy) + ' ' + n1(cx) + ' ' + n1(cy), 'red');
      var h = 9 * u; way += path('M' + n1(cx - side * h) + ' ' + n1(cy - h) + 'L' + n1(cx) + ' ' + n1(cy) + 'L' + n1(cx - side * h) + ' ' + n1(cy + h), 'red');
    }
    return frame(b, u) + s + way;
  }

  /* 3. The files as they came, and on top of them the one table. */
  function checks(W, H, b, tall, u) {
    var cols = tall ? 6 : 8, rows = Math.ceil(numbers.length / cols), g = (tall ? 3 : 7) * u, cw = tall ? (W - 28 * u - 5 * g) / 6 : 112 * u, ch = tall ? Math.max(12 * u, (H * .71 - b.tag - 14 * u) / rows - g) : 43 * u, f = (tall ? 10.5 : 18) * u;
    var tx = tall ? 14 * u : W * .055, ty = tall ? H * .29 : H * .275, s = '';
    var put = tall ? [[.02, .02, -4], [.2, .055, 3], [.05, .095, -2], [.26, .13, 4], [.03, .165, -3], [.2, .205, 2]] : [[.03, .07, -5], [.2, .035, 3], [.37, .09, -3], [.535, .04, 4], [.755, .06, -4], [.745, .6, 3]];
    var from = 0;
    FILES.forEach(function (file, i) {
      var w = (tall ? 190 : 300) * u, h = (tall ? 150 : 250) * u, x = W * put[i][0], y = H * put[i][1], z = (tall ? 10.5 : 17) * u, bar = z * 1.9, d = leaf(x, y, w, h, u) + rect(x, y, w, bar, 'bar') + text(x + z * .7, y + bar * .68, file[0], z, 'b');
      for (var k = 0; k < Math.min(9, file[1]); k++) d += text(x + w * (.32 + (k % 3) * .32), y + bar + z * 1.6 * (Math.floor(k / 3) + 1), from + k === held ? '#REF!' : WRITE[i](numbers[from + k].v), z * .92, 'e');
      from += file[1];
      s += turn(put[i][2], x + w / 2, y + h / 2, d);
    });
    s += rect(tx - g * 1.6, ty - g * 1.6, cols * (cw + g) + g * 2.2, rows * (ch + g) + g * 2.2, 'back');
    numbers.forEach(function (o, i) {
      var spot = (i * 23) % numbers.length, x = tx + (spot % cols) * (cw + g), y = ty + Math.floor(spot / cols) * (ch + g), bad = i === held;
      s += rect(x, y, cw, ch, bad ? 'held' : 'p') + text(x + cw - f * .5, y + ch / 2 + f * .35, bad ? '???' : tidy(o.v), f, bad ? 'b e on' : 'e');
    });
    return s + frame(b, u);
  }

  /* 4. The same numbers as blocks: one block for each one that went through. */
  function dashboards(W, H, b, tall, u) {
    var x = W * .045, y = H * (tall ? .035 : .055), w = W * (tall ? .91 : .65), h = H * (tall ? .55 : .79), pad = (tall ? 14 : 34) * u, f = (tall ? 10 : 17) * u, s = rect(x + 5 * u, y + 9 * u, w, h, 'sh') + rect(x, y, w, h, 'dark');
    var g = (tall ? 6 : 16) * u, cw = (w - pad * 2 - g * 5) / 6, foot = f * 4.3, bh = (h - pad * 1.6 - foot) / 15, HUE = ['var(--w2)', 'var(--w3)', 'var(--w5)', 'var(--w6)', 'var(--paper)', 'var(--w1)'];
    for (var l = 5; l <= 15; l += 5) s += path('M' + n1(x + pad) + ' ' + n1(y + h - foot - l * bh) + 'h' + n1(w - 2 * pad), 'rule');
    count.forEach(function (c, i) {
      var cx = x + pad + i * (cw + g), base = y + h - foot;
      for (var k = 0; k < c; k++) s += rect(cx, base - (k + 1) * bh, cw, bh - Math.max(1.4, 3 * u), 'c', ' fill="' + HUE[i] + '"');
      s += text(cx, base + f * 1.75, c, f * 1.6, 'on serif') + text(cx, base + f * 3.3, 'Region ' + (i + 1), f, 'on sans');
    });
    /* the same months of two years, side by side */
    var X = tall ? W * .35 : W * .71, Y = H * (tall ? .615 : .325), w2 = tall ? W * .605 : W * .25, h2 = H * (tall ? .285 : .52), m = (tall ? 14 : 24) * u, step = (w2 - m * 2) / 6, OLD = [.86, .83, .76, .79, .66, .6], NEW = [.98, .91, .94, .75, .8, .7];
    s += leaf(X, Y, w2, h2, u) + path('M' + n1(X + m) + ' ' + n1(Y + h2 - m) + 'h' + n1(w2 - 2 * m), 'ink');
    for (var i = 0; i < 6; i++) { var full = h2 - m * 2, bx = X + m + step * i + step * .1; s += rect(bx, Y + h2 - m - full * OLD[i], step * .36, full * OLD[i], 'old') + rect(bx + step * .4, Y + h2 - m - full * NEW[i], step * .36, full * NEW[i], 'new'); }
    return s + frame(b, u);
  }

  /* 5. Two months. The second one sells more and keeps less. */
  function finance(W, H, b, tall, u) {
    var s = '', f = (tall ? 12 : 21) * u, bh = H * (tall ? .0205 : .0365), rules = '';
    for (var y = H * (tall ? .845 : .76) - bh; y > 0; y -= bh) rules += 'M0 ' + n1(y) + 'h' + n1(W);
    s += path(rules, 'rule');
    function month(x, base, cw, g, bh, top, costs) {
      var level = top, i, k;
      function column(n, from, count, cls) { for (k = 0; k < count; k++) s += rect(x + n * (cw + g), base - (from + k + 1) * bh, cw, bh - Math.max(1.5, 3.5 * u), cls); }
      column(0, 0, top, 'cream');
      costs.forEach(function (c, n) { s += path('M' + n1(x + n * (cw + g) + cw) + ' ' + n1(base - level * bh) + 'h' + n1(g + cw), 'link'); level -= c; column(n + 1, level, c, 'gone'); });
      i = costs.length + 1;
      s += path('M' + n1(x + (i - 1) * (cw + g) + cw) + ' ' + n1(base - level * bh) + 'h' + n1(g + cw), 'link'); column(i, 0, level, 'gold');
      s += path('M' + n1(x - g * .5) + ' ' + n1(base) + 'h' + n1((i + 1) * (cw + g)), 'cl');
      s += text(x, base + f * 1.5, 'Top line', f, 'on serif') + text(x + i * (cw + g) + cw, base + f * 1.5, 'Bottom line', f, 'gold serif e');
      s += text(x + cw / 2, base - top * bh - f * .5, top, f * 1.5, 'on serif mid') + text(x + i * (cw + g) + cw / 2, base - level * bh - f * .5, level, f * 1.5, 'gold serif mid');
    }
    if (tall) { month(W * .06, H * .42, W * .15, W * .0325, bh, 13, [4, 3, 1]); month(W * .06, H * .845, W * .15, W * .0325, bh, 17, [7, 5, 2]); }
    else { month(W * .06, H * .76, W * .066, W * .012, bh, 13, [4, 3, 1]); month(W * .55, H * .76, W * .066, W * .012, bh, 17, [7, 5, 2]); }
    return s + frame(b, u);
  }

  /* Where the picture before it lies, from the middle, in fifths of the screen: wide, tall. */
  var SHOTS = [null,
    { cls: 'network', draw: network, at: [[-.95, -.75], [.35, -.55]] },
    { cls: 'erp', draw: erp, at: [[.42, -1.5], [-1.15, -.24]] },
    { cls: 'checks', draw: checks, at: [[1.72, -.35], [1.68, -1.72]] },
    { cls: 'dashboards', draw: dashboards, at: [[1.58, -1.55], [-1.55, 1.13]] },
    { cls: 'finance', draw: finance, at: [[1.75, -1.62], [1.55, -1.72]] }
  ], LAST = SHOTS.length - 1, tall, animations = [], timeline = null;

  function slope(e) { var m = new DOMMatrix(getComputedStyle(e).transform); return Math.atan2(m.b, m.a) * 180 / Math.PI; }

  /* The first screen: the wires take the room the text leaves. They get thinner and flatter until their
     lower edge is clear of every line. A long headline is set a little smaller first, but not for a
     reader who asked for larger text. False when text and wires do not fit one screen. */
  var open = stage.querySelector('.open'), root = document.documentElement, bar = document.querySelector('.mast');
  function fit() {
    var rem = parseFloat(getComputedStyle(root).fontSize), b = stage.querySelector('.bundle'), k = 1, f = 0;
    function size(name, v) { pin.style.setProperty(name, v); }
    /* large text can need a taller bar than the one the stylesheet counts on */
    root.style.removeProperty('--mast');
    if (bar.offsetHeight > parseFloat(getComputedStyle(bar).minHeight) + 1) root.style.setProperty('--mast', bar.offsetHeight + 'px');
    size('--f', 1); pin.classList.add('fits');
    for (; k > .65; k = Math.round(k * 10 - 1) / 10) {
      size('--k', k);
      var box = stage.getBoundingClientRect(), mid = b.offsetTop, half = b.offsetHeight / 2, a = slope(b) * Math.PI / 180, x = b.offsetLeft + b.offsetWidth / 2, lines = [], r = document.createRange();
      [].forEach.call(open.children, function (p) { r.selectNodeContents(p); [].push.apply(lines, [].slice.call(r.getClientRects())); });
      var clear = function (f) { return lines.every(function (l) { return [l.left, l.right].every(function (e) { return f * mid + (e - box.left - x) * Math.tan(a * f) + f * half / Math.cos(a * f) < l.top + l.height * .15 - box.top - 8; }); }); };
      for (f = open.offsetTop < 3.5 * rem ? 0 : 1; f >= .3 && !clear(f); f -= .02);
      if (f >= .5 || rem > 16) break;
    }
    if (f >= .3) size('--f', f.toFixed(2));
    else { size('--f', .5); size('--k', 1); pin.classList.remove('fits'); }
    return f >= .3;
  }
  function spot(n) { return SHOTS[n].at[tall ? 1 : 0]; }
  function fill(st) {
    var world = st.querySelector('.world'), first = world.querySelector('.first'), W = st.clientWidth, H = st.clientHeight, bundle = first.querySelector('.bundle');
    var wires = { x: bundle.offsetLeft + bundle.offsetWidth / 2, y: bundle.offsetTop, w: parseFloat(getComputedStyle(first.querySelector('.w')).strokeWidth), tilt: slope(bundle) * Math.PI / 180 };
    var tag = st.querySelector('.names li:nth-child(3)').offsetHeight;
    tall = H > W;
    var u = tall ? W / 390 : Math.min(W / 1440, H / 838);
    world.querySelectorAll('.drawn').forEach(function (e) { e.remove(); });
    seed = 11;
    return SHOTS.map(function (s, n) {
      if (!n) return first;
      var at = spot(n), e = document.createElement('div');
      e.className = 'shot drawn ' + s.cls; e.style.zIndex = 20 - n;
      e.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' + s.draw(W, H, { x: W * (.5 + at[0] / K - .5 / K), y: H * (.5 + at[1] / K - .5 / K), w: W / K, h: H / K, W: W, H: H, wires: wires, tag: tag }, tall, u) + '</svg>';
      world.appendChild(e);
      return e;
    });
  }

  /* Where picture n stands when the camera is at z. At z = n it fills the screen, at n + 1 it is a print. */
  function place(n, z) {
    var i = Math.min(LAST - 1, Math.max(0, Math.floor(z))), k = Math.pow(K, 1 - (z - i)), to = spot(i + 1), x = to[0] / (K - 1) * (1 - k), y = to[1] / (K - 1) * (1 - k);
    if (n > i + 1) return null;
    for (var m = i + 1; m > n; m--) { x += k * spot(m)[0] / K; y += k * spot(m)[1] / K; k /= K; }
    return k < .006 ? null : { x: x * 100, y: y * 100, k: k };
  }
  function calm(t) { return t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); }

  function mast() { return parseFloat(getComputedStyle(stage).top) || 0; }
  function progress() { var r = pin.getBoundingClientRect(), m = mast(), way = r.height - (innerHeight - m); return way > 0 ? Math.min(1, Math.max(0, (m - r.top) / way)) : 0; }
  function add(el, frames) {
    var a;
    if (timeline) a = el.animate(frames, { fill: 'both', timeline: timeline, rangeStart: 'contain 0%', rangeEnd: 'contain 100%' });
    else { a = el.animate(frames, { duration: 1000, fill: 'both' }); a.pause(); a.currentTime = progress() * 1000; }
    animations.push(a);
  }
  function run(st, shots) {
    shots.forEach(function (e, n) {
      var frames = [];
      for (var i = 0; i < LAST; i++) for (var s = 0; s <= STEPS; s++) {
        if (s === STEPS && i < LAST - 1) continue;
        /* slower where a picture fills the screen, never a full stop */
        var t = s / STEPS, z = i + t * .35 + calm(t) * .65, p = place(n, z);
        frames.push({ offset: (i + t) / LAST * END, opacity: p ? 1 : 0, transform: p ? 'translate(' + p.x.toFixed(4) + '%,' + p.y.toFixed(4) + '%) scale(' + p.k.toFixed(5) + ')' : 'translate(0%,0%) scale(' + (n > z ? K : .001) + ')' });
      }
      frames.push(Object.assign({}, frames[frames.length - 1], { offset: 1 }));
      add(e, frames);
    });
    var on = { opacity: 1, transform: 'none' }, off = { opacity: 0, transform: 'scale(.86)' };
    add(st.querySelector('.open'), [Object.assign({ offset: 0 }, on), Object.assign({ offset: .012 }, on), Object.assign({ offset: .06 }, off), Object.assign({ offset: 1 }, off)]);
    st.querySelectorAll('.names li').forEach(function (li, i) {
      var mid = (i + 1) / LAST * END, low = 'translateY(100%)', f = [[0, 0, low], [mid - .085, 1, low], [mid - .05, 1, 'none']];
      f = f.concat(i === LAST - 1 ? [[1, 1, 'none']] : [[mid + .055, 1, 'none'], [mid + .085, 1, low], [mid + .086, 0, low], [1, 0, low]]);
      add(li, f.map(function (k) { return { offset: k[0], opacity: k[1], transform: k[2] }; }));
    });
  }

  /* Reduced motion: one still copy of the screen for each stop. */
  function pose(st, shots, z) {
    shots.forEach(function (e, n) {
      var p = n > z ? null : place(n, z);
      if (p && p.k > .03) e.style.transform = 'translate(' + p.x + '%,' + p.y + '%) scale(' + p.k + ')';
      else if (n) e.remove();
      else e.style.display = 'none';
    });
    st.querySelectorAll('.names li').forEach(function (li, i) { li.style.opacity = i === z - 1 ? 1 : 0; });
  }
  var stills = [stage], seen;
  function state() { return innerWidth + ' ' + bar.offsetHeight + ' ' + getComputedStyle(stage).minHeight + ' ' + [].map.call(open.children, function (p) { return p.offsetHeight; }); }
  function draw() {
    animations.forEach(function (a) { a.cancel(); }); animations = [];
    stills.splice(1).forEach(function (e) { e.remove(); });
    still = !fit() || calmer;
    pin.classList.toggle('rest', still);
    root.classList.toggle('loose', still && bar.offsetHeight > innerHeight / 5);
    timeline = native && !still ? new ViewTimeline({ subject: pin, axis: 'block', inset: [CSS.px(mast()), CSS.px(0)] }) : null;
    if (still) {
      for (var z = 1; z <= LAST; z++) {
        var copy = stage.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('.open, .hurry').forEach(function (e) { e.remove(); });
        stills.push(pin.appendChild(copy));
      }
      stills.forEach(function (st, z) { pose(st, fill(st), z); });
    } else run(stage, fill(stage));
    seen = state();
  }
  draw();
  /* Who scrolls at once finds the wires in their place, the next picture goes on from there. */
  addEventListener('scroll', function () {
    stage.querySelectorAll('.wires g g').forEach(function (g) { g.getAnimations().forEach(function (a) { a.finish(); }); });
  }, { once: true, passive: true });
  if (!calmer && !native) {
    var asked = false;
    addEventListener('scroll', function () {
      if (asked) return;
      asked = true;
      requestAnimationFrame(function () { asked = false; var t = progress() * 1000; animations.forEach(function (a) { a.currentTime = t; }); });
    }, { passive: true });
  }
  /* Drawn again when the window or the size of the text changes. */
  var wait;
  function look() { clearTimeout(wait); wait = setTimeout(function () { if (state() !== seen) draw(); }, 120); }
  addEventListener('resize', look);
  if (window.ResizeObserver) { var eye = new ResizeObserver(look); [bar].concat([].slice.call(open.children)).forEach(function (e) { eye.observe(e); }); }
})();
