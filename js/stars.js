(() => {
  const REF_W = 402, REF_H = 265;
  const LINK_DIST = 85, PARALLAX = 14, GLOW_SIGMA = 70, MARGIN = 12, MOUSE_SMOOTH = 0.08;
  const PURPLE_BASE = [91, 43, 140], PURPLE_HI = [165, 111, 230];
  const GRAY_BASE = [85, 85, 85], GRAY_HI = [154, 154, 154];
  const LINK_ACCENT = [91, 31, 122], LINK_GRAY = [60, 60, 60];

  const canvas = document.getElementById('bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, nodes = [];
  const mouse = { x: 0, y: 0, active: false };
  const smooth = { x: 0, y: 0 };

  function wrap(v, lo, hi) {
    const range = hi - lo;
    v = (v - lo) % range;
    if (v < 0) v += range;
    return v + lo;
  }
  function lerpColor(a, b, t) {
    return `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
  }
  function glow(x, y) {
    const dx = x - smooth.x, dy = y - smooth.y;
    return Math.exp(-(dx * dx + dy * dy) / (2 * GLOW_SIGMA * GLOW_SIGMA));
  }
  function createNodes() {
    const count = Math.max(8, Math.round((W * H) / (REF_W * REF_H) * 11));
    nodes = [];
    for (let i = 0; i < count; i++) {
      const depth = 0.3 + Math.random() * 0.7;
      const a = i * 2.399963;
      const speed = 6 + 12 * depth;
      nodes.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
        depth, accent: Math.random() < 0.6,
      });
    }
  }
  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createNodes();
    if (!mouse.active) { smooth.x = W / 2; smooth.y = H / 2; }
  }
  function draw(dt) {
    const k = 1 - Math.pow(1 - MOUSE_SMOOTH, dt * 60);
    const tx = mouse.active ? mouse.x : W / 2;
    const ty = mouse.active ? mouse.y : H / 2;
    smooth.x += (tx - smooth.x) * k;
    smooth.y += (ty - smooth.y) * k;

    for (const n of nodes) {
      n.x = wrap(n.x + n.vx * dt, -MARGIN, W + MARGIN);
      n.y = wrap(n.y + n.vy * dt, -MARGIN, H + MARGIN);
    }

    const ox = (smooth.x - W / 2) / (W / 2);
    const oy = (smooth.y - H / 2) / (H / 2);
    const sp = nodes.map(n => ({ x: n.x - ox * PARALLAX * n.depth, y: n.y - oy * PARALLAX * n.depth }));

    ctx.clearRect(0, 0, W, H);

    ctx.lineWidth = 1.5;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = sp[i].x - sp[j].x, dy = sp[i].y - sp[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d >= LINK_DIST) continue;
        const closeness = 1 - d / LINK_DIST;
        const g = 0.5 * (glow(sp[i].x, sp[i].y) + glow(sp[j].x, sp[j].y));
        const a = closeness * (0.35 + 0.65 * g);
        const c = (nodes[i].accent || nodes[j].accent) ? LINK_ACCENT : LINK_GRAY;
        ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(sp[i].x, sp[i].y);
        ctx.lineTo(sp[j].x, sp[j].y);
        ctx.stroke();
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const g = glow(sp[i].x, sp[i].y);
      ctx.fillStyle = n.accent ? lerpColor(PURPLE_BASE, PURPLE_HI, g) : lerpColor(GRAY_BASE, GRAY_HI, g);
      ctx.beginPath();
      ctx.arc(sp[i].x, sp[i].y, (n.accent ? 2.0 : 1.5) + 0.5 * g, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
  document.addEventListener('mouseleave', () => { mouse.active = false; });
  window.addEventListener('resize', resize);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    draw(dt);
    requestAnimationFrame(frame);
  }
  resize();
  requestAnimationFrame(frame);
})();