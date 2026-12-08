// A slowed-down schematic of a temporary speed increase at fixed engine load.
// The shaft accelerates first. The weights and sleeve follow, closing the valve.
const duration = 12;
const radians = Math.PI / 180;

function ramp(time, start, end) {
  const x = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

// Integrate the speed ramp so a change of shaft speed never jumps its angle.
function integratedRamp(time, start, end) {
  const x = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return (end - start) * (x ** 3 - x ** 4 / 2) + Math.max(0, time - end);
}

function pose(time) {
  const turns = 0.4 * (time + 0.6 * (integratedRamp(time, 1, 3) - integratedRamp(time, 4.8, 9.2)));
  const phase = turns * 2 * Math.PI;
  const lift = ramp(time, 1.55, 4.6) - ramp(time, 5.4, 10.6);
  const angle = (31 + 23 * lift) * radians;
  const radius = 82 * Math.sin(angle);
  const ballY = 40 + 82 * Math.cos(angle);
  const sleeveY = 40 + 118 * Math.cos(angle);
  const dx = radius * Math.cos(phase);
  const depth = 0.15 * radius * Math.sin(phase);
  const front = depth >= 0 ? 1 : -1;
  const ball = (side) => [130 + side * dx, ballY + side * depth];

  // The sleeve lifts one end of a rocker. Its other end drives the valve crank.
  const rockerHalfWidth = Math.sqrt(145 ** 2 - (sleeveY - 115) ** 2);
  const rockerLeft = [299 - rockerHalfWidth, sleeveY];
  const rockerRight = [299 + rockerHalfWidth, 230 - sleeveY];
  const vx = rockerRight[0] - 476;
  const vy = rockerRight[1] - 158;
  const distance = Math.hypot(vx, vy);
  const crankLength = 32;
  const rodLength = 58;
  const crankAngle = Math.atan2(vy, vx) - Math.acos((distance ** 2 + crankLength ** 2 - rodLength ** 2) / (2 * distance * crankLength));
  const crankPin = [476 + crankLength * Math.cos(crankAngle), 158 + crankLength * Math.sin(crankAngle)];
  return { radius, ballY, sleeveY, back: ball(-front), front: ball(front), rockerLeft, rockerRight, crankPin, valveAngle: crankAngle / radians + 136 };
}

function phaseLabel(time) {
  if (time < 1) return "Steady speed";
  if (time < 2.6) return "The engine speeds up.";
  if (time < 4.7) return "The weights swing out and lift the sleeve.";
  if (time < 7) return "The valve admits less steam.";
  if (time < 9.3) return "The engine slows.";
  if (time < 10.7) return "The weights fall and the valve reopens.";
  return "Steady speed";
}

function attachGovernor(figure) {
  const diagram = figure.querySelector("object");
  const controls = figure.querySelector(".governor-controls");
  const button = controls.querySelector("button");
  const status = controls.querySelector("span");
  let svg;
  let stopPlayback;

  // Embedded SVG documents can follow the OS scheme independently of the article.
  function syncTheme() {
    if (!svg) return;
    const theme = document.documentElement.dataset.theme;
    if (theme === "light" || theme === "dark") svg.setAttribute("data-blog-theme", theme);
    else svg.removeAttribute("data-blog-theme");
  }
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopPlayback?.();
  });

  function connect() {
    const root = diagram.contentDocument?.documentElement;
    if (root?.id !== "watt-governor" || root === svg) return;
    stopPlayback?.();
    svg = root;
    syncTheme();
    const parts = Object.fromEntries(Array.from(svg.querySelectorAll("[id]"), (node) => [node.id, node]));
    let elapsed = 0;
    let startedAt = 0;
    let frame = null;

    function paint(time) {
      const p = pose(time);
      const point = (xy) => xy.map((value) => value.toFixed(2)).join(" ");
      const setPath = (name, d) => parts[name].setAttribute("d", d);
      const position = (name, xy) => parts[name].setAttribute("transform", "translate(" + point(xy) + ")");
      for (const side of ["back", "front"]) {
        const b = p[side];
        const joint = [130 + (b[0] - 130) * 59 / 82, 40 + (b[1] - 40) * 59 / 82];
        setPath(side + "-arm", "M130 40 L" + point(b));
        setPath(side + "-link", "M" + point(joint) + " L130 " + p.sleeveY);
        position(side + "-ball", b);
      }
      parts.orbit.setAttribute("cy", p.ballY);
      parts.orbit.setAttribute("rx", p.radius);
      parts.orbit.setAttribute("ry", 0.15 * p.radius);
      position("sleeve", [130, p.sleeveY]);
      setPath("fork", "M139 " + p.sleeveY + " L" + point(p.rockerLeft));
      setPath("rocker", "M" + point(p.rockerLeft) + " L" + point(p.rockerRight));
      setPath("rod", "M" + point(p.rockerRight) + " L" + point(p.crankPin));
      setPath("crank", "M" + point(p.crankPin) + " L476 158");
      position("rod-pin", p.rockerRight);
      position("crank-pin", p.crankPin);
      parts.plate.setAttribute("transform", "rotate(" + p.valveAngle + " 476 158)");
      const tip = 527 + 53 * Math.cos(p.valveAngle * radians);
      setPath("steam-flow", "M520 158 H" + tip + " m-5 -4 l5 4 -5 4");
      const message = phaseLabel(time);
      if (status.textContent !== message) status.textContent = message;
    }

    function tick(now) {
      elapsed = Math.min(duration, (now - startedAt) / 1000);
      paint(elapsed);
      if (elapsed < duration) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = null;
        button.textContent = "Replay animation";
      }
    }

    function pause() {
      cancelAnimationFrame(frame);
      frame = null;
      button.textContent = "Resume animation";
    }

    button.onclick = () => {
      if (frame !== null) {
        pause();
        return;
      }
      if (elapsed >= duration) elapsed = 0;
      startedAt = performance.now() - elapsed * 1000;
      button.textContent = "Pause animation";
      paint(elapsed);
      frame = requestAnimationFrame(tick);
    };
    stopPlayback = () => { if (frame !== null) pause(); };
    paint(0);
    controls.hidden = false;
  }

  diagram.addEventListener("load", connect);
  connect();
}

const governor = document.getElementById("fig-dynamical-explanation");
if (governor) attachGovernor(governor);
