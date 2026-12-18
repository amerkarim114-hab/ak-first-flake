(function () {
  var W = 0, H = 0, SP = null, dust = [], one, rings = [], words = [], pool = ['استنى', 'تعال', 'فاكرك', 'لسه', 'بخير', 'يمكن', 'قريب'], wi = 0, lastClick = 0;
  function init(S) {
    W = S.W; H = S.H; SP = AK.glow('rgba(226,214,255,1)', 32);
    one = { x: W * .5, y: -40, vy: 34, a: 0, landed: 0 };
    dust = [];
    for (var i = 0; i < 90; i++) dust.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .3, v: 6 + Math.random() * 16, ph: Math.random() * 6.3 });
  }
  function resize(w, h) { W = w; H = h; }
  function tap(S) {
    var now = performance.now(); if (now - lastClick < 260) return; lastClick = now;
    rings.push({ x: one.x, y: one.y, r: 4, a: 1 });
    words.push({ x: one.x + (Math.random() - .5) * 40, y: one.y - 26, a: 1, txt: pool[wi++ % pool.length] });
    for (var i = 0; i < 10; i++) dust.push({ x: one.x, y: one.y, r: Math.random() * 1.8 + .4, v: 10 + Math.random() * 30, ph: Math.random() * 6.3, burst: 1, vx: (Math.random() - .5) * 40 });
  }
  function frame(c, S) {
    var p = S.p, t = S.t;
    // background dust
    c.globalCompositeOperation = 'lighter';
    for (var i = 0; i < dust.length; i++) {
      var d = dust[i];
      d.y += (d.v + (d.burst ? 40 : 0)) * S.dt / 1000 * (1 + p * .8);
      d.x += Math.sin(t * .6 + d.ph) * 8 * S.dt / 1000 + (d.vx || 0) * S.dt / 1000;
      if (d.y > H + 10) { d.y = -10; d.x = Math.random() * W; d.burst = 0; }
      c.globalAlpha = d.burst ? Math.max(0, .5 - (d.y - one.y) / 300) : .22;
      c.drawImage(SP, d.x - d.r * 4, d.y - d.r * 4, d.r * 8, d.r * 8);
    }
    // the one flake
    if (!one.landed) {
      one.y += one.vy * S.dt / 1000 * (1 + p * 1.6);
      one.x = W * .5 + Math.sin(t * .55) * 42 + Math.sin(t * 1.7) * 7;
      one.a = Math.min(1, one.a + .01);
      if (one.y > H * .82) { one.landed = 1; rings.push({ x: one.x, y: one.y, r: 2, a: .8 }); }
    } else {
      one.a = Math.max(0, one.a - .006);
    }
    c.globalAlpha = one.a;
    var r = 9;
    c.drawImage(SP, one.x - r * 4, one.y - r * 4, r * 8, r * 8);
    c.fillStyle = '#f4f0ff'; c.beginPath(); c.arc(one.x, one.y, 2.2, 0, 6.2832); c.fill();
    // rings
    for (var j = rings.length - 1; j >= 0; j--) {
      var g = rings[j]; g.r += 42 * S.dt / 1000; g.a -= .7 * S.dt / 1000;
      if (g.a <= 0) { rings.splice(j, 1); continue; }
      c.globalAlpha = g.a * .5; c.strokeStyle = 'rgba(216,198,255,1)'; c.lineWidth = 1;
      c.beginPath(); c.arc(g.x, g.y, g.r, 0, 6.2832); c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
    // whispered words
    c.textAlign = 'center'; c.direction = 'rtl'; c.font = '400 17px Cairo, sans-serif';
    for (var k = words.length - 1; k >= 0; k--) {
      var w = words[k]; w.y -= 9 * S.dt / 1000; w.a -= .35 * S.dt / 1000;
      if (w.a <= 0) { words.splice(k, 1); continue; }
      c.globalAlpha = w.a * .8; c.fillStyle = '#e8ddff'; c.fillText(w.txt, w.x, w.y);
    }
    c.globalAlpha = 1;
  }
  window.addEventListener('pointerdown', function () { tap(AK.state); });
  AK.start({ init: init, frame: frame, resize: resize });
  AK.sound('assets/amb.mp3');
})();
