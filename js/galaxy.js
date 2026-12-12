/* Brahmand sky: twinkling stars, a slowly turning spiral galaxy and shooting stars */
(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "cosmos";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const TINTS = ["#ffffff", "#cfe0ff", "#9cc3f0", "#b7a6ff"];
  const rnd = (a, b) => a + Math.random() * (b - a);
  let w, h, stars = [], arms = [], meteor = null, frame = 0;

  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars = Array.from({ length: Math.min(420, Math.round(w * h / 3800)) }, () => ({
      x: rnd(0, w), y: rnd(0, h), depth: rnd(.2, 1), phase: rnd(0, 6.3), speed: rnd(.4, 1.6),
      tint: TINTS[Math.floor(rnd(0, TINTS.length))]
    }));

    // three spiral arms
    const count = w < 700 ? 900 : 2000;
    arms = Array.from({ length: count }, (_, i) => {
      const t = Math.pow(Math.random(), .8);
      return {
        radius: t, angle: (i % 3) * 2.094 + t * 5.2 + rnd(-.35, .35) * (1.2 - t),
        size: rnd(.4, 1.7), alpha: rnd(.25, .85) * (1.05 - t * .7),
        tint: t < .18 ? "#ffffff" : TINTS[1 + Math.floor(rnd(0, 3))]
      };
    });
  }

  function galaxy(time) {
    const R = Math.max(w * .42, 300);
    const cx = w * .76, cy = h * .36 - scrollY * .04;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-.42);
    ctx.scale(1, .46); // tilt the disc

    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, R * .6);
    core.addColorStop(0, "rgba(235,242,255,.55)");
    core.addColorStop(.12, "rgba(160,170,255,.28)");
    core.addColorStop(1, "rgba(60,80,200,0)");
    ctx.fillStyle = core;
    ctx.beginPath(); ctx.arc(0, 0, R * .6, 0, 6.3); ctx.fill();

    for (const s of arms) {
      const a = s.angle + time * .000035 * (1.6 - s.radius);
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.tint;
      ctx.fillRect(Math.cos(a) * s.radius * R, Math.sin(a) * s.radius * R, s.size, s.size);
    }
    ctx.restore();
  }

  function draw(time) {
    ctx.clearRect(0, 0, w, h);
    galaxy(time);

    for (const s of stars) {
      const y = (((s.y - scrollY * s.depth * .12) % h) + h) % h;
      ctx.globalAlpha = s.depth * (.6 + .4 * Math.sin(time * .0015 * s.speed + s.phase));
      ctx.fillStyle = s.tint;
      ctx.beginPath(); ctx.arc(s.x, y, s.depth * 1.3, 0, 6.3); ctx.fill();
    }

    if (!meteor && !still.matches && Math.random() < .004) meteor = { x: rnd(w * .2, w), y: rnd(0, h * .4), life: 1 };
    if (meteor) {
      const tail = ctx.createLinearGradient(meteor.x, meteor.y, meteor.x + 130, meteor.y - 60);
      tail.addColorStop(0, "rgba(255,255,255,.9)");
      tail.addColorStop(1, "rgba(127,182,255,0)");
      ctx.globalAlpha = meteor.life;
      ctx.strokeStyle = tail;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(meteor.x, meteor.y); ctx.lineTo(meteor.x + 130, meteor.y - 60); ctx.stroke();
      meteor.x -= 9; meteor.y += 4.2; meteor.life -= .016;
      if (meteor.life <= 0) meteor = null;
    }
    ctx.globalAlpha = 1;
  }

  function loop(time) {
    draw(time);
    frame = requestAnimationFrame(loop);
  }
  function start() {
    cancelAnimationFrame(frame);
    if (still.matches) draw(0); else frame = requestAnimationFrame(loop);
  }

  let timer;
  addEventListener("resize", () => {
    if (innerWidth === w && Math.abs(innerHeight - h) < 120) return; // ignore mobile address-bar changes
    clearTimeout(timer);
    timer = setTimeout(() => { build(); start(); }, 150);
  });
  addEventListener("scroll", () => { if (still.matches) draw(0); }, { passive: true });
  still.addEventListener("change", start);
  build();
  start();
})();
