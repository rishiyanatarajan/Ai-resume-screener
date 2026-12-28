// Constellation particle field that reacts to the pointer
(() => {
  const cv = document.getElementById("stars"), x = cv.getContext("2d");
  let w, h, dots, mouse = { x: -999, y: -999 };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function size() {
    w = cv.width = innerWidth; h = cv.height = innerHeight;
    dots = Array.from({ length: Math.min(110, w * h / 14000) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.8 + .5 }));
  }
  function line(a, b, max) {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d < max) { x.strokeStyle = `rgba(170,190,255,${(1 - d / max) * .35})`; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
  }
  function draw() {
    x.clearRect(0, 0, w, h); x.fillStyle = "#fff";
    dots.forEach((p, i) => {
      p.x = (p.x + p.vx + w) % w; p.y = (p.y + p.vy + h) % h;
      x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill();
      for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 110);
      line(p, mouse, 180);
    });
    if (!still) requestAnimationFrame(draw);
  }
  addEventListener("resize", () => { size(); if (still) draw(); });
  addEventListener("pointermove", e => mouse = { x: e.clientX, y: e.clientY });
  size(); draw();
})();
