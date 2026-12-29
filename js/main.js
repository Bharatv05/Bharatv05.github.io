(function () {
  document.documentElement.classList.add("js");

  /* Mobile menu */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Close" : "Menu";
  }
  btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); }
  });

  /* Hero: a slowly turning globe of connected data points */
  var canvas = document.getElementById("network");
  var ctx = canvas.getContext("2d");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var N = 64, points = [], links = [], width, height, frame = null, visible = true, angle = 0.4, last = 0;

  for (var i = 0; i < N; i++) {            // evenly spread points on a sphere
    var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = i * 2.39996;
    points.push([Math.cos(t) * r, y, Math.sin(t) * r]);
  }
  for (var a = 0; a < N; a++) for (var b = a + 1; b < N; b++) {
    var d = Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1], points[a][2] - points[b][2]);
    if (d < 0.56) links.push([a, b]);
  }

  function resize() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth; height = canvas.clientHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }
  function draw() {
    var wide = width > 960;
    var size = wide ? Math.min(height * 0.36, width * 0.17) : width * 0.32;
    var cx = wide ? Math.min(width * 0.8, width / 2 + 400) : width * 0.82;
    var cy = wide ? height * 0.47 : height * 0.2;
    var c = Math.cos(angle), s = Math.sin(angle);
    var p = points.map(function (q) {
      var z = q[2] * c - q[0] * s;
      return [cx + (q[0] * c + q[2] * s) * size, cy + (q[1] * 0.96 - z * 0.2) * size, (z + 1) / 2];
    });
    ctx.clearRect(0, 0, width, height);
    links.forEach(function (l) {
      var m = p[l[0]], n = p[l[1]];
      ctx.strokeStyle = "rgba(235,130,20," + (0.08 + 0.34 * (m[2] + n[2]) / 2) + ")";
      ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(n[0], n[1]); ctx.stroke();
    });
    p.forEach(function (q, k) {
      ctx.fillStyle = (k % 5 ? "rgba(240,150,10," : "rgba(230,80,10,") + (0.25 + 0.75 * q[2]) + ")";
      ctx.beginPath(); ctx.arc(q[0], q[1], (k % 5 ? 2.4 : 4) * (0.6 + 0.6 * q[2]), 0, 7); ctx.fill();
    });
  }
  function tick(now) {
    angle += Math.min(now - last, 50) * 0.00012;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function update() {                       // run only when on screen and motion is allowed
    var run = visible && !still.matches;
    if (run && frame === null) { last = performance.now(); frame = requestAnimationFrame(tick); }
    if (!run && frame !== null) { cancelAnimationFrame(frame); frame = null; }
  }
  window.addEventListener("resize", resize);
  still.addEventListener("change", update);
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; update(); }).observe(canvas);
  resize();
  update();
})();
