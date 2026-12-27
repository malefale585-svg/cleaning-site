import {
  DirectionalLight,
  HemisphereLight,
  OrthographicCamera,
  PCFShadowMap,
  Scene,
  WebGLRenderer,
} from "three";
import { createStudio } from "./spaces.js";

export function mount(view, field, canvas, context) {
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 4, -4, 0.1, 80);
  const sun = new DirectionalLight(0xfff5e6, 2.4);
  sun.position.set(-5, 9, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -5,
    right: 5,
    bottom: -5,
    top: 5,
    near: 1,
    far: 22,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.0002;
  sun.shadow.radius = 3;
  const side = new DirectionalLight(0xc9e6ff, 1.38);
  side.position.set(6, 4, -4);
  scene.add(sun, side, new HemisphereLight(0xe4f0ff, 0xd3c6c1, 1.82));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  canvas.setAttribute("aria-hidden", "true");
  const studio = createStudio();
  let room,
    slug,
    angle = 0.73,
    goal = 0.73,
    raf = 0,
    start = 0,
    drag,
    visible = true,
    dead = false;
  const events = new AbortController();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const opts = { signal: events.signal };
  function invalidate() {
    if (!raf && visible && !document.hidden && !dead)
      raf = requestAnimationFrame(draw);
  }
  function draw(now) {
    raf = 0;
    if (!visible || dead) return;
    if (slug !== field.value) {
      if (room) scene.remove(room);
      slug = field.value;
      room = studio.build(slug);
      scene.add(room);
      renderer.shadowMap.needsUpdate = true;
      start = now;
      goal = 0.73;
    }
    const progress = reduced.matches
      ? 1
      : Math.min(1, Math.max(0, now - start) / 650);
    angle = reduced.matches ? goal : angle + (goal - angle) * 0.18;
    const theta = angle - 0.35 * Math.pow(1 - progress, 3);
    camera.position.set(11 * Math.sin(theta), 8.65, 11 * Math.cos(theta));
    camera.lookAt(0, 1.12, 0);
    renderer.render(scene, camera);
    view.classList.add("rendered");
    for (const button of turns.querySelectorAll("button")) {
      const step = Number(button.value);
      button.disabled =
        step > 0 ? goal >= 1.47 : step < 0 ? goal <= 0.06 : false;
    }
    if (progress < 1 || Math.abs(angle - goal) > 0.002) invalidate();
  }
  function rotate(n) {
    goal = Math.min(1.47, Math.max(0.06, n));
    invalidate();
  }
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = view;
    if (!(w && h)) return;
    const scale = Math.max(3.55, (4.07 * h) / w);
    camera.left = (-scale * w) / h;
    camera.right = -camera.left;
    camera.top = scale;
    camera.bottom = -scale;
    camera.updateProjectionMatrix();
    const ratio = Math.min(2, devicePixelRatio, 1350 / w);
    renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
    invalidate();
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    invalidate();
  });
  view.append(canvas);
  resize.observe(view);
  observer.observe(view);
  view.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button !== 0) return;
      drag = { x: e.clientX, angle: goal };
      canvas.setPointerCapture(e.pointerId);
    },
    opts,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (drag)
        rotate(drag.angle - ((e.clientX - drag.x) * 3.2) / view.clientWidth);
    },
    opts,
  );
  canvas.addEventListener("lostpointercapture", () => (drag = null), opts);
  const turns = view.parentElement.querySelector(".turns");
  turns.hidden = false;
  turns.addEventListener(
    "click",
    (e) => {
      const button = e.target.closest("button");
      if (button)
        rotate(button.value === "0" ? 0.73 : goal + Number(button.value));
    },
    opts,
  );
  field.addEventListener("input", invalidate, opts);
  window.addEventListener("pageshow", invalidate, opts);
  document.addEventListener("visibilitychange", invalidate, opts);
  function dispose() {
    dead = true;
    turns.hidden = true;
    view.classList.remove("rendered");
    cancelAnimationFrame(raf);
    observer.disconnect();
    resize.disconnect();
    events.abort();
    studio.dispose();
    sun.shadow.dispose();
    renderer.dispose();
    canvas.remove();
  }
  window.addEventListener(
    "pagehide",
    (e) => {
      if (!e.persisted) dispose();
    },
    opts,
  );
  canvas.addEventListener("webglcontextlost", dispose, opts);
  invalidate();
}
